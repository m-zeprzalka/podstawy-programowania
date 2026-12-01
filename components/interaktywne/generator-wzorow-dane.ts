/**
 * Dane do laboratorium „Generator wzorów”: zagnieżdżone pętle for
 * rysują wzór ze znaków. `wzor()` zwraca kod C++ (wnętrze main) z bieżącymi
 * liczbami i listę zdarzeń: każde `cout` po kolei, z wartościami i oraz j.
 * Tekst ze zdarzeń musi być dokładnie tym, co wypisze program
 * (sprawdzone w g++ dla wszystkich rozmiarów i znaków).
 */

export type Ksztalt =
  "prostokat" | "schodki" | "choinka" | "ramka" | "przekatna"

export type Znak = "#" | "*" | "@"

export const ZNAKI: readonly Znak[] = ["#", "*", "@"]

export const WYSOKOSC = { min: 1, max: 8 } as const
export const SZEROKOSC = { min: 1, max: 12 } as const

export const KSZTALTY: readonly {
  id: Ksztalt
  nazwa: string
  /** Czy wzór ma osobną szerokość (inaczej zależy od wysokości). */
  zSzerokoscia: boolean
  /** Jedno krótkie zdanie o tym, jak działa wzór. */
  opis: string
}[] = [
  {
    id: "prostokat",
    nazwa: "Prostokąt",
    zSzerokoscia: true,
    opis: "Pętla zewnętrzna (i) rysuje wiersze, wewnętrzna (j) znaki w wierszu.",
  },
  {
    id: "schodki",
    nazwa: "Schodki",
    zSzerokoscia: false,
    opis: "Wewnętrzna pętla działa, dopóki j <= i, więc każdy wiersz jest o jeden znak dłuższy.",
  },
  {
    id: "choinka",
    nazwa: "Choinka",
    zSzerokoscia: false,
    opis: "W każdym wierszu najpierw pętla ze spacjami, potem pętla ze znakami.",
  },
  {
    id: "ramka",
    nazwa: "Ramka",
    zSzerokoscia: true,
    opis: "Znak tylko na brzegu: w pierwszym i ostatnim wierszu oraz w pierwszej i ostatniej kolumnie.",
  },
  {
    id: "przekatna",
    nazwa: "Przekątna",
    zSzerokoscia: false,
    opis: "Znak tylko tam, gdzie i == j. To pomysł macierzy jednostkowej: jedynki na przekątnej, zera poza nią.",
  },
]

/** Jedno wywołanie `cout` w trakcie rysowania. */
export type Zdarzenie = {
  i: number
  /** j z pętli wewnętrznej; przy `endl` brak. */
  j?: number
  /** Wypisany znak albo "\n". */
  tekst: string
  /** Kolumna na ekranie; przy `endl` brak. */
  kolumna?: number
  /** Linia kodu z tym `cout` (od 0). */
  linia: number
  /** Linie, w których środku jest program (pętle, if/else). */
  kontekst: number[]
}

export type Wzor = {
  kod: string[]
  zdarzenia: Zdarzenie[]
  wiersze: number
  kolumny: number
}

const PRELUDIUM = [
  "#include <iostream>",
  "using namespace std;",
  "",
  "int main()",
  "{",
]

/** Pełny program (do skopiowania i do testów w g++). */
export function pelnyProgram(kod: string[]) {
  return [
    ...PRELUDIUM,
    ...kod.map((l) => (l ? `    ${l}` : l)),
    "    return 0;",
    "}",
  ]
}

/**
 * Kod wzoru (wnętrze main) i zdarzenia. Pętle w JS odwzorowują pętle
 * z kodu C++ jeden do jednego.
 */
export function wzor(k: Ksztalt, h: number, w: number, z: Znak): Wzor {
  const zSzerokoscia = KSZTALTY.find((x) => x.id === k)?.zSzerokoscia ?? false
  const kod: string[] = []
  const dodaj = (tekst: string) => kod.push(tekst) - 1
  const zdarzenia: Zdarzenie[] = []

  dodaj(`int wysokosc = ${h};`)
  if (zSzerokoscia) dodaj(`int szerokosc = ${w};`)
  dodaj("")
  const zewn = dodaj("for (int i = 0; i < wysokosc; i++)")
  dodaj("{")

  /** Pętla wewnętrzna z jednym `cout` w środku. */
  const prosta = (naglowek: string) => {
    const wewn = dodaj(`    for (int j = 0; ${naglowek}; j++)`)
    dodaj("    {")
    const linia = dodaj(`        cout << '${z}';`)
    dodaj("    }")
    return { wewn, linia }
  }

  /** Pętla wewnętrzna z if/else: `warunek` ? znak : `inny`. */
  const zIf = (naglowek: string, warunek: string, inny: string) => {
    const wewn = dodaj(`    for (int j = 0; ${naglowek}; j++)`)
    dodaj("    {")
    const lIf = dodaj(`        if (${warunek})`)
    dodaj("        {")
    const tak = dodaj(`            cout << '${z}';`)
    dodaj("        }")
    const lElse = dodaj("        else")
    dodaj("        {")
    const nie = dodaj(`            cout << '${inny}';`)
    dodaj("        }")
    dodaj("    }")
    return { wewn, lIf, tak, lElse, nie }
  }

  let kolumny = w
  let endl: number

  switch (k) {
    case "prostokat": {
      const p = prosta("j < szerokosc")
      endl = dodaj("    cout << endl;")
      for (let i = 0; i < h; i++) {
        for (let j = 0; j < w; j++)
          zdarzenia.push({
            i,
            j,
            tekst: z,
            kolumna: j,
            linia: p.linia,
            kontekst: [zewn, p.wewn],
          })
        zdarzenia.push({ i, tekst: "\n", linia: endl, kontekst: [zewn] })
      }
      break
    }
    case "schodki": {
      const p = prosta("j <= i")
      endl = dodaj("    cout << endl;")
      kolumny = h
      for (let i = 0; i < h; i++) {
        for (let j = 0; j <= i; j++)
          zdarzenia.push({
            i,
            j,
            tekst: z,
            kolumna: j,
            linia: p.linia,
            kontekst: [zewn, p.wewn],
          })
        zdarzenia.push({ i, tekst: "\n", linia: endl, kontekst: [zewn] })
      }
      break
    }
    case "choinka": {
      const wewn1 = dodaj("    for (int j = 0; j < wysokosc - i - 1; j++)")
      dodaj("    {")
      const spacja = dodaj("        cout << ' ';")
      dodaj("    }")
      const p = prosta("j < 2 * i + 1")
      endl = dodaj("    cout << endl;")
      kolumny = 2 * h - 1
      for (let i = 0; i < h; i++) {
        let kolumna = 0
        for (let j = 0; j < h - i - 1; j++)
          zdarzenia.push({
            i,
            j,
            tekst: " ",
            kolumna: kolumna++,
            linia: spacja,
            kontekst: [zewn, wewn1],
          })
        for (let j = 0; j < 2 * i + 1; j++)
          zdarzenia.push({
            i,
            j,
            tekst: z,
            kolumna: kolumna++,
            linia: p.linia,
            kontekst: [zewn, p.wewn],
          })
        zdarzenia.push({ i, tekst: "\n", linia: endl, kontekst: [zewn] })
      }
      break
    }
    case "ramka": {
      const p = zIf(
        "j < szerokosc",
        "i == 0 || i == wysokosc - 1 || j == 0 || j == szerokosc - 1",
        " "
      )
      endl = dodaj("    cout << endl;")
      for (let i = 0; i < h; i++) {
        for (let j = 0; j < w; j++) {
          const brzeg = i === 0 || i === h - 1 || j === 0 || j === w - 1
          zdarzenia.push({
            i,
            j,
            tekst: brzeg ? z : " ",
            kolumna: j,
            linia: brzeg ? p.tak : p.nie,
            kontekst: [zewn, p.wewn, brzeg ? p.lIf : p.lElse],
          })
        }
        zdarzenia.push({ i, tekst: "\n", linia: endl, kontekst: [zewn] })
      }
      break
    }
    case "przekatna": {
      const p = zIf("j < wysokosc", "i == j", ".")
      endl = dodaj("    cout << endl;")
      kolumny = h
      for (let i = 0; i < h; i++) {
        for (let j = 0; j < h; j++) {
          const naPrzekatnej = i === j
          zdarzenia.push({
            i,
            j,
            tekst: naPrzekatnej ? z : ".",
            kolumna: j,
            linia: naPrzekatnej ? p.tak : p.nie,
            kontekst: [zewn, p.wewn, naPrzekatnej ? p.lIf : p.lElse],
          })
        }
        zdarzenia.push({ i, tekst: "\n", linia: endl, kontekst: [zewn] })
      }
      break
    }
  }
  dodaj("}")
  return { kod, zdarzenia, wiersze: h, kolumny }
}

/** Tekst, który program wypisze (wszystkie zdarzenia po kolei). */
export function wyjscie(zdarzenia: readonly Zdarzenie[]) {
  return zdarzenia.map((d) => d.tekst).join("")
}
