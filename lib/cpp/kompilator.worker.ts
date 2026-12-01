/**
 * Wątek kompilatora: Clang/LLD skompilowany do WebAssembly (pakiet @yowasp/clang).
 *
 * Kompilator (ok. 21 MB po kompresji) pobieramy z CDN jsDelivr, a gdy ten nie
 * działa, z unpkg. Pliki trafiają do Cache Storage, więc kolejne wejścia na
 * stronę nie pobierają ich ponownie.
 */

import type { DoKompilatora, OdKompilatora } from "./protokol"

type Kontekst = {
  postMessage(wiadomosc: OdKompilatora, transfer?: Transferable[]): void
  onmessage: ((e: MessageEvent<DoKompilatora>) => void) | null
}
const ctx = self as unknown as Kontekst

const WERSJA_CLANG = "22.0.0-git20695-13"
const CDN = [
  `https://cdn.jsdelivr.net/npm/@yowasp/clang@${WERSJA_CLANG}/gen/bundle.js`,
  `https://unpkg.com/@yowasp/clang@${WERSJA_CLANG}/gen/bundle.js`,
]
const PAMIEC_PODRECZNA = `clang-${WERSJA_CLANG}`

/** Flagi jak w poleceniu: C++17, bez optymalizacji, wszystkie ważne ostrzeżenia. */
const FLAGI = [
  "-std=c++17",
  "-O0",
  "-Wall",
  // bool zyje = "true"; → ostrzeżenie o zamianie napisu na bool
  "-Wstring-conversion",
  // Tablice o rozmiarze ze zmiennej (np. int t[n];) działają jak w Dev-C++.
  "-Wno-vla-cxx-extension",
  "-fno-exceptions",
]

type Wynik = Record<string, unknown>
type Clang = {
  runClang(
    args: string[] | null,
    files?: Record<string, unknown>,
    options?: {
      stdout?: ((b: Uint8Array | null) => void) | null
      stderr?: ((b: Uint8Array | null) => void) | null
      fetchProgress?: (e: { totalLength: number; doneLength: number }) => void
    }
  ): Promise<Wynik | undefined>
  Exit: new (...a: unknown[]) => Error & { code: number }
}

/**
 * Zapamiętuje pliki kompilatora w Cache Storage. Pakiet pobiera je przez
 * `globalThis.fetch`, więc wystarczy podmienić tę funkcję przed importem.
 */
function wlaczPamiecPodreczna() {
  const zwyklyFetch = globalThis.fetch.bind(globalThis)
  globalThis.fetch = async (wejscie, opcje) => {
    const url =
      typeof wejscie === "string"
        ? wejscie
        : wejscie instanceof URL
          ? wejscie.href
          : wejscie.url
    if (!/\.(wasm|tar)$/.test(url)) return zwyklyFetch(wejscie, opcje)
    let pamiec: Cache | null = null
    try {
      pamiec = await caches.open(PAMIEC_PODRECZNA)
      const zapisana = await pamiec.match(url)
      if (zapisana) return zapisana
    } catch {
      pamiec = null
    }
    const odpowiedz = await zwyklyFetch(wejscie, opcje)
    if (pamiec && odpowiedz.ok) {
      // Bez await: pobieranie i zapis idą równolegle, pasek postępu działa na bieżąco.
      // Brak miejsca albo tryb prywatny: po prostu nie zapamiętujemy.
      pamiec.put(url, odpowiedz.clone()).catch(() => {})
    }
    return odpowiedz
  }
}

let clang: Promise<Clang> | null = null
let kolejka: Promise<void> = Promise.resolve()
async function zaladuj(): Promise<Clang> {
  wlaczPamiecPodreczna()
  let ostatniBlad: unknown = null
  for (const url of CDN) {
    try {
      const modul = (await import(/* webpackIgnore: true */ url)) as Clang
      // runClang(null) tylko pobiera i przygotowuje pliki kompilatora.
      await modul.runClang(
        null,
        {},
        {
          fetchProgress: ({ totalLength, doneLength }) =>
            ctx.postMessage({
              typ: "postep",
              gotowe: doneLength,
              razem: totalLength,
            }),
        }
      )
      return modul
    } catch (e) {
      ostatniBlad = e
    }
  }
  throw ostatniBlad
}

async function kompiluj(id: number, kod: string) {
  const c = await clang!
  const komunikaty: string[] = []
  const dekoder = new TextDecoder()
  const zbierz = (b: Uint8Array | null) => {
    if (b) komunikaty.push(dekoder.decode(b, { stream: true }))
  }
  const t0 = performance.now()
  try {
    const pliki = await c.runClang(
      ["clang++", ...FLAGI, "program.cpp", "-o", "program.wasm"],
      { "program.cpp": kod },
      { stdout: zbierz, stderr: zbierz }
    )
    const wasm = pliki?.["program.wasm"]
    if (!(wasm instanceof Uint8Array)) throw new Error("brak pliku programu")
    const kopia = wasm.slice()
    ctx.postMessage(
      {
        typ: "wynik",
        id,
        ok: true,
        wasm: kopia,
        komunikaty: komunikaty.join(""),
        czas: performance.now() - t0,
      },
      [kopia.buffer]
    )
  } catch (e) {
    const tekst = komunikaty.join("")
    ctx.postMessage({
      typ: "wynik",
      id,
      ok: false,
      komunikaty:
        tekst ||
        (e instanceof c.Exit
          ? `clang zakończył się kodem ${e.code}`
          : String(e)),
      czas: performance.now() - t0,
    })
  }
}

ctx.onmessage = (e) => {
  const z = e.data
  if (z.typ === "start") {
    if (!clang) {
      clang = zaladuj()
      clang.then(
        () => ctx.postMessage({ typ: "gotowy" }),
        (blad) => {
          clang = null
          ctx.postMessage({ typ: "blad-ladowania", komunikat: String(blad) })
        }
      )
    }
  } else if (z.typ === "kompiluj") {
    if (!clang) {
      ctx.postMessage({
        typ: "wynik",
        id: z.id,
        ok: false,
        komunikaty: "Kompilator nie jest jeszcze gotowy.",
        czas: 0,
      })
      return
    }
    // Kompilacje idą jedna po drugiej.
    kolejka = kolejka.then(() => kompiluj(z.id, z.kod))
  }
}
