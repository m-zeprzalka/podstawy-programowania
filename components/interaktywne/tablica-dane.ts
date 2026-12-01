/**
 * Dane i symulacja do laboratorium „Tablica”.
 * Każda operacja to kod C++ (wnętrze main, po deklaracji tablicy) i lista
 * kroków: stan tablicy, zmienne i ekran po wykonaniu podświetlonego fragmentu.
 * Symulacja robi dokładnie to, co pokazany kod (sprawdzone g++).
 */

export type OperacjaId = "suma" | "maksimum" | "odwracanie" | "przesuniecie"

export const OPERACJE: { id: OperacjaId; nazwa: string; cel: string }[] = [
  {
    id: "suma",
    nazwa: "Suma",
    cel: "Dodajemy złoto ze wszystkich szuflad.",
  },
  {
    id: "maksimum",
    nazwa: "Maksimum",
    cel: "Szukamy najcenniejszego łupu i numeru jego szuflady.",
  },
  {
    id: "odwracanie",
    nazwa: "Odwracanie",
    cel: "Odwracamy kolejność: pierwsza szuflada zamienia się z ostatnią, druga z przedostatnią itd.",
  },
  {
    id: "przesuniecie",
    nazwa: "Przesunięcie",
    cel: "Kolejka tur: pierwszy idzie na koniec, a reszta przesuwa się o jedno miejsce w lewo.",
  },
]

/** Wartości łupu (w złocie) w kolejnych szufladach. */
export const DOMYSLNE_WARTOSCI = [12, 5, 30, 8, 30, 1]

export const MIN_ROZMIAR = 2
export const MAKS_ROZMIAR = 8

/** Liczby całkowite od -99 do 999, od 2 do 8 sztuk; inaczej wartości domyślne. */
export function przygotujWartosci(wartosci?: number[]): number[] {
  if (!wartosci || wartosci.length < MIN_ROZMIAR) return DOMYSLNE_WARTOSCI
  return wartosci
    .slice(0, MAKS_ROZMIAR)
    .map((v) =>
      Number.isFinite(v) ? Math.min(999, Math.max(-99, Math.round(v))) : 0
    )
}

export type KrokTablicy = {
  /** Pierwsza podświetlona linijka kodu (od 0). */
  linia: number
  /** Ostatnia podświetlona linijka (gdy krok obejmuje całą pętlę). */
  doLinii: number
  /** Podświetlony fragment linijki `linia` (znaki od–do); null = cała. */
  fragment: [number, number] | null
  tablica: number[]
  /** Wartości z panelu zmiennych; null = zmienna (jeszcze) nie istnieje. */
  zmienne: Record<string, number | null>
  /** Gdzie pokazuje strzałka i (może wskazać szufladę poza tablicą). */
  i: number | null
  /** Szuflady odczytane w tym kroku. */
  czytane: number[]
  /** Szuflady zmienione w tym kroku. */
  zapisane: number[]
  /** Szuflada z dotychczasowym rekordem (tylko „Maksimum”). */
  rekord: number | null
  wyjscie: string
  opis: string
}

export type PrzebiegTablicy = {
  kod: string[]
  /** Linijki na górze kodu z gotową tablicą (już wykonane). */
  naglowek: number
  /** Nazwy zmiennych w kolejności, w jakiej pokazuje je panel. */
  zmienne: string[]
  kroki: KrokTablicy[]
}

const KOD_OPERACJI: Record<OperacjaId, string[]> = {
  suma: [
    "int suma = 0;",
    "for (int i = 0; i < ROZMIAR; i++)",
    "{",
    "    suma += lup[i];",
    "}",
    'cout << "Wartość łupu: " << suma << endl;',
  ],
  maksimum: [
    "int maks = lup[0];",
    "int indeksMaks = 0;",
    "for (int i = 1; i < ROZMIAR; i++)",
    "{",
    "    if (lup[i] > maks)",
    "    {",
    "        maks = lup[i];",
    "        indeksMaks = i;",
    "    }",
    "}",
    'cout << "Najcenniejszy: " << maks << " (szuflada " << indeksMaks << ")" << endl;',
  ],
  odwracanie: [
    "for (int i = 0; i < ROZMIAR / 2; i++)",
    "{",
    "    int tmp = lup[i];",
    "    lup[i] = lup[ROZMIAR - 1 - i];",
    "    lup[ROZMIAR - 1 - i] = tmp;",
    "}",
  ],
  przesuniecie: [
    "int pierwszy = lup[0];",
    "for (int i = 0; i < ROZMIAR - 1; i++)",
    "{",
    "    lup[i] = lup[i + 1];",
    "}",
    "lup[ROZMIAR - 1] = pierwszy;",
  ],
}

/** Wypisanie całej tablicy (na końcu odwracania i przesunięcia). */
const KOD_WYPISANIA = [
  "",
  "// wypisanie tablicy",
  "for (int i = 0; i < ROZMIAR; i++)",
  "{",
  '    cout << lup[i] << " ";',
  "}",
  "cout << endl;",
]

const ZMIENNE: Record<OperacjaId, string[]> = {
  suma: ["i", "suma"],
  maksimum: ["i", "maks", "indeksMaks"],
  odwracanie: ["i", "tmp"],
  przesuniecie: ["pierwszy", "i"],
}

/** Kod: deklaracja tablicy, pusta linijka i wybrana operacja. */
export function kodOperacji(op: OperacjaId, wartosci: number[]) {
  const naglowek = [
    `const int ROZMIAR = ${wartosci.length};`,
    `int lup[ROZMIAR] = {${wartosci.join(", ")}};`,
    "",
  ]
  const wypisuje = op === "odwracanie" || op === "przesuniecie"
  return {
    kod: [...naglowek, ...KOD_OPERACJI[op], ...(wypisuje ? KOD_WYPISANIA : [])],
    naglowek: naglowek.length,
  }
}

type Opcje = {
  czytane?: number[]
  zapisane?: number[]
  /** Który raz fragment występuje w kodzie (od 1). */
  ktory?: number
}

/** Wykonuje operację na kopii tablicy i zapisuje stan po każdym kroku. */
export function przebiegOperacji(
  op: OperacjaId,
  wartosci: number[]
): PrzebiegTablicy {
  const { kod, naglowek } = kodOperacji(op, wartosci)
  const n = wartosci.length
  const lup = [...wartosci]
  const nazwy = ZMIENNE[op]
  const zm: Record<string, number | null> = Object.fromEntries(
    nazwy.map((nazwa) => [nazwa, null])
  )
  let wyjscie = ""
  let rekord: number | null = null
  const kroki: KrokTablicy[] = []

  const zapisz = (
    linia: number,
    doLinii: number,
    fragment: [number, number] | null,
    opis: string,
    o: Opcje
  ) =>
    kroki.push({
      linia,
      doLinii,
      fragment,
      tablica: [...lup],
      zmienne: { ...zm },
      i: zm.i ?? null,
      czytane: o.czytane ?? [],
      zapisane: o.zapisane ?? [],
      rekord,
      wyjscie,
      opis,
    })

  /** Podświetla `fragment` (jego `ktory` wystąpienie poniżej nagłówka). */
  const krok = (fragment: string, opis: string, o: Opcje = {}) => {
    let znalezione = 0
    for (let nr = naglowek; nr < kod.length; nr++) {
      const od = kod[nr].indexOf(fragment)
      if (od >= 0 && ++znalezione === (o.ktory ?? 1)) {
        zapisz(nr, nr, [od, od + fragment.length], opis, o)
        return
      }
    }
    throw new Error(`Tablica: brak fragmentu „${fragment}”`)
  }

  /** Jeden krok dla całej pętli wypisującej tablicę. */
  const wypiszTablice = () => {
    const od = kod.lastIndexOf("for (int i = 0; i < ROZMIAR; i++)")
    const doLinii = kod.lastIndexOf("cout << endl;")
    wyjscie += lup.map((v) => `${v} `).join("") + "\n"
    zapisz(
      od,
      doLinii,
      null,
      `Druga pętla wypisuje wszystkie szuflady po kolei, od lup[0] do lup[${n - 1}], a na końcu przechodzi do nowej linii.`,
      { czytane: lup.map((_, k) => k) }
    )
  }

  if (op === "suma") {
    let suma = 0
    zm.suma = suma
    krok(
      "int suma = 0;",
      "Tworzymy zmienną suma z wartością 0. Będziemy do niej dodawać złoto z kolejnych szuflad."
    )
    zm.i = 0
    krok("int i = 0", "Pętla zaczyna od i = 0, czyli od pierwszej szuflady.")
    for (let i = 0; i < n; i++) {
      krok(
        "i < ROZMIAR",
        `Czy ${i} < ${n}? Tak, więc wykonujemy wnętrze pętli.`
      )
      const stara = suma
      suma += lup[i]
      zm.suma = suma
      krok(
        "suma += lup[i];",
        `suma += lup[${i}], czyli ${stara} + ${lup[i]} = ${suma}.`,
        { czytane: [i] }
      )
      zm.i = i + 1
      krok("i++", `i++ zwiększa i o 1. Teraz i = ${i + 1}.`)
    }
    krok(
      "i < ROZMIAR",
      `Czy ${n} < ${n}? Nie, więc pętla się kończy. I dobrze: szuflady lup[${n}] nie ma.`
    )
    zm.i = null
    wyjscie += `Wartość łupu: ${suma}\n`
    krok(
      'cout << "Wartość łupu: " << suma << endl;',
      "Wypisujemy sumę. Zmienna i żyła tylko w pętli, więc już jej nie ma."
    )
  }

  if (op === "maksimum") {
    let maks = lup[0]
    let indeksMaks = 0
    zm.maks = maks
    rekord = 0
    krok(
      "int maks = lup[0];",
      `Na start zakładamy, że najcenniejsza jest pierwsza szuflada: maks = lup[0] = ${lup[0]}.`,
      { czytane: [0] }
    )
    zm.indeksMaks = indeksMaks
    krok("int indeksMaks = 0;", "Zapamiętujemy też jej numer: indeksMaks = 0.")
    zm.i = 1
    krok("int i = 1", "Pętla zaczyna od i = 1, bo szufladę 0 już znamy.")
    for (let i = 1; i < n; i++) {
      krok(
        "i < ROZMIAR",
        `Czy ${i} < ${n}? Tak, więc wykonujemy wnętrze pętli.`
      )
      const wieksza = lup[i] > maks
      krok(
        "lup[i] > maks",
        wieksza
          ? `Czy lup[${i}] > maks, czyli ${lup[i]} > ${maks}? Tak, mamy nowy rekord!`
          : lup[i] === maks
            ? `Czy lup[${i}] > maks, czyli ${lup[i]} > ${maks}? Nie, to remis. Rekord zostaje w szufladzie ${indeksMaks}.`
            : `Czy lup[${i}] > maks, czyli ${lup[i]} > ${maks}? Nie, więc pomijamy wnętrze if.`,
        { czytane: [i] }
      )
      if (wieksza) {
        maks = lup[i]
        zm.maks = maks
        krok("maks = lup[i];", `maks = lup[${i}], czyli ${lup[i]}.`, {
          czytane: [i],
        })
        indeksMaks = i
        zm.indeksMaks = i
        rekord = i
        krok(
          "indeksMaks = i;",
          `indeksMaks = ${i}. Rekord leży teraz w szufladzie ${i}.`
        )
      }
      zm.i = i + 1
      krok("i++", `i++ zwiększa i o 1. Teraz i = ${i + 1}.`)
    }
    krok(
      "i < ROZMIAR",
      `Czy ${n} < ${n}? Nie, więc pętla się kończy. Wszystkie szuflady są sprawdzone.`
    )
    zm.i = null
    wyjscie += `Najcenniejszy: ${maks} (szuflada ${indeksMaks})\n`
    krok(
      'cout << "Najcenniejszy: " << maks << " (szuflada " << indeksMaks << ")" << endl;',
      "Wypisujemy rekord i numer jego szuflady."
    )
  }

  if (op === "odwracanie") {
    const polowa = Math.floor(n / 2)
    zm.i = 0
    krok("int i = 0", "Pętla zaczyna od i = 0, czyli od pierwszej szuflady.")
    for (let i = 0; i < polowa; i++) {
      const j = n - 1 - i
      krok(
        "i < ROZMIAR / 2",
        i === 0
          ? `${n} / 2 daje ${polowa}${n % 2 ? " (część po przecinku znika)" : ""}. Czy 0 < ${polowa}? Tak, więc wykonujemy wnętrze pętli.`
          : `Czy ${i} < ${polowa}? Tak, więc wykonujemy wnętrze pętli.`
      )
      const tmp = lup[i]
      zm.tmp = tmp
      krok(
        "int tmp = lup[i];",
        `Odkładamy wartość lup[${i}], czyli ${lup[i]}, do schowka tmp, żeby nie przepadła.`,
        { czytane: [i] }
      )
      lup[i] = lup[j]
      krok(
        "lup[i] = lup[ROZMIAR - 1 - i];",
        `lup[${i}] dostaje wartość z lup[${j}], czyli ${lup[j]}. Stara wartość czeka w tmp.`,
        { czytane: [j], zapisane: [i] }
      )
      lup[j] = tmp
      krok(
        "lup[ROZMIAR - 1 - i] = tmp;",
        `lup[${j}] dostaje tmp, czyli ${tmp}. Szuflady ${i} i ${j} są zamienione.`,
        { zapisane: [j] }
      )
      zm.tmp = null
      zm.i = i + 1
      krok(
        "i++",
        `i++ zwiększa i o 1. Teraz i = ${i + 1}. Zmienna tmp żyła tylko w klamrach pętli.`
      )
    }
    krok(
      "i < ROZMIAR / 2",
      `Czy ${polowa} < ${polowa}? Nie, koniec pętli. Wszystkie pary są zamienione${n % 2 ? `, a środkowa szuflada ${polowa} zostaje na miejscu` : ""}.`
    )
    zm.i = null
    wypiszTablice()
  }

  if (op === "przesuniecie") {
    const pierwszy = lup[0]
    zm.pierwszy = pierwszy
    krok(
      "int pierwszy = lup[0];",
      `Zapamiętujemy pierwszego w kolejce: pierwszy = lup[0] = ${lup[0]}.`,
      { czytane: [0] }
    )
    zm.i = 0
    krok("int i = 0", "Pętla zaczyna od i = 0, czyli od pierwszej szuflady.")
    for (let i = 0; i < n - 1; i++) {
      krok(
        "i < ROZMIAR - 1",
        i === 0
          ? `Czy 0 < ${n} - 1, czyli 0 < ${n - 1}? Tak, więc wykonujemy wnętrze pętli.`
          : `Czy ${i} < ${n - 1}? Tak, więc wykonujemy wnętrze pętli.`
      )
      lup[i] = lup[i + 1]
      krok(
        "lup[i] = lup[i + 1];",
        `lup[${i}] dostaje wartość sąsiada z prawej, lup[${i + 1}], czyli ${lup[i + 1]}.`,
        { czytane: [i + 1], zapisane: [i] }
      )
      zm.i = i + 1
      krok("i++", `i++ zwiększa i o 1. Teraz i = ${i + 1}.`)
    }
    krok(
      "i < ROZMIAR - 1",
      `Czy ${n - 1} < ${n - 1}? Nie, koniec pętli. Wartość ${lup[n - 1]} leży teraz w dwóch ostatnich szufladach.`
    )
    zm.i = null
    lup[n - 1] = pierwszy
    krok(
      "lup[ROZMIAR - 1] = pierwszy;",
      `Pierwszy idzie na koniec kolejki: lup[${n - 1}] = pierwszy, czyli ${pierwszy}.`,
      { zapisane: [n - 1] }
    )
    wypiszTablice()
  }

  return { kod, naglowek, zmienne: nazwy, kroki }
}
