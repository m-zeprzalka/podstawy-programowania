/**
 * Dane do laboratorium „Mnożenie macierzy”: c = a · b liczone pętlami
 * i, j, k. `przebiegMnozenia()` zwraca pełny program C++ z bieżącymi
 * liczbami i listę kroków: zmienne, macierz c i ekran po każdym kroku.
 * Symulacja robi dokładnie to, co pokazany kod (sprawdzone g++).
 */

export type Macierz = number[][]

export const ZAKRES = { min: -9, max: 9 } as const

export type WymiaryId =
  "2x2-2x2" | "2x2-2x1" | "2x3-3x2" | "3x3-3x3" | "1x3-3x1" | "2x3-2x2"

export const WYMIARY: readonly {
  id: WymiaryId
  /** Liczba wierszy i kolumn macierzy a. */
  a: readonly [number, number]
  /** Liczba wierszy i kolumn macierzy b. */
  b: readonly [number, number]
  startA: Macierz
  startB: Macierz
  /** Krótko: co ten przykład pokazuje. */
  opis: string
}[] = [
  {
    id: "2x2-2x2",
    a: [2, 2],
    b: [2, 2],
    startA: [
      [1, 2],
      [3, 4],
    ],
    startB: [
      [5, 6],
      [7, 8],
    ],
    opis: "Dwie macierze 2×2. Wynik też ma 2 wiersze i 2 kolumny.",
  },
  {
    id: "2x2-2x1",
    a: [2, 2],
    b: [2, 1],
    startA: [
      [0, -1],
      [1, 0],
    ],
    startB: [[3], [1]],
    opis: "Macierz a obraca punkt o 90°. Kolumna b to punkt (x, y) = (3, 1), a c to ten punkt po obrocie.",
  },
  {
    id: "2x3-3x2",
    a: [2, 3],
    b: [3, 2],
    startA: [
      [1, 2, 3],
      [0, 1, -1],
    ],
    startB: [
      [2, 1],
      [0, 3],
      [1, -2],
    ],
    opis: "Wiersz a ma 3 liczby i kolumna b ma 3 liczby, więc pasują. Wynik ma 2 wiersze (jak a) i 2 kolumny (jak b).",
  },
  {
    id: "3x3-3x3",
    a: [3, 3],
    b: [3, 3],
    startA: [
      [1, 2, 0],
      [0, 1, 3],
      [2, 0, 1],
    ],
    startB: [
      [1, 0, 2],
      [3, 1, 0],
      [0, 2, 1],
    ],
    opis: "Dwie macierze 3×3. Każda liczba wyniku to suma trzech iloczynów.",
  },
  {
    id: "1x3-3x1",
    a: [1, 3],
    b: [3, 1],
    startA: [[2, 1, 3]],
    startB: [[5], [9], [4]],
    opis: "Wiersz razy kolumna daje jedną liczbę. Np. liczba mikstur, mieczy i tarcz razy ich ceny to koszt zakupów.",
  },
  {
    id: "2x3-2x2",
    a: [2, 3],
    b: [2, 2],
    startA: [
      [1, 2, 3],
      [4, 5, 6],
    ],
    startB: [
      [1, 0],
      [0, 1],
    ],
    opis: "Ten przykład celowo nie pasuje. Zobacz, której pary zabraknie.",
  },
]

export const pasuja = (a: Macierz, b: Macierz) => a[0].length === b.length

/** Liczba całkowita od -9 do 9. */
export const wZakresie = (v: number) =>
  Math.min(ZAKRES.max, Math.max(ZAKRES.min, Math.round(v)))

/** Losowe małe liczby (od -3 do 6), żeby iloczyny dało się liczyć w pamięci. */
export function losujMacierz(
  wiersze: number,
  kolumny: number,
  losuj: () => number = Math.random
): Macierz {
  return Array.from({ length: wiersze }, () =>
    Array.from({ length: kolumny }, () => Math.floor(losuj() * 10) - 3)
  )
}

/** Liczba w działaniu: ujemna w nawiasie, np. 2 · (-3). */
export const wNawiasie = (n: number) => (n < 0 ? `(${n})` : String(n))

export type KrokMnozenia = {
  /** Linia kodu wykonana w tym kroku (od 0). */
  linia: number
  /** Ostatnia podświetlona linia (gdy krok obejmuje całą pętlę). */
  doLinii: number
  /** Linie pętli, w których środku jest program. */
  kontekst: number[]
  rodzaj: "zeruj" | "dodaj" | "zapisz" | "wypisz"
  i: number | null
  j: number | null
  k: number | null
  suma: number | null
  /** Macierz c po tym kroku; null = jeszcze nie policzone. */
  c: (number | null)[][]
  wyjscie: string
  opis: string
}

export type PrzebiegMnozenia = {
  kod: string[]
  kroki: KrokMnozenia[]
  /** Gotowy wynik (do sprawdzenia). */
  wynik: Macierz
}

const zapisMacierzy = (m: Macierz) =>
  `{ ${m.map((r) => `{${r.join(", ")}}`).join(", ")} }`

/** Pełny program C++ mnożący a · b (tylko dla pasujących wymiarów). */
export function kodMnozenia(a: Macierz, b: Macierz) {
  return [
    "#include <iostream>",
    "using namespace std;",
    "",
    "int main()",
    "{",
    `    const int WIERSZE_A = ${a.length};`,
    `    const int KOLUMNY_A = ${a[0].length};   // tyle samo co wierszy b`,
    `    const int KOLUMNY_B = ${b[0].length};`,
    `    int a[WIERSZE_A][KOLUMNY_A] = ${zapisMacierzy(a)};`,
    `    int b[KOLUMNY_A][KOLUMNY_B] = ${zapisMacierzy(b)};`,
    "    int c[WIERSZE_A][KOLUMNY_B];",
    "",
    "    for (int i = 0; i < WIERSZE_A; i++)",
    "    {",
    "        for (int j = 0; j < KOLUMNY_B; j++)",
    "        {",
    "            int suma = 0;",
    "            for (int k = 0; k < KOLUMNY_A; k++)",
    "            {",
    "                suma += a[i][k] * b[k][j];",
    "            }",
    "            c[i][j] = suma;",
    "        }",
    "    }",
    "",
    "    // wypisanie wyniku",
    "    for (int i = 0; i < WIERSZE_A; i++)",
    "    {",
    "        for (int j = 0; j < KOLUMNY_B; j++)",
    "        {",
    '            cout << c[i][j] << " ";',
    "        }",
    "        cout << endl;",
    "    }",
    "    return 0;",
    "}",
  ]
}

/** Wykonuje mnożenie tak jak program i zapisuje stan po każdym kroku. */
export function przebiegMnozenia(a: Macierz, b: Macierz): PrzebiegMnozenia {
  const kod = kodMnozenia(a, b)
  const nr = (tekst: string) => kod.findIndex((l) => l.trim() === tekst)
  const petlaI = nr("for (int i = 0; i < WIERSZE_A; i++)")
  const petlaJ = nr("for (int j = 0; j < KOLUMNY_B; j++)")
  const petlaK = nr("for (int k = 0; k < KOLUMNY_A; k++)")
  const zeruj = nr("int suma = 0;")
  const dodaj = nr("suma += a[i][k] * b[k][j];")
  const zapisz = nr("c[i][j] = suma;")
  const wypisz = kod.lastIndexOf("    for (int i = 0; i < WIERSZE_A; i++)")

  const W = a.length
  const K = a[0].length
  const KB = b[0].length
  const c: (number | null)[][] = Array.from({ length: W }, () =>
    Array<number | null>(KB).fill(null)
  )
  const kroki: KrokMnozenia[] = []
  const dodajKrok = (k: Omit<KrokMnozenia, "c" | "wyjscie" | "doLinii">) =>
    kroki.push({ ...k, doLinii: k.linia, c: c.map((r) => [...r]), wyjscie: "" })

  for (let i = 0; i < W; i++) {
    for (let j = 0; j < KB; j++) {
      let suma = 0
      dodajKrok({
        linia: zeruj,
        kontekst: [petlaI, petlaJ],
        rodzaj: "zeruj",
        i,
        j,
        k: null,
        suma,
        opis: `i = ${i}, j = ${j}: liczymy c[${i}][${j}], czyli wiersz ${i} z a razy kolumna ${j} z b. Zaczynamy od suma = 0.`,
      })
      for (let k = 0; k < K; k++) {
        const iloczyn = a[i][k] * b[k][j]
        const stara = suma
        suma += iloczyn
        dodajKrok({
          linia: dodaj,
          kontekst: [petlaI, petlaJ, petlaK],
          rodzaj: "dodaj",
          i,
          j,
          k,
          suma,
          opis: `k = ${k}: a[${i}][${k}] · b[${k}][${j}] = ${a[i][k]} · ${wNawiasie(b[k][j])} = ${iloczyn}. suma = ${stara} + ${wNawiasie(iloczyn)} = ${suma}.`,
        })
      }
      c[i][j] = suma
      dodajKrok({
        linia: zapisz,
        kontekst: [petlaI, petlaJ],
        rodzaj: "zapisz",
        i,
        j,
        k: null,
        suma,
        opis: `Pętla k się skończyła. Wpisujemy wynik: c[${i}][${j}] = ${suma}.${
          i === W - 1 && j === KB - 1
            ? " To była ostatnia liczba macierzy c."
            : ""
        }`,
      })
    }
  }

  const wynik = c.map((r) => r.map((v) => v ?? 0))
  kroki.push({
    linia: wypisz,
    // zamykająca klamra pętli wypisującej, tuż przed „return 0;”
    doLinii: kod.length - 3,
    kontekst: [],
    rodzaj: "wypisz",
    i: null,
    j: null,
    k: null,
    suma: null,
    c: c.map((r) => [...r]),
    wyjscie: wynik.map((r) => r.map((v) => `${v} `).join("") + "\n").join(""),
    opis: `Druga podwójna pętla wypisuje macierz c: ${W} ${W === 1 ? "wiersz" : "wiersze"} po ${KB} ${KB === 1 ? "liczbie" : "liczby"}.`,
  })

  return { kod, kroki, wynik }
}
