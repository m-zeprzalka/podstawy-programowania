/**
 * Dane i symulacja do laboratorium „Stos wywołań”.
 * Każdy program to pełny kod C++ i lista kroków: stos ramek (main na dole),
 * ekran i opis po wykonaniu podświetlonego fragmentu.
 * Symulacja robi dokładnie to, co pokazany kod (sprawdzone g++: wynik
 * na ekranie i wartości zmiennych po każdej wykonanej linii).
 */

export type ProgramStosuId =
  "zwracanie" | "kopia" | "referencja" | "zagniezdzone"

export type ZmiennaRamki = {
  nazwa: string
  /** Przy referencji: bieżąca wartość oryginału. */
  wartosc: number
  rola: "parametr" | "lokalna"
  /** Referencja: druga nazwa zmiennej z ramki o tym indeksie. */
  ref?: { ramka: number; nazwa: string }
}

export type Ramka = {
  funkcja: string
  zmienne: ZmiennaRamki[]
  /** Linia wywołania, w której ramka czeka na funkcję wyżej; null = działa. */
  czeka: number | null
}

/** Jeden argument w drodze do parametru. */
export type Przekazanie = {
  /** Argument w kodzie: nazwa zmiennej lub liczba. */
  skad: string
  wartosc: number
  /** Parametr, do którego trafia kopia (lub referencja). */
  dokad: string
  ref?: boolean
}

export type Zdarzenie =
  | { rodzaj: "start" }
  /** main (lub inna funkcja) liczy argumenty; nowej ramki jeszcze nie ma. */
  | { rodzaj: "argumenty"; funkcja: string; przekazania: Przekazanie[] }
  /** Nowa ramka na szczycie stosu, argumenty trafiły do parametrów. */
  | { rodzaj: "wywolanie"; funkcja: string; przekazania: Przekazanie[] }
  /** return (lub klamra } funkcji void): ramka jeszcze jest, wartość wychodzi. */
  | { rodzaj: "powrot"; funkcja: string; wartosc: number | null }
  /** Ramka zdjęta ze stosu, wartość trafiła do zmiennej `dokad`. */
  | {
      rodzaj: "zdjecie"
      ramka: Ramka
      wartosc: number | null
      dokad: string | null
    }
  /** Koniec programu: ramka main znika. */
  | { rodzaj: "koniec"; ramka: Ramka }

export type KrokStosu = {
  /** Podświetlona linijka kodu (od 0). */
  linia: number
  /** Podświetlony fragment linijki (znaki od–do); null = cała. */
  fragment: [number, number] | null
  /** Ramki od dołu: [0] to main. */
  stos: Ramka[]
  wyjscie: string
  opis: string
  zdarzenie: Zdarzenie | null
  /** Zmienne zmienione w tym kroku jako "indeks ramki:nazwa". */
  zmienione: string[]
  /** Stan po wykonaniu całej linii (skrypt porównuje go z programem g++). */
  poLinii: boolean
}

export type ProgramStosu = {
  id: ProgramStosuId
  nazwa: string
  /** Co pokazuje program (przed pierwszym krokiem). */
  cel: string
  kod: string[]
  kroki: KrokStosu[]
  /** Zdanie przy ostatnim kroku (`kod` w odwrotnych apostrofach). */
  uwaga?: string
}

/** Kod z szablonu: bez pierwszej pustej linii. */
const linie = (tekst: string) => tekst.replace(/^\n/, "").split("\n")

/** Mała maszyna, która zapisuje stan stosu po każdym kroku. */
function maszyna(kod: string[]) {
  const stos: Ramka[] = []
  const kroki: KrokStosu[] = []
  let wyjscie = ""
  let zmienione: string[] = []

  const szczyt = () => stos[stos.length - 1]

  /** Numer linijki z tekstem `tekst` (jego `ktory` wystąpienie). */
  const znajdz = (tekst: string, ktory = 1) => {
    let ile = 0
    for (let nr = 0; nr < kod.length; nr++)
      if (kod[nr].includes(tekst) && ++ile === ktory) return nr
    throw new Error(`StosWywolan: brak linii „${tekst}”`)
  }

  const zmienna = (nazwa: string) => {
    const z = szczyt().zmienne.find((z) => z.nazwa === nazwa)
    if (!z) throw new Error(`StosWywolan: brak zmiennej ${nazwa}`)
    return z
  }

  return {
    znajdz,
    wartosc: (nazwa: string) => zmienna(nazwa).wartosc,

    /** Ustawia zmienną w ramce na szczycie (tworzy ją, gdy jej nie ma). */
    ustaw(nazwa: string, wartosc: number) {
      const r = stos.length - 1
      const z = szczyt().zmienne.find((z) => z.nazwa === nazwa)
      if (!z) {
        szczyt().zmienne.push({ nazwa, wartosc, rola: "lokalna" })
      } else {
        z.wartosc = wartosc
        if (z.ref) {
          const oryginal = stos[z.ref.ramka].zmienne.find(
            (o) => o.nazwa === z.ref?.nazwa
          )
          if (oryginal) oryginal.wartosc = wartosc
          zmienione.push(`${z.ref.ramka}:${z.ref.nazwa}`)
        }
      }
      zmienione.push(`${r}:${nazwa}`)
    },

    wypisz(tekst: string) {
      wyjscie += tekst
    },

    /** Nowa ramka na szczycie; parametry dostają argumenty. */
    wywolaj(funkcja: string, liniaWywolania: number, p: Przekazanie[]) {
      if (stos.length) szczyt().czeka = liniaWywolania
      const pod = stos.length - 1
      stos.push({ funkcja, zmienne: [], czeka: null })
      for (const a of p) {
        szczyt().zmienne.push({
          nazwa: a.dokad,
          wartosc: a.wartosc,
          rola: "parametr",
          ...(a.ref ? { ref: { ramka: pod, nazwa: a.skad } } : {}),
        })
        zmienione.push(`${stos.length - 1}:${a.dokad}`)
      }
    },

    /** Zdejmuje ramkę ze szczytu; funkcja niżej znowu działa. */
    zdejmij(): Ramka {
      const ramka = stos.pop()
      if (!ramka) throw new Error("StosWywolan: pusty stos")
      if (stos.length) szczyt().czeka = null
      return structuredClone(ramka)
    },

    /**
     * Zapisuje krok: linijkę z tekstem `gdzie`, opcjonalnie podświetlony
     * `fragment` tej linijki.
     */
    krok(
      gdzie: string,
      opis: string,
      o: { fragment?: string; ktory?: number; zdarzenie?: Zdarzenie } = {}
    ) {
      const linia = znajdz(gdzie, o.ktory)
      let fragment: [number, number] | null = null
      if (o.fragment) {
        const od = kod[linia].indexOf(o.fragment)
        if (od < 0)
          throw new Error(`StosWywolan: brak fragmentu „${o.fragment}”`)
        fragment = [od, od + o.fragment.length]
      }
      const tekst = kod[linia].trim()
      const rodzaj = o.zdarzenie?.rodzaj
      kroki.push({
        linia,
        fragment,
        stos: structuredClone(stos),
        wyjscie,
        opis,
        zdarzenie: o.zdarzenie ?? null,
        zmienione,
        poLinii:
          tekst.endsWith(";") &&
          !tekst.startsWith("return") &&
          rodzaj !== "argumenty",
      })
      zmienione = []
    },

    kroki,
  }
}

/* ---------- 1. Zwracanie wartości ---------- */

function zwracanie(): ProgramStosu {
  const kod = linie(`
#include <iostream>
using namespace std;

int obrazenia(int atak, int obrona)
{
    int wynik = atak - obrona;
    if (wynik < 0)
    {
        wynik = 0;
    }
    return wynik;
}

int main()
{
    int sila = 12;
    int ciosGoblin = obrazenia(sila, 5);
    cout << "Cios w goblina: " << ciosGoblin << endl;
    int ciosSmok = obrazenia(sila, 15);
    cout << "Cios w smoka: " << ciosSmok << endl;
    return 0;
}`)
  const m = maszyna(kod)

  m.wywolaj("main", -1, [])
  m.krok(
    "int main()",
    "Program zawsze startuje od main, choć funkcja obrazenia stoi wyżej w kodzie. Na stosie pojawia się pierwsza ramka: main.",
    { zdarzenie: { rodzaj: "start" } }
  )
  const sila = 12
  m.ustaw("sila", sila)
  m.krok("int sila = 12;", `W ramce main powstaje zmienna sila = ${sila}.`)

  const cios = (
    cel: string,
    pancerz: number,
    zmienna: string,
    ktory: 1 | 2
  ) => {
    const wywolanie = `obrazenia(sila, ${pancerz})`
    const p: Przekazanie[] = [
      { skad: "sila", wartosc: sila, dokad: "atak" },
      { skad: String(pancerz), wartosc: pancerz, dokad: "obrona" },
    ]
    m.krok(
      wywolanie,
      `main woła funkcję obrazenia. Najpierw liczy argumenty: sila to ${sila}, a ${pancerz} to po prostu ${pancerz}.`,
      {
        fragment: wywolanie,
        zdarzenie: {
          rodzaj: "argumenty",
          funkcja: "obrazenia",
          przekazania: p,
        },
      }
    )
    m.wywolaj("obrazenia", m.znajdz(wywolanie), p)
    m.krok(
      "int obrazenia(int atak, int obrona)",
      ktory === 1
        ? `Skok do funkcji. Na stosie rośnie nowa ramka obrazenia. Kopie argumentów trafiają do parametrów: atak = ${sila}, obrona = ${pancerz}.`
        : `Znowu nowa ramka obrazenia. Po pierwszym wywołaniu nie ma śladu. Parametry dostają świeże kopie: atak = ${sila}, obrona = ${pancerz}.`,
      {
        fragment: "int atak, int obrona",
        zdarzenie: {
          rodzaj: "wywolanie",
          funkcja: "obrazenia",
          przekazania: p,
        },
      }
    )
    let wynik = sila - pancerz
    m.ustaw("wynik", wynik)
    m.krok(
      "int wynik = atak - obrona;",
      `wynik = ${sila} - ${pancerz} = ${wynik}. Zmienna lokalna wynik żyje tylko w tej ramce.`
    )
    m.krok(
      "if (wynik < 0)",
      wynik < 0
        ? `Czy ${wynik} < 0? Tak, więc wchodzimy do if.`
        : `Czy ${wynik} < 0? Nie, więc pomijamy wnętrze if.`,
      { fragment: "wynik < 0" }
    )
    if (wynik < 0) {
      wynik = 0
      m.ustaw("wynik", wynik)
      m.krok("wynik = 0;", "Obrażenia nie mogą być ujemne, więc wynik = 0.")
    }
    m.krok(
      "return wynik;",
      `return oddaje wartość zmiennej wynik, czyli ${wynik}. Funkcja kończy pracę.`,
      { zdarzenie: { rodzaj: "powrot", funkcja: "obrazenia", wartosc: wynik } }
    )
    const ramka = m.zdejmij()
    m.ustaw(zmienna, wynik)
    m.krok(
      `int ${zmienna} = `,
      `Ramka obrazenia znika ze stosu, a z nią atak, obrona i wynik. Wartość ${wynik} wraca w miejsce wywołania i trafia do ${zmienna}.`,
      {
        zdarzenie: { rodzaj: "zdjecie", ramka, wartosc: wynik, dokad: zmienna },
      }
    )
    m.wypisz(`Cios w ${cel}: ${wynik}\n`)
    m.krok(`"Cios w ${cel}: "`, `Wypisujemy ${zmienna}.`)
  }

  cios("goblina", 5, "ciosGoblin", 1)
  cios("smoka", 15, "ciosSmok", 2)

  const ramka = m.zdejmij()
  m.krok(
    "return 0;",
    "return 0 kończy main. Ramka main znika, stos jest pusty i program się kończy.",
    { zdarzenie: { rodzaj: "koniec", ramka } }
  )

  return {
    id: "zwracanie",
    nazwa: "Zwracanie",
    cel: "Funkcja obrazenia liczy cios i oddaje wynik przez return. main woła ją dwa razy z innymi argumentami.",
    kod,
    kroki: m.kroki,
  }
}

/* ---------- 2. i 3. Kopia i referencja ---------- */

function leczenie(ref: boolean): ProgramStosu {
  const kod = linie(`
#include <iostream>
using namespace std;

void ulecz(int${ref ? "&" : ""} zycie)
{
    zycie += 20;
    cout << "W funkcji: " << zycie << endl;
}

int main()
{
    int zycie = 50;
    ulecz(zycie);
    cout << "W main: " << zycie << endl;
    return 0;
}`)
  const m = maszyna(kod)

  m.wywolaj("main", -1, [])
  m.krok(
    "int main()",
    "Program startuje od main. Na stosie pojawia się ramka main.",
    { zdarzenie: { rodzaj: "start" } }
  )
  m.ustaw("zycie", 50)
  m.krok("int zycie = 50;", "W ramce main powstaje zycie = 50.")

  const p: Przekazanie[] = [
    { skad: "zycie", wartosc: m.wartosc("zycie"), dokad: "zycie", ref },
  ]
  m.krok(
    "ulecz(zycie);",
    `main woła ulecz i przekazuje zycie, czyli ${ref ? "samą zmienną" : "wartość 50"}.`,
    {
      fragment: "ulecz(zycie)",
      zdarzenie: { rodzaj: "argumenty", funkcja: "ulecz", przekazania: p },
    }
  )
  m.wywolaj("ulecz", m.znajdz("ulecz(zycie);"), p)
  m.krok(
    "void ulecz(",
    ref
      ? "Nowa ramka ulecz. Parametr int& zycie to referencja: nie kopia, tylko druga nazwa dla zycie z main."
      : "Nowa ramka ulecz. Parametr zycie dostaje kopię wartości: 50. Ma tę samą nazwę co zmienna w main, ale to osobne pudełko.",
    {
      fragment: ref ? "int& zycie" : "int zycie",
      zdarzenie: { rodzaj: "wywolanie", funkcja: "ulecz", przekazania: p },
    }
  )
  const nowe = m.wartosc("zycie") + 20
  m.ustaw("zycie", nowe)
  m.krok(
    "zycie += 20;",
    ref
      ? `zycie += 20 działa przez referencję, więc zmienia oryginał: zycie w main ma teraz ${nowe}.`
      : `zycie += 20 zmienia kopię w ramce ulecz: 50 + 20 = ${nowe}. zycie w main dalej ma 50.`
  )
  m.wypisz(`W funkcji: ${nowe}\n`)
  m.krok('"W funkcji: "', `Funkcja wypisuje swoje zycie: ${nowe}.`)
  m.krok("}", "Klamra } kończy funkcję. Typ void znaczy, że nic nie wraca.", {
    zdarzenie: { rodzaj: "powrot", funkcja: "ulecz", wartosc: null },
  })
  const ramka = m.zdejmij()
  m.krok(
    "ulecz(zycie);",
    ref
      ? "Ramka ulecz znika, ale zmiana została w main. Wracamy za wywołanie."
      : `Ramka ulecz znika, a razem z nią kopia ${nowe}. Wracamy do main, za wywołanie.`,
    { zdarzenie: { rodzaj: "zdjecie", ramka, wartosc: null, dokad: null } }
  )
  const wMain = m.wartosc("zycie")
  m.wypisz(`W main: ${wMain}\n`)
  m.krok(
    '"W main: "',
    ref
      ? `main wypisuje ${wMain}. Referencja zmieniła oryginał.`
      : `main wypisuje swoje zycie: dalej ${wMain}! Funkcja zmieniła tylko kopię.`
  )
  const koniec = m.zdejmij()
  m.krok(
    "return 0;",
    "return 0 kończy main. Stos jest pusty i program się kończy.",
    { zdarzenie: { rodzaj: "koniec", ramka: koniec } }
  )

  return ref
    ? {
        id: "referencja",
        nazwa: "Referencja &",
        cel: "Dla porównania: ten sam program, ale parametr ma znak &. Funkcja dostaje oryginał, a nie kopię.",
        kod,
        kroki: m.kroki,
        uwaga:
          "Na tym kursie przekazujemy jednak przez wartość, a nową wartość oddajemy przez `return`, np. `zycie = ulecz(zycie);` z funkcją `int ulecz(int zycie)`.",
      }
    : {
        id: "kopia",
        nazwa: "Kopia",
        cel: "Funkcja ulecz dodaje 20 do życia. Sprawdź, czy zycie w main też się zmieni.",
        kod,
        kroki: m.kroki,
        uwaga:
          "Referencja (`int& zycie`) zmieniłaby oryginał, ale na tym kursie przekazujemy przez wartość, a wynik oddajemy przez `return`.",
      }
}

/* ---------- 4. Funkcja woła funkcję ---------- */

function zagniezdzone(): ProgramStosu {
  const kod = linie(`
#include <iostream>
using namespace std;

int rzutKoscia(int runda)
{
    // udawana kość: ta sama runda daje ten sam wynik
    int oczka = runda % 6 + 1;
    return oczka;
}

int walka(int sila)
{
    int rzut = rzutKoscia(4);
    cout << "Rzut kością: " << rzut << endl;
    return sila + rzut;
}

int main()
{
    int obrazenia = walka(10);
    cout << "Obrażenia: " << obrazenia << endl;
    return 0;
}`)
  const m = maszyna(kod)

  m.wywolaj("main", -1, [])
  m.krok(
    "int main()",
    "Program startuje od main. Na stosie pojawia się ramka main.",
    { zdarzenie: { rodzaj: "start" } }
  )

  const doWalki: Przekazanie[] = [{ skad: "10", wartosc: 10, dokad: "sila" }]
  m.krok("walka(10)", "main woła walka z argumentem 10.", {
    fragment: "walka(10)",
    zdarzenie: { rodzaj: "argumenty", funkcja: "walka", przekazania: doWalki },
  })
  m.wywolaj("walka", m.znajdz("walka(10)"), doWalki)
  m.krok(
    "int walka(int sila)",
    `Nowa ramka walka. Parametr sila dostaje kopię: 10. main czeka w linii ${m.znajdz("walka(10)") + 1} na wynik.`,
    {
      fragment: "int sila",
      zdarzenie: {
        rodzaj: "wywolanie",
        funkcja: "walka",
        przekazania: doWalki,
      },
    }
  )

  const doRzutu: Przekazanie[] = [{ skad: "4", wartosc: 4, dokad: "runda" }]
  m.krok(
    "rzutKoscia(4)",
    "walka sama woła inną funkcję: rzutKoscia z argumentem 4.",
    {
      fragment: "rzutKoscia(4)",
      zdarzenie: {
        rodzaj: "argumenty",
        funkcja: "rzutKoscia",
        przekazania: doRzutu,
      },
    }
  )
  m.wywolaj("rzutKoscia", m.znajdz("rzutKoscia(4)"), doRzutu)
  m.krok(
    "int rzutKoscia(int runda)",
    "Na stosie są teraz trzy ramki. Czekają dwie funkcje: main na walka, a walka na rzutKoscia.",
    {
      fragment: "int runda",
      zdarzenie: {
        rodzaj: "wywolanie",
        funkcja: "rzutKoscia",
        przekazania: doRzutu,
      },
    }
  )
  const runda = m.wartosc("runda")
  const oczka = (runda % 6) + 1
  m.ustaw("oczka", oczka)
  m.krok(
    "int oczka = runda % 6 + 1;",
    `oczka = ${runda} % 6 + 1 = ${oczka}. Kość jest udawana: ta sama runda zawsze daje ten sam wynik.`
  )
  m.krok("return oczka;", `return oddaje ${oczka}. rzutKoscia kończy pracę.`, {
    zdarzenie: { rodzaj: "powrot", funkcja: "rzutKoscia", wartosc: oczka },
  })
  const ramkaRzutu = m.zdejmij()
  m.ustaw("rzut", oczka)
  m.krok(
    "int rzut = ",
    `Ramka rzutKoscia znika. Wartość ${oczka} wraca do walka i trafia do rzut.`,
    {
      zdarzenie: {
        rodzaj: "zdjecie",
        ramka: ramkaRzutu,
        wartosc: oczka,
        dokad: "rzut",
      },
    }
  )
  m.wypisz(`Rzut kością: ${oczka}\n`)
  m.krok('"Rzut kością: "', "walka wypisuje rzut.")

  const sila = m.wartosc("sila")
  const wynik = sila + oczka
  m.krok(
    "return sila + rzut;",
    `return liczy sila + rzut = ${sila} + ${oczka} = ${wynik} i oddaje wynik.`,
    { zdarzenie: { rodzaj: "powrot", funkcja: "walka", wartosc: wynik } }
  )
  const ramkaWalki = m.zdejmij()
  m.ustaw("obrazenia", wynik)
  m.krok(
    "int obrazenia = ",
    `Ramka walka znika. Wartość ${wynik} wraca do main i trafia do obrazenia.`,
    {
      zdarzenie: {
        rodzaj: "zdjecie",
        ramka: ramkaWalki,
        wartosc: wynik,
        dokad: "obrazenia",
      },
    }
  )
  m.wypisz(`Obrażenia: ${wynik}\n`)
  m.krok('"Obrażenia: "', "main wypisuje obrazenia.")
  const koniec = m.zdejmij()
  m.krok(
    "return 0;",
    "return 0 kończy main. Stos jest pusty i program się kończy.",
    { zdarzenie: { rodzaj: "koniec", ramka: koniec } }
  )

  return {
    id: "zagniezdzone",
    nazwa: "Zagnieżdżone",
    cel: "main woła walka, a walka woła rzutKoscia. Zobacz, jak ramki układają się jedna na drugiej.",
    kod,
    kroki: m.kroki,
  }
}

export const PROGRAMY_STOSU: Record<ProgramStosuId, ProgramStosu> = {
  zwracanie: zwracanie(),
  kopia: leczenie(false),
  referencja: leczenie(true),
  zagniezdzone: zagniezdzone(),
}

/** Kolejność w przełączniku. */
export const KOLEJNOSC_STOSU: ProgramStosuId[] = [
  "zwracanie",
  "kopia",
  "referencja",
  "zagniezdzone",
]
