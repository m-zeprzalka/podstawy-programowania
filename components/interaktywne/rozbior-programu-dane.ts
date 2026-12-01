/**
 * Dane do <RozbiorProgramu />: programy pocięte na kawałki i wyjaśnienia
 * każdego elementu według zasady kursu (co to, po co, kiedy, co jeśli).
 *
 * W tekstach fragmenty kodu stoją w `backtickach` (komponent pokazuje je jako kod).
 * Skutki pomyłek sprawdzone: g++ 13 (-std=c++17 -Wall) i Clang z edytora kursu.
 */

export type ElementId =
  | "komentarz"
  | "include"
  | "iostream"
  | "using"
  | "srednik"
  | "int-main"
  | "main"
  | "nawiasy"
  | "klamry"
  | "cout"
  | "strzalki-cout"
  | "lancuch"
  | "napis"
  | "endl"
  | "nowa-linia"
  | "return"
  | "deklaracja"
  | "cin"
  | "strzalki-cin"
  | "cel-cin"
  | "wyrazenie"

export type Element = {
  /** Fragment kodu pokazany w nagłówku, np. „;”. */
  kod: string
  /** Nazwa po polsku, np. „średnik”. */
  nazwa: string
  /** Pojęcie z wykładu (dosłownie jak u prowadzącej). */
  termin?: string
  coTo: string
  poCo: string
  kiedy: string
  coJesli: string
  /** Dodatkowa ramka „Na wykładzie”. */
  naWykladzie?: string
}

export const elementy: Record<ElementId, Element> = {
  komentarz: {
    kod: "//",
    nazwa: "komentarz",
    termin: "linia komentarza",
    coTo: "Notatka dla ludzi. Wszystko od `//` do końca linii kompilator pomija.",
    poCo: "Opisuje, co robi program albo jego fragment. Pomoże tobie za tydzień i każdemu, kto czyta twój kod.",
    kiedy:
      "Na początku pliku i przy fragmentach, które nie są oczywiste na pierwszy rzut oka.",
    coJesli:
      "Usunięcie komentarza nic nie zmienia w działaniu programu. Ale bez `//` na początku kompilator potraktuje notatkę jak kod i zgłosi błąd.",
  },
  include: {
    kod: "#include",
    nazwa: "dołącz plik",
    termin: "dyrektywa preprocesora",
    coTo: "Polecenie dla preprocesora: „wklej tu zawartość pliku”. Znak `#` oznacza, że to nie jest zwykła instrukcja C++.",
    poCo: "Dzięki niemu program może korzystać z gotowego kodu, np. z `cout` do wypisywania tekstu.",
    kiedy:
      "Na samej górze pliku. Każda dyrektywa stoi w osobnej linii i nie ma średnika na końcu.",
    coJesli:
      "Bez `#include <iostream>` kompilator nie zna `cout` ani `endl`. Zgłosi błąd, że to nieznane nazwy.",
  },
  iostream: {
    kod: "<iostream>",
    nazwa: "biblioteka wejścia i wyjścia",
    termin: "plik nagłówkowy",
    coTo: "Nazwa pliku nagłówkowego z biblioteki standardowej. „io” to input/output, czyli wejście i wyjście, a „stream” to strumień.",
    poCo: "W nim są `cout`, `cin` i `endl`. Bez niego program nie umie pisać na ekranie ani czytać z klawiatury.",
    kiedy:
      "W prawie każdym programie, który coś wypisuje albo o coś pyta gracza.",
    coJesli:
      "Literówka, np. `<iostrem>`, zatrzymuje budowanie od razu: preprocesor nie znajdzie takiego pliku. W C++ piszemy `<iostream>`, bez `.h` na końcu.",
  },
  using: {
    kod: "using namespace std",
    nazwa: "korzystaj z przestrzeni nazw std",
    termin: "przestrzeń nazw",
    coTo: "Informacja dla kompilatora: „korzystam z przestrzeni nazw `std`”. W `std` (od „standard”) są nazwy z biblioteki standardowej, np. `cout` i `endl`.",
    poCo: "Dzięki temu piszesz krótko `cout` zamiast `std::cout`. Przestrzeń nazw działa jak nazwisko: `std::cout` to „cout z rodziny std”.",
    kiedy:
      "Raz, na górze pliku, pod `#include`. Tak pisze prowadząca i tak robimy w kursie.",
    coJesli:
      "Bez tej linii trzeba pisać `std::cout` i `std::endl`. Samo `cout` będzie nieznaną nazwą, a kompilator podpowie: `did you mean 'std::cout'?`",
  },
  srednik: {
    kod: ";",
    nazwa: "średnik",
    termin: "koniec wyrażenia",
    coTo: "Znak końca instrukcji, jak kropka na końcu zdania.",
    poCo: "Kompilator nie patrzy na to, gdzie kończy się linia. Dopiero średnik mówi mu, gdzie kończy się jedno polecenie.",
    kiedy:
      "Na końcu każdej instrukcji: deklaracji, `cout`, `cin`, `return`. Nie stawiamy go po `#include`, po `int main()` ani po zamykającej klamrze bloku.",
    coJesli:
      "Kompilator zgłosi brak średnika, często wskazując koniec linii lub następną linię. Dlatego szukaj go też linię wyżej.",
  },
  "int-main": {
    kod: "int",
    nazwa: "typ wyniku funkcji main",
    termin: "funkcja main",
    coTo: "`int` to liczba całkowita (od „integer”). Tu oznacza, że `main` po zakończeniu oddaje systemowi liczbę całkowitą.",
    poCo: "Tą liczbą program mówi systemowi, czy wszystko poszło dobrze.",
    kiedy: "Zawsze przed `main`. W C++ funkcja `main` musi zwracać `int`.",
    coJesli:
      "Bez `int` kompilator zgłosi błąd: w C++ trzeba podać typ. Wersja `void main()` też nie przejdzie.",
  },
  main: {
    kod: "main",
    nazwa: "funkcja główna",
    termin: "funkcja main",
    coTo: "Nazwa funkcji, od której startuje program. To nie słowo kluczowe, tylko nazwa o specjalnym znaczeniu.",
    poCo: "System uruchamia program właśnie od `main`. Program zaczyna od pierwszej instrukcji w jej klamrach.",
    kiedy: "W każdym programie jest dokładnie jedna funkcja `main`.",
    coJesli:
      "Bez funkcji o nazwie dokładnie `main` program nie ma gdzie wystartować i nie zadziała. `Main` albo `mian` to dla C++ zupełnie inne nazwy.",
  },
  nawiasy: {
    kod: "()",
    nazwa: "nawiasy funkcji",
    coTo: "Nawiasy okrągłe za nazwą oznaczają funkcję. Tu są puste, bo `main` niczego nie dostaje na start.",
    poCo: "Po nawiasach kompilator poznaje, że `main` to funkcja, a nie zmienna.",
    kiedy: "Zawsze za nazwą funkcji, także wtedy, gdy w środku nic nie ma.",
    coJesli:
      "Bez nawiasów `main` nie jest już funkcją. Kompilator zgłosi błąd.",
    naWykladzie:
      "Prowadząca pisze `int main(int argc, char** argv)`. To ten sam program. W nawiasach `main` może odebrać argumenty z wiersza poleceń, czyli słowa wpisane przy uruchamianiu programu. Nam nie są potrzebne, więc nawiasy zostają puste.",
  },
  klamry: {
    kod: "{ }",
    nazwa: "klamry",
    termin: "blok instrukcji",
    coTo: "Klamry otwierają i zamykają blok, czyli grupę instrukcji. Tu blokiem jest treść funkcji `main`.",
    poCo: "Pokazują, które instrukcje należą do `main`. Wszystko między `{` a `}` wykona się po kolei, z góry na dół.",
    kiedy:
      "Po `main()`, a w kolejnych lekcjach także przy warunkach i pętlach. Każda `{` musi mieć swoją `}`.",
    coJesli:
      "Bez `}` kompilator dojdzie do końca pliku i zgłosi brak klamry. Wskaże ostatnią linię, choć klamry brakuje gdzieś wyżej.",
    naWykladzie:
      "Przy otwierającej klamrze `{` prowadząca pisze: „początek bloku poleceń”.",
  },
  cout: {
    kod: "cout",
    nazwa: "strumień wyjścia",
    coTo: "Strumień wyjścia, czyli ekran konsoli. Nazwa pochodzi od „character output”: wyjście znaków.",
    poCo: "Dzięki niemu program może coś pokazać graczowi: tekst, liczby, wyniki.",
    kiedy: "Za każdym razem, gdy program ma coś wypisać na ekranie.",
    coJesli:
      "C++ rozróżnia wielkość liter. `Cout` to dla kompilatora nieznana nazwa, a Clang od razu podpowie: `did you mean 'cout'?`",
  },
  "strzalki-cout": {
    kod: "<<",
    nazwa: "wyślij na ekran",
    termin: "operator strumienia wyjściowego",
    coTo: "Strzałki pokazują kierunek, w którym płyną dane: od napisu do `cout`, czyli na ekran.",
    poCo: "Wysyłają do `cout` to, co stoi po prawej stronie.",
    kiedy: "Zawsze przy `cout`. Przy `cin` strzałki są odwrócone: `>>`.",
    coJesli:
      "`cout >> x` to błąd: strzałki wskazują w złą stronę. Kompilator nie zbuduje programu.",
  },
  lancuch: {
    kod: "<< … <<",
    nazwa: "łańcuch strzałek",
    termin: "operator strumienia wyjściowego",
    coTo: "Ten sam operator `<<`, użyty jeszcze raz w tej samej instrukcji. Tak powstaje łańcuch.",
    poCo: "Jedno `cout` wypisuje kilka rzeczy po kolei. Każde kolejne `<<` dokleja następny kawałek: napis, liczbę albo `endl`.",
    kiedy:
      "Gdy chcesz w jednej linii połączyć tekst i wartości, np. „Atak: ” i wynik działania.",
    coJesli:
      "Bez `<<` między kawałkami kompilator nie wie, jak je połączyć, i zgłasza błąd. Każdy kawałek potrzebuje własnych strzałek.",
  },
  napis: {
    kod: '"…"',
    nazwa: "napis w cudzysłowie",
    termin: "napis (łańcuch znaków)",
    coTo: "Tekst w cudzysłowie. Program wypisze go dokładnie tak, jak go zapiszesz, razem ze spacjami i polskimi literami.",
    poCo: "Cudzysłów mówi kompilatorowi: to tekst do pokazania, a nie nazwa zmiennej ani polecenie.",
    kiedy: "Do komunikatów, tytułów i pytań do gracza.",
    coJesli:
      "Bez zamykającego cudzysłowu kompilator nie wie, gdzie kończy się tekst, i zgłasza błąd. Bez obu cudzysłowów potraktuje słowa jak nazwy w kodzie i też zgłosi błąd.",
  },
  endl: {
    kod: "endl",
    nazwa: "koniec linii",
    coTo: "Koniec linii (od „end line”). Następny tekst zacznie się w nowej linii.",
    poCo: "Żeby kolejne napisy nie zlepiły się w jedną linię.",
    kiedy: "Na końcu wypisywanej linii, po strzałkach `<<`.",
    coJesli:
      "Bez `endl` (i bez `\\n`) następny `cout` dopisze tekst w tej samej linii. `Endl` z wielkiej litery to nieznana nazwa.",
  },
  "nowa-linia": {
    kod: "\\n",
    nazwa: "znak nowej linii",
    coTo: "Znak nowej linii zapisany wewnątrz napisu. Ukośnik `\\` zaczyna znak specjalny, a `n` to „new line”.",
    poCo: "Kończy linię tak samo jak `endl`. Jedyna różnica: `endl` od razu wypycha tekst na ekran, a `\\n` może chwilę poczekać. W prostych programach wynik wygląda tak samo.",
    kiedy:
      'Gdy i tak wypisujesz napis: `"Witaj!\\n"` jest krótsze niż `"Witaj!" << endl`.',
    coJesli:
      "Bez `\\n` następny tekst dopisze się w tej samej linii. Pomyłka `/n` (zwykły ukośnik) wypisze na ekranie po prostu znaki /n.",
  },
  return: {
    kod: "return 0",
    nazwa: "zwróć 0",
    termin: "Zwrot wartości. Liczba 0 oznacza sukces",
    coTo: "Koniec funkcji `main` i oddanie wyniku. Liczba 0 to umówiony znak dla systemu: wszystko poszło dobrze.",
    poCo: "System i inne programy mogą sprawdzić, czy nasz program zakończył się sukcesem.",
    kiedy: "Na końcu `main`, przed zamykającą klamrą.",
    coJesli:
      "W `main` wolno go pominąć: wtedy `main` sama zwróci 0. Inna liczba, np. `return 1;`, oznacza dla systemu, że coś poszło nie tak.",
  },
  deklaracja: {
    kod: "int sila",
    nazwa: "deklaracja zmiennej",
    coTo: "Deklaracja zmiennej: typ (`int`, czyli liczba całkowita) i nazwa (`sila`). Program rezerwuje w pamięci pudełko z etykietą `sila`. Do czasu `cin` jest w nim przypadkowa zawartość.",
    poCo: "Żeby mieć gdzie przechować liczbę, którą wpisze gracz.",
    kiedy:
      "Zanim pierwszy raz użyjesz zmiennej. Deklaracja musi stać wyżej niż `cin` i `cout`, które z niej korzystają.",
    coJesli:
      "Bez deklaracji kompilator nie zna nazwy `sila` i zgłasza błąd. Bez typu `int` też: kompilator musi wiedzieć, co włożysz do pudełka.",
  },
  cin: {
    kod: "cin",
    nazwa: "strumień wejścia",
    coTo: "Strumień wejścia, czyli klawiatura. Nazwa pochodzi od „character input”: wejście znaków.",
    poCo: "Program zatrzymuje się i czeka, aż gracz coś wpisze i naciśnie Enter.",
    kiedy: "Gdy program ma o coś zapytać: o imię, siłę, liczbę złota.",
    coJesli:
      "Bez `cin` program nie zapyta gracza. W pudełku `sila` zostanie przypadkowa liczba, więc atak też wyjdzie przypadkowy.",
  },
  "strzalki-cin": {
    kod: ">>",
    nazwa: "wczytaj do zmiennej",
    termin: "Operator dla strumienia wejściowego",
    coTo: "Strzałki pokazują, dokąd płyną dane: z `cin` (z klawiatury) do zmiennej `sila`.",
    poCo: "Wkładają wpisaną liczbę do pudełka `sila`.",
    kiedy:
      "Zawsze przy `cin`. Strzałki wskazują kierunek danych: `cout <<` (na ekran), `cin >>` (do zmiennej).",
    coJesli:
      "`cin << sila` to błąd: strzałki wskazują w złą stronę. Kompilator nie zbuduje programu.",
  },
  "cel-cin": {
    kod: "sila",
    nazwa: "zmienna, do której trafiają dane",
    coTo: "Zmienna `sila`, zadeklarowana dwie linie wyżej. To do niej trafi liczba wpisana przez gracza.",
    poCo: "Po `cin` liczba gracza leży w pudełku `sila` i można jej używać dalej w programie.",
    kiedy:
      "Za `>>` zawsze stoi zmienna. Nie da się wczytać danych do napisu ani do liczby wpisanej w kod.",
    coJesli:
      "Literówka, np. `Sila`, to dla C++ inna nazwa. Kompilator jej nie zna i zgłosi błąd.",
  },
  wyrazenie: {
    kod: "sila * 2",
    nazwa: "wyrażenie",
    coTo: "Wyrażenie, czyli działanie do policzenia. Gwiazdka `*` to mnożenie.",
    poCo: "Najpierw program liczy wynik (dla siły 7 to 14), a dopiero potem `cout` wypisuje gotową liczbę.",
    kiedy:
      "Wszędzie tam, gdzie potrzebna jest wartość: w `cout`, w przypisaniu, później też w warunkach.",
    coJesli:
      'W cudzysłowie, czyli `"sila * 2"`, program wypisze ten tekst zamiast wyniku. Bez gwiazdki (`sila 2`) kompilator zgłosi błąd.',
  },
}

export type Segment = { tekst: string; id?: ElementId }

export type ProgramId = "witaj" | "kreator"

export type Program = {
  tytul: string
  plik: string
  linie: Segment[][]
  /** Uwagi do elementu, które dotyczą tylko tego programu. Kod w `backtickach`. */
  dodatki?: Partial<Record<ElementId, string>>
}

const s = (tekst: string, id?: ElementId): Segment => ({ tekst, id })
const WCIECIE = s("    ")
const SPACJA = s(" ")

export const programy: Record<ProgramId, Program> = {
  witaj: {
    tytul: "Rozbiór: ekran tytułowy",
    plik: "ekran.cpp",
    linie: [
      [s("// Ekran tytułowy gry", "komentarz")],
      [s("#include", "include"), SPACJA, s("<iostream>", "iostream")],
      [s("using namespace std", "using"), s(";", "srednik")],
      [],
      [s("int", "int-main"), SPACJA, s("main", "main"), s("()", "nawiasy")],
      [s("{", "klamry")],
      [
        WCIECIE,
        s("cout", "cout"),
        SPACJA,
        s("<<", "strzalki-cout"),
        SPACJA,
        s('"=== LOCHY I SMOKI ==="', "napis"),
        SPACJA,
        s("<<", "lancuch"),
        SPACJA,
        s("endl", "endl"),
        s(";", "srednik"),
      ],
      [
        WCIECIE,
        s("cout", "cout"),
        SPACJA,
        s("<<", "strzalki-cout"),
        SPACJA,
        s('"Witaj w grze!', "napis"),
        s("\\n", "nowa-linia"),
        s('"', "napis"),
        s(";", "srednik"),
      ],
      [WCIECIE, s("return 0", "return"), s(";", "srednik")],
      [s("}", "klamry")],
    ],
    dodatki: {
      napis:
        "Znaki `=` w tytule to zwykłe znaki napisu. Tak w konsoli rysuje się ramki i ozdoby.",
    },
  },
  kreator: {
    tytul: "Rozbiór: kreator postaci",
    plik: "kreator.cpp",
    linie: [
      [s("#include", "include"), SPACJA, s("<iostream>", "iostream")],
      [s("using namespace std", "using"), s(";", "srednik")],
      [],
      [s("int", "int-main"), SPACJA, s("main", "main"), s("()", "nawiasy")],
      [s("{", "klamry")],
      [WCIECIE, s("int sila", "deklaracja"), s(";", "srednik")],
      [
        WCIECIE,
        s("cout", "cout"),
        SPACJA,
        s("<<", "strzalki-cout"),
        SPACJA,
        s('"Podaj siłę bohatera: "', "napis"),
        s(";", "srednik"),
      ],
      [
        WCIECIE,
        s("cin", "cin"),
        SPACJA,
        s(">>", "strzalki-cin"),
        SPACJA,
        s("sila", "cel-cin"),
        s(";", "srednik"),
      ],
      [
        WCIECIE,
        s("cout", "cout"),
        SPACJA,
        s("<<", "strzalki-cout"),
        SPACJA,
        s('"Atak: "', "napis"),
        SPACJA,
        s("<<", "lancuch"),
        SPACJA,
        s("sila * 2", "wyrazenie"),
        SPACJA,
        s("<<", "lancuch"),
        SPACJA,
        s("endl", "endl"),
        s(";", "srednik"),
      ],
      [WCIECIE, s("return 0", "return"), s(";", "srednik")],
      [s("}", "klamry")],
    ],
    dodatki: {
      napis:
        "Spacja na końcu „Podaj siłę bohatera: ” oddziela pytanie od liczby, którą wpisze gracz.",
      lancuch:
        "Tu łańcuch ma trzy ogniwa: napis „Atak: ”, wynik działania i `endl`.",
    },
  },
}

/** Elementy programu w kolejności czytania (pierwsze wystąpienie). */
export function kolejnosc(program: Program): ElementId[] {
  const wynik: ElementId[] = []
  for (const linia of program.linie) {
    for (const seg of linia) {
      if (seg.id && !wynik.includes(seg.id)) wynik.push(seg.id)
    }
  }
  return wynik
}
