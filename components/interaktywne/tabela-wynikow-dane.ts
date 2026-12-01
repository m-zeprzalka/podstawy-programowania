/**
 * Dane i symulacja do laboratorium „Tabela wyników”: formatowanie konsoli
 * manipulatorami z <iomanip>. `wyjscie()` zwraca dokładnie to, co wypisze
 * program z `kodProgramu()` (sprawdzone g++ 13 na siatce ustawień).
 *
 * Zasady strumienia, które odwzorowujemy:
 * - setw(n) działa tylko na najbliższy element, potem szerokość wraca do 0,
 * - left, right, fixed, setprecision i setfill zostają do odwołania,
 * - bez fixed setprecision(p) to p cyfr znaczących (jak printf "%.pg"),
 *   z fixed to p cyfr po kropce (jak printf "%.pf"),
 * - setw niczego nie ucina: za długi tekst wychodzi poza kolumnę.
 */

export type Wyrownanie = "left" | "right"
export type Wypelnienie = " " | "."

export type Ustawienia = {
  szerGracz: number
  wyrGracz: Wyrownanie
  szerPunkty: number
  wyrPunkty: Wyrownanie
  szerCelnosc: number
  fixed: boolean
  precyzja: number
  wypelnienie: Wypelnienie
}

export const SZEROKOSC = { min: 0, max: 20 } as const
export const PRECYZJA = { min: 0, max: 6 } as const

export const DOMYSLNE: Ustawienia = {
  szerGracz: 10,
  wyrGracz: "left",
  szerPunkty: 8,
  wyrPunkty: "right",
  szerCelnosc: 8,
  fixed: false,
  precyzja: 6,
  wypelnienie: " ",
}

export type Wiersz = {
  gracz: string
  punkty: number
  /** Celność w procentach. */
  celnosc: number
  /** Ta sama liczba zapisana jak w kodzie C++. */
  literal: string
}

/** Najlepsze wyniki (imiona bez polskich liter: setw liczy bajty). */
export const WIERSZE: readonly Wiersz[] = [
  { gracz: "Aria", punkty: 1250, celnosc: 87.456, literal: "87.456" },
  { gracz: "Borin", punkty: 980, celnosc: 91.0, literal: "91.0" },
  { gracz: "Celeste", punkty: 615, celnosc: 42.75, literal: "42.75" },
  { gracz: "Dorian", punkty: 120, celnosc: 100.0, literal: "100.0" },
  { gracz: "Eryk", punkty: 15, celnosc: 9.99, literal: "9.99" },
]

/* ---------- liczby zmiennoprzecinkowe jak w glibc ---------- */

// Projekt celuje w ES2017, więc bez literałów 0n, 1n…
const B0 = BigInt(0)
const B1 = BigInt(1)
const B2 = BigInt(2)
const B5 = BigInt(5)
const B10 = BigInt(10)

/** podstawa^wykladnik dla BigInt (bez operatora **). */
function potega(podstawa: bigint, wykladnik: number): bigint {
  let wynik = B1
  let p = podstawa
  let w = wykladnik
  while (w > 0) {
    if (w & 1) wynik *= p
    p *= p
    w >>= 1
  }
  return wynik
}

/**
 * Dokładna wartość dodatniego double jako `calkowita / 10^skala`.
 * Każdy double ma skończone rozwinięcie dziesiętne, więc BigInt wystarczy.
 */
function dokladnie(x: number): { calkowita: bigint; skala: number } {
  const widok = new DataView(new ArrayBuffer(8))
  widok.setFloat64(0, x)
  const gora = widok.getUint32(0)
  const dol = widok.getUint32(4)
  const wykladnik = (gora >>> 20) & 0x7ff
  let mantysa = (BigInt(gora & 0xfffff) << BigInt(32)) | BigInt(dol)
  let e: number
  if (wykladnik === 0) {
    e = -1074
  } else {
    mantysa |= B1 << BigInt(52)
    e = wykladnik - 1075
  }
  if (e >= 0) return { calkowita: mantysa << BigInt(e), skala: 0 }
  // m / 2^k = m · 5^k / 10^k
  return { calkowita: mantysa * potega(B5, -e), skala: -e }
}

/** Dzielenie przez 10^ile z zaokrągleniem „do parzystej” (jak printf). */
function zaokraglij(n: bigint, ile: number): bigint {
  if (ile <= 0) return n * potega(B10, -ile)
  const dzielnik = potega(B10, ile)
  const q = n / dzielnik
  const r = n % dzielnik
  const polowa = dzielnik / B2
  if (r > polowa || (r === polowa && q % B2 === B1)) return q + B1
  return q
}

/** Liczba całkowita `n / 10^miejsca` zapisana z kropką. */
function zKropka(n: bigint, miejsca: number): string {
  const s = n.toString().padStart(miejsca + 1, "0")
  if (miejsca === 0) return s
  return `${s.slice(0, s.length - miejsca)}.${s.slice(s.length - miejsca)}`
}

/** Usuwa zera na końcu części ułamkowej (i samotną kropkę). */
function bezZer(s: string): string {
  if (!s.includes(".")) return s
  return s.replace(/0+$/, "").replace(/\.$/, "")
}

/** printf("%.pf", x) dla x ≥ 0. */
function formatF(x: number, p: number): string {
  if (x === 0) return zKropka(B0, p)
  const { calkowita, skala } = dokladnie(x)
  return zKropka(zaokraglij(calkowita, skala - p), p)
}

/** Cyfry znaczące: x ≈ cyfry · 10^(wykladnik - p + 1), cyfry mają p znaków. */
function znaczace(x: number, p: number): { cyfry: bigint; wykladnik: number } {
  if (x === 0) return { cyfry: B0, wykladnik: 0 }
  const { calkowita, skala } = dokladnie(x)
  const dlugosc = calkowita.toString().length
  let wykladnik = dlugosc - 1 - skala
  let cyfry = zaokraglij(calkowita, dlugosc - p)
  // 9.99 → 10.0: zaokrąglenie dodało cyfrę.
  if (cyfry.toString().length > p) {
    cyfry /= B10
    wykladnik += 1
  }
  return { cyfry, wykladnik }
}

/** printf("%.pg", x) dla x ≥ 0 (bez flagi #). */
function formatG(x: number, precyzja: number): string {
  const p = precyzja === 0 ? 1 : precyzja
  const { cyfry, wykladnik } = znaczace(x, p)
  if (wykladnik >= -4 && wykladnik < p) {
    return bezZer(formatF(x, p - 1 - wykladnik))
  }
  const mantysa = bezZer(zKropka(cyfry, p - 1))
  const znak = wykladnik < 0 ? "-" : "+"
  return `${mantysa}e${znak}${String(Math.abs(wykladnik)).padStart(2, "0")}`
}

/**
 * Liczba double tak, jak wypisze ją `cout` przy danej precyzji:
 * z fixed jak "%.pf", bez fixed jak "%.pg".
 */
export function formatujDouble(
  x: number,
  precyzja: number,
  fixed: boolean
): string {
  if (Number.isNaN(x)) return "nan"
  const ujemna = x < 0 || Object.is(x, -0)
  const a = Math.abs(x)
  if (a === Infinity) return ujemna ? "-inf" : "inf"
  const tekst = fixed ? formatF(a, precyzja) : formatG(a, precyzja)
  return ujemna ? `-${tekst}` : tekst
}

/* ---------- wyjście programu ---------- */

/** Jeden element wypisany przez `<<`: tekst i dopełnienie z setw. */
export type Pole = {
  tekst: string
  /** Znaki wypełnienia dodane przez setw (puste, gdy brak). */
  dopelnienie: string
  /** Po której stronie tekstu stoi dopełnienie. */
  strona: "lewa" | "prawa"
  kolumna: "gracz" | "punkty" | "celnosc"
}

/** setw + wyrównanie + wypełnienie dla jednego elementu. */
function pole(
  tekst: string,
  szerokosc: number,
  wyrownanie: Wyrownanie,
  wypelnienie: Wypelnienie,
  kolumna: Pole["kolumna"]
): Pole {
  // setw liczy bajty, a nie litery (dla ASCII to to samo).
  const dlugosc = new TextEncoder().encode(tekst).length
  const brak = Math.max(0, szerokosc - dlugosc)
  return {
    tekst,
    dopelnienie: wypelnienie.repeat(brak),
    // left: tekst przy lewej krawędzi, wypełnienie po prawej.
    strona: wyrownanie === "left" ? "prawa" : "lewa",
    kolumna,
  }
}

/** Wiersze ekranu: każdy to trzy pola (gracz, punkty, celność). */
export function wyjscie(u: Ustawienia): Pole[][] {
  return WIERSZE.map((w) => [
    pole(w.gracz, u.szerGracz, u.wyrGracz, u.wypelnienie, "gracz"),
    pole(String(w.punkty), u.szerPunkty, u.wyrPunkty, u.wypelnienie, "punkty"),
    // Kolumna celności nie ma własnego left/right: działa ostatnie
    // ustawienie z kolumny punktów.
    pole(
      formatujDouble(w.celnosc, u.precyzja, u.fixed),
      u.szerCelnosc,
      u.wyrPunkty,
      u.wypelnienie,
      "celnosc"
    ),
  ])
}

export const tekstPola = (p: Pole) =>
  p.strona === "lewa" ? p.dopelnienie + p.tekst : p.tekst + p.dopelnienie

/** Całe wyjście jako tekst (z "\n" na końcu każdego wiersza). */
export function tekstWyjscia(u: Ustawienia): string {
  return wyjscie(u)
    .map((wiersz) => wiersz.map(tekstPola).join("") + "\n")
    .join("")
}

/* ---------- kod C++ ---------- */

export function kodProgramu(u: Ustawienia): string[] {
  const n = WIERSZE.length
  const lista = (xs: string[]) => `{${xs.join(", ")}}`
  return [
    "#include <iostream>",
    "#include <iomanip>",
    "#include <string>",
    "using namespace std;",
    "",
    "int main()",
    "{",
    `    const int ILE = ${n};`,
    `    string gracze[ILE] = ${lista(WIERSZE.map((w) => `"${w.gracz}"`))};`,
    `    int punkty[ILE] = ${lista(WIERSZE.map((w) => String(w.punkty)))};`,
    `    double celnosc[ILE] = ${lista(WIERSZE.map((w) => w.literal))};`,
    "",
    `    cout << ${u.fixed ? "fixed << " : ""}setprecision(${u.precyzja});`,
    `    cout << setfill('${u.wypelnienie}');`,
    "    for (int i = 0; i < ILE; i++)",
    "    {",
    `        cout << ${u.wyrGracz} << setw(${u.szerGracz}) << gracze[i];`,
    `        cout << ${u.wyrPunkty} << setw(${u.szerPunkty}) << punkty[i];`,
    `        cout << setw(${u.szerCelnosc}) << celnosc[i] << endl;`,
    "    }",
    "    return 0;",
    "}",
  ]
}

/** Fragmenty kodu, które są manipulatorami (do podświetlenia). */
export const WZOR_MANIPULATORA =
  /setw\(\d+\)|setprecision\(\d+\)|setfill\('.'\)|\b(?:left|right|fixed)\b/g
