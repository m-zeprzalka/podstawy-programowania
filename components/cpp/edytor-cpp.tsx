"use client"

import * as React from "react"
import {
  ArrowCounterClockwiseIcon,
  ArrowSquareOutIcon,
  CheckCircleIcon,
  CheckIcon,
  CircleNotchIcon,
  CopyIcon,
  PlayIcon,
  SealCheckIcon,
  StopIcon,
  WarningIcon,
  XCircleIcon,
} from "@phosphor-icons/react"

import { Button } from "@/components/ui/button"
import type { Diagnoza } from "@/lib/cpp/diagnostyka"
import {
  kompiluj,
  opisBledu,
  przygotujKompilator,
  SesjaInteraktywna,
  stanKompilatora,
  stanKompilatoraNaSerwerze,
  subskrybujKompilator,
  uruchomZWejsciem,
  type StanSesji,
  type WynikPrzebiegu,
  type WynikTestu,
} from "@/lib/cpp/silnik"
import {
  normalizuj,
  sprawdzWymagania,
  testZaliczony,
  type Test,
  type Wymagania,
} from "@/lib/cpp/sprawdzanie"
import { cn } from "@/lib/utils"

import { EdytorKodu, type EdytorKoduRef } from "./edytor-kodu"

const ONLINE_GDB = "https://www.onlinegdb.com/online_c++_compiler"

/* ---------- Stan kompilatora (wspólny dla całej strony) ---------- */

export function useKompilator() {
  return React.useSyncExternalStore(
    subskrybujKompilator,
    stanKompilatora,
    stanKompilatoraNaSerwerze
  )
}

/**
 * Ładuje kompilator w tle: gdy przeglądarka ma wolną chwilę po wejściu na
 * stronę z edytorem (chyba że włączono oszczędzanie danych) albo najpóźniej,
 * gdy edytor zbliża się do ekranu.
 */
function usePrzygotujGdyWidoczny(ref: React.RefObject<HTMLElement | null>) {
  React.useEffect(() => {
    const polaczenie = (
      navigator as Navigator & { connection?: { saveData?: boolean } }
    ).connection
    if (polaczenie?.saveData) return
    const wBezczynnosci = window.requestIdleCallback
      ? window.requestIdleCallback(() => przygotujKompilator(), {
          timeout: 3000,
        })
      : window.setTimeout(() => przygotujKompilator(), 1500)
    return () => {
      if (window.cancelIdleCallback) window.cancelIdleCallback(wBezczynnosci)
      else window.clearTimeout(wBezczynnosci)
    }
  }, [])

  React.useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === "undefined") return
    const obserwator = new IntersectionObserver(
      (wpisy) => {
        if (wpisy.some((w) => w.isIntersecting)) {
          przygotujKompilator()
          obserwator.disconnect()
        }
      },
      { rootMargin: "600px 0px" }
    )
    obserwator.observe(el)
    return () => obserwator.disconnect()
  }, [ref])
}

function StatusKompilatora() {
  const stan = useKompilator()
  if (stan.faza === "gotowy") {
    return (
      <span className="flex items-center gap-1.5 font-mono text-[0.6875rem] text-muted-foreground">
        <span className="size-1.5 bg-signal" aria-hidden />
        kompilator C++ gotowy
      </span>
    )
  }
  if (stan.faza === "blad") {
    return (
      <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-destructive">
        Nie udało się załadować kompilatora.
        <button
          type="button"
          onClick={() => przygotujKompilator()}
          className="font-medium underline underline-offset-2"
        >
          Spróbuj ponownie
        </button>
      </span>
    )
  }
  if (stan.faza === "laduje") {
    const procent =
      stan.razem > 0
        ? Math.min(100, Math.round((100 * stan.gotowe) / stan.razem))
        : 0
    return (
      <span
        className="flex min-w-0 items-center gap-2 font-mono text-[0.6875rem] text-muted-foreground"
        role="status"
      >
        <CircleNotchIcon className="size-3.5 shrink-0 animate-spin" />
        <span className="truncate">
          Ładuję kompilator C++… {procent}%
          <span className="hidden sm:inline"> (pierwszy raz ok. 21 MB)</span>
        </span>
        <span className="h-1 w-16 shrink-0 bg-muted" aria-hidden>
          <span
            className="block h-full bg-signal transition-[width]"
            style={{ width: `${procent}%` }}
          />
        </span>
      </span>
    )
  }
  return (
    <span className="font-mono text-[0.6875rem] text-muted-foreground">
      kompilator C++ załaduje się przy pierwszym uruchomieniu
    </span>
  )
}

/* ---------- Konsola ---------- */

type Kawalek = {
  rodzaj: "out" | "err" | "in" | "info" | "blad"
  tekst: string
}

function dopisz(lista: Kawalek[], k: Kawalek): Kawalek[] {
  const ostatni = lista[lista.length - 1]
  if (ostatni && ostatni.rodzaj === k.rodzaj && k.rodzaj !== "in") {
    return [
      ...lista.slice(0, -1),
      { ...ostatni, tekst: ostatni.tekst + k.tekst },
    ]
  }
  return [...lista, k]
}

const KOLOR_KAWALKA: Record<Kawalek["rodzaj"], string> = {
  out: "text-konsola-tekst",
  err: "text-konsola-blad",
  in: "text-konsola-wejscie",
  info: "text-konsola-info italic",
  blad: "text-konsola-blad",
}

function Konsola({
  kawalki,
  czeka,
  onWpisz,
  pusta,
}: {
  kawalki: Kawalek[]
  czeka: boolean
  onWpisz: (linia: string) => void
  pusta: React.ReactNode
}) {
  const przewijany = React.useRef<HTMLDivElement>(null)
  const pole = React.useRef<HTMLInputElement>(null)
  const [linia, setLinia] = React.useState("")

  // Nowy tekst: przewiń na dół. Program czeka: ustaw kursor w polu.
  React.useEffect(() => {
    const el = przewijany.current
    if (el) el.scrollTop = el.scrollHeight
  }, [kawalki, czeka])
  React.useEffect(() => {
    if (czeka) pole.current?.focus({ preventScroll: true })
  }, [czeka])

  return (
    <div
      ref={przewijany}
      role="log"
      aria-label="Konsola programu"
      aria-live="polite"
      onClick={() => czeka && pole.current?.focus()}
      className="max-h-80 min-h-24 overflow-y-auto bg-konsola px-4 py-3 font-mono text-[0.8125rem]/6 break-words whitespace-pre-wrap text-konsola-tekst"
    >
      {kawalki.length === 0 && !czeka ? (
        <span className="text-konsola-info">{pusta}</span>
      ) : null}
      {kawalki.map((k, i) => (
        <span key={i} className={KOLOR_KAWALKA[k.rodzaj]}>
          {k.tekst}
        </span>
      ))}
      {czeka ? (
        <input
          ref={pole}
          value={linia}
          onChange={(e) => setLinia(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault()
              onWpisz(linia)
              setLinia("")
            }
          }}
          aria-label="Dane dla programu (zatwierdź Enterem)"
          enterKeyHint="send"
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          className="inline-block w-[min(100%,24ch)] border-b border-dashed border-konsola-wejscie/60 bg-transparent text-konsola-wejscie caret-konsola-wejscie outline-none"
        />
      ) : null}
    </div>
  )
}

/* ---------- Lista błędów kompilacji ---------- */

function Diagnozy({
  diagnozy,
  surowe,
  onLinia,
}: {
  diagnozy: Diagnoza[]
  surowe: string
  onLinia: (linia: number) => void
}) {
  const bledy = diagnozy.filter((d) => d.rodzaj === "blad")
  const lista = bledy.length ? bledy : diagnozy
  const ostrzezenia = bledy.length ? diagnozy.length - bledy.length : 0
  if (lista.length === 0) {
    return surowe ? (
      <pre className="overflow-x-auto px-4 py-3 font-mono text-xs whitespace-pre-wrap">
        {surowe}
      </pre>
    ) : null
  }
  return (
    <ul className="flex flex-col divide-y">
      {lista.slice(0, 5).map((d, i) => (
        <li key={i} className="flex flex-col gap-1.5 px-4 py-3">
          <p className="flex flex-wrap items-baseline gap-x-2 gap-y-1 text-sm">
            {d.linia > 0 ? (
              <button
                type="button"
                onClick={() => onLinia(d.linia)}
                className={cn(
                  "font-mono text-xs font-semibold underline-offset-2 hover:underline",
                  d.rodzaj === "blad" ? "text-destructive" : "text-amber-ink"
                )}
              >
                linia {d.linia}
              </button>
            ) : null}
            <span className="font-medium">
              {d.podpowiedz ? (
                <PodpowiedzTekst tekst={d.podpowiedz} />
              ) : (
                "Kompilator zgłasza problem (opis po angielsku poniżej)."
              )}
            </span>
          </p>
          <p className="font-mono text-xs text-muted-foreground" lang="en">
            {d.komunikat}
          </p>
          {d.fragment ? (
            <pre className="overflow-x-auto bg-muted/60 px-2 py-1.5 font-mono text-xs leading-5">
              {d.fragment}
            </pre>
          ) : null}
        </li>
      ))}
      {lista.length > 5 ? (
        <li className="px-4 py-2 text-xs text-muted-foreground">
          …i {lista.length - 5} kolejnych. Popraw najpierw pierwszy błąd:
          następne często są jego skutkiem.
        </li>
      ) : null}
      {ostrzezenia > 0 ? (
        <li className="px-4 py-2 text-xs text-muted-foreground">
          Do tego ostrzeżenia: {ostrzezenia}. Zobaczysz je, gdy błędy znikną.
        </li>
      ) : null}
    </ul>
  )
}

/** Podpowiedź z fragmentami kodu w `odwróconych apostrofach`. */
function PodpowiedzTekst({ tekst }: { tekst: string }) {
  const czesci = tekst.split(/(`[^`]+`)/g)
  return (
    <>
      {czesci.map((c, i) =>
        c.startsWith("`") && c.endsWith("`") ? (
          <code key={i} className="bg-muted px-1 font-mono text-[0.8125rem]">
            {c.slice(1, -1)}
          </code>
        ) : (
          <React.Fragment key={i}>{c}</React.Fragment>
        )
      )}
    </>
  )
}

/* ---------- Wyniki testów ---------- */

type WynikSprawdzenia =
  | { faza: "brak" }
  | { faza: "trwa"; ktory: number }
  | { faza: "kompilacja" }
  | {
      faza: "wynik"
      ok: boolean
      braki: string[]
      wyniki: { test: Test; r: WynikTestu; ok: boolean }[]
    }

function Wyjscie({ tekst, etykieta }: { tekst: string; etykieta: string }) {
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <span className="font-mono text-[0.6875rem] tracking-wide text-muted-foreground uppercase">
        {etykieta}
      </span>
      <pre className="max-h-48 overflow-auto bg-konsola px-3 py-2 font-mono text-xs/5 whitespace-pre-wrap text-konsola-tekst">
        {tekst || <span className="text-konsola-info italic">(nic)</span>}
      </pre>
    </div>
  )
}

function WynikiTestow({
  s,
}: {
  s: Extract<WynikSprawdzenia, { faza: "wynik" }>
}) {
  const zaliczone = s.wyniki.filter((w) => w.ok).length
  return (
    <div className="flex flex-col gap-3 px-4 py-3">
      <p
        className={cn(
          "flex items-center gap-2 text-sm font-semibold",
          s.ok ? "text-signal-ink" : "text-foreground"
        )}
      >
        {s.ok ? (
          <SealCheckIcon className="size-5" weight="fill" />
        ) : (
          <XCircleIcon className="size-5 text-destructive" weight="fill" />
        )}
        {s.ok
          ? "Zaliczone! Wszystkie testy przeszły."
          : `Testy: ${zaliczone} z ${s.wyniki.length} zaliczonych.`}
      </p>
      {s.braki.length ? (
        <ul className="flex flex-col gap-1 text-sm">
          {s.braki.map((b) => (
            <li key={b} className="flex items-start gap-2">
              <WarningIcon className="mt-0.5 size-4 shrink-0 text-amber-ink" />
              {b}
            </li>
          ))}
        </ul>
      ) : null}
      <ol className="flex flex-col gap-2">
        {s.wyniki.map(({ test, r, ok }, i) => {
          const blad = opisBledu(r.wynik)
          const oczekiwane = Array.isArray(test.oczekiwane)
            ? test.oczekiwane.join("\n…\n")
            : test.oczekiwane
          return (
            <li key={i} className="border">
              <p className="flex items-center gap-2 px-3 py-2 text-sm">
                {ok ? (
                  <CheckCircleIcon
                    className="size-4 shrink-0 text-signal-ink"
                    weight="fill"
                  />
                ) : (
                  <XCircleIcon
                    className="size-4 shrink-0 text-destructive"
                    weight="fill"
                  />
                )}
                <span className="font-medium">
                  Test {i + 1}
                  {test.opis ? `: ${test.opis}` : ""}
                </span>
                {test.wejscie ? (
                  <span className="ml-auto truncate font-mono text-xs text-muted-foreground">
                    wejście: {test.wejscie.trim().replace(/\n/g, " ⏎ ")}
                  </span>
                ) : null}
              </p>
              {!ok ? (
                <div className="flex flex-col gap-2 border-t px-3 py-2.5">
                  {blad && r.wynik.typ !== "koniec" ? (
                    <p className="text-sm text-destructive">{blad}</p>
                  ) : null}
                  {test.nieOczekiwane?.length ? (
                    <p className="text-sm">
                      Nie powinno się pojawić:{" "}
                      {test.nieOczekiwane.map((f, j) => (
                        <code
                          key={j}
                          className="mr-1.5 bg-muted px-1 font-mono text-xs"
                        >
                          {f}
                        </code>
                      ))}
                    </p>
                  ) : null}
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Wyjscie
                      etykieta={
                        (test.tryb ?? "zawiera") === "zawiera"
                          ? "Oczekiwany fragment"
                          : test.tryb === "regex"
                            ? "Oczekiwany wzorzec"
                            : "Oczekiwane wyjście"
                      }
                      tekst={oczekiwane}
                    />
                    <Wyjscie
                      etykieta="Twój program wypisał"
                      tekst={normalizuj(
                        r.wyjscie + (r.bledy ? "\n" + r.bledy : "")
                      )}
                    />
                  </div>
                </div>
              ) : null}
            </li>
          )
        })}
      </ol>
    </div>
  )
}

/* ---------- Edytor ---------- */

export type EdytorCppProps = {
  /** Unikalny identyfikator: pod nim zapisuje się kod studenta. */
  id: string
  /** Kod startowy. */
  kod: string
  /** Nazwa pliku na pasku, np. „karta-postaci.cpp”. */
  nazwaPliku?: string
  tylkoDoOdczytu?: boolean
  /** Testy: pojawia się przycisk „Sprawdź”. */
  testy?: Test[]
  wymagania?: Wymagania
  onSprawdzono?: (zaliczone: boolean) => void
  onZmianaKodu?: (kod: string) => void
  /** Tekst w pustej konsoli. */
  podpowiedzKonsoli?: string
  className?: string
}

const kluczKodu = (id: string) => `kurs:cpp:${id}`

/**
 * Edytor C++ z kompilatorem w przeglądarce: Uruchom, interaktywne `cin`,
 * błędy kompilacji z polskimi podpowiedziami i (opcjonalnie) testy.
 */
export function EdytorCpp({
  id,
  kod: kodStartowy,
  nazwaPliku = "program.cpp",
  tylkoDoOdczytu = false,
  testy,
  wymagania,
  onSprawdzono,
  onZmianaKodu,
  podpowiedzKonsoli,
  className,
}: EdytorCppProps) {
  const korzen = React.useRef<HTMLElement>(null)
  const edytor = React.useRef<EdytorKoduRef>(null)
  const sesja = React.useRef<SesjaInteraktywna | null>(null)
  const [kod, setKod] = React.useState(kodStartowy)
  const [kawalki, setKawalki] = React.useState<Kawalek[]>([])
  const [faza, setFaza] = React.useState<"spoczynek" | "kompiluje" | StanSesji>(
    "spoczynek"
  )
  const [diagnozy, setDiagnozy] = React.useState<Diagnoza[]>([])
  const [bladKompilacji, setBladKompilacji] = React.useState<string | null>(
    null
  )
  const [sprawdzenie, setSprawdzenie] = React.useState<WynikSprawdzenia>({
    faza: "brak",
  })
  const [skopiowano, setSkopiowano] = React.useState<"" | "kod" | "gdb">("")
  usePrzygotujGdyWidoczny(korzen)

  // Zapisany kod studenta wczytujemy po zamontowaniu (bez błędu hydratacji).
  React.useEffect(() => {
    if (tylkoDoOdczytu) return
    try {
      const zapisany = window.localStorage.getItem(kluczKodu(id))
      if (zapisany !== null && zapisany !== kodStartowy) {
        edytor.current?.ustawKod(zapisany)
      }
    } catch {
      // Brak dostępu do localStorage: zostaje kod startowy.
    }
  }, [id, kodStartowy, tylkoDoOdczytu])

  // Zapis z opóźnieniem, żeby nie pisać przy każdym klawiszu.
  React.useEffect(() => {
    if (tylkoDoOdczytu) return
    const t = window.setTimeout(() => {
      try {
        if (kod === kodStartowy) window.localStorage.removeItem(kluczKodu(id))
        else window.localStorage.setItem(kluczKodu(id), kod)
      } catch {
        // Prywatne okno: kod żyje do odświeżenia strony.
      }
    }, 400)
    return () => window.clearTimeout(t)
  }, [kod, id, kodStartowy, tylkoDoOdczytu])

  React.useEffect(() => () => sesja.current?.zatrzymaj(), [])

  React.useEffect(() => {
    if (!skopiowano) return
    const t = window.setTimeout(() => setSkopiowano(""), 2200)
    return () => window.clearTimeout(t)
  }, [skopiowano])

  const zmiana = (nowy: string) => {
    setKod(nowy)
    onZmianaKodu?.(nowy)
  }

  const dziala = faza === "kompiluje" || faza === "dziala" || faza === "czeka"

  const naKoniec = React.useCallback((wynik?: WynikPrzebiegu) => {
    if (!wynik) return
    const opis = opisBledu(wynik)
    setKawalki((k) => {
      const bezNowejLinii =
        k.length > 0 && !k[k.length - 1].tekst.endsWith("\n")
      const prefiks = bezNowejLinii ? "\n" : ""
      if (
        opis &&
        wynik.typ !== "zatrzymany" &&
        !(wynik.typ === "koniec" && wynik.kod === 0)
      ) {
        return dopisz(k, { rodzaj: "blad", tekst: `${prefiks}${opis}\n` })
      }
      return dopisz(k, {
        rodzaj: "info",
        tekst: `${prefiks}${wynik.typ === "zatrzymany" ? "[program zatrzymany]" : "[koniec programu]"}\n`,
      })
    })
  }, [])

  const uruchom = async () => {
    if (dziala) return
    sesja.current?.zatrzymaj()
    setKawalki([])
    setDiagnozy([])
    setBladKompilacji(null)
    setFaza("kompiluje")
    let w
    try {
      w = await kompiluj(kod)
    } catch (e) {
      setFaza("spoczynek")
      setBladKompilacji(
        `Kompilator nie jest dostępny (${e instanceof Error ? e.message : String(e)}). Sprawdź internet albo uruchom kod w OnlineGDB.`
      )
      return
    }
    setDiagnozy(w.diagnozy)
    if (!w.ok) {
      setFaza("spoczynek")
      setBladKompilacji(w.surowe)
      return
    }
    const s = new SesjaInteraktywna(w.modul, {
      wyjscie: (strumien, tekst) =>
        setKawalki((k) =>
          dopisz(k, { rodzaj: strumien === 1 ? "out" : "err", tekst })
        ),
      stan: (st, wynik) => {
        setFaza(st)
        if (st === "koniec") naKoniec(wynik)
      },
    })
    sesja.current = s
    s.start()
  }

  const zatrzymaj = () => {
    sesja.current?.zatrzymaj()
    if (faza === "kompiluje") setFaza("spoczynek")
  }

  const wpisz = (linia: string) => {
    setKawalki((k) => dopisz(k, { rodzaj: "in", tekst: linia + "\n" }))
    sesja.current?.podaj(linia)
  }

  const sprawdz = async () => {
    if (!testy?.length || sprawdzenie.faza === "trwa") return
    setSprawdzenie({ faza: "trwa", ktory: 0 })
    setBladKompilacji(null)
    const braki = sprawdzWymagania(kod, wymagania)
    let w
    try {
      w = await kompiluj(kod)
    } catch (e) {
      setSprawdzenie({ faza: "brak" })
      setBladKompilacji(
        `Kompilator nie jest dostępny (${e instanceof Error ? e.message : String(e)}).`
      )
      return
    }
    setDiagnozy(w.diagnozy)
    if (!w.ok) {
      setBladKompilacji(w.surowe)
      setSprawdzenie({ faza: "kompilacja" })
      onSprawdzono?.(false)
      return
    }
    const wyniki: { test: Test; r: WynikTestu; ok: boolean }[] = []
    for (const [i, test] of testy.entries()) {
      setSprawdzenie({ faza: "trwa", ktory: i + 1 })
      const r = await uruchomZWejsciem(w.modul, test.wejscie ?? "")
      wyniki.push({
        test,
        r,
        ok: r.wynik.typ === "koniec" && testZaliczony(test, r.wyjscie),
      })
    }
    const ok = braki.length === 0 && wyniki.every((x) => x.ok)
    setSprawdzenie({ faza: "wynik", ok, braki, wyniki })
    onSprawdzono?.(ok)
  }

  const kopiuj = async (tryb: "kod" | "gdb") => {
    try {
      await navigator.clipboard.writeText(kod)
      setSkopiowano(tryb)
    } catch {
      setSkopiowano("")
    }
    if (tryb === "gdb") window.open(ONLINE_GDB, "_blank", "noopener")
  }

  const przywroc = () => {
    edytor.current?.ustawKod(kodStartowy)
    setDiagnozy([])
    setBladKompilacji(null)
    setSprawdzenie({ faza: "brak" })
  }

  const zmieniony = !tylkoDoOdczytu && kod !== kodStartowy
  const bledyKompilacji = bladKompilacji !== null

  return (
    <section
      ref={korzen}
      aria-label={`Edytor C++: ${nazwaPliku}`}
      className={cn(
        "not-prose my-8 border bg-card text-card-foreground",
        className
      )}
    >
      <header className="flex min-h-11 flex-wrap items-center gap-x-3 gap-y-1 border-b bg-muted/60 py-1 pr-1.5 pl-3">
        <span className="flex items-center gap-1.5" aria-hidden>
          <span className="size-2 bg-chart-3" />
          <span className="font-mono text-[0.6875rem] font-medium tracking-widest text-muted-foreground uppercase">
            C++
          </span>
        </span>
        <h3 className="min-w-0 flex-1 truncate font-mono text-[0.8125rem] font-semibold">
          {nazwaPliku}
          {zmieniony ? (
            <span className="ml-2 font-normal text-muted-foreground">
              · zmieniony
            </span>
          ) : null}
        </h3>
        <div className="flex items-center gap-0.5">
          {!tylkoDoOdczytu ? (
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={przywroc}
              disabled={!zmieniony}
              aria-label="Przywróć kod startowy"
              title="Przywróć kod startowy (Ctrl+Z cofa)"
            >
              <ArrowCounterClockwiseIcon />
            </Button>
          ) : null}
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => kopiuj("kod")}
            aria-label={skopiowano === "kod" ? "Skopiowano" : "Kopiuj kod"}
            title="Kopiuj kod"
          >
            {skopiowano === "kod" ? <CheckIcon /> : <CopyIcon />}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => kopiuj("gdb")}
            title="Kopiuje kod i otwiera OnlineGDB. Tam wklej go Ctrl+V."
          >
            <ArrowSquareOutIcon data-icon="inline-start" />
            {skopiowano === "gdb" ? "Skopiowano, wklej" : "OnlineGDB"}
          </Button>
        </div>
      </header>

      <EdytorKodu
        ref={edytor}
        kod={kodStartowy}
        onZmiana={zmiana}
        onUruchom={uruchom}
        tylkoDoOdczytu={tylkoDoOdczytu}
        diagnozy={diagnozy}
        etykieta={`Kod programu ${nazwaPliku}`}
      />

      <div className="flex flex-wrap items-center gap-2 border-t px-3 py-2">
        {dziala ? (
          <Button variant="outline" size="sm" onClick={zatrzymaj}>
            <StopIcon data-icon="inline-start" weight="fill" />
            Stop
          </Button>
        ) : (
          <Button
            size="sm"
            variant={testy?.length ? "outline" : "default"}
            onClick={uruchom}
            title="Uruchom (Ctrl+Enter)"
          >
            <PlayIcon data-icon="inline-start" weight="fill" />
            Uruchom
          </Button>
        )}
        {testy?.length ? (
          <Button
            size="sm"
            onClick={sprawdz}
            disabled={sprawdzenie.faza === "trwa" || dziala}
          >
            {sprawdzenie.faza === "trwa" ? (
              <CircleNotchIcon
                data-icon="inline-start"
                className="animate-spin"
              />
            ) : (
              <CheckCircleIcon data-icon="inline-start" weight="fill" />
            )}
            {sprawdzenie.faza === "trwa"
              ? sprawdzenie.ktory > 0
                ? `Test ${sprawdzenie.ktory} z ${testy.length}…`
                : "Kompiluję…"
              : "Sprawdź"}
          </Button>
        ) : null}
        <span className="ml-auto flex min-w-0 items-center">
          {faza === "kompiluje" ? (
            <span className="flex items-center gap-1.5 font-mono text-[0.6875rem] text-muted-foreground">
              <CircleNotchIcon className="size-3.5 animate-spin" />
              kompiluję…
            </span>
          ) : faza === "czeka" ? (
            <span className="font-mono text-[0.6875rem] text-signal-ink">
              program czeka na dane: wpisz i naciśnij Enter
            </span>
          ) : (
            <StatusKompilatora />
          )}
        </span>
      </div>

      {bledyKompilacji ? (
        <div className="border-t bg-destructive/5" role="alert">
          <p className="flex items-center gap-2 px-4 pt-3 text-sm font-semibold text-destructive">
            <XCircleIcon className="size-4" weight="fill" />
            Program się nie skompilował
          </p>
          <Diagnozy
            diagnozy={diagnozy}
            surowe={bladKompilacji ?? ""}
            onLinia={(n) => edytor.current?.pokazLinie(n)}
          />
        </div>
      ) : null}

      {!bledyKompilacji && diagnozy.length > 0 && faza !== "kompiluje" ? (
        <details className="group border-t bg-amber-soft/60">
          <summary className="flex cursor-pointer items-center gap-2 px-4 py-2 text-sm font-medium text-amber-ink">
            <WarningIcon className="size-4" />
            Ostrzeżenia kompilatora: {diagnozy.length}. Program działa, ale
            warto je przeczytać.
          </summary>
          <Diagnozy
            diagnozy={diagnozy}
            surowe=""
            onLinia={(n) => edytor.current?.pokazLinie(n)}
          />
        </details>
      ) : null}

      <div className="border-t">
        <Konsola
          kawalki={kawalki}
          czeka={faza === "czeka"}
          onWpisz={wpisz}
          pusta={
            podpowiedzKonsoli ??
            "Tu pojawi się to, co wypisze program. Kliknij „Uruchom” albo naciśnij Ctrl+Enter."
          }
        />
      </div>

      {sprawdzenie.faza === "wynik" ? (
        <div className="border-t" aria-live="polite">
          <WynikiTestow s={sprawdzenie} />
        </div>
      ) : null}
    </section>
  )
}
