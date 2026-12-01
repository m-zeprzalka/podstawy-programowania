/**
 * Dane do laboratorium „Ruch po okręgu”: punkt na okręgu liczony
 * z sinusa i cosinusa. `obliczPunkt()` liczy to samo co program
 * z `kodOkregu()`, a `naDwa()` formatuje liczby jak
 * `cout << fixed << setprecision(2)` (sprawdzone g++ dla wszystkich kątów
 * od 0 do 360 i promieni od 20 do 120).
 */

/** π w programie: stała zamiast M_PI, którego nie ma w standardzie C++. */
export const PI = 3.14159265358979

/** Ekran gry ma 300 × 300 pikseli, a środek okręgu leży w jego środku. */
export const EKRAN = 300
export const SRODEK = { x: 150, y: 150 } as const

export const KAT = { min: 0, max: 360 } as const
export const PROMIEN = { min: 20, max: 120 } as const

/**
 * "ekran": y rośnie w dół (jak w grach), więc kąt rośnie zgodnie
 * z ruchem wskazówek zegara. "matematyka": w kodzie jest minus przy sinusie,
 * więc punkt krąży jak na lekcji matematyki (przeciwnie do wskazówek).
 */
export type OsY = "ekran" | "matematyka"

export type Punkt = {
  /** Kąt w radianach. */
  kat: number
  cos: number
  sin: number
  x: number
  y: number
}

/** Te same działania i w tej samej kolejności co w programie. */
export function obliczPunkt(stopnie: number, promien: number, os: OsY): Punkt {
  const kat = (stopnie * PI) / 180
  const cos = Math.cos(kat)
  const sin = Math.sin(kat)
  const x = SRODEK.x + promien * cos
  const y = os === "ekran" ? SRODEK.y + promien * sin : SRODEK.y - promien * sin
  return { kat, cos, sin, x, y }
}

/**
 * Liczba z dwoma miejscami po przecinku, tak jak wypisze ją C++.
 * Bardzo mała liczba ujemna (np. -0.0000000000000002) daje "-0.00".
 */
export function naDwa(v: number) {
  const t = Math.abs(v).toFixed(2)
  return v < 0 || Object.is(v, -0) ? `-${t}` : t
}

/** Fragment kodu z liczbą z suwaka (do podświetlenia). */
export type ZywaLiczba = { linia: number; od: number; do: number }

/** Pełny program C++ i miejsca w kodzie z bieżącymi liczbami. */
export function kodOkregu(stopnie: number, promien: number, os: OsY) {
  const kod = [
    "#include <iostream>",
    "#include <iomanip>",
    "#include <cmath>",
    "using namespace std;",
    "",
    "int main()",
    "{",
    "    const double PI = 3.14159265358979;",
    `    double srodekX = ${SRODEK.x};`,
    `    double srodekY = ${SRODEK.y};`,
    `    double promien = ${promien};`,
    `    int stopnie = ${stopnie};`,
    "",
    "    double kat = stopnie * PI / 180;   // stopnie na radiany",
    "    double x = srodekX + promien * cos(kat);",
    os === "ekran"
      ? "    // y rośnie w dół ekranu: dodatni sinus to ruch w dół"
      : "    // minus odwraca oś y: dodatni sinus to ruch w górę",
    os === "ekran"
      ? "    double y = srodekY + promien * sin(kat);"
      : "    double y = srodekY - promien * sin(kat);",
    "",
    "    cout << fixed << setprecision(2);",
    '    cout << "kąt w radianach: " << kat << endl;',
    '    cout << "cos(kąt) = " << cos(kat) << endl;',
    '    cout << "sin(kąt) = " << sin(kat) << endl;',
    '    cout << "x = " << x << endl;',
    '    cout << "y = " << y << endl;',
    "    return 0;",
    "}",
  ]
  const zywe: ZywaLiczba[] = []
  const zaznacz = (poczatek: string, wartosc: string) => {
    const linia = kod.findIndex((l) => l.startsWith(poczatek))
    const od = kod[linia].indexOf(wartosc, poczatek.length - 1)
    zywe.push({ linia, od, do: od + wartosc.length })
  }
  zaznacz("    double promien = ", String(promien))
  zaznacz("    int stopnie = ", String(stopnie))
  zaznacz("    double y = srodekY ", os === "ekran" ? "+" : "-")
  return { kod, zywe }
}

/** To, co wypisze program. */
export function wyjscieOkregu(p: Punkt) {
  return [
    `kąt w radianach: ${naDwa(p.kat)}`,
    `cos(kąt) = ${naDwa(p.cos)}`,
    `sin(kąt) = ${naDwa(p.sin)}`,
    `x = ${naDwa(p.x)}`,
    `y = ${naDwa(p.y)}`,
    "",
  ].join("\n")
}
