/**
 * Dane i symulacja do laboratorium „Szyfr Cezara”.
 * Każda litera przesuwa się w alfabecie o stałą liczbę miejsc, a za Z
 * wracamy do A. `przetworz()` robi dokładnie to, co program z
 * `kodProgramu()` (sprawdzone g++ 13 dla wielu napisów i przesunięć).
 */

export const ALFABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
export const PRZESUNIECIE = { min: 0, max: 25 } as const
export const MAKS_DLUGOSC = 40

export type Tryb = "szyfruj" | "odszyfruj"

/**
 * Ile miejsc do przodu naprawdę przesuwamy. Odszyfrowanie o k to
 * przesunięcie o 26 - k do przodu, czyli o k do tyłu.
 */
export const skok = (k: number, tryb: Tryb) => (tryb === "szyfruj" ? k : 26 - k)

const A = 65
const Z = 90
const a = 97
const z = 122

/** To samo co funkcja `szyfrujZnak` w C++, na kodach znaków. */
export function szyfrujKod(c: number, przesuniecie: number): number {
  if (c >= A && c <= Z) return A + ((c - A + przesuniecie) % 26)
  if (c >= a && c <= z) return a + ((c - a + przesuniecie) % 26)
  return c
}

export const szyfrujZnak = (znak: string, przesuniecie: number) =>
  String.fromCharCode(szyfrujKod(znak.charCodeAt(0), przesuniecie))

/**
 * Cały napis. Znaki spoza A–Z i a–z (też polskie litery) zostają bez zmian,
 * tak samo jak ich bajty w C++.
 */
export function przetworz(tekst: string, k: number, tryb: Tryb): string {
  const s = skok(k, tryb)
  return Array.from(tekst, (znak) =>
    znak.length === 1 ? szyfrujZnak(znak, s) : znak
  ).join("")
}

/** Rachunek na kodach ASCII dla jednej litery. */
export type Rachunek = {
  znak: string
  kod: number
  /** 'A' dla wielkich liter, 'a' dla małych. */
  baza: "A" | "a"
  kodBazy: number
  /** Numer litery w alfabecie: 0 dla A, 25 dla Z. */
  pozycja: number
  przesuniecie: number
  suma: number
  nowaPozycja: number
  wynikKod: number
  wynik: string
}

export function rachunek(znak: string, przesuniecie: number): Rachunek | null {
  if (znak.length !== 1) return null
  const kod = znak.charCodeAt(0)
  const wielka = kod >= A && kod <= Z
  const mala = kod >= a && kod <= z
  if (!wielka && !mala) return null
  const kodBazy = wielka ? A : a
  const pozycja = kod - kodBazy
  const suma = pozycja + przesuniecie
  const nowaPozycja = suma % 26
  const wynikKod = kodBazy + nowaPozycja
  return {
    znak,
    kod,
    baza: wielka ? "A" : "a",
    kodBazy,
    pozycja,
    przesuniecie,
    suma,
    nowaPozycja,
    wynikKod,
    wynik: String.fromCharCode(wynikKod),
  }
}

/** Napis jako literał C++ w cudzysłowie. */
export function literal(napis: string): string {
  return `"${napis.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`
}

export function kodProgramu(tekst: string, k: number, tryb: Tryb): string[] {
  const wywolanie =
    tryb === "szyfruj"
      ? "        wynik += szyfrujZnak(tekst[i], przesuniecie);"
      : "        wynik += szyfrujZnak(tekst[i], 26 - przesuniecie);"
  return [
    "#include <iostream>",
    "#include <string>",
    "using namespace std;",
    "",
    "// Przesuwa literę o podaną liczbę miejsc w alfabecie.",
    "char szyfrujZnak(char c, int przesuniecie)",
    "{",
    "    if (c >= 'A' && c <= 'Z')",
    "    {",
    "        return 'A' + (c - 'A' + przesuniecie) % 26;",
    "    }",
    "    if (c >= 'a' && c <= 'z')",
    "    {",
    "        return 'a' + (c - 'a' + przesuniecie) % 26;",
    "    }",
    "    return c;  // inne znaki bez zmian",
    "}",
    "",
    "int main()",
    "{",
    `    string tekst = ${literal(tekst)};`,
    `    int przesuniecie = ${k};`,
    '    string wynik = "";',
    "    int dlugosc = tekst.length();",
    "    for (int i = 0; i < dlugosc; i++)",
    "    {",
    ...(tryb === "odszyfruj"
      ? [`        // ${26 - k} do przodu to ${k} do tyłu`]
      : []),
    wywolanie,
    "    }",
    "    cout << wynik << endl;",
    "    return 0;",
    "}",
  ]
}
