import * as React from "react"

import { nazwaPliku, wczytajProgram, wczytajRozwiazanie } from "@/lib/cpp/pliki"
import type { Test, Wymagania } from "@/lib/cpp/sprawdzanie"

import {
  CwiczenieKlient,
  JakMyslec,
  Podpowiedz,
  PrzewidzKlient,
  ZnajdzBladKlient,
  type TypCwiczenia,
} from "./cwiczenia"
import { EdytorCpp } from "./edytor-cpp"

/**
 * Klocki C++ do MDX. Kod wczytujemy z plików `.cpp` przy budowaniu strony
 * (komponenty serwerowe), a interakcję robią komponenty klienckie.
 */

/** „Dlaczego to działa”: pokazuje się razem z rozwiązaniem albo po sprawdzeniu. */
export function Dlaczego({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}

/** Wyjmuje z dzieci blok <Dlaczego>, żeby pokazać go w innym miejscu. */
function rozdziel(children: React.ReactNode) {
  let dlaczego: React.ReactNode = null
  const reszta: React.ReactNode[] = []
  React.Children.forEach(children, (dziecko) => {
    if (
      React.isValidElement<{ children?: React.ReactNode }>(dziecko) &&
      dziecko.type === Dlaczego
    ) {
      dlaczego = dziecko.props.children
    } else {
      reszta.push(dziecko)
    }
  })
  return { dlaczego, tresc: reszta.length ? reszta : null }
}

/**
 * Program do uruchomienia i zabawy (bez testów).
 *
 * @example <Program plik="lekcja-2/ekran-tytulowy" />
 */
export async function Program({
  plik,
  podpowiedzKonsoli,
}: {
  plik: string
  podpowiedzKonsoli?: string
}) {
  const kod = await wczytajProgram(plik)
  return (
    <EdytorCpp
      id={plik}
      kod={kod}
      nazwaPliku={nazwaPliku(plik)}
      podpowiedzKonsoli={podpowiedzKonsoli}
    />
  )
}

/**
 * Ćwiczenie z edytorem i automatycznym sprawdzaniem.
 *
 * @example
 * <Cwiczenie plik="lekcja-2/lup" typ="napisz" poziom={2}
 *   testy={[{ wejscie: "17\n5\n", oczekiwane: "Reszta: 2" }]}>
 *   Treść zadania…
 *   <Podpowiedz>…</Podpowiedz>
 *   <Dlaczego>…</Dlaczego>
 * </Cwiczenie>
 */
export async function Cwiczenie({
  plik,
  typ = "napisz",
  poziom,
  tytul,
  testy,
  wymagania,
  children,
}: {
  plik: string
  typ?: Exclude<TypCwiczenia, "przewidz" | "znajdz-blad">
  poziom?: number
  tytul?: string
  testy: Test[]
  wymagania?: Wymagania
  children?: React.ReactNode
}) {
  const [kod, rozwiazanie] = await Promise.all([
    wczytajProgram(plik),
    wczytajRozwiazanie(plik),
  ])
  const { dlaczego, tresc } = rozdziel(children)
  return (
    <CwiczenieKlient
      id={plik}
      typ={typ}
      poziom={poziom}
      tytul={tytul}
      kod={kod}
      nazwaPliku={nazwaPliku(plik)}
      rozwiazanie={rozwiazanie}
      testy={testy}
      wymagania={wymagania}
      dlaczego={dlaczego}
    >
      {tresc}
    </CwiczenieKlient>
  )
}

/**
 * Przewidź, co wypisze program. `wynik` to prawdziwe wyjście programu
 * (skrypt `npm run sprawdz-cpp` pilnuje, żeby się zgadzało).
 */
export async function Przewidz({
  plik,
  wynik,
  wejscie,
  poziom,
  tytul,
  children,
}: {
  plik: string
  wynik: string
  wejscie?: string
  poziom?: number
  tytul?: string
  children?: React.ReactNode
}) {
  const kod = await wczytajProgram(plik)
  const { dlaczego, tresc } = rozdziel(children)
  return (
    <PrzewidzKlient
      id={plik}
      kod={kod}
      nazwaPliku={nazwaPliku(plik)}
      wynik={wynik}
      wejscie={wejscie}
      poziom={poziom}
      tytul={tytul}
      dlaczego={dlaczego}
    >
      {tresc}
    </PrzewidzKlient>
  )
}

/** Znajdź błąd: najpierw wskaż linię, potem popraw kod tak, żeby przeszedł testy. */
export async function ZnajdzBlad({
  plik,
  zlaLinia,
  wyjasnienie,
  testy,
  wymagania,
  poziom,
  tytul,
  children,
}: {
  plik: string
  zlaLinia: number | number[]
  wyjasnienie: string
  testy: Test[]
  wymagania?: Wymagania
  poziom?: number
  tytul?: string
  children?: React.ReactNode
}) {
  const [kod, rozwiazanie] = await Promise.all([
    wczytajProgram(plik),
    wczytajRozwiazanie(plik),
  ])
  const { dlaczego, tresc } = rozdziel(children)
  return (
    <ZnajdzBladKlient
      id={plik}
      kod={kod}
      nazwaPliku={nazwaPliku(plik)}
      zlaLinia={zlaLinia}
      wyjasnienie={wyjasnienie}
      rozwiazanie={rozwiazanie}
      testy={testy}
      wymagania={wymagania}
      poziom={poziom}
      tytul={tytul}
      dlaczego={dlaczego}
    >
      {tresc}
    </ZnajdzBladKlient>
  )
}

export { JakMyslec, Podpowiedz }
