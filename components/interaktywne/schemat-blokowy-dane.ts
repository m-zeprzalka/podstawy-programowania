/**
 * Programy do laboratorium „Schemat blokowy”.
 * Każdy program ma kod C++, ręcznie rozłożony schemat blokowy
 * (współrzędne w jednostkach viewBox) i funkcję `uruchom`, która dla
 * podanych wartości zwraca ścieżkę przez schemat i to, co wypisze program.
 * `uruchom` musi robić dokładnie to samo co kod C++ (sprawdzone w g++).
 */

export type Wartosci = Record<string, number>

export type Kawalek = { rodzaj: "wyjscie" | "wejscie"; tekst: string }

export type TypWezla = "start" | "stop" | "wejscie" | "wyjscie" | "decyzja"

export type Punkt = readonly [number, number]

export type Wezel = {
  id: string
  typ: TypWezla
  /** Środek figury. */
  x: number
  y: number
  w: number
  h: number
  /** Linie tekstu. Przy wejściu/wyjściu pierwsza linia to szary dopisek. */
  tekst: string[]
  /** Numery linii kodu (od 0), które odpowiadają temu blokowi. */
  linie: number[]
}

export type Napis = {
  tekst: string
  x: number
  y: number
  wyrownanie?: "start" | "middle" | "end"
}

export type Krawedz = {
  z: string
  do: string
  /** Przy rombie: odpowiedź, która prowadzi tą strzałką. */
  galaz?: "T" | "N"
  /** Łamana od brzegu figury `z` do brzegu figury `do` (grot na końcu). */
  trasa: Punkt[]
  napisy?: Napis[]
  /** Strzałka, którą warto wyróżnić (np. brak break). */
  uwaga?: boolean
}

/** Przerywana ramka wokół fragmentu schematu, np. „blok instrukcji”. */
export type Ramka = Napis & {
  rx: number
  ry: number
  rw: number
  rh: number
}

export type Warunek = {
  /** Warunek tak jak w kodzie, np. `zycie > 70`. */
  kod: string
  /** Kolejne podstawienia, np. [`40 > 70`]. */
  podstawienia: string[]
  wynik: boolean
}

export type Krok = {
  wezel: string
  opis: string
  warunek?: Warunek
  wyjscie?: Kawalek[]
}

export type Przebieg = {
  kroki: Krok[]
  /** Dodatkowa uwaga do całego przebiegu. */
  notatka?: string
}

export type Schemat = {
  kod: string[]
  szer: number
  wys: number
  wezly: Wezel[]
  krawedzie: Krawedz[]
  /** Punkty, w których łączą się strzałki. */
  kropki: Punkt[]
  ramki?: Ramka[]
  uruchom: (we: Wartosci) => Przebieg
  /** Wyjaśnienie, gdy jakiś blok jest nieosiągalny. */
  nieosiagalne?: string
}

export type ZmiennaWejsciowa = {
  nazwa: string
  etykieta: string
  min: number
  max: number
  start: number
  podpowiedz?: string
}

export type Testy = {
  przycisk: string
  przypadki: Wartosci[]
  /** Co powinno pojawić się na ekranie (bez zachęty i echa wejścia). */
  oczekiwane: (we: Wartosci) => string
  komunikat: string
}

export type ProgramSchematu = {
  tytul: string
  opis: string
  /** Krótka uwaga w stopce laboratorium. */
  stopka: string
  zmienne: ZmiennaWejsciowa[]
  /** Przełącznik zmieniający program (np. wersja z błędem). */
  wariant?: { etykieta: string; opis: string }
  schemat: (wariant: boolean) => Schemat
  /** Wszystkie wejścia, na których liczymy, które bloki są osiągalne. */
  dziedzina: Wartosci[]
  testy?: Testy
}

/* ---------- pomocnicze ---------- */

/** Skos równoległoboku (wejście/wyjście). */
export const SKOS = 8

/** Numer linii, w której jest `fragment` (jego `ktory` wystąpienie). */
function nr(kod: string[], fragment: string, ktory = 1) {
  let znalezione = 0
  for (let i = 0; i < kod.length; i++) {
    if (kod[i].includes(fragment) && ++znalezione === ktory) return i
  }
  throw new Error(`Schemat blokowy: brak „${fragment}” w kodzie`)
}

/** Numer linii, która (bez wcięcia) jest dokładnie równa `tekst`. */
function nrLinii(kod: string[], tekst: string, ktory = 1) {
  let znalezione = 0
  for (let i = 0; i < kod.length; i++) {
    if (kod[i].trim() === tekst && ++znalezione === ktory) return i
  }
  throw new Error(`Schemat blokowy: brak linii „${tekst}” w kodzie`)
}

const gora = (w: Wezel): Punkt => [w.x, w.y - w.h / 2]
const dol = (w: Wezel): Punkt => [w.x, w.y + w.h / 2]
const lewo = (w: Wezel): Punkt => [
  w.x - w.w / 2 + (w.typ === "wejscie" || w.typ === "wyjscie" ? SKOS / 2 : 0),
  w.y,
]
const prawo = (w: Wezel): Punkt => [
  w.x + w.w / 2 - (w.typ === "wejscie" || w.typ === "wyjscie" ? SKOS / 2 : 0),
  w.y,
]

function wezel(
  id: string,
  typ: TypWezla,
  x: number,
  y: number,
  w: number,
  h: number,
  tekst: string[],
  linie: number[]
): Wezel {
  return { id, typ, x, y, w, h, tekst, linie }
}

const startStop = (x: number, yStart: number, yStop: number) => [
  wezel("start", "start", x, yStart, 92, 30, ["START"], []),
  wezel("stop", "stop", x, yStop, 92, 30, ["STOP"], []),
]

const PRELUDIUM = [
  "#include <iostream>",
  "using namespace std;",
  "",
  "int main()",
  "{",
]
const ZAKONCZENIE = ["    return 0;", "}"]

/** Środek funkcji main (bez wcięcia): to pokazuje panel kodu. */
function fragment(program: string[]) {
  const poczatek = PRELUDIUM.length
  const koniec = program.length - ZAKONCZENIE.length
  if (
    PRELUDIUM.some((l, i) => program[i] !== l) ||
    ZAKONCZENIE.some((l, i) => program[koniec + i] !== l)
  )
    throw new Error("Schemat blokowy: program musi mieć standardowy main")
  return program.slice(poczatek, koniec).map((l) => l.replace(/^ {4}/, ""))
}

/** Pełny program z fragmentu (do skopiowania i do testów w g++). */
export function pelnyProgram(kod: string[]) {
  return [...PRELUDIUM, ...kod.map((l) => (l ? `    ${l}` : l)), ...ZAKONCZENIE]
}

/** Strzałka w dół wzdłuż jednej pionowej linii. */
const pion = (z: Wezel, d: Wezel, galaz?: "T" | "N"): Krawedz => ({
  z: z.id,
  do: d.id,
  galaz,
  trasa: [dol(z), gora(d)],
})

const tak = (b: boolean) => (b ? "T" : "N")
const prawdaFalsz = (b: boolean) => (b ? "prawdziwy" : "fałszywy")

/** Wszystkie liczby całkowite od `min` do `max` dla jednej zmiennej. */
function zakres(nazwa: string, min: number, max: number): Wartosci[] {
  return Array.from({ length: max - min + 1 }, (_, i) => ({
    [nazwa]: min + i,
  }))
}

/* ---------- 1. if: pułapka ---------- */

const KOD_IF = [
  "#include <iostream>",
  "using namespace std;",
  "",
  "int main()",
  "{",
  "    int zrecznosc;",
  '    cout << "Podaj zręczność: ";',
  "    cin >> zrecznosc;",
  "",
  "    if (zrecznosc >= 7)",
  "    {",
  '        cout << "Unikasz pułapki!" << endl;',
  "    }",
  '    cout << "Idziesz dalej." << endl;',
  "    return 0;",
  "}",
]

function schematIf(): Schemat {
  const kod = fragment(KOD_IF)
  const [start, stop] = startStop(140, 22, 420)
  const wej = wezel(
    "wej",
    "wejscie",
    140,
    76,
    170,
    36,
    ["wczytaj", "zrecznosc"],
    [nr(kod, "int zrecznosc"), nr(kod, "Podaj"), nr(kod, "cin >>")]
  )
  const war = wezel(
    "war",
    "decyzja",
    140,
    166,
    188,
    80,
    ["zrecznosc >= 7"],
    [nr(kod, "if (")]
  )
  const unik = wezel(
    "unik",
    "wyjscie",
    140,
    258,
    170,
    42,
    ["wypisz", "„Unikasz pułapki!”"],
    [nr(kod, "{", 1), nr(kod, "Unikasz"), nr(kod, "}", 1)]
  )
  const dalej = wezel(
    "dalej",
    "wyjscie",
    140,
    352,
    170,
    42,
    ["wypisz", "„Idziesz dalej.”"],
    [nr(kod, "Idziesz")]
  )
  const RAIL = 268
  const ZLACZE = 312
  return {
    kod,
    szer: 290,
    wys: 442,
    wezly: [start, wej, war, unik, dalej, stop],
    krawedzie: [
      pion(start, wej),
      pion(wej, war),
      {
        ...pion(war, unik, "T"),
        napisy: [{ tekst: "T", x: 148, y: 222, wyrownanie: "start" }],
      },
      pion(unik, dalej),
      {
        z: "war",
        do: "dalej",
        galaz: "N",
        trasa: [
          prawo(war),
          [RAIL, war.y],
          [RAIL, ZLACZE],
          [140, ZLACZE],
          gora(dalej),
        ],
        napisy: [{ tekst: "N", x: 244, y: 158 }],
      },
      pion(dalej, stop),
    ],
    kropki: [[140, ZLACZE]],
    ramki: [
      {
        rx: 40,
        ry: 228,
        rw: 200,
        rh: 60,
        tekst: "blok instrukcji",
        x: 42,
        y: 300,
        wyrownanie: "start",
      },
    ],
    uruchom: ({ zrecznosc: z }) => {
      const w = z >= 7
      const kroki: Krok[] = [
        { wezel: "start", opis: "Program startuje od funkcji main." },
        {
          wezel: "wej",
          opis: `Program pyta o zręczność i wczytuje ${z} do zmiennej zrecznosc.`,
          wyjscie: [
            { rodzaj: "wyjscie", tekst: "Podaj zręczność: " },
            { rodzaj: "wejscie", tekst: `${z}\n` },
          ],
        },
        {
          wezel: "war",
          opis: w
            ? `Warunek \`zrecznosc >= 7\`, czyli \`${z} >= 7\`, jest prawdziwy (T). Program wchodzi do bloku instrukcji.`
            : `Warunek \`zrecznosc >= 7\`, czyli \`${z} >= 7\`, jest fałszywy (N). Program pomija cały blok instrukcji.`,
          warunek: {
            kod: "zrecznosc >= 7",
            podstawienia: [`${z} >= 7`],
            wynik: w,
          },
        },
      ]
      if (w)
        kroki.push({
          wezel: "unik",
          opis: "Program wypisuje „Unikasz pułapki!”.",
          wyjscie: [{ rodzaj: "wyjscie", tekst: "Unikasz pułapki!\n" }],
        })
      kroki.push(
        {
          wezel: "dalej",
          opis: "Ta instrukcja stoi już za blokiem `if`, więc wykonuje się zawsze. Program wypisuje „Idziesz dalej.”.",
          wyjscie: [{ rodzaj: "wyjscie", tekst: "Idziesz dalej.\n" }],
        },
        { wezel: "stop", opis: "Koniec programu." }
      )
      return {
        kroki,
        notatka: w
          ? undefined
          : "Warunek jest fałszywy, więc blok instrukcji w klamrach nie wykonuje się wcale.",
      }
    },
  }
}

/* ---------- 2. if-else: tura ---------- */

const KOD_IF_ELSE = [
  "#include <iostream>",
  "using namespace std;",
  "",
  "int main()",
  "{",
  "    int tura;",
  '    cout << "Podaj numer tury: ";',
  "    cin >> tura;",
  "",
  "    if (tura % 2 == 0)",
  "    {",
  '        cout << "Ruch gracza." << endl;',
  "    }",
  "    else",
  "    {",
  '        cout << "Ruch potwora." << endl;',
  "    }",
  "    return 0;",
  "}",
]

function schematIfElse(): Schemat {
  const kod = fragment(KOD_IF_ELSE)
  const CX = 166
  const [start, stop] = startStop(CX, 22, 336)
  const wej = wezel(
    "wej",
    "wejscie",
    CX,
    76,
    150,
    36,
    ["wczytaj", "tura"],
    [nr(kod, "int tura"), nr(kod, "Podaj"), nr(kod, "cin >>")]
  )
  const war = wezel(
    "war",
    "decyzja",
    CX,
    166,
    168,
    78,
    ["tura % 2 == 0"],
    [nr(kod, "if (")]
  )
  const gracz = wezel(
    "gracz",
    "wyjscie",
    68,
    254,
    128,
    42,
    ["wypisz", "„Ruch gracza.”"],
    [nr(kod, "{", 1), nr(kod, "Ruch gracza"), nr(kod, "}", 1)]
  )
  const potwor = wezel(
    "potwor",
    "wyjscie",
    264,
    254,
    128,
    42,
    ["wypisz", "„Ruch potwora.”"],
    [nr(kod, "else"), nr(kod, "{", 2), nr(kod, "Ruch potwora"), nr(kod, "}", 2)]
  )
  const ZLACZE = 306
  return {
    kod,
    szer: 332,
    wys: 358,
    wezly: [start, wej, war, gracz, potwor, stop],
    krawedzie: [
      pion(start, wej),
      pion(wej, war),
      {
        z: "war",
        do: "gracz",
        galaz: "T",
        trasa: [lewo(war), [gracz.x, war.y], gora(gracz)],
        napisy: [{ tekst: "T", x: 60, y: 200, wyrownanie: "end" }],
      },
      {
        z: "war",
        do: "potwor",
        galaz: "N",
        trasa: [prawo(war), [potwor.x, war.y], gora(potwor)],
        napisy: [{ tekst: "N", x: 272, y: 200, wyrownanie: "start" }],
      },
      {
        z: "gracz",
        do: "stop",
        trasa: [dol(gracz), [gracz.x, ZLACZE], [CX, ZLACZE], gora(stop)],
      },
      {
        z: "potwor",
        do: "stop",
        trasa: [dol(potwor), [potwor.x, ZLACZE], [CX, ZLACZE], gora(stop)],
      },
    ],
    kropki: [[CX, ZLACZE]],
    ramki: [
      {
        rx: 0,
        ry: 225,
        rw: 136,
        rh: 58,
        tekst: "blok if",
        x: 2,
        y: 220,
        wyrownanie: "start",
      },
      {
        rx: 196,
        ry: 225,
        rw: 136,
        rh: 58,
        tekst: "blok else",
        x: 330,
        y: 220,
        wyrownanie: "end",
      },
    ],
    uruchom: ({ tura: t }) => {
      const reszta = t % 2
      const w = reszta === 0
      return {
        kroki: [
          { wezel: "start", opis: "Program startuje od funkcji main." },
          {
            wezel: "wej",
            opis: `Program wczytuje ${t} do zmiennej tura.`,
            wyjscie: [
              { rodzaj: "wyjscie", tekst: "Podaj numer tury: " },
              { rodzaj: "wejscie", tekst: `${t}\n` },
            ],
          },
          {
            wezel: "war",
            opis: `\`${t} % 2\` to reszta z dzielenia ${t} przez 2, czyli ${reszta}. Warunek \`${reszta} == 0\` jest ${prawdaFalsz(w)} (${tak(w)}), więc wykonuje się blok \`${w ? "if" : "else"}\`.`,
            warunek: {
              kod: "tura % 2 == 0",
              podstawienia: [`${t} % 2 == 0`, `${reszta} == 0`],
              wynik: w,
            },
          },
          w
            ? {
                wezel: "gracz",
                opis: "Tura parzysta. Program wypisuje „Ruch gracza.” i pomija blok `else`.",
                wyjscie: [{ rodzaj: "wyjscie", tekst: "Ruch gracza.\n" }],
              }
            : {
                wezel: "potwor",
                opis: "Tura nieparzysta. Program pomija blok `if` i wypisuje „Ruch potwora.”.",
                wyjscie: [{ rodzaj: "wyjscie", tekst: "Ruch potwora.\n" }],
              },
          { wezel: "stop", opis: "Koniec programu." },
        ],
        notatka:
          "W instrukcji if-else zawsze wykonuje się dokładnie jeden z dwóch bloków.",
      }
    },
  }
}

/* ---------- 3. if-elseif-else: stan zdrowia ---------- */

const KOD_ELSE_IF = [
  "#include <iostream>",
  "using namespace std;",
  "",
  "int main()",
  "{",
  "    int zycie;",
  '    cout << "Podaj życie bohatera: ";',
  "    cin >> zycie;",
  "",
  "    if (zycie > 70)",
  "    {",
  '        cout << "Zdrowy" << endl;',
  "    }",
  "    else if (zycie > 30)",
  "    {",
  '        cout << "Ranny" << endl;',
  "    }",
  "    else if (zycie > 0)",
  "    {",
  '        cout << "Ciężko ranny" << endl;',
  "    }",
  "    else",
  "    {",
  '        cout << "Pokonany" << endl;',
  "    }",
  "    return 0;",
  "}",
]

const PROGI_ZYCIA = [
  { id: "w70", prog: 70, napis: "Zdrowy", id2: "zdrowy" },
  { id: "w30", prog: 30, napis: "Ranny", id2: "ranny" },
  { id: "w0", prog: 0, napis: "Ciężko ranny", id2: "ciezko" },
] as const

function schematElseIf(): Schemat {
  const kod = fragment(KOD_ELSE_IF)
  const XD = 85
  const XO = 250
  const RAIL = 328
  const ZLACZE = 490
  const RZEDY = [160, 255, 350]
  const [start, stop] = startStop(XD, 22, 518)
  const wej = wezel(
    "wej",
    "wejscie",
    XD,
    76,
    150,
    36,
    ["wczytaj", "zycie"],
    [nr(kod, "int zycie"), nr(kod, "Podaj"), nr(kod, "cin >>")]
  )
  const warunki = PROGI_ZYCIA.map((p, i) =>
    wezel(
      p.id,
      "decyzja",
      XD,
      RZEDY[i],
      150,
      72,
      [`zycie > ${p.prog}`],
      [nr(kod, `(zycie > ${p.prog})`)]
    )
  )
  const wyjscia = PROGI_ZYCIA.map((p, i) =>
    wezel(
      p.id2,
      "wyjscie",
      XO,
      RZEDY[i],
      132,
      42,
      ["wypisz", `„${p.napis}”`],
      [nr(kod, "{", i + 1), nr(kod, `"${p.napis}"`), nr(kod, "}", i + 1)]
    )
  )
  const pokonany = wezel(
    "pokonany",
    "wyjscie",
    XO,
    440,
    132,
    42,
    ["wypisz", "„Pokonany”"],
    [
      nrLinii(kod, "else"),
      nr(kod, "{", 4),
      nr(kod, '"Pokonany"'),
      nr(kod, "}", 4),
    ]
  )
  const krawedzie: Krawedz[] = [pion(start, wej), pion(wej, warunki[0])]
  warunki.forEach((d, i) => {
    const o = wyjscia[i]
    krawedzie.push({
      z: d.id,
      do: o.id,
      galaz: "T",
      trasa: [prawo(d), lewo(o)],
      napisy: [{ tekst: "T", x: 170, y: d.y - 7 }],
    })
    krawedzie.push({
      z: o.id,
      do: "stop",
      trasa: [
        dol(o),
        [o.x, o.y + 40],
        [RAIL, o.y + 40],
        [RAIL, ZLACZE],
        [XD, ZLACZE],
        gora(stop),
      ],
    })
    const nastepny = warunki[i + 1]
    krawedzie.push(
      nastepny
        ? {
            ...pion(d, nastepny, "N"),
            napisy: [{ tekst: "N", x: XD + 8, y: d.y + d.h / 2 + 14 }],
          }
        : {
            z: d.id,
            do: "pokonany",
            galaz: "N",
            trasa: [dol(d), [XD, pokonany.y], lewo(pokonany)],
            napisy: [
              { tekst: "N", x: XD + 8, y: d.y + d.h / 2 + 14 },
              { tekst: "else", x: 130, y: pokonany.y - 6 },
            ],
          }
    )
  })
  krawedzie.push({
    z: "pokonany",
    do: "stop",
    trasa: [dol(pokonany), [XO, ZLACZE], [XD, ZLACZE], gora(stop)],
  })

  return {
    kod,
    szer: 336,
    wys: 540,
    wezly: [start, wej, ...warunki, ...wyjscia, pokonany, stop],
    krawedzie,
    kropki: [
      [XO, ZLACZE],
      [RAIL, wyjscia[1].y + 40],
      [RAIL, wyjscia[2].y + 40],
    ],
    uruchom: ({ zycie: z }) => {
      const kroki: Krok[] = [
        { wezel: "start", opis: "Program startuje od funkcji main." },
        {
          wezel: "wej",
          opis: `Program wczytuje ${z} do zmiennej zycie.`,
          wyjscie: [
            { rodzaj: "wyjscie", tekst: "Podaj życie bohatera: " },
            { rodzaj: "wejscie", tekst: `${z}\n` },
          ],
        },
      ]
      let trafiony = -1
      for (let i = 0; i < PROGI_ZYCIA.length; i++) {
        const p = PROGI_ZYCIA[i]
        const w = z > p.prog
        kroki.push({
          wezel: p.id,
          opis: w
            ? `Warunek \`zycie > ${p.prog}\`, czyli \`${z} > ${p.prog}\`, jest prawdziwy (T). Program wykonuje ten blok, a resztę pomija.`
            : `Warunek \`zycie > ${p.prog}\`, czyli \`${z} > ${p.prog}\`, jest fałszywy (N). Program sprawdza następny warunek.`,
          warunek: {
            kod: `zycie > ${p.prog}`,
            podstawienia: [`${z} > ${p.prog}`],
            wynik: w,
          },
        })
        if (w) {
          trafiony = i
          kroki.push({
            wezel: p.id2,
            opis: `Program wypisuje „${p.napis}” i przechodzi za całą instrukcję if-elseif-else.`,
            wyjscie: [{ rodzaj: "wyjscie", tekst: `${p.napis}\n` }],
          })
          break
        }
      }
      if (trafiony < 0)
        kroki.push({
          wezel: "pokonany",
          opis: "Żaden warunek nie jest prawdziwy, więc wykonuje się blok `else`. Program wypisuje „Pokonany”.",
          wyjscie: [{ rodzaj: "wyjscie", tekst: "Pokonany\n" }],
        })
      kroki.push({ wezel: "stop", opis: "Koniec programu." })

      const pominiete =
        trafiony < 0
          ? []
          : PROGI_ZYCIA.slice(trafiony + 1).filter((p) => z > p.prog)
      const notatka = pominiete.length
        ? `${pominiete.map((p) => "`" + `${z} > ${p.prog}` + "`").join(" i ")} to też prawda, ale program już tego nie sprawdza. Wykonuje się tylko pierwsza gałąź z prawdziwym warunkiem.`
        : "Program sprawdza warunki po kolei, od góry. Wykonuje się tylko pierwsza gałąź z prawdziwym warunkiem."
      return { kroki, notatka }
    },
  }
}

/* ---------- 4. zagnieżdżone if: podium ---------- */

function kodPodium(zBledem: boolean) {
  return [
    "#include <iostream>",
    "using namespace std;",
    "",
    "int main()",
    "{",
    "    int a, b, c;",
    '    cout << "Podaj punkty a, b, c: ";',
    "    cin >> a >> b >> c;",
    "",
    "    if (a <= b)",
    "    {",
    "        if (b <= c)",
    '            cout << a << " " << b << " " << c << endl;',
    "        else if (a <= c)",
    '            cout << a << " " << c << " " << b << endl;',
    "        else",
    '            cout << c << " " << a << " " << b << endl;',
    "    }",
    "    else",
    "    {",
    "        if (a <= c)",
    '            cout << b << " " << a << " " << c << endl;',
    zBledem ? "        else if (a <= c)" : "        else if (b <= c)",
    '            cout << b << " " << c << " " << a << endl;',
    "        else",
    '            cout << c << " " << b << " " << a << endl;',
    "    }",
    "    return 0;",
    "}",
  ]
}

type Zm = "a" | "b" | "c"

/** Gałęzie podium: warunek → [kolejność przy T, dalej przy N]. */
type Lisc = { id: string; kolejnosc: [Zm, Zm, Zm] }

function schematPodium(zBledem: boolean): Schemat {
  const kod = fragment(kodPodium(zBledem))
  const CX = 194
  const XL = 54
  const XR = 334
  const XLI = 152
  const XRI = 236
  const R1 = 250
  const R2 = 350
  const R3 = 440
  const ZLACZE = 490
  const [start, stop] = startStop(CX, 22, 520)
  const wej = wezel(
    "wej",
    "wejscie",
    CX,
    76,
    170,
    36,
    ["wczytaj", "a, b, c"],
    [nr(kod, "int a, b, c"), nr(kod, "Podaj"), nr(kod, "cin >>")]
  )
  const W = 104
  const H = 66
  const d0 = wezel(
    "d0",
    "decyzja",
    CX,
    150,
    W,
    H,
    ["a <= b"],
    [nr(kod, "if (a <= b)")]
  )
  const dl1 = wezel(
    "dl1",
    "decyzja",
    XL,
    R1,
    W,
    H,
    ["b <= c"],
    [nrLinii(kod, "{", 1), nr(kod, "if (b <= c)")]
  )
  const dl2 = wezel(
    "dl2",
    "decyzja",
    XL,
    R2,
    W,
    H,
    ["a <= c"],
    [nr(kod, "else if (a <= c)")]
  )
  const dr1 = wezel(
    "dr1",
    "decyzja",
    XR,
    R1,
    W,
    H,
    ["a <= c"],
    [nrLinii(kod, "else", 2), nrLinii(kod, "{", 2), nrLinii(kod, "if (a <= c)")]
  )
  const drugi = zBledem ? "a <= c" : "b <= c"
  const dr2 = wezel(
    "dr2",
    "decyzja",
    XR,
    R2,
    W,
    H,
    [drugi],
    [nr(kod, `else if (${drugi})`, zBledem ? 2 : 1)]
  )

  const lisc = (
    id: string,
    x: number,
    y: number,
    k: [Zm, Zm, Zm],
    linieDodatkowe: number[] = []
  ) =>
    wezel(
      id,
      "wyjscie",
      x,
      y,
      56,
      40,
      ["wypisz", k.join(" ")],
      [
        ...linieDodatkowe,
        nr(kod, `cout << ${k[0]} << " " << ${k[1]} << " " << ${k[2]}`),
      ]
    )
  const abc = lisc("abc", XLI, R1, ["a", "b", "c"])
  const acb = lisc("acb", XLI, R2, ["a", "c", "b"])
  const cab = lisc("cab", XL, R3, ["c", "a", "b"], [nrLinii(kod, "else", 1)])
  const bac = lisc("bac", XRI, R1, ["b", "a", "c"])
  const bca = lisc("bca", XRI, R2, ["b", "c", "a"])
  const cba = lisc("cba", XR, R3, ["c", "b", "a"], [nrLinii(kod, "else", 3)])

  const tLewo = (d: Wezel, o: Wezel): Krawedz => ({
    z: d.id,
    do: o.id,
    galaz: "T",
    trasa: [prawo(d), lewo(o)],
    napisy: [
      { tekst: "T", x: d.x + d.w / 2 + 5, y: d.y - 7, wyrownanie: "start" },
    ],
  })
  const tPrawo = (d: Wezel, o: Wezel): Krawedz => ({
    z: d.id,
    do: o.id,
    galaz: "T",
    trasa: [lewo(d), prawo(o)],
    napisy: [
      { tekst: "T", x: d.x - d.w / 2 - 5, y: d.y - 7, wyrownanie: "end" },
    ],
  })
  const nDol = (d: Wezel, o: Wezel): Krawedz => ({
    ...pion(d, o, "N"),
    napisy: [
      { tekst: "N", x: d.x + 8, y: d.y + d.h / 2 + 15, wyrownanie: "start" },
    ],
  })
  const doMagistrali = (o: Wezel, zLewej: boolean): Krawedz => ({
    z: o.id,
    do: "stop",
    trasa: [zLewej ? prawo(o) : lewo(o), [CX, o.y], gora(stop)],
  })
  const zDolu = (o: Wezel): Krawedz => ({
    z: o.id,
    do: "stop",
    trasa: [dol(o), [o.x, ZLACZE], [CX, ZLACZE], gora(stop)],
  })

  const wynikiLisci: Record<string, Lisc> = {
    abc: { id: "abc", kolejnosc: ["a", "b", "c"] },
    acb: { id: "acb", kolejnosc: ["a", "c", "b"] },
    cab: { id: "cab", kolejnosc: ["c", "a", "b"] },
    bac: { id: "bac", kolejnosc: ["b", "a", "c"] },
    bca: { id: "bca", kolejnosc: ["b", "c", "a"] },
    cba: { id: "cba", kolejnosc: ["c", "b", "a"] },
  }

  return {
    kod,
    szer: 388,
    wys: 542,
    wezly: [
      start,
      wej,
      d0,
      dl1,
      dl2,
      dr1,
      dr2,
      abc,
      acb,
      cab,
      bac,
      bca,
      cba,
      stop,
    ],
    krawedzie: [
      pion(start, wej),
      pion(wej, d0),
      {
        z: "d0",
        do: "dl1",
        galaz: "T",
        trasa: [lewo(d0), [XL, d0.y], gora(dl1)],
        napisy: [
          {
            tekst: "T",
            x: d0.x - d0.w / 2 - 6,
            y: d0.y - 7,
            wyrownanie: "end",
          },
        ],
      },
      {
        z: "d0",
        do: "dr1",
        galaz: "N",
        trasa: [prawo(d0), [XR, d0.y], gora(dr1)],
        napisy: [
          {
            tekst: "N",
            x: d0.x + d0.w / 2 + 6,
            y: d0.y - 7,
            wyrownanie: "start",
          },
        ],
      },
      tLewo(dl1, abc),
      nDol(dl1, dl2),
      tLewo(dl2, acb),
      nDol(dl2, cab),
      tPrawo(dr1, bac),
      nDol(dr1, dr2),
      tPrawo(dr2, bca),
      nDol(dr2, cba),
      doMagistrali(abc, true),
      doMagistrali(acb, true),
      doMagistrali(bac, false),
      doMagistrali(bca, false),
      zDolu(cab),
      zDolu(cba),
    ],
    kropki: [
      [CX, R1],
      [CX, R2],
      [CX, ZLACZE],
    ],
    nieosiagalne: zBledem
      ? "Do drugiego warunku `a <= c` program dochodzi tylko wtedy, gdy pierwszy `a <= c` jest fałszywy. Sprawdza więc to samo drugi raz i znowu dostaje fałsz. Gałąź T nigdy się nie wykona, więc ułożenie `b c a` nie pojawi się nigdy."
      : undefined,
    uruchom: (we) => {
      const { a, b, c } = we as Record<Zm, number>
      const kroki: Krok[] = [
        { wezel: "start", opis: "Program startuje od funkcji main." },
        {
          wezel: "wej",
          opis: `Program wczytuje punkty graczy: a = ${a}, b = ${b}, c = ${c}.`,
          wyjscie: [
            { rodzaj: "wyjscie", tekst: "Podaj punkty a, b, c: " },
            { rodzaj: "wejscie", tekst: `${a} ${b} ${c}\n` },
          ],
        },
      ]
      const wart: Record<Zm, number> = { a, b, c }
      const sprawdz = (id: string, l: Zm, p: Zm, dalej: string) => {
        const w = wart[l] <= wart[p]
        kroki.push({
          wezel: id,
          opis: `Warunek \`${l} <= ${p}\`, czyli \`${wart[l]} <= ${wart[p]}\`, jest ${prawdaFalsz(w)} (${tak(w)}). ${dalej}`,
          warunek: {
            kod: `${l} <= ${p}`,
            podstawienia: [`${wart[l]} <= ${wart[p]}`],
            wynik: w,
          },
        })
        return w
      }
      const wypisz = (id: string) => {
        const k = wynikiLisci[id].kolejnosc
        const liczby = k.map((z) => wart[z]).join(" ")
        kroki.push({
          wezel: id,
          opis: `Program wypisuje ${k.join(", ")}, czyli ${liczby}.`,
          wyjscie: [{ rodzaj: "wyjscie", tekst: `${liczby}\n` }],
        })
      }

      if (sprawdz("d0", "a", "b", "")) {
        kroki[kroki.length - 1].opis += "Program wchodzi do pierwszego bloku."
        if (sprawdz("dl1", "b", "c", "")) wypisz("abc")
        else if (sprawdz("dl2", "a", "c", "")) wypisz("acb")
        else wypisz("cab")
      } else {
        kroki[kroki.length - 1].opis += "Program przechodzi do bloku `else`."
        if (sprawdz("dr1", "a", "c", "")) wypisz("bac")
        else if (sprawdz("dr2", zBledem ? "a" : "b", "c", "")) wypisz("bca")
        else wypisz("cba")
      }
      for (const k of kroki) k.opis = k.opis.trimEnd()
      kroki.push({ wezel: "stop", opis: "Koniec programu." })
      return { kroki }
    },
  }
}

/** Wszystkie 6 ułożeń trzech różnych wartości. */
function permutacje(v: [number, number, number]): Wartosci[] {
  const [x, y, z] = v
  return [
    [x, y, z],
    [x, z, y],
    [y, x, z],
    [y, z, x],
    [z, x, y],
    [z, y, x],
  ].map(([a, b, c]) => ({ a, b, c }))
}

/** Każda kombinacja wartości 1, 2, 3 (także remisy): 27 przypadków. */
function wszystkieUklady(): Wartosci[] {
  const wynik: Wartosci[] = []
  for (const a of [1, 2, 3])
    for (const b of [1, 2, 3])
      for (const c of [1, 2, 3]) wynik.push({ a, b, c })
  return wynik
}

/* ---------- 5. switch: menu walki ---------- */

function kodSwitch(bezBreak: boolean) {
  const kod = [
    "#include <iostream>",
    "using namespace std;",
    "",
    "int main()",
    "{",
    "    int wybor;",
    '    cout << "Wybierz akcję (1-4): ";',
    "    cin >> wybor;",
    "",
    "    switch (wybor)",
    "    {",
    "        case 1:",
    '            cout << "Atakujesz mieczem." << endl;',
    "            break;",
    "        case 2:",
    '            cout << "Bronisz się tarczą." << endl;',
    "            break;",
    "        case 3:",
    '            cout << "Pijesz miksturę." << endl;',
    "            break;",
    "        case 4:",
    '            cout << "Uciekasz!" << endl;',
    "            break;",
    "        default:",
    '            cout << "Nie ma takiej opcji." << endl;',
    "    }",
    "    return 0;",
    "}",
  ]
  if (bezBreak) kod.splice(nr(kod, "break;", 2), 1)
  return kod
}

const AKCJE = [
  "Atakujesz mieczem.",
  "Bronisz się tarczą.",
  "Pijesz miksturę.",
  "Uciekasz!",
] as const

function schematSwitch(bezBreak: boolean): Schemat {
  const kod = fragment(kodSwitch(bezBreak))
  const XD = 80
  const XO = 262
  const RAIL = 362
  const ZLACZE = 568
  const RZEDY = [160, 250, 340, 430]
  const [start, stop] = startStop(XD, 22, 598)
  const wej = wezel(
    "wej",
    "wejscie",
    XD,
    76,
    140,
    36,
    ["wczytaj", "wybor"],
    [nr(kod, "int wybor"), nr(kod, "Wybierz"), nr(kod, "cin >>")]
  )
  const linieSwitch = nr(kod, "switch (wybor)")
  const porownania = RZEDY.map((y, i) =>
    wezel(
      `case${i + 1}`,
      "decyzja",
      XD,
      y,
      140,
      68,
      [`wybor == ${i + 1}`],
      [linieSwitch, nr(kod, `case ${i + 1}:`)]
    )
  )
  // Bez break w case 2 ta linia znika z kodu: blok ma wtedy tylko cout.
  const breakPo = (i: number) => {
    const linia = nr(kod, `"${AKCJE[i]}"`) + 1
    return kod[linia]?.trim() === "break;" ? [linia] : []
  }
  const akcje = AKCJE.map((napis, i) =>
    wezel(
      `akcja${i + 1}`,
      "wyjscie",
      XO,
      RZEDY[i],
      180,
      42,
      ["wypisz", `„${napis}”`],
      [nr(kod, `"${napis}"`), ...breakPo(i)]
    )
  )
  const domyslna = wezel(
    "default",
    "wyjscie",
    XO,
    520,
    180,
    42,
    ["wypisz", "„Nie ma takiej opcji.”"],
    [nr(kod, "default:"), nr(kod, "Nie ma takiej")]
  )

  const krawedzie: Krawedz[] = [pion(start, wej), pion(wej, porownania[0])]
  porownania.forEach((d, i) => {
    const o = akcje[i]
    krawedzie.push({
      z: d.id,
      do: o.id,
      galaz: "T",
      trasa: [prawo(d), lewo(o)],
      napisy: [{ tekst: "T", x: 162, y: d.y - 7 }],
    })
    const nastepny = porownania[i + 1]
    krawedzie.push(
      nastepny
        ? {
            ...pion(d, nastepny, "N"),
            napisy: [{ tekst: "N", x: XD + 8, y: d.y + d.h / 2 + 14 }],
          }
        : {
            z: d.id,
            do: "default",
            galaz: "N",
            trasa: [dol(d), [XD, domyslna.y], lewo(domyslna)],
            napisy: [
              { tekst: "N", x: XD + 8, y: d.y + d.h / 2 + 14 },
              { tekst: "default", x: 130, y: domyslna.y - 6 },
            ],
          }
    )
    if (bezBreak && i === 1) {
      krawedzie.push({
        ...pion(o, akcje[2]),
        uwaga: true,
        napisy: [
          { tekst: "brak break", x: XO + 8, y: o.y + 49, wyrownanie: "start" },
        ],
      })
    } else {
      krawedzie.push({
        z: o.id,
        do: "stop",
        trasa: [
          dol(o),
          [o.x, o.y + 40],
          [RAIL, o.y + 40],
          [RAIL, ZLACZE],
          [XD, ZLACZE],
          gora(stop),
        ],
        napisy: [{ tekst: "break", x: 312, y: o.y + 35 }],
      })
    }
  })
  krawedzie.push({
    z: "default",
    do: "stop",
    trasa: [dol(domyslna), [XO, ZLACZE], [XD, ZLACZE], gora(stop)],
  })

  return {
    kod,
    szer: 368,
    wys: 620,
    wezly: [start, wej, ...porownania, ...akcje, domyslna, stop],
    krawedzie,
    kropki: [
      [XO, ZLACZE],
      ...RZEDY.slice(1)
        .filter((_, i) => !(bezBreak && i === 0))
        .map((y): Punkt => [RAIL, y + 40]),
    ],
    uruchom: ({ wybor: w }) => {
      const kroki: Krok[] = [
        { wezel: "start", opis: "Program startuje od funkcji main." },
        {
          wezel: "wej",
          opis: `Program wczytuje ${w} do zmiennej wybor.`,
          wyjscie: [
            { rodzaj: "wyjscie", tekst: "Wybierz akcję (1-4): " },
            { rodzaj: "wejscie", tekst: `${w}\n` },
          ],
        },
      ]
      let wejscie = -1
      for (let i = 0; i < 4; i++) {
        const tk = w === i + 1
        kroki.push({
          wezel: `case${i + 1}`,
          opis: tk
            ? `\`switch\` porównuje \`wybor\` z \`case ${i + 1}\`: \`${w} == ${i + 1}\` to prawda (T). Program skacze do instrukcji z \`case ${i + 1}\`.`
            : `\`switch\` porównuje \`wybor\` z \`case ${i + 1}\`: \`${w} == ${i + 1}\` to fałsz (N). Program sprawdza następny \`case\`.`,
          warunek: {
            kod: `wybor == ${i + 1}`,
            podstawienia: [`${w} == ${i + 1}`],
            wynik: tk,
          },
        })
        if (tk) {
          wejscie = i
          break
        }
      }
      if (wejscie < 0) {
        kroki.push({
          wezel: "default",
          opis: "Żaden `case` nie pasuje, więc program wykonuje `default` i wypisuje „Nie ma takiej opcji.”. Po `default` nie trzeba `break`: to koniec `switch`.",
          wyjscie: [{ rodzaj: "wyjscie", tekst: "Nie ma takiej opcji.\n" }],
        })
      } else {
        // Od pasującego case program idzie w dół, aż trafi na break.
        for (let i = wejscie; i < 4; i++) {
          const maBreak = !(bezBreak && i === 1)
          const przelot = i > wejscie
          kroki.push({
            wezel: `akcja${i + 1}`,
            opis:
              (przelot
                ? `Program „przelatuje” do instrukcji z \`case ${i + 1}\`, bez sprawdzania warunku, i wypisuje „${AKCJE[i]}”.`
                : `Program wypisuje „${AKCJE[i]}”.`) +
              (maBreak
                ? " `break` kończy `switch`: program przeskakuje za klamrę zamykającą."
                : ` Tu nie ma \`break\`, więc program nie wychodzi ze \`switch\`, tylko wykonuje dalej instrukcje z \`case ${i + 2}\`.`),
            wyjscie: [{ rodzaj: "wyjscie", tekst: `${AKCJE[i]}\n` }],
          })
          if (maBreak) break
        }
      }
      kroki.push({ wezel: "stop", opis: "Koniec programu." })
      return {
        kroki,
        notatka:
          bezBreak && w === 2
            ? "Bez `break` program wykonuje instrukcje z `case 2` i z `case 3`. To przelatywanie (fall-through)."
            : undefined,
      }
    },
  }
}

/* ---------- rejestr ---------- */

export const PROGRAMY_SCHEMATU = {
  if: {
    tytul: "Instrukcja if: pułapka",
    opis: "Bohater wchodzi w korytarz z pułapką. Ustaw zręczność i zobacz, którą drogą idzie program.",
    zmienne: [
      {
        nazwa: "zrecznosc",
        etykieta: "Zręczność",
        min: 1,
        max: 10,
        start: 5,
        podpowiedz: "Pułapkę omija zręczność 7 lub więcej.",
      },
    ],
    stopka:
      "Instrukcja za blokiem if wykonuje się zawsze, niezależnie od warunku.",
    schemat: () => schematIf(),
    dziedzina: zakres("zrecznosc", 1, 10),
  },
  "if-else": {
    tytul: "Instrukcja if-else: czyja tura?",
    opis: "W parzystej turze rusza się gracz, w nieparzystej potwór. Zmień numer tury.",
    zmienne: [
      {
        nazwa: "tura",
        etykieta: "Numer tury",
        min: 1,
        max: 20,
        start: 2,
      },
    ],
    stopka:
      "Parzysta liczba dzieli się przez 2 bez reszty, więc tura % 2 == 0.",
    schemat: () => schematIfElse(),
    dziedzina: zakres("tura", 1, 20),
  },
  "else-if": {
    tytul: "Instrukcja if-elseif-else: stan zdrowia",
    opis: "Program sprawdza warunki od góry. Ustaw życie bohatera i zobacz, który warunek jako pierwszy jest prawdziwy.",
    zmienne: [
      {
        nazwa: "zycie",
        etykieta: "Życie bohatera",
        min: -10,
        max: 100,
        start: 40,
      },
    ],
    stopka:
      "Kolejność warunków ma znaczenie. Z warunkiem zycie > 0 na samej górze program wypisze „Ciężko ranny” także dla 90.",
    schemat: () => schematElseIf(),
    dziedzina: zakres("zycie", -10, 100),
  },
  podium: {
    tytul: "Zagnieżdżone instrukcje if: podium",
    opis: "Trzech graczy ma punkty a, b i c. Program wypisuje je od najmniejszej do największej. Wewnątrz każdego bloku stoi kolejna instrukcja if.",
    zmienne: [
      { nazwa: "a", etykieta: "Punkty gracza a", min: 0, max: 99, start: 20 },
      { nazwa: "b", etykieta: "Punkty gracza b", min: 0, max: 99, start: 30 },
      { nazwa: "c", etykieta: "Punkty gracza c", min: 0, max: 99, start: 10 },
    ],
    wariant: {
      etykieta: "Wersja z błędem",
      opis: "W bloku `else` drugi warunek `b <= c` zamieniono na `a <= c`. Taka pomyłka zdarza się przy kopiowaniu kodu.",
    },
    stopka:
      "Wcięcia w kodzie pokazują, który if siedzi w środku którego bloku.",
    schemat: schematPodium,
    dziedzina: wszystkieUklady(),
    testy: {
      przycisk: "Sprawdź wszystkie 6 ułożeń",
      przypadki: permutacje([10, 20, 30]),
      oczekiwane: ({ a, b, c }) => [a, b, c].sort((x, y) => x - y).join(" "),
      komunikat:
        "Program trzeba sprawdzić na każdym przypadku. Błędny warunek może siedzieć w gałęzi, do której pierwsze testy w ogóle nie docierają.",
    },
  },
  switch: {
    tytul: "Instrukcja switch: menu walki",
    opis: "Gracz wybiera akcję numerem. switch porównuje wybor z kolejnymi case i wykonuje pasujący.",
    zmienne: [
      {
        nazwa: "wybor",
        etykieta: "Wybór akcji",
        min: 0,
        max: 9,
        start: 2,
        podpowiedz: "1 atak · 2 obrona · 3 mikstura · 4 ucieczka",
      },
    ],
    wariant: {
      etykieta: "Usuń break w case 2",
      opis: "Bez `break` program nie wychodzi ze `switch`, tylko wykonuje dalej instrukcje z następnego `case`.",
    },
    stopka:
      "Schemat rysuje switch jako łańcuch porównań. Działa to tak samo jak if-elseif-else.",
    schemat: schematSwitch,
    dziedzina: zakres("wybor", 0, 9),
  },
} satisfies Record<string, ProgramSchematu>

export type ProgramSchematuId = keyof typeof PROGRAMY_SCHEMATU

/** Tekst, który program wypisuje w blokach wyjścia (bez zachęt i echa). */
export function wynikProgramu(p: Przebieg, s: Schemat) {
  const typ = new Map(s.wezly.map((w) => [w.id, w.typ]))
  return p.kroki
    .filter((k) => typ.get(k.wezel) === "wyjscie")
    .flatMap((k) => k.wyjscie ?? [])
    .map((k) => k.tekst)
    .join("")
}

/** Strzałka, którą program przechodzi z kroku `i` do kroku `i + 1`. */
export function krawedzKroku(s: Schemat, kroki: Krok[], i: number) {
  const z = kroki[i]
  const d = kroki[i + 1]
  if (!z || !d) return undefined
  return s.krawedzie.find(
    (k) =>
      k.z === z.wezel &&
      k.do === d.wezel &&
      (!z.warunek || k.galaz === tak(z.warunek.wynik))
  )
}

/** Bloki i strzałki, do których program nie dochodzi dla żadnego wejścia. */
export function nieosiagalne(s: Schemat, dziedzina: Wartosci[]) {
  const wezly = new Set<string>()
  const krawedzie = new Set<Krawedz>()
  for (const we of dziedzina) {
    const { kroki } = s.uruchom(we)
    kroki.forEach((k, i) => {
      wezly.add(k.wezel)
      const kr = krawedzKroku(s, kroki, i)
      if (kr) krawedzie.add(kr)
    })
  }
  return {
    wezly: new Set(s.wezly.filter((w) => !wezly.has(w.id)).map((w) => w.id)),
    krawedzie: new Set(s.krawedzie.filter((k) => !krawedzie.has(k))),
  }
}
