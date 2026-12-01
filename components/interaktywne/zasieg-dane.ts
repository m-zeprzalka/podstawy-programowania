/**
 * Dane do laboratorium „Zasięg”: kod C++ z zasięgami (globalny, funkcje,
 * blok for) i deklaracjami zmiennych. Z nich liczymy, które zmienne widzi
 * dana linia, która z dwóch zmiennych o tej samej nazwie wygrywa
 * (zasłanianie) i których nazw linia używa bez dostępu (błąd kompilacji).
 * Wszystko sprawdzone g++: widoczność każdej zmiennej w każdej linii,
 * wyjście programu i komunikaty błędów.
 */

export type ProgramZasieguId = "wyprawa" | "bledy"

export type RodzajZasiegu = "globalny" | "funkcja" | "blok"

export type ObszarZasiegu = {
  id: string
  rodzaj: RodzajZasiegu
  /** Np. „funkcja ulecz”, „blok for”. */
  nazwa: string
  /** Np. „w funkcji ulecz”, „w bloku for”. */
  miejscownik: string
  /** Pierwsza i ostatnia linijka (od 0, włącznie). */
  od: number
  do: number
  /** Wcięcie nagłówka w znakach: od tej kolumny zaczyna się pudełko. */
  wciecie: number
  /** Głębokość: 0 = globalny, 1 = funkcja, 2 = blok w funkcji. */
  poziom: number
}

export type RodzajZmiennej =
  "stala" | "globalna" | "parametr" | "lokalna" | "static" | "petli"

export type Deklaracja = {
  nazwa: string
  /** Typ tak, jak w kodzie: „const int”, „static int”. */
  typ: string
  rodzaj: RodzajZmiennej
  /** Linijka deklaracji (od 0). */
  linia: number
  zasieg: string
}

export type ProgramZasiegu = {
  id: ProgramZasieguId
  nazwa: string
  cel: string
  kod: string[]
  zasiegi: ObszarZasiegu[]
  deklaracje: Deklaracja[]
  /** Dodatkowe zdanie przy wybranych linijkach (`kod` w apostrofach). */
  uwagi: Record<number, string>
  /** Wyjście programu (null, gdy program się nie kompiluje). */
  wyjscie: string | null
  /** Komunikaty g++ (skrócone) dla programu z błędami. */
  bledyKompilacji: { linia: number; komunikat: string }[]
  /** Linijka zaznaczona na starcie. */
  start: number
  /** Czy pokazać uwagę o zmiennych globalnych. */
  globalne: boolean
}

export const NAZWA_RODZAJU: Record<RodzajZmiennej, string> = {
  stala: "stała globalna",
  globalna: "zmienna globalna",
  parametr: "parametr",
  lokalna: "lokalna",
  static: "static",
  petli: "licznik pętli",
}

const linie = (tekst: string) => tekst.replace(/^\n/, "").split("\n")

/** Pierwsza linijka z tekstem `tekst`. */
function znajdz(kod: string[], tekst: string) {
  const nr = kod.findIndex((l) => l.includes(tekst))
  if (nr < 0) throw new Error(`Zasieg: brak linii „${tekst}”`)
  return nr
}

/** Linijka z klamrą `}`, która zamyka blok zaczęty w linii `od` lub niżej. */
function koniecBloku(kod: string[], od: number) {
  let glebokosc = 0
  let otwarty = false
  for (let nr = od; nr < kod.length; nr++) {
    const bez = bezTekstow(kod[nr])
    for (const z of bez) {
      if (z === "{") {
        glebokosc++
        otwarty = true
      } else if (z === "}") {
        glebokosc--
        if (otwarty && glebokosc === 0) return nr
      }
    }
  }
  throw new Error(`Zasieg: brak końca bloku od linii ${od + 1}`)
}

/** Linijka z napisami i komentarzem zamienionymi na spacje (te same pozycje). */
export function bezTekstow(tekst: string) {
  return tekst
    .replace(/"(?:[^"\\]|\\.)*"/g, (m) => " ".repeat(m.length))
    .replace(/\/\/.*$/, (m) => " ".repeat(m.length))
}

type OpisZasiegu = {
  id: string
  rodzaj: "funkcja" | "blok"
  nazwa: string
  miejscownik: string
  /** Tekst nagłówka (funkcji lub pętli). */
  naglowek: string
  poziom: number
}

type OpisDeklaracji = Omit<Deklaracja, "linia"> & {
  /** Tekst linijki z deklaracją. */
  gdzie: string
}

function zbuduj(
  dane: Omit<
    ProgramZasiegu,
    "zasiegi" | "deklaracje" | "uwagi" | "start" | "bledyKompilacji"
  > & {
    zasiegi: OpisZasiegu[]
    deklaracje: OpisDeklaracji[]
    uwagi: Record<string, string>
    start: string
    bledyKompilacji: { gdzie: string; komunikat: string }[]
  }
): ProgramZasiegu {
  const { kod } = dane
  const zasiegi: ObszarZasiegu[] = [
    {
      id: "global",
      rodzaj: "globalny",
      nazwa: "zasięg globalny",
      miejscownik: "w całym pliku",
      od: 0,
      do: kod.length - 1,
      wciecie: 0,
      poziom: 0,
    },
    ...dane.zasiegi.map(({ naglowek, ...z }) => {
      const od = znajdz(kod, naglowek)
      return {
        ...z,
        od,
        do: koniecBloku(kod, od),
        wciecie: kod[od].length - kod[od].trimStart().length,
      }
    }),
  ]
  const deklaracje = dane.deklaracje.map(({ gdzie, ...d }) => {
    const linia = znajdz(kod, gdzie)
    const z = zasiegi.find((z) => z.id === d.zasieg)
    if (!z || linia < z.od || linia > z.do)
      throw new Error(`Zasieg: ${d.nazwa} poza swoim zasięgiem`)
    return { ...d, linia }
  })
  const uwagi = Object.fromEntries(
    Object.entries(dane.uwagi).map(([gdzie, t]) => [znajdz(kod, gdzie), t])
  )
  return {
    ...dane,
    zasiegi,
    deklaracje,
    uwagi,
    start: znajdz(kod, dane.start),
    bledyKompilacji: dane.bledyKompilacji.map(({ gdzie, komunikat }) => ({
      linia: znajdz(kod, gdzie),
      komunikat,
    })),
  }
}

/* ---------- Program 1: wyprawa ---------- */

const WYPRAWA = zbuduj({
  id: "wyprawa",
  nazwa: "Wyprawa",
  cel: "Stała i zmienna globalna, dwie funkcje, pętla for i zmienna static.",
  kod: linie(`
#include <iostream>
using namespace std;

const int MAKS_ZYCIE = 100;
int punkty = 0;

void combo()
{
    static int licznikCombo = 0;
    licznikCombo++;
    punkty += 10;
    cout << "Combo x" << licznikCombo << endl;
}

int ulecz(int zycie, int mikstury)
{
    int punkty = 3;
    for (int i = 0; i < mikstury; i++)
    {
        int lek = 20;
        zycie += lek;
        combo();
    }
    cout << "Lokalne punkty: " << punkty << endl;
    if (zycie > MAKS_ZYCIE)
    {
        zycie = MAKS_ZYCIE;
    }
    return zycie;
}

int main()
{
    int poLeczeniu = ulecz(50, 3);
    cout << "Po leczeniu: " << poLeczeniu << endl;
    cout << "Punkty: " << punkty << endl;
    return 0;
}`),
  zasiegi: [
    {
      id: "combo",
      rodzaj: "funkcja",
      nazwa: "funkcja combo",
      miejscownik: "w funkcji combo",
      naglowek: "void combo()",
      poziom: 1,
    },
    {
      id: "ulecz",
      rodzaj: "funkcja",
      nazwa: "funkcja ulecz",
      miejscownik: "w funkcji ulecz",
      naglowek: "int ulecz(",
      poziom: 1,
    },
    {
      id: "for",
      rodzaj: "blok",
      nazwa: "blok for",
      miejscownik: "w bloku for",
      naglowek: "for (int i",
      poziom: 2,
    },
    {
      id: "main",
      rodzaj: "funkcja",
      nazwa: "funkcja main",
      miejscownik: "w funkcji main",
      naglowek: "int main()",
      poziom: 1,
    },
  ],
  deklaracje: [
    {
      nazwa: "MAKS_ZYCIE",
      typ: "const int",
      rodzaj: "stala",
      gdzie: "const int MAKS_ZYCIE",
      zasieg: "global",
    },
    {
      nazwa: "punkty",
      typ: "int",
      rodzaj: "globalna",
      gdzie: "int punkty = 0;",
      zasieg: "global",
    },
    {
      nazwa: "licznikCombo",
      typ: "static int",
      rodzaj: "static",
      gdzie: "static int licznikCombo",
      zasieg: "combo",
    },
    {
      nazwa: "zycie",
      typ: "int",
      rodzaj: "parametr",
      gdzie: "int ulecz(",
      zasieg: "ulecz",
    },
    {
      nazwa: "mikstury",
      typ: "int",
      rodzaj: "parametr",
      gdzie: "int ulecz(",
      zasieg: "ulecz",
    },
    {
      nazwa: "punkty",
      typ: "int",
      rodzaj: "lokalna",
      gdzie: "int punkty = 3;",
      zasieg: "ulecz",
    },
    {
      nazwa: "i",
      typ: "int",
      rodzaj: "petli",
      gdzie: "for (int i",
      zasieg: "for",
    },
    {
      nazwa: "lek",
      typ: "int",
      rodzaj: "lokalna",
      gdzie: "int lek = 20;",
      zasieg: "for",
    },
    {
      nazwa: "poLeczeniu",
      typ: "int",
      rodzaj: "lokalna",
      gdzie: "int poLeczeniu",
      zasieg: "main",
    },
  ],
  uwagi: {
    "const int MAKS_ZYCIE":
      "Stała globalna: widać ją w całym pliku poniżej, ale nikt jej nie zmieni.",
    "int punkty = 0;":
      "Zmienna globalna: każda funkcja poniżej może ją odczytać i zmienić.",
    "static int licznikCombo":
      "static: zmienną widać tylko w combo, ale żyje przez cały program. Przypisanie `= 0` wykonuje się tylko raz.",
    "punkty += 10;":
      "combo nie ma własnej punkty, więc po cichu zmienia globalną. Takie zmiany trudno potem wyśledzić.",
    "int punkty = 3;":
      "Lokalna punkty zasłania globalną. Do końca funkcji ulecz nazwa punkty znaczy tę lokalną.",
    "for (int i":
      "i powstaje w nagłówku for i żyje tylko do klamry }, która zamyka pętlę.",
    "int lek = 20;":
      "lek powstaje od nowa w każdym obrocie pętli i znika na klamrze }.",
    '"Punkty: "':
      "W main nie ma lokalnej punkty, więc to globalna. combo zmieniła ją trzy razy.",
  },
  wyjscie:
    "Combo x1\nCombo x2\nCombo x3\nLokalne punkty: 3\nPo leczeniu: 100\nPunkty: 30\n",
  bledyKompilacji: [],
  start: "zycie += lek;",
  globalne: true,
})

/* ---------- Program 2: błędy zasięgu ---------- */

const BLEDY = zbuduj({
  id: "bledy",
  nazwa: "Błędy zasięgu",
  cel: "Dwa częste błędy: zmienna użyta za klamrą swojego bloku i zmienna z innej funkcji.",
  kod: linie(`
#include <iostream>
using namespace std;

int policzZloto(int skrzynie)
{
    int zloto = 0;
    for (int i = 0; i < skrzynie; i++)
    {
        int znalezione = 10 * (i + 1);
        zloto += znalezione;
    }
    cout << "Otwarte skrzynie: " << i << endl;
    return zloto;
}

int main()
{
    policzZloto(3);
    cout << "Złoto: " << zloto << endl;
    return 0;
}`),
  zasiegi: [
    {
      id: "policzZloto",
      rodzaj: "funkcja",
      nazwa: "funkcja policzZloto",
      miejscownik: "w funkcji policzZloto",
      naglowek: "int policzZloto(",
      poziom: 1,
    },
    {
      id: "for",
      rodzaj: "blok",
      nazwa: "blok for",
      miejscownik: "w bloku for",
      naglowek: "for (int i",
      poziom: 2,
    },
    {
      id: "main",
      rodzaj: "funkcja",
      nazwa: "funkcja main",
      miejscownik: "w funkcji main",
      naglowek: "int main()",
      poziom: 1,
    },
  ],
  deklaracje: [
    {
      nazwa: "skrzynie",
      typ: "int",
      rodzaj: "parametr",
      gdzie: "int policzZloto(",
      zasieg: "policzZloto",
    },
    {
      nazwa: "zloto",
      typ: "int",
      rodzaj: "lokalna",
      gdzie: "int zloto = 0;",
      zasieg: "policzZloto",
    },
    {
      nazwa: "i",
      typ: "int",
      rodzaj: "petli",
      gdzie: "for (int i",
      zasieg: "for",
    },
    {
      nazwa: "znalezione",
      typ: "int",
      rodzaj: "lokalna",
      gdzie: "int znalezione",
      zasieg: "for",
    },
  ],
  uwagi: {
    '"Otwarte skrzynie: "':
      "Poprawka: wypisz `skrzynie` zamiast `i`. Licznik `i` żyje tylko w pętli.",
    '"Złoto: "':
      "Poprawka: zapisz wynik z `return` w zmiennej w main, np. `int zloto = policzZloto(3);`",
  },
  wyjscie: null,
  bledyKompilacji: [
    {
      gdzie: '"Otwarte skrzynie: "',
      komunikat: "error: 'i' was not declared in this scope",
    },
    {
      gdzie: '"Złoto: "',
      komunikat: "error: 'zloto' was not declared in this scope",
    },
  ],
  start: '"Otwarte skrzynie: "',
  globalne: false,
})

export const PROGRAMY_ZASIEGU: Record<ProgramZasieguId, ProgramZasiegu> = {
  wyprawa: WYPRAWA,
  bledy: BLEDY,
}

export const KOLEJNOSC_ZASIEGU: ProgramZasieguId[] = ["wyprawa", "bledy"]

/* ---------- Widoczność ---------- */

export type Uzycie = {
  nazwa: string
  /** Pozycja w linijce (znaki od–do). */
  od: number
  do: number
  /** Deklaracja, którą widzi ta linia; null = błąd (nazwa niewidoczna). */
  deklaracja: Deklaracja | null
  /** Linijka tworzy tę zmienną. */
  tworzy: boolean
  /** Zmienna o tej samej nazwie z zasięgu wyżej, zasłonięta przez tę. */
  zaslania: Deklaracja | null
}

export type Widocznosc = {
  /** Zasięgi, w których leży linijka: od globalnego do najgłębszego. */
  zasiegi: ObszarZasiegu[]
  widoczne: { deklaracja: Deklaracja; zaslonieta: boolean }[]
  niewidoczne: { deklaracja: Deklaracja; powod: string }[]
  uzycia: Uzycie[]
}

const zasiegZ = (p: ProgramZasiegu, id: string) =>
  p.zasiegi.find((z) => z.id === id) as ObszarZasiegu

/** Co widzi linijka `linia` programu `p`. */
export function widocznosc(p: ProgramZasiegu, linia: number): Widocznosc {
  const zasiegi = p.zasiegi
    .filter((z) => z.od <= linia && linia <= z.do)
    .sort((a, b) => a.poziom - b.poziom)
  const wLancuchu = new Set(zasiegi.map((z) => z.id))
  const poziom = (d: Deklaracja) => zasiegZ(p, d.zasieg).poziom

  const dostepne = p.deklaracje.filter(
    (d) => wLancuchu.has(d.zasieg) && d.linia <= linia
  )
  // Przy tej samej nazwie wygrywa zmienna z najgłębszego zasięgu.
  const zwyciezca = new Map<string, Deklaracja>()
  for (const d of dostepne) {
    const teraz = zwyciezca.get(d.nazwa)
    if (!teraz || poziom(d) > poziom(teraz)) zwyciezca.set(d.nazwa, d)
  }
  const widoczne = dostepne.map((d) => ({
    deklaracja: d,
    zaslonieta: zwyciezca.get(d.nazwa) !== d,
  }))

  const niewidoczne = p.deklaracje
    .filter((d) => !dostepne.includes(d))
    .map((d) => {
      const z = zasiegZ(p, d.zasieg)
      // Blok wcześniej w tej samej funkcji: już się skończył.
      const skonczony =
        z.rodzaj === "blok" &&
        linia > z.do &&
        zasiegi.some((w) => w.rodzaj === "funkcja" && w.od <= z.od)
      const powod = wLancuchu.has(d.zasieg)
        ? `powstaje dopiero w linii ${d.linia + 1}`
        : skonczony
          ? `${z.nazwa} skończył się w linii ${z.do + 1}`
          : `tylko ${z.miejscownik}`
      return { deklaracja: d, powod }
    })

  const nazwy = new Set(p.deklaracje.map((d) => d.nazwa))
  const uzycia: Uzycie[] = []
  for (const m of bezTekstow(p.kod[linia]).matchAll(/[A-Za-z_]\w*/g)) {
    if (!nazwy.has(m[0])) continue
    const d = zwyciezca.get(m[0]) ?? null
    const zaslania =
      d &&
      dostepne.find(
        (inna) =>
          inna !== d && inna.nazwa === d.nazwa && poziom(inna) < poziom(d)
      )
    uzycia.push({
      nazwa: m[0],
      od: m.index,
      do: m.index + m[0].length,
      deklaracja: d,
      tworzy: d?.linia === linia,
      zaslania: zaslania ?? null,
    })
  }

  return { zasiegi, widoczne, niewidoczne, uzycia }
}

/* ---------- static ---------- */

/** Funkcja combo w dwóch wersjach: zwykła zmienna lokalna lub static. */
export function kodCombo(statyczna: boolean) {
  return [
    "void combo()",
    "{",
    `    ${statyczna ? "static " : ""}int licznikCombo = 0;`,
    "    licznikCombo++;",
    '    cout << "Combo x" << licznikCombo << endl;',
    "}",
  ]
}

/** Co wypisze combo po `ile` wywołaniach (sprawdzone g++). */
export function wyjscieCombo(statyczna: boolean, ile: number) {
  return Array.from(
    { length: ile },
    (_, k) => `Combo x${statyczna ? k + 1 : 1}`
  )
}

export const MAKS_WYWOLAN = 5
