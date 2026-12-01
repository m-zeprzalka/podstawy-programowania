/**
 * Silnik C++ w przeglądarce (główny wątek).
 *
 * - Kompilator żyje w jednym wątku na całą stronę i ładuje się raz.
 * - Każde uruchomienie programu dostaje własny wątek, który można zabić
 *   (pętla nieskończona, przycisk Stop).
 * - `SesjaInteraktywna` obsługuje `cin` jak w terminalu, uruchamiając program
 *   od nowa z coraz dłuższym wejściem (szczegóły w program.worker.ts).
 */

import { rozbierzKomunikaty, type Diagnoza } from "./diagnostyka"
import type {
  DoProgramu,
  OdKompilatora,
  OdProgramu,
  RodzajBledu,
} from "./protokol"

/* ---------- Kompilator ---------- */

export type StanKompilatora =
  | { faza: "uspiony" }
  | { faza: "laduje"; gotowe: number; razem: number }
  | { faza: "gotowy" }
  | { faza: "blad"; komunikat: string }

let stan: StanKompilatora = { faza: "uspiony" }
const sluchacze = new Set<() => void>()
let kompilator: Worker | null = null
let licznik = 0
const oczekujace = new Map<
  number,
  (w: OdKompilatora & { typ: "wynik" }) => void
>()
const gotowosc = new Set<{ ok: () => void; blad: (e: Error) => void }>()

function ustaw(nowy: StanKompilatora) {
  stan = nowy
  sluchacze.forEach((s) => s())
  if (nowy.faza === "gotowy") {
    gotowosc.forEach((g) => g.ok())
    gotowosc.clear()
  } else if (nowy.faza === "blad") {
    gotowosc.forEach((g) => g.blad(new Error(nowy.komunikat)))
    gotowosc.clear()
  }
}

export function subskrybujKompilator(cb: () => void) {
  sluchacze.add(cb)
  return () => {
    sluchacze.delete(cb)
  }
}
export const stanKompilatora = () => stan
const USPIONY: StanKompilatora = { faza: "uspiony" }
export const stanKompilatoraNaSerwerze = () => USPIONY

/** Zaczyna ładować kompilator w tle (bezpieczne do wielokrotnego wołania). */
export function przygotujKompilator() {
  if (typeof window === "undefined") return
  if (stan.faza === "laduje" || stan.faza === "gotowy") return
  if (!kompilator) {
    kompilator = new Worker(
      new URL("./kompilator.worker.ts", import.meta.url),
      { type: "module" }
    )
    kompilator.onmessage = (e: MessageEvent<OdKompilatora>) => {
      const z = e.data
      if (z.typ === "postep") {
        ustaw({ faza: "laduje", gotowe: z.gotowe, razem: z.razem })
      } else if (z.typ === "gotowy") {
        ustaw({ faza: "gotowy" })
      } else if (z.typ === "blad-ladowania") {
        ustaw({ faza: "blad", komunikat: z.komunikat })
      } else if (z.typ === "wynik") {
        oczekujace.get(z.id)?.(z)
        oczekujace.delete(z.id)
      }
    }
    kompilator.onerror = (e) => {
      ustaw({ faza: "blad", komunikat: e.message || "błąd wątku kompilatora" })
      kompilator?.terminate()
      kompilator = null
    }
  }
  ustaw({ faza: "laduje", gotowe: 0, razem: 0 })
  kompilator.postMessage({ typ: "start" })
}

function czekajNaKompilator() {
  przygotujKompilator()
  if (stan.faza === "gotowy") return Promise.resolve()
  if (stan.faza === "blad") return Promise.reject(new Error(stan.komunikat))
  return new Promise<void>((ok, blad) => gotowosc.add({ ok, blad }))
}

export type WynikKompilacji =
  | {
      ok: true
      modul: WebAssembly.Module
      diagnozy: Diagnoza[]
      surowe: string
    }
  | { ok: false; diagnozy: Diagnoza[]; surowe: string }

const pamiec = new Map<string, Promise<WynikKompilacji>>()

/** Kompiluje kod (ten sam kod drugi raz bierze z pamięci). */
export function kompiluj(kod: string): Promise<WynikKompilacji> {
  const zapamietany = pamiec.get(kod)
  if (zapamietany) return zapamietany
  const wynik = czekajNaKompilator().then(
    () =>
      new Promise<WynikKompilacji>((rozwiaz) => {
        const id = ++licznik
        oczekujace.set(id, (w) => {
          const diagnozy = rozbierzKomunikaty(w.komunikaty)
          if (!w.ok || !w.wasm) {
            rozwiaz({ ok: false, diagnozy, surowe: w.komunikaty })
            return
          }
          WebAssembly.compile(w.wasm as Uint8Array<ArrayBuffer>).then(
            (modul) =>
              rozwiaz({ ok: true, modul, diagnozy, surowe: w.komunikaty }),
            (e) => rozwiaz({ ok: false, diagnozy, surowe: String(e) })
          )
        })
        kompilator!.postMessage({ typ: "kompiluj", id, kod })
      })
  )
  pamiec.set(kod, wynik)
  // Nieudanych prób (np. kompilator się nie załadował) nie zapamiętujemy.
  wynik.catch(() => pamiec.delete(kod))
  if (pamiec.size > 40) pamiec.delete(pamiec.keys().next().value!)
  return wynik
}

/* ---------- Uruchamianie ---------- */

export type WynikPrzebiegu =
  | { typ: "koniec"; kod: number }
  | { typ: "czeka" }
  | { typ: "blad"; rodzaj: RodzajBledu; komunikat: string }
  | { typ: "limit-czasu" }
  | { typ: "zatrzymany" }

const LIMIT_WYJSCIA = 200_000

/** Jeden przebieg programu w świeżym albo podanym wątku. */
function przebieg(
  watek: Worker,
  zadanie: Omit<DoProgramu, "typ" | "limitWyjscia">,
  naWyjscie: (strumien: 1 | 2, tekst: string) => void,
  limitCzasuMs: number,
  przerwij: { zrob?: () => void }
): Promise<WynikPrzebiegu> {
  return new Promise((rozwiaz) => {
    const zegar = window.setTimeout(() => {
      zakoncz({ typ: "limit-czasu" })
    }, limitCzasuMs)
    const zakoncz = (w: WynikPrzebiegu) => {
      window.clearTimeout(zegar)
      watek.onmessage = null
      przerwij.zrob = undefined
      rozwiaz(w)
    }
    przerwij.zrob = () => zakoncz({ typ: "zatrzymany" })
    watek.onmessage = (e: MessageEvent<OdProgramu>) => {
      const z = e.data
      if (z.typ === "wyjscie") naWyjscie(z.strumien, z.tekst)
      else if (z.typ === "czeka") zakoncz({ typ: "czeka" })
      else if (z.typ === "koniec") zakoncz({ typ: "koniec", kod: z.kod })
      else if (z.typ === "blad")
        zakoncz({ typ: "blad", rodzaj: z.rodzaj, komunikat: z.komunikat })
    }
    watek.onerror = (e) =>
      zakoncz({ typ: "blad", rodzaj: "inny", komunikat: e.message })
    watek.postMessage({
      typ: "uruchom",
      ...zadanie,
      limitWyjscia: LIMIT_WYJSCIA,
    })
  })
}

const nowyWatek = () =>
  new Worker(new URL("./program.worker.ts", import.meta.url), {
    type: "module",
  })

export type StanSesji = "dziala" | "czeka" | "koniec"

/**
 * Program uruchomiony „jak w terminalu”: wypisuje, czeka na `cin`,
 * dostaje linię po Enterze i działa dalej.
 */
export class SesjaInteraktywna {
  private wejscie = ""
  private pokazane: Record<1 | 2, number> = { 1: 0, 2: 0 }
  private readonly zegar = Date.now()
  private readonly ziarno = Math.floor(Math.random() * 2 ** 31)
  private watek: Worker | null = null
  private przerwij: { zrob?: () => void } = {}
  private zakonczona = false

  constructor(
    private readonly modul: WebAssembly.Module,
    private readonly zdarzenia: {
      wyjscie: (strumien: 1 | 2, tekst: string) => void
      stan: (stan: StanSesji, wynik?: WynikPrzebiegu) => void
    },
    private readonly limitCzasuMs = 5000
  ) {}

  start() {
    void this.przebieg()
  }

  /** Linia wpisana przez użytkownika (bez znaku nowej linii). */
  podaj(linia: string) {
    if (this.zakonczona) return
    this.wejscie += linia + "\n"
    void this.przebieg()
  }

  zatrzymaj() {
    this.przerwij.zrob?.()
    this.sprzataj()
    if (!this.zakonczona) {
      this.zakonczona = true
      this.zdarzenia.stan("koniec", { typ: "zatrzymany" })
    }
  }

  private sprzataj() {
    this.watek?.terminate()
    this.watek = null
  }

  private async przebieg() {
    this.watek ??= nowyWatek()
    this.zdarzenia.stan("dziala")
    const biezace: Record<1 | 2, number> = { 1: 0, 2: 0 }
    const wynik = await przebieg(
      this.watek,
      {
        modul: this.modul,
        wejscie: this.wejscie,
        koniecWejscia: false,
        zegar: this.zegar,
        ziarno: this.ziarno,
      },
      (s, tekst) => {
        // Pokazujemy tylko to, czego jeszcze nie było na ekranie.
        const poczatek = biezace[s]
        biezace[s] += tekst.length
        if (biezace[s] > this.pokazane[s]) {
          this.zdarzenia.wyjscie(
            s,
            tekst.slice(Math.max(0, this.pokazane[s] - poczatek))
          )
          this.pokazane[s] = biezace[s]
        }
      },
      this.limitCzasuMs,
      this.przerwij
    )
    if (this.zakonczona) return
    if (wynik.typ === "czeka") {
      this.zdarzenia.stan("czeka")
      return
    }
    this.zakonczona = true
    this.sprzataj()
    this.zdarzenia.stan("koniec", wynik)
  }
}

export type WynikTestu = {
  wyjscie: string
  bledy: string
  wynik: WynikPrzebiegu
}

/** Uruchamia program raz, z całym wejściem podanym z góry (do testów). */
export async function uruchomZWejsciem(
  modul: WebAssembly.Module,
  wejscie: string,
  limitCzasuMs = 5000
): Promise<WynikTestu> {
  const watek = nowyWatek()
  let wyjscie = ""
  let bledy = ""
  try {
    const wynik = await przebieg(
      watek,
      {
        modul,
        wejscie,
        koniecWejscia: true,
        zegar: Date.now(),
        ziarno: 12345,
      },
      (s, tekst) => {
        if (s === 1) wyjscie += tekst
        else bledy += tekst
      },
      limitCzasuMs,
      {}
    )
    return { wyjscie, bledy, wynik }
  } finally {
    watek.terminate()
  }
}

/** Opis błędu działania programu po polsku. */
export function opisBledu(w: WynikPrzebiegu): string | null {
  switch (w.typ) {
    case "koniec":
      return w.kod === 0
        ? null
        : `Program zakończył się kodem ${w.kod}. Zero oznacza sukces, inna liczba zwykle oznacza błąd.`
    case "limit-czasu":
      return "Program działał za długo i został zatrzymany. Najczęstsza przyczyna to pętla, która nigdy się nie kończy."
    case "zatrzymany":
      return "Program zatrzymany."
    case "czeka":
      return null
    case "blad":
      switch (w.rodzaj) {
        case "dzielenie":
          return "Błąd działania programu: dzielenie przez zero. Kompilator tego nie wykrył, bo dzielnik był znany dopiero w trakcie działania."
        case "pamiec":
          return "Błąd działania programu: odwołanie poza pamięć programu (np. poza koniec tablicy)."
        case "stos":
          return "Błąd działania programu: przepełnienie stosu (np. funkcja wywołuje samą siebie bez końca)."
        case "przerwany":
          return "Program przerwał działanie (abort)."
        case "wyjscie":
          return "Program wypisał za dużo tekstu i został zatrzymany. Sprawdź, czy pętla się kończy."
        default:
          return `Błąd działania programu: ${w.komunikat}`
      }
  }
}
