/**
 * Reguły nazw (identyfikatorów) w C++17 do przykładu „Sprawdź nazwę”.
 * Sprawdzone z g++ 13 (-std=c++17 -Wall).
 */

/** Słowa kluczowe C++17 (razem z true, false i nullptr). */
export const SLOWA_KLUCZOWE = new Set([
  "alignas",
  "alignof",
  "asm",
  "auto",
  "bool",
  "break",
  "case",
  "catch",
  "char",
  "char16_t",
  "char32_t",
  "class",
  "const",
  "constexpr",
  "const_cast",
  "continue",
  "decltype",
  "default",
  "delete",
  "do",
  "double",
  "dynamic_cast",
  "else",
  "enum",
  "explicit",
  "export",
  "extern",
  "false",
  "float",
  "for",
  "friend",
  "goto",
  "if",
  "inline",
  "int",
  "long",
  "mutable",
  "namespace",
  "new",
  "noexcept",
  "nullptr",
  "operator",
  "private",
  "protected",
  "public",
  "register",
  "reinterpret_cast",
  "return",
  "short",
  "signed",
  "sizeof",
  "static",
  "static_assert",
  "static_cast",
  "struct",
  "switch",
  "template",
  "this",
  "thread_local",
  "throw",
  "true",
  "try",
  "typedef",
  "typeid",
  "typename",
  "union",
  "unsigned",
  "using",
  "virtual",
  "void",
  "volatile",
  "wchar_t",
  "while",
])

/** Zapasowe zapisy operatorów: też nie mogą być nazwami. */
export const ZAPASOWE_OPERATORY: Record<string, string> = {
  and: "&&",
  and_eq: "&=",
  bitand: "&",
  bitor: "|",
  compl: "~",
  not: "!",
  not_eq: "!=",
  or: "||",
  or_eq: "|=",
  xor: "^",
  xor_eq: "^=",
}

/** Słowa kluczowe dodane w C++20 (w C++17 g++ ostrzega przy -Wall). */
export const SLOWA_CPP20 = new Set([
  "char8_t",
  "concept",
  "consteval",
  "constinit",
  "co_await",
  "co_return",
  "co_yield",
  "requires",
])

/** Nazwy, które już coś znaczą w typowym programie z kursu. */
const ZAJETE: Record<string, string> = {
  main: "`main` to nazwa głównej funkcji programu. Zmienna o tej nazwie tylko myli.",
  cout: "`cout` to strumień wyjścia. Zmienna o tej nazwie go zasłoni i `cout <<` przestanie wypisywać.",
  cin: "`cin` to strumień wejścia. Zmienna o tej nazwie go zasłoni i `cin >>` przestanie wczytywać.",
  endl: "`endl` to koniec linii. Zmienna o tej nazwie go zasłoni i `cout << endl` wypisze jej wartość.",
  string:
    "`string` to typ tekstu. Zmienna o tej nazwie go zasłoni i nie zadeklarujesz już tekstu.",
}

const POLSKIE = "ąćęłńóśźżĄĆĘŁŃÓŚŹŻ"
const BEZ_OGONKOW = "acelnoszzACELNOSZZ"

export type Rodzaj =
  "litera" | "cyfra" | "podkreslnik" | "polska" | "dolar" | "unicode" | "zly"

/** Rodzaj pojedynczego znaku w nazwie. */
export function rodzajZnaku(z: string): Rodzaj {
  if (/^[A-Za-z]$/.test(z)) return "litera"
  if (/^[0-9]$/.test(z)) return "cyfra"
  if (z === "_") return "podkreslnik"
  if (POLSKIE.includes(z)) return "polska"
  if (z === "$") return "dolar"
  if ((z.codePointAt(0) ?? 0) > 127 && !/\s/u.test(z)) return "unicode"
  return "zly"
}

/** Czytelna nazwa znaku: spacja, myślnik… */
export function nazwaZnaku(z: string) {
  const nazwy: Record<string, string> = {
    " ": "spacja",
    "-": "myślnik (-)",
    ".": "kropka (.)",
    ",": "przecinek (,)",
    "!": "wykrzyknik (!)",
    "?": "znak zapytania (?)",
    "'": "apostrof (')",
    '"': 'cudzysłów (")',
    "\t": "tabulator",
  }
  return nazwy[z] ?? `znak ${z}`
}

export type Ocena = "ok" | "uwaga" | "blad"

export type Regula = { tekst: string; ocena: Ocena; szczegol?: string }

export type Uwaga = { ocena: Ocena | "info"; tekst: string }

export type Sprawdzenie = {
  nazwa: string
  znaki: { z: string; rodzaj: Rodzaj; zly: boolean }[]
  reguly: Regula[]
  uwagi: Uwaga[]
  werdykt: Ocena
  /** Odmiany wielkości liter, gdy nazwa ma wielką literę. */
  wielkosc?: { slowo: string; kluczowe: boolean }[]
  /** Poprawiona nazwa do kliknięcia. */
  propozycja?: string
}

const bezOgonkow = (s: string) =>
  [...s]
    .map((z) => {
      const i = POLSKIE.indexOf(z)
      return i >= 0 ? BEZ_OGONKOW[i] : z
    })
    .join("")

const zWielkiej = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
const zMalej = (s: string) => s.charAt(0).toLowerCase() + s.slice(1)

/** Propozycja poprawnej nazwy w stylu camelCase, np. moc-ataku → mocAtaku. */
export function zaproponuj(nazwa: string): string | undefined {
  const czesci = bezOgonkow(nazwa)
    .split(/[^A-Za-z0-9]+/)
    .filter(Boolean)
  if (!czesci.length) return undefined
  // Cyfry z początku przenosimy na koniec: 2gracz → gracz2.
  const m = /^(\d+)(.*)$/.exec(czesci[0])
  if (m) {
    if (m[2]) czesci[0] = m[2] + m[1]
    else if (czesci.length > 1) czesci.push(czesci.shift() as string)
    else return undefined
  }
  const slowa = czesci.map((c) =>
    c.length > 1 && c === c.toUpperCase() ? c.toLowerCase() : c
  )
  const wynik = slowa
    .map((c, i) => (i === 0 ? zMalej(c) : zWielkiej(c)))
    .join("")
  if (/^\d/.test(wynik)) return undefined
  if (SLOWA_KLUCZOWE.has(wynik) || wynik in ZAPASOWE_OPERATORY) return undefined
  if (
    SLOWA_CPP20.has(wynik) ||
    wynik in ZAJETE ||
    wynik.toLowerCase() === "null"
  ) {
    return undefined
  }
  return wynik === nazwa ? undefined : wynik
}

/** Sprawdza nazwę zmiennej według reguł C++. */
export function sprawdz(wejscie: string): Sprawdzenie {
  const nazwa = wejscie.trim()
  const lista = [...nazwa]
  const znaki = lista.map((z, i) => {
    const rodzaj = rodzajZnaku(z)
    return {
      z,
      rodzaj,
      zly: rodzaj === "zly" || (i === 0 && rodzaj === "cyfra"),
    }
  })

  // 1. Pierwszy znak.
  const pierwszy = znaki[0]
  let start: Regula
  if (!pierwszy) {
    start = { tekst: "Zaczyna się od litery albo _", ocena: "blad" }
  } else if (pierwszy.rodzaj === "cyfra") {
    start = {
      tekst: "Zaczyna się od litery albo _",
      ocena: "blad",
      szczegol: `Zaczyna się od cyfry ${pierwszy.z}. Cyfry mogą być dalej, np. gracz2.`,
    }
  } else if (pierwszy.rodzaj === "zly") {
    start = {
      tekst: "Zaczyna się od litery albo _",
      ocena: "blad",
      szczegol: `Zaczyna się od: ${nazwaZnaku(pierwszy.z)}.`,
    }
  } else if (pierwszy.rodzaj === "dolar" || pierwszy.rodzaj === "unicode") {
    start = {
      tekst: "Zaczyna się od litery albo _",
      ocena: "uwaga",
      szczegol: `Zaczyna się od ${pierwszy.z}: to nie jest litera a–z ani A–Z.`,
    }
  } else {
    start = { tekst: "Zaczyna się od litery albo _", ocena: "ok" }
  }

  // 2. Dozwolone znaki.
  const zle = [
    ...new Set(znaki.filter((z) => z.rodzaj === "zly").map((z) => z.z)),
  ]
  const obce = [
    ...new Set(
      znaki
        .filter((z) => z.rodzaj === "dolar" || z.rodzaj === "unicode")
        .map((z) => z.z)
    ),
  ]
  let dozwolone: Regula
  if (zle.length) {
    dozwolone = {
      tekst: "Zawiera tylko litery, cyfry i _",
      ocena: "blad",
      szczegol: `Niedozwolone: ${zle.map(nazwaZnaku).join(", ")}.${
        zle.includes(" ") || zle.includes("-")
          ? " Kolejne słowa łącz bez przerwy, a każde następne zaczynaj wielką literą."
          : ""
      }`,
    }
  } else if (obce.length) {
    dozwolone = {
      tekst: "Zawiera tylko litery, cyfry i _",
      ocena: "uwaga",
      szczegol: obce.includes("$")
        ? "Znak $ g++ przyjmie, ale nie należy on do standardu C++. Nie używaj go."
        : obce.length === 1
          ? `Znak ${obce[0]} jest spoza alfabetu angielskiego. Jedne kompilatory go przyjmą, inne nie.`
          : `Znaki ${obce.join(" ")} są spoza alfabetu angielskiego. Jedne kompilatory je przyjmą, inne nie.`,
    }
  } else {
    dozwolone = { tekst: "Zawiera tylko litery, cyfry i _", ocena: "ok" }
  }

  // 3. Słowa kluczowe.
  let klucz: Regula
  if (SLOWA_KLUCZOWE.has(nazwa)) {
    klucz = {
      tekst: "Nie jest słowem kluczowym",
      ocena: "blad",
      szczegol: `${nazwa} to słowo kluczowe C++. Ma już swoje znaczenie, więc nie może być nazwą.`,
    }
  } else if (nazwa in ZAPASOWE_OPERATORY) {
    klucz = {
      tekst: "Nie jest słowem kluczowym",
      ocena: "blad",
      szczegol: `${nazwa} to w C++ inny zapis operatora ${ZAPASOWE_OPERATORY[nazwa]}, więc nie może być nazwą.`,
    }
  } else if (SLOWA_CPP20.has(nazwa)) {
    klucz = {
      tekst: "Nie jest słowem kluczowym",
      ocena: "uwaga",
      szczegol: `W nowszym C++20 ${nazwa} to słowo kluczowe. Wybierz inną nazwę.`,
    }
  } else {
    klucz = { tekst: "Nie jest słowem kluczowym", ocena: "ok" }
  }

  // 4. Polskie litery.
  const polskie = znaki.filter((z) => z.rodzaj === "polska")
  const polskieRegula: Regula = polskie.length
    ? {
        tekst: "Bez polskich liter",
        ocena: "uwaga",
        szczegol: `g++ przyjmie ${nazwa}, ale inne narzędzia mogą mieć z tym kłopot. Piszemy ${bezOgonkow(nazwa)}.`,
      }
    : { tekst: "Bez polskich liter", ocena: "ok" }

  const reguly = [start, dozwolone, klucz, polskieRegula]

  // Dodatkowe uwagi.
  const uwagi: Uwaga[] = []
  if (nazwa === "NULL") {
    uwagi.push({
      ocena: "blad",
      tekst:
        "`NULL` to w C++ specjalna nazwa (makro). Z `#include <iostream>` taka zmienna się nie skompiluje.",
    })
  }
  if (/^_[A-Z]/.test(nazwa) || nazwa.includes("__")) {
    uwagi.push({
      ocena: "uwaga",
      tekst:
        "Nazwy z `_` i wielką literą na początku albo z `__` w środku są zarezerwowane dla kompilatora. Program może działać, ale lepiej ich unikać.",
    })
  } else if (nazwa.startsWith("_")) {
    uwagi.push({
      ocena: "info",
      tekst:
        "Nazwa z `_` na początku jest poprawna, ale w kursie tak nie piszemy.",
    })
  }
  if (nazwa in ZAJETE) {
    uwagi.push({ ocena: "uwaga", tekst: ZAJETE[nazwa] })
  }
  const male = nazwa.toLowerCase()
  if (
    male !== nazwa &&
    (SLOWA_KLUCZOWE.has(male) || male in ZAPASOWE_OPERATORY)
  ) {
    uwagi.push({
      ocena: "uwaga",
      tekst: `\`${nazwa}\` to nie \`${male}\`. Różni się wielkością liter, więc C++ przyjmie tę nazwę. Ale łatwo się pomylić.`,
    })
  }

  const blad =
    reguly.some((r) => r.ocena === "blad") ||
    uwagi.some((u) => u.ocena === "blad")
  const uwaga =
    reguly.some((r) => r.ocena === "uwaga") ||
    uwagi.some((u) => u.ocena === "uwaga")
  const werdykt: Ocena = blad ? "blad" : uwaga ? "uwaga" : "ok"

  // Styl (tylko dla nazw bez błędów).
  if (!blad && nazwa) {
    if (lista.length === 1) {
      uwagi.push({
        ocena: "info",
        tekst: `Nazwa ${nazwa} nic nie mówi. Lepiej, gdy mówi, co jest w środku: zloto, zycie.`,
      })
    } else if (/[A-Za-z0-9]_+[A-Za-z0-9]/.test(nazwa)) {
      uwagi.push({
        ocena: "info",
        tekst:
          "Poprawna, ale w kursie piszemy camelCase: kolejne słowa zaczynamy wielką literą, bez _.",
      })
    } else if (/^[A-Z]/.test(nazwa) && nazwa !== nazwa.toUpperCase()) {
      uwagi.push({
        ocena: "info",
        tekst: "Nazwy zmiennych zaczynamy w kursie małą literą.",
      })
    } else if (/[A-Z]/.test(nazwa) && nazwa === nazwa.toUpperCase()) {
      uwagi.push({
        ocena: "info",
        tekst:
          "WIELKIMI LITERAMI pisze się zwykle stałe, a nie zwykłe zmienne.",
      })
    }
  }

  let wielkosc: Sprawdzenie["wielkosc"]
  if (/[A-ZĄĆĘŁŃÓŚŹŻ]/.test(nazwa)) {
    const warianty = [
      nazwa,
      nazwa.toLowerCase(),
      zWielkiej(nazwa.toLowerCase()),
      nazwa.toUpperCase(),
    ]
    wielkosc = [...new Set(warianty)].slice(0, 3).map((slowo) => ({
      slowo,
      kluczowe: SLOWA_KLUCZOWE.has(slowo) || slowo in ZAPASOWE_OPERATORY,
    }))
  }

  const propozycja =
    werdykt !== "ok" || uwagi.some((u) => u.ocena === "info")
      ? zaproponuj(nazwa)
      : undefined

  return { nazwa, znaki, reguly, uwagi, werdykt, wielkosc, propozycja }
}
