/**
 * Dane do laboratorium „Pixel art”: obrazek to tablica 2D liczb od 0 do 3.
 * `kodProgramu()` zwraca pełny program C++, który wypisuje obrazek znakami,
 * a `przeksztalc()` robi to samo co pętle z `kodPrzeksztalcenia()`.
 * Wynik symulacji to dokładnie to, co wypisze program (sprawdzone g++).
 */

export type Wartosc = 0 | 1 | 2 | 3
export type Obrazek = Wartosc[][]

export const WARTOSCI: readonly Wartosc[] = [0, 1, 2, 3]

/** Rozmiar siatki: liczba wierszy i kolumn. */
export const ROZMIAR = { min: 4, max: 10 } as const
export const DOMYSLNY_ROZMIAR = 8

/** Znak, którym program wypisuje wartość (indeks = wartość). */
export const ZNAKI = [".", "#", "o", "*"] as const

export const NAZWY: Record<Wartosc, string> = {
  0: "tło",
  1: "kontur",
  2: "wypełnienie",
  3: "akcent",
}

/** Kolor wypełnienia (wartość 2) zależy od obrazka. */
export type Paleta = "niebieska" | "czerwona" | "zielona"

export type PresetId = "miecz" | "serce" | "slime" | "pusty"

export const PRESETY: readonly {
  id: Exclude<PresetId, "pusty">
  nazwa: string
  paleta: Paleta
  wzor: readonly string[]
}[] = [
  {
    id: "miecz",
    nazwa: "Miecz",
    paleta: "niebieska",
    wzor: [
      "00000011",
      "00000121",
      "00001210",
      "00312100",
      "00031000",
      "00103000",
      "01000000",
      "30000000",
    ],
  },
  {
    id: "serce",
    nazwa: "Serce",
    paleta: "czerwona",
    wzor: [
      "01100110",
      "12211221",
      "12322221",
      "12222221",
      "01222210",
      "00122100",
      "00011000",
      "00000000",
    ],
  },
  {
    id: "slime",
    nazwa: "Slime",
    paleta: "zielona",
    wzor: [
      "00000000",
      "00011000",
      "00122100",
      "01322210",
      "12122121",
      "12222221",
      "12222221",
      "01111110",
    ],
  },
]

const wZakresie = (n: number) =>
  Math.min(ROZMIAR.max, Math.max(ROZMIAR.min, Math.round(n)))

/** Liczba wierszy lub kolumn z MDX: liczba całkowita od 4 do 10. */
export function przygotujRozmiar(n: number | undefined) {
  return n === undefined || !Number.isFinite(n)
    ? DOMYSLNY_ROZMIAR
    : wZakresie(n)
}

export function pustyObrazek(wiersze: number, kolumny: number): Obrazek {
  return Array.from({ length: wiersze }, () => Array<Wartosc>(kolumny).fill(0))
}

/**
 * Gotowy obrazek wyśrodkowany na siatce danego rozmiaru. Na mniejszej
 * siatce rysunek traci dolne i prawe brzegi (góra i lewa strona zostają).
 */
export function obrazekZPresetu(
  id: PresetId,
  wiersze: number,
  kolumny: number
): Obrazek {
  const obr = pustyObrazek(wiersze, kolumny)
  const preset = PRESETY.find((p) => p.id === id)
  if (!preset) return obr
  const zrodlo = preset.wzor.map((r) => [...r].map(Number) as Wartosc[])
  // Ramka wokół niezerowych pikseli, żeby środkować sam rysunek.
  const zajete = zrodlo.flatMap((r, w) =>
    r.flatMap((v, k) => (v ? [[w, k] as const] : []))
  )
  const gora = Math.min(...zajete.map(([w]) => w))
  const dol = Math.max(...zajete.map(([w]) => w))
  const lewo = Math.min(...zajete.map(([, k]) => k))
  const prawo = Math.max(...zajete.map(([, k]) => k))
  const dw = Math.trunc((wiersze - (dol - gora + 1)) / 2) - gora
  const dk = Math.trunc((kolumny - (prawo - lewo + 1)) / 2) - lewo
  zrodlo.forEach((r, w) =>
    r.forEach((v, k) => {
      const nw = w + dw
      const nk = k + dk
      if (nw >= 0 && nw < wiersze && nk >= 0 && nk < kolumny) obr[nw][nk] = v
    })
  )
  return obr
}

/** Nowy rozmiar siatki: piksele zostają na miejscach (od lewego górnego rogu). */
export function zmienRozmiar(
  obr: Obrazek,
  wiersze: number,
  kolumny: number
): Obrazek {
  return Array.from({ length: wiersze }, (_, w) =>
    Array.from({ length: kolumny }, (_, k) => obr[w]?.[k] ?? 0)
  )
}

/* ---------- program: deklaracja tablicy i wypisanie znakami ---------- */

/** Wcięcie wierszy tablicy w kodzie (wewnątrz main i inicjalizatora). */
const WCIECIE_WIERSZA = "        "

/** Numer linii kodu z wierszem 0 tablicy (od 0). */
export const PIERWSZA_LINIA_TABLICY = 8

/** Gdzie w kodzie stoi liczba obrazek[w][k]: linia i numer znaku. */
export function pozycjaWKodzie(w: number, k: number) {
  return {
    linia: PIERWSZA_LINIA_TABLICY + w,
    znak: WCIECIE_WIERSZA.length + 1 + 3 * k,
  }
}

/** Pętla, która wypisuje obrazek znakami (wnętrze main, wcięcie 4). */
const KOD_WYPISANIA = [
  "",
  "    // znak dla wartości 0, 1, 2 i 3",
  "    const char ZNAKI[] = {'.', '#', 'o', '*'};",
  "",
  "    for (int w = 0; w < WIERSZE; w++)",
  "    {",
  "        for (int k = 0; k < KOLUMNY; k++)",
  "        {",
  "            cout << ZNAKI[obrazek[w][k]];",
  "        }",
  "        cout << endl;",
  "    }",
]

/** Deklaracja stałych i tablicy z bieżącymi liczbami (wcięcie 4). */
export function kodTablicy(obr: Obrazek) {
  return [
    `    const int WIERSZE = ${obr.length};`,
    `    const int KOLUMNY = ${obr[0].length};`,
    "    int obrazek[WIERSZE][KOLUMNY] = {",
    ...obr.map(
      (r, w) =>
        `${WCIECIE_WIERSZA}{${r.join(", ")}}${w < obr.length - 1 ? "," : ""}`
    ),
    "    };",
  ]
}

/** Pełny program, który wypisuje obrazek znakami. */
export function kodProgramu(obr: Obrazek) {
  return [
    "#include <iostream>",
    "using namespace std;",
    "",
    "int main()",
    "{",
    ...kodTablicy(obr),
    ...KOD_WYPISANIA,
    "    return 0;",
    "}",
  ]
}

/** To, co wypisze program: jeden wiersz tekstu na wiersz tablicy. */
export function wypisz(obr: Obrazek) {
  return obr.map((r) => r.map((v) => ZNAKI[v]).join("") + "\n").join("")
}

/* ---------- przekształcenia ---------- */

export type PrzeksztalcenieId = "poziomo" | "pionowo" | "transpozycja" | "obrot"

export const PRZEKSZTALCENIA: readonly {
  id: PrzeksztalcenieId
  nazwa: string
  /** Czy działa tylko na siatce kwadratowej. */
  kwadrat: boolean
  /** Linia z wnętrza pętli: skąd bierzemy liczbę do nowy[w][k]. */
  wzor: string
  opis: string
}[] = [
  {
    id: "poziomo",
    nazwa: "Odbij w poziomie",
    kwadrat: false,
    wzor: "nowy[w][k] = obrazek[w][KOLUMNY - 1 - k];",
    opis: "Każdy wiersz czytamy od końca. Kolumna k zamienia się miejscem z kolumną KOLUMNY - 1 - k.",
  },
  {
    id: "pionowo",
    nazwa: "Odbij w pionie",
    kwadrat: false,
    wzor: "nowy[w][k] = obrazek[WIERSZE - 1 - w][k];",
    opis: "Wiersze idą w odwrotnej kolejności. Pierwszy staje się ostatnim.",
  },
  {
    id: "transpozycja",
    nazwa: "Transponuj",
    kwadrat: true,
    wzor: "nowy[w][k] = obrazek[k][w];",
    opis: "Zamieniamy wiersze z kolumnami: wiersz 0 staje się kolumną 0. Obrazek odbija się względem przekątnej.",
  },
  {
    id: "obrot",
    nazwa: "Obróć o 90°",
    kwadrat: true,
    wzor: "nowy[w][k] = obrazek[WIERSZE - 1 - k][w];",
    opis: "Obrót w prawo to transpozycja i odbicie w poziomie naraz. Dolny wiersz staje się lewą kolumną.",
  },
]

/** Pętle przekształcenia (wnętrze main, bez wcięcia). */
export function kodPrzeksztalcenia(id: PrzeksztalcenieId) {
  const p = PRZEKSZTALCENIA.find((x) => x.id === id)!
  return [
    "int nowy[WIERSZE][KOLUMNY];",
    "for (int w = 0; w < WIERSZE; w++)",
    "{",
    "    for (int k = 0; k < KOLUMNY; k++)",
    "    {",
    `        ${p.wzor}`,
    "    }",
    "}",
    "// potem przepisujemy nowy do obrazek taką samą podwójną pętlą",
  ]
}

/** Przekształcenie: te same pętle co w `kodPrzeksztalcenia()`. */
export function przeksztalc(id: PrzeksztalcenieId, obr: Obrazek): Obrazek {
  const W = obr.length
  const K = obr[0].length
  const nowy = pustyObrazek(W, K)
  for (let w = 0; w < W; w++) {
    for (let k = 0; k < K; k++) {
      if (id === "poziomo") nowy[w][k] = obr[w][K - 1 - k]
      if (id === "pionowo") nowy[w][k] = obr[W - 1 - w][k]
      if (id === "transpozycja") nowy[w][k] = obr[k][w]
      if (id === "obrot") nowy[w][k] = obr[W - 1 - k][w]
    }
  }
  return nowy
}

/**
 * Komórki na linii od (w1, k1) do (w2, k2), żeby szybkie przeciągnięcie
 * myszą nie zostawiało dziur (algorytm Bresenhama).
 */
export function linia(w1: number, k1: number, w2: number, k2: number) {
  const punkty: [number, number][] = []
  const dw = Math.abs(w2 - w1)
  const dk = Math.abs(k2 - k1)
  const sw = w1 < w2 ? 1 : -1
  const sk = k1 < k2 ? 1 : -1
  let blad = dk - dw
  let w = w1
  let k = k1
  for (;;) {
    punkty.push([w, k])
    if (w === w2 && k === k2) return punkty
    const b2 = 2 * blad
    if (b2 > -dw) {
      blad -= dw
      k += sk
    }
    if (b2 < dk) {
      blad += dk
      w += sw
    }
  }
}
