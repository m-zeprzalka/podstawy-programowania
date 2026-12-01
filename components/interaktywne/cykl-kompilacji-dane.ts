/**
 * Dane do <CyklKompilacji />: etapy ze slajdu „Cykl rozwoju programu w C++”
 * (W01, slajd 17) i programy z celowo wprowadzonymi błędami.
 * W tekstach fragmenty kodu stoją w `backtickach` (komponent pokazuje je jako kod).
 *
 * Programy, wyniki i komunikaty sprawdzone: g++ 13 (-std=c++17 -Wall)
 * oraz Clang z edytora kursu. Bajty kodu maszynowego to prawdziwa funkcja
 * main z `g++ -O0 -c` (procesor x86-64), odczytana przez objdump.
 */

export type EtapId =
  | "zrodlo"
  | "preprocesor"
  | "zmodyfikowany"
  | "kompilator"
  | "maszynowy"
  | "linker"
  | "exe"
  | "uruchom"
  | "wynik"

export type Etap = {
  id: EtapId
  /** Nazwa jak na slajdzie prowadzącej. */
  nazwa: string
  /** Rozszerzenie pliku, np. „*.cpp”. */
  rozszerzenie?: string
  /** Plik (to, co powstaje) albo narzędzie (to, co pracuje). */
  rodzaj: "plik" | "narzedzie"
  /** Co robi ten etap: 1–2 zdania. */
  opis: string
}

export const ETAPY: Etap[] = [
  {
    id: "zrodlo",
    nazwa: "Kod źródłowy",
    rozszerzenie: "*.cpp",
    rodzaj: "plik",
    opis: "To, co piszesz w edytorze: zwykły tekst w języku C++. Zapisujesz go w pliku z końcówką .cpp.",
  },
  {
    id: "preprocesor",
    nazwa: "Preprocesor",
    rodzaj: "narzedzie",
    opis: "Pierwsze narzędzie w kolejce. Wykonuje polecenia zaczynające się od `#` (np. w miejsce `#include` wkleja plik nagłówkowy) i usuwa komentarze.",
  },
  {
    id: "zmodyfikowany",
    nazwa: "Zmodyfikowany kod źródłowy",
    rodzaj: "plik",
    opis: "Twój kod razem z tym, co wkleił preprocesor. To nadal tekst, tylko dużo dłuższy. Zwykle go nie widzisz, bo istnieje tylko przez chwilę.",
  },
  {
    id: "kompilator",
    nazwa: "Kompilator",
    rodzaj: "narzedzie",
    opis: "Sprawdza, czy kod jest zgodny z zasadami C++ (np. czy są średniki). Potem tłumaczy go na kod maszynowy, czyli liczby, które rozumie procesor.",
  },
  {
    id: "maszynowy",
    nazwa: "Kod maszynowy",
    rozszerzenie: "*.o, *.obj",
    rodzaj: "plik",
    opis: "Rozkazy dla procesora zapisane jako liczby. Tego pliku nie da się jeszcze uruchomić: brakuje w nim kodu z bibliotek, np. tego, który naprawdę wypisuje tekst.",
  },
  {
    id: "linker",
    nazwa: "Linker",
    rodzaj: "narzedzie",
    opis: "Łączy twój kod maszynowy z kodem bibliotek i uzupełnia brakujące adresy. Dopiero wtedy wywołanie `cout` prowadzi do prawdziwego kodu, który wypisuje tekst.",
  },
  {
    id: "exe",
    nazwa: "Plik wykonywalny",
    rozszerzenie: "*.exe",
    rodzaj: "plik",
    opis: "Gotowy program: jeden plik, który można uruchomić. W Windows ma końcówkę .exe.",
  },
  {
    id: "uruchom",
    nazwa: "Uruchom plik wykonywalny",
    rodzaj: "narzedzie",
    opis: "System wczytuje program do pamięci, a procesor wykonuje jego rozkazy po kolei.",
  },
  {
    id: "wynik",
    nazwa: "Wynik",
    rodzaj: "plik",
    opis: "To, co program wypisał w konsoli. Teraz sprawdź, czy wynik jest taki, jak trzeba.",
  },
]

export const KOD_BIBLIOTEK = { nazwa: "Kod bibliotek" }

/** Jedna instrukcja procesora: bajty szesnastkowo i opcjonalny opis. */
export type Rozkaz = {
  bajty: string
  /** „wywolanie”: rozkaz call z pustym adresem; „wazne”: rozkaz opisany w legendzie. */
  znacznik?: "wywolanie" | "wazne"
}

export type RodzajBledu = "kompilacji" | "linkera" | "wykonania" | "logiczny"

export const NAZWY_BLEDOW: Record<RodzajBledu, string> = {
  kompilacji: "Błąd kompilacji",
  linkera: "Błąd linkera",
  wykonania: "Błąd wykonania (w czasie działania)",
  logiczny: "Błąd logiczny",
}

/** Podpisy pętli powrotnych z diagramu prowadzącej. */
export const PETLE = {
  budowanie: "Jeśli były błędy kompilacji",
  uruchomienie:
    "Jeżeli były błędy przy uruchomieniu lub pojawiły się nieprawidłowe wyniki",
}

export type Blad = {
  etap: EtapId
  rodzaj: RodzajBledu
  /** Dosłowne komunikaty narzędzi (sprawdzone). */
  komunikaty?: { skad: string; tekst: string }[]
  /** Wyjaśnienie po polsku: 1–2 zdania. */
  wyjasnienie: string
  /** Jak to naprawić. */
  naprawa: string
}

export type Wersja = {
  /** Kod programu, linia po linii. */
  kod: string[]
  /** Numery linii (od 1) do wyróżnienia: błąd albo poprawka. */
  linie: number[]
  /** Kod maszynowy funkcji main. */
  rozkazy?: Rozkaz[]
  /** Opis wyróżnionego rozkazu („wazne”). */
  legenda?: string
  /** Co wypisze program (linie konsoli). */
  wyjscie?: string[]
  /** Komentarz do wyniku (przy błędzie logicznym). */
  oczekiwane?: string
  /** Krótkie uwagi do etapów (np. co „myśli” kompilator). */
  uwagi?: Partial<Record<EtapId, string>>
}

export type ScenariuszId =
  "brak" | "include" | "srednik" | "linker" | "zero" | "wzor"

export type Scenariusz = {
  id: ScenariuszId
  etykieta: string
  blad?: Blad
  /** Wersja z błędem (albo jedyna, gdy błędu brak). */
  wersja: Wersja
  /** Wersja po poprawce. */
  poprawiona?: Wersja
}

/* ---------- Kod maszynowy (g++ -O0, x86-64) ---------- */

const r = (bajty: string, znacznik?: Rozkaz["znacznik"]): Rozkaz => ({
  bajty,
  znacznik,
})

const POCZATEK = [r("f3 0f 1e fa"), r("55"), r("48 89 e5")]
const NAPIS_I_ENDL = [
  r("48 8d 05 00 00 00 00"),
  r("48 89 c6"),
  r("48 8d 05 00 00 00 00"),
  r("48 89 c7"),
  r("e8 00 00 00 00", "wywolanie"),
  r("48 8b 15 00 00 00 00"),
  r("48 89 d6"),
  r("48 89 c7"),
  r("e8 00 00 00 00", "wywolanie"),
]
const NAPIS_LICZBA_ENDL = [
  r("48 8d 05 00 00 00 00"),
  r("48 89 c6"),
  r("48 8d 05 00 00 00 00"),
  r("48 89 c7"),
  r("e8 00 00 00 00", "wywolanie"),
  r("48 89 c2"),
  r("8b 45 fc"),
  r("89 c6"),
  r("48 89 d7"),
  r("e8 00 00 00 00", "wywolanie"),
  r("48 8b 15 00 00 00 00"),
  r("48 89 d6"),
  r("48 89 c7"),
  r("e8 00 00 00 00", "wywolanie"),
]
const KONIEC_KROTKI = [r("b8 00 00 00 00"), r("5d"), r("c3")]
const KONIEC_DLUGI = [r("b8 00 00 00 00"), r("c9"), r("c3")]

const ROZKAZY_WITAJ = [...POCZATEK, ...NAPIS_I_ENDL, ...KONIEC_KROTKI]

const ROZKAZY_MAPA = [
  ...POCZATEK,
  ...NAPIS_I_ENDL,
  r("e8 00 00 00 00", "wazne"),
  ...KONIEC_KROTKI,
]

const rozkazyLupu = (druzyna: string) => [
  ...POCZATEK,
  r("48 83 ec 10"),
  r("c7 45 f4 64 00 00 00"),
  r(`c7 45 f8 ${druzyna} 00 00 00`),
  ...NAPIS_I_ENDL,
  r("8b 45 f4"),
  r("99"),
  r("f7 7d f8", "wazne"),
  r("89 45 fc"),
  ...NAPIS_LICZBA_ENDL,
  ...KONIEC_DLUGI,
]

const rozkazyAtaku = (dzialanie: string) => [
  ...POCZATEK,
  r("48 83 ec 10"),
  r("c7 45 f8 64 00 00 00"),
  r("c7 45 fc 1e 00 00 00"),
  ...NAPIS_I_ENDL,
  r("8b 45 fc"),
  r(dzialanie, "wazne"),
  ...NAPIS_LICZBA_ENDL.map((x) => (x.bajty === "8b 45 fc" ? r("8b 45 f8") : x)),
  ...KONIEC_DLUGI,
]

/* ---------- Programy ---------- */

const WITAJ = [
  "// Wejście do lochu",
  "#include <iostream>",
  "using namespace std;",
  "",
  "int main()",
  "{",
  '    cout << "Witaj w lochu!" << endl;',
  "    return 0;",
  "}",
]

const WITAJ_WERSJA: Wersja = {
  kod: WITAJ,
  linie: [],
  rozkazy: ROZKAZY_WITAJ,
  wyjscie: ["Witaj w lochu!"],
}

const MAPA = [
  "// Mapa lochu",
  "#include <iostream>",
  "using namespace std;",
  "",
  "void pokazMape(); // zapowiedź funkcji, bez treści",
  "",
  "int main()",
  "{",
  '    cout << "Witaj w lochu!" << endl;',
  "    pokazMape();",
  "    return 0;",
  "}",
]

const LUP = (druzyna: number) => [
  "// Podział łupu",
  "#include <iostream>",
  "using namespace std;",
  "",
  "int main()",
  "{",
  "    int zloto = 100;",
  `    int druzyna = ${druzyna};`,
  '    cout << "Witaj w lochu!" << endl;',
  "    int dzialka = zloto / druzyna;",
  '    cout << "Każdy dostaje: " << dzialka << endl;',
  "    return 0;",
  "}",
]

const ATAK = (znak: "+" | "-") => [
  "// Atak goblina",
  "#include <iostream>",
  "using namespace std;",
  "",
  "int main()",
  "{",
  "    int hp = 100;",
  "    int obrazenia = 30;",
  '    cout << "Witaj w lochu!" << endl;',
  `    hp = hp ${znak} obrazenia;`,
  '    cout << "Goblin atakuje! HP: " << hp << endl;',
  "    return 0;",
  "}",
]

export const SCENARIUSZE: Scenariusz[] = [
  {
    id: "brak",
    etykieta: "Bez błędu",
    wersja: WITAJ_WERSJA,
  },
  {
    id: "include",
    etykieta: "Literówka w #include",
    blad: {
      etap: "preprocesor",
      rodzaj: "kompilacji",
      komunikaty: [
        {
          skad: "Clang",
          tekst: "loch.cpp:2:10: fatal error: 'iostrem' file not found",
        },
      ],
      wyjasnienie:
        "Preprocesor szuka pliku nagłówkowego `iostrem` i go nie znajduje, bo taki plik nie istnieje. Dalsze etapy nawet nie ruszają.",
      naprawa: "Popraw nazwę na `<iostream>` i zbuduj program jeszcze raz.",
    },
    wersja: {
      kod: WITAJ.map((l) => l.replace("<iostream>", "<iostrem>")),
      linie: [2],
    },
    poprawiona: { ...WITAJ_WERSJA, linie: [2] },
  },
  {
    id: "srednik",
    etykieta: "Brak średnika",
    blad: {
      etap: "kompilator",
      rodzaj: "kompilacji",
      komunikaty: [
        {
          skad: "Clang",
          tekst: "loch.cpp:7:37: error: expected ';' after expression",
        },
      ],
      wyjasnienie:
        "Preprocesor nie sprawdza średników, więc przepuszcza kod. Kompilator sprawdza zasady C++ i zatrzymuje się: w linii 7 brakuje średnika.",
      naprawa: "Dopisz `;` na końcu linii 7 i zbuduj program jeszcze raz.",
    },
    wersja: {
      kod: WITAJ.map((l) => (l.includes("cout") ? l.slice(0, -1) : l)),
      linie: [7],
    },
    poprawiona: { ...WITAJ_WERSJA, linie: [7] },
  },
  {
    id: "linker",
    etykieta: "Brak treści funkcji",
    blad: {
      etap: "linker",
      rodzaj: "linkera",
      komunikaty: [
        {
          skad: "linker w kursie (wasm-ld)",
          tekst: "undefined symbol: pokazMape()",
        },
        {
          skad: "linker g++ (np. Dev-C++)",
          tekst: "undefined reference to `pokazMape()'",
        },
      ],
      wyjasnienie:
        "Kompilator zobaczył zapowiedź `pokazMape()` i uwierzył, że treść tej funkcji gdzieś jest. Linker szuka jej w twoim kodzie i w bibliotekach, ale nigdzie jej nie ma.",
      naprawa:
        "Dopisz treść funkcji `pokazMape()` w klamrach i zbuduj program jeszcze raz.",
    },
    wersja: {
      kod: MAPA,
      linie: [5],
      rozkazy: ROZKAZY_MAPA,
      legenda:
        "Trzecie wywołanie to `pokazMape()`. Jego adres też jest pusty i ma go wpisać linker.",
      uwagi: {
        kompilator:
          "Kompilator widzi zapowiedź `pokazMape()`, więc ufa, że treść funkcji gdzieś jest. Nie zgłasza błędu.",
      },
    },
    poprawiona: {
      kod: [
        ...MAPA,
        "",
        "void pokazMape()",
        "{",
        '    cout << "[B] . . . [S]" << endl;',
        "}",
      ],
      linie: [14, 15, 16, 17],
      rozkazy: ROZKAZY_MAPA,
      legenda:
        "Trzecie wywołanie to `pokazMape()`. Teraz linker znajdzie jej treść (linie 14–17) i wpisze adres.",
      wyjscie: ["Witaj w lochu!", "[B] . . . [S]"],
    },
  },
  {
    id: "zero",
    etykieta: "Dzielenie przez zero w czasie gry",
    blad: {
      etap: "uruchom",
      rodzaj: "wykonania",
      wyjasnienie:
        "Program zbudował się bez błędów i wystartował. W linii 10 dzieli złoto przez liczbę osób w drużynie, a ta wynosi 0. Takiego dzielenia nie da się wykonać, więc program przerywa pracę w połowie.",
      naprawa:
        "Drużyna musi mieć co najmniej jedną osobę: ustaw np. `druzyna = 4;` i uruchom program jeszcze raz.",
    },
    wersja: {
      kod: LUP(0),
      linie: [8],
      rozkazy: rozkazyLupu("00"),
      legenda:
        "`f7 7d f8` to rozkaz dzielenia. Kompilator nie sprawdza, jaka liczba będzie w zmiennej `druzyna`, gdy gra się uruchomi.",
      wyjscie: ["Witaj w lochu!"],
      uwagi: {
        kompilator:
          "Kod jest zgodny z zasadami C++. Kompilator nie liczy, ile wyniesie `druzyna` w czasie gry.",
      },
    },
    poprawiona: {
      kod: LUP(4),
      linie: [8],
      rozkazy: rozkazyLupu("04"),
      legenda: "`f7 7d f8` to rozkaz dzielenia. Tym razem dzielnik wynosi 4.",
      wyjscie: ["Witaj w lochu!", "Każdy dostaje: 25"],
    },
  },
  {
    id: "wzor",
    etykieta: "Zły wzór",
    blad: {
      etap: "wynik",
      rodzaj: "logiczny",
      wyjasnienie:
        "Wszystkie etapy przeszły bez błędu, a program działa do końca. Tylko wynik jest zły: atak goblina dodał HP zamiast je odjąć. Nikt poza tobą tego nie zauważy.",
      naprawa:
        "Zamień plus na minus: `hp = hp - obrazenia;` i uruchom program jeszcze raz.",
    },
    wersja: {
      kod: ATAK("+"),
      linie: [10],
      rozkazy: rozkazyAtaku("01 45 f8"),
      legenda:
        "`01 45 f8` to rozkaz dodawania. Kompilator przetłumaczył dokładnie to, co jest w kodzie: plus.",
      wyjscie: ["Witaj w lochu!", "Goblin atakuje! HP: 130"],
      oczekiwane: "Oczekiwane HP: 70 (100 − 30). Jest: 130 (100 + 30).",
      uwagi: {
        kompilator:
          "Plus to poprawny C++, więc kompilator nie ma się do czego przyczepić. Nie wie, co chcesz osiągnąć.",
        uruchom: "Program nie ma awarii i dochodzi do `return 0;`.",
      },
    },
    poprawiona: {
      kod: ATAK("-"),
      linie: [10],
      rozkazy: rozkazyAtaku("29 45 f8"),
      legenda: "`29 45 f8` to rozkaz odejmowania.",
      wyjscie: ["Witaj w lochu!", "Goblin atakuje! HP: 70"],
    },
  },
]
