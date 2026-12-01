/**
 * Sprawdzanie ćwiczeń: porównanie wyjścia programu z oczekiwanym
 * i proste wymagania co do kodu (np. „użyj while”, „nie używaj for”).
 */

export type Test = {
  /** Dane wpisane na klawiaturze (każda linia kończy się Enterem). */
  wejscie?: string
  /**
   * Oczekiwany tekst. Lista = kilka fragmentów, które muszą się pojawić
   * po kolei (tylko w trybie „zawiera”).
   */
  oczekiwane: string | string[]
  /** "zawiera" (domyślnie): wystarczy, że fragment jest w wyjściu. */
  tryb?: "dokladnie" | "zawiera" | "regex"
  /** Fragmenty, których NIE może być w wyjściu (np. komunikat z pominiętej gałęzi if). */
  nieOczekiwane?: string[]
  /** Krótki opis testu, np. „17 monet, 5 graczy”. */
  opis?: string
}

export type Wymagania = {
  /** Fragmenty kodu, które muszą wystąpić (poza komentarzami i napisami). */
  zawiera?: string[]
  /** Fragmenty kodu, których nie może być. */
  nieZawiera?: string[]
}

/** Ujednolica końce linii i usuwa spacje na końcach linii oraz puste linie na końcu. */
export function normalizuj(tekst: string) {
  return tekst
    .replace(/\r\n?/g, "\n")
    .split("\n")
    .map((l) => l.replace(/[ \t]+$/, ""))
    .join("\n")
    .replace(/\n+$/, "")
}

export function testZaliczony(test: Test, wyjscie: string) {
  const w = normalizuj(wyjscie)
  if (test.nieOczekiwane?.some((f) => w.includes(normalizuj(f)))) return false
  const tryb = test.tryb ?? "zawiera"
  if (tryb === "regex") {
    const wzory = Array.isArray(test.oczekiwane)
      ? test.oczekiwane
      : [test.oczekiwane]
    return wzory.every((wz) => new RegExp(wz, "m").test(w))
  }
  if (tryb === "dokladnie") {
    const o = Array.isArray(test.oczekiwane)
      ? test.oczekiwane.join("\n")
      : test.oczekiwane
    return w === normalizuj(o)
  }
  const fragmenty = Array.isArray(test.oczekiwane)
    ? test.oczekiwane
    : [test.oczekiwane]
  let od = 0
  for (const f of fragmenty) {
    const i = w.indexOf(normalizuj(f), od)
    if (i < 0) return false
    od = i + normalizuj(f).length
  }
  return true
}

/** Kod bez komentarzy i bez treści napisów (żeby `"for"` w cout nie liczyło się jako pętla). */
export function kodBezKomentarzy(kod: string) {
  return kod
    .replace(/\/\*[\s\S]*?\*\//g, " ")
    .replace(/\/\/.*$/gm, "")
    .replace(/"(?:[^"\\\n]|\\.)*"/g, '""')
    .replace(/'(?:[^'\\\n]|\\.)*'/g, "''")
}

function wystepuje(kod: string, fragment: string) {
  // Słowo (np. while) szukamy jako całe słowo, symbole (np. %) jako fragment.
  if (/^\w+$/.test(fragment)) {
    return new RegExp(`\\b${fragment}\\b`).test(kod)
  }
  return kod.includes(fragment)
}

/** Lista niespełnionych wymagań (pusta = wszystko w porządku). */
export function sprawdzWymagania(kod: string, w?: Wymagania) {
  if (!w) return []
  const czysty = kodBezKomentarzy(kod)
  const braki: string[] = []
  for (const f of w.zawiera ?? []) {
    if (!wystepuje(czysty, f)) braki.push(`W kodzie musi być: ${f}`)
  }
  for (const f of w.nieZawiera ?? []) {
    if (wystepuje(czysty, f)) braki.push(`W kodzie nie może być: ${f}`)
  }
  return braki
}
