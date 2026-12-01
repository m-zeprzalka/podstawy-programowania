/**
 * Dane do laboratorium „Napis: szuflady ze znakami”.
 * string w C++ to rząd bajtów (typ char). Litery ASCII zajmują 1 bajt,
 * a polskie litery w UTF-8 po 2 bajty, więc length() liczy bajty, nie litery.
 * Programy i ich wyjście sprawdzone g++ 13 (-std=c++17 -Wall -Wextra).
 */

export const MAKS_BAJTOW = 16

export const PRZYKLADY = ["Smok", "Żmija", "Aria Mag"] as const

const koder = new TextEncoder()

/** Bajty napisu w UTF-8, czyli to, co leży w szufladach stringa. */
export const bajty = (napis: string) => Array.from(koder.encode(napis))

/** Przycina napis do `maks` bajtów, nie rozcinając liter na pół. */
export function przytnij(napis: string, maks = MAKS_BAJTOW): string {
  let wynik = ""
  let suma = 0
  for (const znak of napis) {
    const ile = koder.encode(znak).length
    if (suma + ile > maks) break
    wynik += znak
    suma += ile
  }
  return wynik
}

export type Szuflada = { indeks: number; kod: number }

/** Jeden widoczny znak i jego szuflady (1 bajt, a polska litera 2). */
export type ZnakNapisu = { znak: string; szuflady: Szuflada[] }

export function rozbierz(napis: string): ZnakNapisu[] {
  let indeks = 0
  return Array.from(napis, (znak) => ({
    znak,
    szuflady: bajty(znak).map((kod) => ({ indeks: indeks++, kod })),
  }))
}

/** Napis jako literał C++ w cudzysłowie. */
export function literal(napis: string): string {
  return `"${napis.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`
}

/** Bajt jako znak C++ w apostrofach: 'S', ' ', '\0'. Bajty ≥ 128 to null. */
export function znakCpp(kod: number): string | null {
  if (kod === 0) return "'\\0'"
  if (kod === 39) return "'\\''"
  if (kod === 92) return "'\\\\'"
  if (kod >= 32 && kod < 127) return `'${String.fromCharCode(kod)}'`
  return null
}

/** Ten sam bajt odczytany jako `(int)` z typu char (od -128 do 127). */
export const kodZeZnakiem = (kod: number) => (kod > 127 ? kod - 256 : kod)

/** Program pokazany w laboratorium: `i` to indeks dla `imie.at(i)`. */
export function kodProgramu(napis: string, i: number): string[] {
  return [
    "#include <iostream>",
    "#include <string>",
    "using namespace std;",
    "",
    "int main()",
    "{",
    `    string imie = ${literal(napis)};`,
    "    cout << imie.length() << endl;",
    "    cout << imie[0] << endl;",
    `    cout << imie.at(${i}) << endl;`,
    "    cout << imie[imie.length() - 1] << endl;",
    "    return 0;",
    "}",
  ]
}

export type Uruchomienie = {
  /** Bajty wypisane na standardowe wyjście. */
  wyjscie: number[]
  /** Komunikat z stderr, gdy at() zgłosi błąd (program się kończy). */
  blad: string | null
}

/**
 * Symulacja programu z `kodProgramu`. Gdy `i` jest za ostatnią szufladą,
 * at() rzuca out_of_range i ostatnia linijka już się nie wykona.
 */
export function uruchom(napis: string, i: number): Uruchomienie {
  const b = bajty(napis)
  const n = b.length
  const wyjscie = [...bajty(String(n)), 10]
  // imie[0] przy pustym napisie to '\0' (bajt 0).
  wyjscie.push(n > 0 ? b[0] : 0, 10)
  if (i >= n) {
    return {
      wyjscie,
      blad:
        "terminate called after throwing an instance of 'std::out_of_range'\n" +
        `  what():  basic_string::at: __n (which is ${i}) >= this->size() (which is ${n})`,
    }
  }
  wyjscie.push(b[i], 10, b[n - 1], 10)
  return { wyjscie, blad: null }
}

/* ---------- sklejanie ---------- */

export const TYTUL = "Ognisty"

export function kodSklejania(imie: string, tytul: string): string[] {
  return [
    "#include <iostream>",
    "#include <string>",
    "using namespace std;",
    "",
    "int main()",
    "{",
    `    string imie = ${literal(imie)};`,
    `    string tytul = ${literal(tytul)};`,
    '    string pelne = imie + " " + tytul;',
    "    cout << pelne << endl;",
    "    cout << pelne.length() << endl;",
    "    return 0;",
    "}",
  ]
}

/** Wyjście programu z `kodSklejania` (jako tekst). */
export function wynikSklejania(imie: string, tytul: string): string {
  const pelne = `${imie} ${tytul}`
  return `${pelne}\n${bajty(pelne).length}\n`
}

/** Dwa literały: błąd kompilacji (komunikat g++ 13) i poprawka. */
export const PULAPKA = {
  zle: ['string napis = "Ala" + "kot";'],
  blad: "error: invalid operands of types 'const char [4]' and 'const char [4]' to binary 'operator+'",
  dobrze: ['string ala = "Ala";', 'string napis = ala + "kot";'],
  wynik: "Alakot",
} as const
