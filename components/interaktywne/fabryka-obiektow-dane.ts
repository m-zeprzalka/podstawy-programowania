/**
 * Dane i symulacja do laboratorium „Fabryka obiektów”.
 * Dwie klasy (Bohater i Kolko): pola, konstruktor z parametrami i metody.
 * Kolko jak w przykładzie prowadzącej (KolkoGraficzne.cpp): kolor,
 * wielkosc, kolorObwodki, wyswietlInfo() i skaluj(double oIle).
 * Z tych samych definicji korzysta „Diagram klasy”. Generator składa pełny
 * program C++, a symulacja metod robi dokładnie to, co ten program
 * (sprawdzone g++ -std=c++17 -Wall -Wextra).
 */

export type KlasaId = "Bohater" | "Kolko"

export type TypPola = "string" | "int"

export type Pole = {
  nazwa: string
  typ: TypPola
  /** Parametr konstruktora i settera, np. noweZycie. */
  parametr: string
  etykieta: string
  /** Zakres w formularzu (tylko pola int). */
  min?: number
  max?: number
}

export type Metoda = {
  nazwa: string
  parametr: { nazwa: string; typ: "int" | "double" } | null
  /** Ciało metody bez wcięcia klasy. */
  cialo: string[]
  /** Argumenty przycisków w fabryce, np. [10] lub [1.5, 0.5]. */
  argumenty: number[]
}

export type Wartosci = Record<string, string | number>

export type DefinicjaKlasy = {
  nazwa: KlasaId
  /** Rdzeń nazw zmiennych: bohater1, bohater2… */
  zmienna: string
  pola: Pole[]
  metody: Metoda[]
  /** Pole, dla którego „Diagram klasy” dodaje get i set. */
  getSet: string
  /** Wartości proponowane w formularzu dla kolejnych obiektów. */
  przyklady: Wartosci[]
  /** Obiekt tworzony w main „Diagramu klasy”. */
  wzor: Wartosci
}

/** Kolory kółek. W UI każdy ma swój token (chart-1…5). */
export const KOLORY = [
  "czerwony",
  "zielony",
  "niebieski",
  "złoty",
  "szary",
] as const
export type Kolor = (typeof KOLORY)[number]

export const KLASY: Record<KlasaId, DefinicjaKlasy> = {
  Bohater: {
    nazwa: "Bohater",
    zmienna: "bohater",
    pola: [
      { nazwa: "imie", typ: "string", parametr: "noweImie", etykieta: "Imię" },
      {
        nazwa: "zycie",
        typ: "int",
        parametr: "noweZycie",
        etykieta: "Życie",
        min: 1,
        max: 200,
      },
      {
        nazwa: "atak",
        typ: "int",
        parametr: "nowyAtak",
        etykieta: "Atak",
        min: 1,
        max: 50,
      },
    ],
    metody: [
      {
        nazwa: "przedstawSie",
        parametr: null,
        cialo: [
          'cout << "Jestem " << imie << ". Życie: " << zycie << ", atak: " << atak << endl;',
        ],
        argumenty: [],
      },
      {
        nazwa: "otrzymajObrazenia",
        parametr: { nazwa: "ile", typ: "int" },
        cialo: [
          "zycie = zycie - ile;",
          "if (zycie < 0)",
          "{",
          "    zycie = 0;",
          "}",
          'cout << imie << " dostaje " << ile << " obrażeń. Życie: " << zycie << endl;',
        ],
        argumenty: [10],
      },
    ],
    getSet: "zycie",
    przyklady: [
      { imie: "Aria", zycie: 100, atak: 12 },
      { imie: "Borin", zycie: 120, atak: 8 },
      { imie: "Cyra", zycie: 80, atak: 15 },
      { imie: "Dex", zycie: 90, atak: 10 },
    ],
    wzor: { imie: "Aria", zycie: 100, atak: 12 },
  },
  Kolko: {
    nazwa: "Kolko",
    zmienna: "kolko",
    pola: [
      {
        nazwa: "kolor",
        typ: "string",
        parametr: "nowyKolor",
        etykieta: "Kolor",
      },
      {
        nazwa: "wielkosc",
        typ: "int",
        parametr: "nowaWielkosc",
        etykieta: "Wielkość (promień)",
        min: 4,
        max: 60,
      },
      {
        nazwa: "kolorObwodki",
        typ: "string",
        parametr: "nowyKolorObwodki",
        etykieta: "Kolor obwódki",
      },
    ],
    metody: [
      {
        nazwa: "wyswietlInfo",
        parametr: null,
        cialo: [
          'cout << "Kółko (" << kolor << "): wielkość " << wielkosc << ", obwódka " << kolorObwodki << endl;',
        ],
        argumenty: [],
      },
      {
        nazwa: "skaluj",
        parametr: { nazwa: "oIle", typ: "double" },
        cialo: [
          "wielkosc = wielkosc * oIle;",
          'cout << "Kółko (" << kolor << ") ma teraz wielkość " << wielkosc << endl;',
        ],
        argumenty: [1.5, 0.5],
      },
    ],
    getSet: "wielkosc",
    przyklady: [
      { kolor: "czerwony", wielkosc: 30, kolorObwodki: "szary" },
      { kolor: "niebieski", wielkosc: 20, kolorObwodki: "złoty" },
      { kolor: "zielony", wielkosc: 45, kolorObwodki: "czerwony" },
      { kolor: "złoty", wielkosc: 12, kolorObwodki: "niebieski" },
    ],
    wzor: { kolor: "czerwony", wielkosc: 30, kolorObwodki: "szary" },
  },
}

export const MAKS_OBIEKTOW = 4
/** Limit wywołań metod: main zostaje czytelny, a int się nie przepełni. */
export const MAKS_WYWOLAN = 20
export const MAKS_DLUGOSC_TEKSTU = 12

/* ---------- kod C++ ---------- */

/** Linijka kodu i element klasy, którego dotyczy (do podświetlania). */
export type LiniaKodu = {
  tekst: string
  /** Nazwa pola, metody, konstruktora (nazwa klasy), getX lub setX. */
  czlon?: string
  /** Etykieta sekcji `public:` lub `private:`. */
  sekcja?: "public" | "private"
  /** Numer akcji w main (fabryka). */
  akcja?: number
}

export const NAGLOWEK: LiniaKodu[] = [
  { tekst: "#include <iostream>" },
  { tekst: "#include <string>" },
  { tekst: "using namespace std;" },
  { tekst: "" },
]

const WCIECIE = "    "

const wielka = (s: string) => s[0].toUpperCase() + s.slice(1)

export const nazwaGet = (pole: string) => `get${wielka(pole)}`
export const nazwaSet = (pole: string) => `set${wielka(pole)}`

export function pole(def: DefinicjaKlasy, nazwa: string): Pole {
  const p = def.pola.find((x) => x.nazwa === nazwa)
  if (!p) throw new Error(`${def.nazwa}: brak pola ${nazwa}`)
  return p
}

/** Blok funkcji: nagłówek, klamry i ciało, wcięte jak w klasie. */
function blok(naglowek: string, cialo: string[], czlon: string): LiniaKodu[] {
  return [naglowek, "{", ...cialo.map((l) => WCIECIE + l), "}"].map((l) => ({
    tekst: WCIECIE + l,
    czlon,
  }))
}

export function naglowekMetody(m: Metoda) {
  const p = m.parametr ? `${m.parametr.typ} ${m.parametr.nazwa}` : ""
  return `void ${m.nazwa}(${p})`
}

export function naglowekKonstruktora(def: DefinicjaKlasy) {
  const p = def.pola.map((x) => `${x.typ} ${x.parametr}`).join(", ")
  return `${def.nazwa}(${p})`
}

/** Elementy klasy w stałej kolejności: konstruktor, metody, get i set. */
function bloki(def: DefinicjaKlasy, getSet: boolean) {
  const konstruktor = {
    czlon: def.nazwa,
    linie: blok(
      naglowekKonstruktora(def),
      def.pola.map((x) => `${x.nazwa} = ${x.parametr};`),
      def.nazwa
    ),
  }
  const metody = def.metody.map((m) => ({
    czlon: m.nazwa,
    linie: blok(naglowekMetody(m), m.cialo, m.nazwa),
  }))
  if (!getSet) return { konstruktor, metody, dostep: [] }
  const p = pole(def, def.getSet)
  const get = nazwaGet(p.nazwa)
  const set = nazwaSet(p.nazwa)
  const dostep = [
    {
      czlon: get,
      linie: blok(`${p.typ} ${get}()`, [`return ${p.nazwa};`], get),
    },
    {
      czlon: set,
      linie: blok(
        `void ${set}(${p.typ} ${p.parametr})`,
        [
          `if (${p.parametr} < 0)`,
          "{",
          `    ${p.nazwa} = 0;`,
          "}",
          "else",
          "{",
          `    ${p.nazwa} = ${p.parametr};`,
          "}",
        ],
        set
      ),
    },
  ]
  return { konstruktor, metody, dostep }
}

/**
 * Definicja klasy. Pola i metody z listy `prywatne` trafiają do sekcji
 * private. Konstruktor oraz get i set są zawsze publiczne (main ich używa).
 */
export function kodKlasy(
  def: DefinicjaKlasy,
  {
    prywatne = [],
    getSet = false,
    zawszePrivate = false,
  }: {
    prywatne?: string[]
    getSet?: boolean
    /** Pokaż `private:` nawet bez prywatnych elementów (diagram). */
    zawszePrivate?: boolean
  } = {}
): LiniaKodu[] {
  const { konstruktor, metody, dostep } = bloki(def, getSet)
  const jest = (czlon: string) => prywatne.includes(czlon)

  const sekcja = (prywatna: boolean): LiniaKodu[] => {
    const pola = def.pola
      .filter((p) => jest(p.nazwa) === prywatna)
      .map((p) => ({ tekst: `${WCIECIE}${p.typ} ${p.nazwa};`, czlon: p.nazwa }))
    const funkcje = [
      ...(prywatna ? [] : [konstruktor]),
      ...metody.filter((m) => jest(m.czlon) === prywatna),
      ...(prywatna ? [] : dostep),
    ]
    const czesci = [
      ...(pola.length ? [pola] : []),
      ...funkcje.map((f) => f.linie),
    ]
    return czesci.flatMap((c, i) => (i ? [{ tekst: "" }, ...c] : c))
  }

  const publiczna = sekcja(false)
  const prywatna = sekcja(true)
  const linie: LiniaKodu[] = [
    { tekst: `class ${def.nazwa}` },
    { tekst: "{" },
    { tekst: "public:", sekcja: "public" },
    ...publiczna,
  ]
  if (prywatna.length || zawszePrivate) {
    linie.push(
      { tekst: "" },
      { tekst: "private:", sekcja: "private" },
      ...(prywatna.length
        ? prywatna
        : [{ tekst: `${WCIECIE}// nic prywatnego` }])
    )
  }
  linie.push({ tekst: "};" })
  return linie
}

/** Literał C++: tekst w cudzysłowie, liczba wprost. */
export function literal(p: Pole, v: string | number) {
  return p.typ === "string" ? `"${v}"` : String(v)
}

export function liniaTworzenia(
  def: DefinicjaKlasy,
  zmienna: string,
  w: Wartosci
) {
  const argumenty = def.pola.map((p) => literal(p, w[p.nazwa])).join(", ")
  return `${def.nazwa} ${zmienna}(${argumenty});`
}

export const wywolanie = (
  zmienna: string,
  metoda: string,
  argument: number | null
) => `${zmienna}.${metoda}(${argument ?? ""});`

/* ---------- formularz ---------- */

/** Tekst do pola string: litery, cyfry, spacja i łącznik, do 12 znaków. */
export function poprawnyTekst(t: string) {
  const s = t.trim()
  return (
    s.length > 0 &&
    s.length <= MAKS_DLUGOSC_TEKSTU &&
    /^[\p{L}\p{N} -]+$/u.test(s)
  )
}

/** Wartości z formularza po sprawdzeniu; null = coś jest niepoprawne. */
export function sprawdzWartosci(
  def: DefinicjaKlasy,
  w: Wartosci
): Wartosci | null {
  const wynik: Wartosci = {}
  for (const p of def.pola) {
    const v = w[p.nazwa]
    if (p.typ === "int") {
      const n = Number(v)
      if (!Number.isInteger(n) || n < (p.min ?? 0) || n > (p.max ?? 999))
        return null
      wynik[p.nazwa] = n
    } else {
      const s = String(v ?? "").trim()
      const zPalety = def.nazwa === "Kolko"
      if (zPalety ? !KOLORY.includes(s as Kolor) : !poprawnyTekst(s))
        return null
      wynik[p.nazwa] = s
    }
  }
  return wynik
}

/* ---------- symulacja ---------- */

export type Akcja =
  | { typ: "utworz"; wartosci: Wartosci }
  | {
      typ: "wywolaj"
      /** Numer obiektu w kolejności tworzenia (od 0). */
      obiekt: number
      metoda: string
      argument: number | null
    }

export type Zmiana = {
  pole: string
  przed: string | number
  po: string | number
  /** Krótki dopisek, np. „67.5 obcięte do int”. */
  uwaga?: string
}

export type StanObiektu = {
  zmienna: string
  wartosci: Wartosci
  /** Wartości z konstruktora (do paska życia). */
  start: Wartosci
}

export type Przebieg = {
  obiekty: StanObiektu[]
  /** Linijki ekranu i akcja, która je wypisała. */
  wyjscie: { tekst: string; akcja: number }[]
  /** Pełny program. */
  kod: LiniaKodu[]
  /** Zmiany pól w każdej akcji. */
  zmiany: Zmiana[][]
  wywolania: number
}

/** Jedna metoda na jednym obiekcie: nowy stan pól i wypisany tekst. */
export function wykonajMetode(
  klasa: KlasaId,
  w: Wartosci,
  metoda: string,
  argument: number | null
): { wartosci: Wartosci; wyjscie: string; zmiany: Zmiana[] } {
  const nowe = { ...w }
  const zmiany: Zmiana[] = []
  let wyjscie: string

  if (klasa === "Bohater" && metoda === "przedstawSie") {
    wyjscie = `Jestem ${w.imie}. Życie: ${w.zycie}, atak: ${w.atak}`
  } else if (klasa === "Bohater" && metoda === "otrzymajObrazenia") {
    const ile = argument ?? 0
    const roznica = Number(w.zycie) - ile
    const zycie = Math.max(0, roznica)
    nowe.zycie = zycie
    zmiany.push({
      pole: "zycie",
      przed: w.zycie,
      po: zycie,
      ...(roznica < 0 ? { uwaga: "nie schodzi poniżej 0" } : {}),
    })
    wyjscie = `${w.imie} dostaje ${ile} obrażeń. Życie: ${zycie}`
  } else if (klasa === "Kolko" && metoda === "wyswietlInfo") {
    wyjscie = `Kółko (${w.kolor}): wielkość ${w.wielkosc}, obwódka ${w.kolorObwodki}`
  } else if (klasa === "Kolko" && metoda === "skaluj") {
    // int = int * double: część po przecinku znika (obcięcie w stronę zera).
    const dokladnie = Number(w.wielkosc) * (argument ?? 1)
    const wielkosc = Math.trunc(dokladnie)
    nowe.wielkosc = wielkosc
    zmiany.push({
      pole: "wielkosc",
      przed: w.wielkosc,
      po: wielkosc,
      ...(dokladnie !== wielkosc
        ? { uwaga: `${dokladnie} obcięte do int` }
        : {}),
    })
    wyjscie = `Kółko (${w.kolor}) ma teraz wielkość ${wielkosc}`
  } else {
    throw new Error(`${klasa}: brak metody ${metoda}`)
  }
  return { wartosci: nowe, wyjscie, zmiany }
}

/** Wykonuje akcje po kolei i składa program, który robi to samo. */
export function przebieg(klasa: KlasaId, akcje: Akcja[]): Przebieg {
  const def = KLASY[klasa]
  const obiekty: StanObiektu[] = []
  const wyjscie: Przebieg["wyjscie"] = []
  const zmiany: Zmiana[][] = []
  const main: LiniaKodu[] = []
  let wywolania = 0

  akcje.forEach((a, nr) => {
    if (a.typ === "utworz") {
      const zmienna = `${def.zmienna}${obiekty.length + 1}`
      obiekty.push({ zmienna, wartosci: { ...a.wartosci }, start: a.wartosci })
      main.push({
        tekst: WCIECIE + liniaTworzenia(def, zmienna, a.wartosci),
        czlon: def.nazwa,
        akcja: nr,
      })
      zmiany.push([])
      return
    }
    const o = obiekty[a.obiekt]
    const wynik = wykonajMetode(klasa, o.wartosci, a.metoda, a.argument)
    o.wartosci = wynik.wartosci
    wyjscie.push({ tekst: wynik.wyjscie, akcja: nr })
    zmiany.push(wynik.zmiany)
    wywolania++
    main.push({
      tekst: WCIECIE + wywolanie(o.zmienna, a.metoda, a.argument),
      czlon: a.metoda,
      akcja: nr,
    })
  })

  const kod: LiniaKodu[] = [
    ...NAGLOWEK,
    ...kodKlasy(def),
    { tekst: "" },
    { tekst: "int main()" },
    { tekst: "{" },
    ...(main.length
      ? main
      : [{ tekst: `${WCIECIE}// Tu pojawią się obiekty.` }]),
    { tekst: `${WCIECIE}return 0;` },
    { tekst: "}" },
  ]

  return { obiekty, wyjscie, kod, zmiany, wywolania }
}
