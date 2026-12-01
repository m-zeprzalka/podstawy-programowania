/**
 * Dane i symulacja do laboratorium „Diagram klasy”.
 * Prostokąt klasy (UML: nazwa / pola / metody, + publiczne, − prywatne)
 * i ten sam opis jako kod C++ z sekcjami public i private. Krótki main
 * próbuje ustawić pole na -5: wprost lub przez setter. Symulacja podaje
 * błędy kompilatora (tekst i miejsce jak w g++) albo wyjście programu.
 * Wszystkie kombinacje sprawdzone g++ -std=c++17 -Wall -Wextra.
 */

import {
  KLASY,
  NAGLOWEK,
  kodKlasy,
  liniaTworzenia,
  nazwaGet,
  nazwaSet,
  pole,
  wykonajMetode,
  type DefinicjaKlasy,
  type KlasaId,
  type LiniaKodu,
} from "./fabryka-obiektow-dane"

export type Proba = "wprost" | "setter"

export type StanDiagramu = {
  /** Pola i metody w sekcji private. */
  prywatne: string[]
  getSet: boolean
  proba: Proba
}

export const STAN_POCZATKOWY: StanDiagramu = {
  prywatne: [],
  getSet: false,
  proba: "wprost",
}

/** Wartość, którą main próbuje wpisać do pola. */
export const ZLA_WARTOSC = -5

export type ElementUml = {
  /** Nazwa pola lub metody (jak `czlon` w liniach kodu). */
  id: string
  rodzaj: "pole" | "konstruktor" | "metoda" | "dostep"
  /** Zapis UML bez znaku widoczności, np. „zycie: int”. */
  tekst: string
  prywatny: boolean
  /** Konstruktor oraz get i set zostają publiczne. */
  przelaczalny: boolean
}

/** Trzy części prostokąta: pola i metody (nazwa klasy jest w definicji). */
export function elementyUml(
  def: DefinicjaKlasy,
  { prywatne, getSet }: Pick<StanDiagramu, "prywatne" | "getSet">
): { pola: ElementUml[]; metody: ElementUml[] } {
  const pola: ElementUml[] = def.pola.map((p) => ({
    id: p.nazwa,
    rodzaj: "pole",
    tekst: `${p.nazwa}: ${p.typ}`,
    prywatny: prywatne.includes(p.nazwa),
    przelaczalny: true,
  }))
  const metody: ElementUml[] = [
    {
      id: def.nazwa,
      rodzaj: "konstruktor",
      tekst: `${def.nazwa}(${def.pola
        .map((p) => `${p.parametr}: ${p.typ}`)
        .join(", ")})`,
      prywatny: false,
      przelaczalny: false,
    },
    ...def.metody.map((m): ElementUml => ({
      id: m.nazwa,
      rodzaj: "metoda",
      tekst: `${m.nazwa}(${
        m.parametr ? `${m.parametr.nazwa}: ${m.parametr.typ}` : ""
      }): void`,
      prywatny: prywatne.includes(m.nazwa),
      przelaczalny: true,
    })),
  ]
  if (getSet) {
    const p = pole(def, def.getSet)
    metody.push(
      {
        id: nazwaGet(p.nazwa),
        rodzaj: "dostep",
        tekst: `${nazwaGet(p.nazwa)}(): ${p.typ}`,
        prywatny: false,
        przelaczalny: false,
      },
      {
        id: nazwaSet(p.nazwa),
        rodzaj: "dostep",
        tekst: `${nazwaSet(p.nazwa)}(${p.parametr}: ${p.typ}): void`,
        prywatny: false,
        przelaczalny: false,
      }
    )
  }
  return { pola, metody }
}

export type BladKompilacji = {
  /** Numer linijki w pliku (od 1), jak w g++. */
  linia: number
  /** Kolumna (od 1), jak w g++. */
  kolumna: number
  /** Tekst g++ po „error: ”. */
  komunikat: string
  poPolsku: string
  czlon: string
  /** Fragment linijki do podkreślenia falką (znaki od–do, od 0). */
  zakres: [number, number]
}

export type WynikDiagramu = {
  /** Nagłówek i klasa: linijki 1…klasa.length. */
  klasa: LiniaKodu[]
  /** main; pierwsza linijka ma numer `startMain` (po pustej linijce). */
  main: LiniaKodu[]
  startMain: number
  bledy: BladKompilacji[]
  /** Wyjście programu; null, gdy się nie skompilował. */
  wyjscie: string[] | null
  /** Czy pole skończyło z sensowną wartością (setter) czy z -5. */
  ocena: "zle" | "dobrze" | null
  /** Co warto zrobić dalej (krótko). */
  podpowiedz: string
}

const WCIECIE = "    "

/**
 * Podpowiedź g++ („did you mean”) przy brakującym setterze. Dla setWielkosc
 * g++ podsuwa pole wielkosc (inaczej, gdy jest prywatne), dla setZycie nic.
 * Sprawdzone g++ 13 dla wszystkich kombinacji widoczności.
 */
function podpowiedzGcc(klasa: KlasaId, prywatnePole: boolean) {
  if (klasa !== "Kolko") return ""
  return prywatnePole
    ? "; did you mean 'int Kolko::wielkosc'? (not accessible from this context)"
    : "; did you mean 'wielkosc'?"
}

const OCENA: Record<KlasaId, { zle: string; dobrze: string }> = {
  Bohater: {
    zle: "Program działa, ale bohater ma -5 życia. Publiczne pole może zepsuć każdy.",
    dobrze: "Setter pilnuje zasad: zamiast -5 ustawia 0.",
  },
  Kolko: {
    zle: "Program działa, ale kółko ma wielkość -5. Takiego kółka nie da się narysować.",
    dobrze: "Setter pilnuje zasad: zamiast -5 ustawia 0.",
  },
}

/** Kod klasy, main i wynik kompilacji dla danego stanu. */
export function wynikDiagramu(
  klasa: KlasaId,
  stan: StanDiagramu
): WynikDiagramu {
  const def = KLASY[klasa]
  const p = pole(def, def.getSet)
  const set = nazwaSet(p.nazwa)
  // main wywołuje metodę bez parametrów: przedstawSie() lub wyswietlInfo().
  const metoda = def.metody.find((m) => !m.parametr)!.nazwa
  const zm = def.zmienna

  const kodK: LiniaKodu[] = [
    ...NAGLOWEK,
    ...kodKlasy(def, {
      prywatne: stan.prywatne,
      getSet: stan.getSet,
      zawszePrivate: true,
    }),
  ]
  const startMain = kodK.length + 2

  const proba =
    stan.proba === "wprost"
      ? { tekst: `${zm}.${p.nazwa} = ${ZLA_WARTOSC};`, czlon: p.nazwa }
      : { tekst: `${zm}.${set}(${ZLA_WARTOSC});`, czlon: set }
  const main: LiniaKodu[] = [
    { tekst: "int main()" },
    { tekst: "{" },
    { tekst: WCIECIE + liniaTworzenia(def, zm, def.wzor), czlon: def.nazwa },
    { tekst: WCIECIE + proba.tekst, czlon: proba.czlon },
    { tekst: `${WCIECIE}${zm}.${metoda}();`, czlon: metoda },
    { tekst: `${WCIECIE}return 0;` },
    { tekst: "}" },
  ]
  const nrProby = startMain + 3
  const nrMetody = startMain + 4
  // Nazwa składowej zaczyna się za „    zmienna.”.
  const od = WCIECIE.length + zm.length + 1

  const bledy: BladKompilacji[] = []
  if (stan.proba === "wprost" && stan.prywatne.includes(p.nazwa)) {
    bledy.push({
      linia: nrProby,
      kolumna: od + 1,
      komunikat: `'${p.typ} ${def.nazwa}::${p.nazwa}' is private within this context`,
      poPolsku: `Pole ${p.nazwa} jest prywatne. main nie ma do niego dostępu.`,
      czlon: p.nazwa,
      zakres: [od, od + p.nazwa.length],
    })
  }
  if (stan.proba === "setter" && !stan.getSet) {
    bledy.push({
      linia: nrProby,
      kolumna: od + 1,
      komunikat: `'class ${def.nazwa}' has no member named '${set}'${podpowiedzGcc(klasa, stan.prywatne.includes(p.nazwa))}`,
      poPolsku: `Klasa ${def.nazwa} nie ma metody ${set}. Trzeba ją najpierw dopisać.`,
      czlon: set,
      zakres: [od, od + set.length],
    })
  }
  if (stan.prywatne.includes(metoda)) {
    // Przy metodzie g++ wskazuje nawias tuż za nazwą.
    bledy.push({
      linia: nrMetody,
      kolumna: od + metoda.length + 1,
      komunikat: `'void ${def.nazwa}::${metoda}()' is private within this context`,
      poPolsku: `Metoda ${metoda}() jest prywatna. main nie może jej wywołać.`,
      czlon: metoda,
      zakres: [od, od + metoda.length],
    })
  }

  let wyjscie: string[] | null = null
  let ocena: WynikDiagramu["ocena"] = null
  if (!bledy.length) {
    const wartosc =
      stan.proba === "wprost" ? ZLA_WARTOSC : Math.max(0, ZLA_WARTOSC)
    ocena = wartosc < 0 ? "zle" : "dobrze"
    const w = { ...def.wzor, [p.nazwa]: wartosc }
    wyjscie = [wykonajMetode(klasa, w, metoda, null).wyjscie]
  }

  const prywatnePole = stan.prywatne.includes(p.nazwa)
  let podpowiedz: string
  if (stan.proba === "wprost" && prywatnePole) {
    podpowiedz = stan.getSet
      ? `Wybierz próbę ${set}(${ZLA_WARTOSC}).`
      : `Włącz „Dodaj get i set”, a potem wybierz próbę ${set}(${ZLA_WARTOSC}).`
  } else if (stan.proba === "setter" && !stan.getSet) {
    podpowiedz = "Włącz „Dodaj get i set”."
  } else if (stan.prywatne.includes(metoda)) {
    podpowiedz = `Kliknij − przy ${metoda}(), żeby metoda znów była publiczna.`
  } else if (ocena === "zle") {
    podpowiedz = `Kliknij + przy ${p.nazwa}, żeby ukryć pole przed main.`
  } else if (!prywatnePole) {
    podpowiedz = `Setter działa, ale pole ${p.nazwa} wciąż jest publiczne. Kliknij + przy nim.`
  } else {
    podpowiedz =
      "Gotowe: pole jest prywatne, a zmiany idą przez setter. To jest hermetyzacja."
  }

  return {
    klasa: kodK,
    main,
    startMain,
    bledy,
    wyjscie,
    ocena,
    podpowiedz,
  }
}

export const opisOceny = (klasa: KlasaId, ocena: "zle" | "dobrze") =>
  OCENA[klasa][ocena]

/** Cały program jako tekst (do sprawdzenia g++). */
export function programDiagramu(w: WynikDiagramu) {
  return [...w.klasa, { tekst: "" }, ...w.main].map((l) => l.tekst).join("\n")
}

/** Zmienna obiektu w main, np. bohater. */
export const zmiennaMain = (klasa: KlasaId) => KLASY[klasa].zmienna
