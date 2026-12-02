/**
 * Komunikaty Clanga → lista błędów i ostrzeżeń z polskimi podpowiedziami.
 *
 * Format Clanga: `program.cpp:5:24: error: expected ';' after expression`,
 * a pod spodem fragment kodu z daszkiem `^` wskazującym miejsce.
 */

export type Diagnoza = {
  rodzaj: "blad" | "ostrzezenie"
  /** Numer linii od 1 (0, gdy komunikat nie dotyczy konkretnej linii). */
  linia: number
  kolumna: number
  /** Oryginalny komunikat kompilatora (po angielsku). */
  komunikat: string
  /** Fragment kodu z daszkiem, tak jak wypisał go kompilator. */
  fragment: string
  /** Podpowiedź po polsku, jeśli rozpoznaliśmy komunikat. */
  podpowiedz?: string
}

type Regula = { wzor: RegExp; podpowiedz: (m: RegExpMatchArray) => string }

/** Kolejność ma znaczenie: pierwsza pasująca reguła wygrywa. */
const REGULY: Regula[] = [
  {
    wzor: /expected ';'/,
    podpowiedz: () =>
      "Brakuje średnika `;`. Każda instrukcja w C++ kończy się średnikiem. Sprawdź koniec tej linii albo linii nad nią.",
  },
  {
    wzor: /use of undeclared identifier '(cout|cin|endl|string)'/,
    podpowiedz: (m) =>
      `Kompilator nie zna nazwy \`${m[1]}\`. Sprawdź, czy na górze programu jest \`#include <iostream>\` (a dla \`string\` także \`#include <string>\`) i \`using namespace std;\`.`,
  },
  {
    wzor: /use of undeclared identifier '(\w+)'; did you mean '(\w+)'/,
    podpowiedz: (m) =>
      `Kompilator nie zna nazwy \`${m[1]}\` i pyta, czy chodziło o \`${m[2]}\`. Sprawdź literówki i wielkość liter: dla C++ \`Zycie\` i \`zycie\` to dwie różne nazwy.`,
  },
  {
    wzor: /use of undeclared identifier '(\w+)'/,
    podpowiedz: (m) =>
      `Kompilator nie zna nazwy \`${m[1]}\`. Najczęstsze przyczyny: literówka, inna wielkość liter (\`Cout\` zamiast \`cout\`) albo zmienna użyta, zanim została zadeklarowana (deklaracja musi stać wyżej w kodzie).`,
  },
  {
    wzor: /unknown type name '(\w+)'/,
    podpowiedz: (m) =>
      `Nieznany typ \`${m[1]}\`. Sprawdź pisownię: typy wbudowane piszemy małymi literami (\`int\`, \`double\`, \`bool\`). Przy \`string\` potrzebne jest \`using namespace std;\`.`,
  },
  {
    wzor: /'(.+)' file not found/,
    podpowiedz: (m) =>
      `Nie ma pliku nagłówkowego \`${m[1]}\`. Sprawdź nazwę w \`#include <…>\`. W C++ piszemy np. \`<iostream>\`, \`<string>\`, \`<cmath>\`, bez \`.h\`.`,
  },
  {
    wzor: /expected '}'/,
    podpowiedz: () =>
      "Brakuje zamykającej klamry `}`. Każda klamra `{` musi mieć swoją parę. Kompilator zauważa brak dopiero na końcu pliku, więc szukaj wyżej.",
  },
  {
    wzor: /extraneous closing brace/,
    podpowiedz: () => "Jedna klamra `}` jest za dużo. Policz pary `{` i `}`.",
  },
  {
    wzor: /invalid operands to binary expression \('(?:std::)?(?:basic_)?ostream[^']*' (?:\(aka [^)]*\) )?and/,
    podpowiedz: () =>
      "Tego nie da się wypisać w ten sposób. Jeśli przy `cout` stoją strzałki `>>`, zamień je na `<<`: dane płyną do strumienia wyjścia, czyli na ekran.",
  },
  {
    wzor: /invalid operands to binary expression \('(?:std::)?(?:basic_)?istream/,
    podpowiedz: () =>
      "Przy `cin` strzałki wskazują w stronę zmiennej: `cin >> zmienna;`. Dane płyną z klawiatury do zmiennej.",
  },
  {
    wzor: /invalid operands to binary expression/,
    podpowiedz: () =>
      "Tego działania nie da się wykonać na tych typach. Sprawdź, co stoi po obu stronach operatora. Przy `cout` sprawdź też kierunek strzałek: `<<`.",
  },
  {
    wzor: /using the result of an assignment as a condition/,
    podpowiedz: () =>
      "W warunku stoi jeden znak `=`, czyli przypisanie. Do porównania potrzebne są dwa: `==`.",
  },
  {
    wzor: /equality comparison result unused/,
    podpowiedz: () =>
      "Tu stoi porównanie `==`, którego wynik do niczego nie trafia. Jeśli chcesz wpisać wartość do zmiennej, użyj jednego `=`.",
  },
  {
    wzor: /(?:if statement|for loop|while loop) has empty body/,
    podpowiedz: () =>
      "Średnik zaraz za nawiasem `if (…)` (albo pętli) kończy całą instrukcję. Blok w klamrach pod spodem wykona się wtedy zawsze. Usuń ten średnik.",
  },
  {
    wzor: /implicit conversion turns string literal into bool/,
    podpowiedz: () =>
      "Do zmiennej `bool` trafia napis w cudzysłowie. Wartości logiczne piszemy bez cudzysłowu: `true` albo `false`.",
  },
  {
    wzor: /implicit conversion from '(?:double|float)' to '(\w+)' changes value/,
    podpowiedz: (m) =>
      `Liczba z częścią ułamkową trafia do zmiennej typu \`${m[1]}\`. Część po przecinku zostanie ucięta.`,
  },
  {
    wzor: /variable '(\w+)' is uninitialized when used here/,
    podpowiedz: (m) =>
      `Zmienna \`${m[1]}\` jest używana, zanim dostała wartość. Jej zawartość jest przypadkowa. Nadaj jej wartość przy deklaracji, np. \`int ${m[1]} = 0;\`.`,
  },
  {
    wzor: /unused variable '(\w+)'/,
    podpowiedz: (m) =>
      `Zmienna \`${m[1]}\` jest zadeklarowana, ale program nigdzie jej nie używa. To tylko ostrzeżenie, program i tak się uruchomi.`,
  },
  {
    wzor: /division by zero is undefined|remainder by zero is undefined/,
    podpowiedz: () =>
      "Dzielenie przez zero. W matematyce i w C++ nie ma takiego wyniku.",
  },
  {
    wzor: /missing terminating '?"'? character|missing terminating " character/,
    podpowiedz: () =>
      'Napis nie ma zamykającego cudzysłowu `"`. Każdy napis zaczyna się i kończy cudzysłowem.',
  },
  {
    wzor: /missing terminating ' character/,
    podpowiedz: () =>
      "Znak nie ma zamykającego apostrofu `'`. Pojedynczy znak zapisujemy tak: `'A'`.",
  },
  {
    wzor: /invalid digit '.' in decimal constant|invalid suffix '.*' on (?:integer|floating) constant/,
    podpowiedz: () =>
      "Nazwa nie może zaczynać się od cyfry. `2gracz` jest niepoprawna, `gracz2` jest w porządku.",
  },
  {
    wzor: /expected unqualified-id/,
    podpowiedz: () =>
      "Kompilator spodziewał się tu nazwy. Sprawdź, czy nazwa zmiennej nie zaczyna się od cyfry i czy nie jest słowem kluczowym (np. `int`, `return`, `class`).",
  },
  {
    wzor: /expected '\)'/,
    podpowiedz: () =>
      "Brakuje zamykającego nawiasu `)`. Policz nawiasy okrągłe w tej linii.",
  },
  {
    wzor: /expected expression/,
    podpowiedz: () =>
      "Kompilator spodziewał się tu wartości albo działania. Może brakuje liczby lub zmiennej po operatorze albo zostało coś niedokończonego.",
  },
  {
    wzor: /'main' must return 'int'/,
    podpowiedz: () => "Funkcja `main` musi zwracać `int`: `int main()`.",
  },
  {
    wzor: /undefined symbol: (.+)/,
    podpowiedz: (m) =>
      `Linker nie znalazł \`${m[1].trim()}\`. Jeśli to twoja funkcja, sprawdź, czy ma treść (definicję) i czy nazwa się zgadza.`,
  },
  {
    wzor: /expression result unused/,
    podpowiedz: () =>
      "To wyrażenie niczego nie zmienia, bo jego wynik nigdzie nie trafia. Może brakuje przypisania `=` albo `cout <<`?",
  },
  {
    wzor: /cannot assign to variable '(\w+)' with const-qualified type/,
    podpowiedz: (m) =>
      `\`${m[1]}\` to stała (\`const\`). Jej wartości nie da się zmienić po utworzeniu.`,
  },
  {
    wzor: /redefinition of '(\w+)'/,
    podpowiedz: (m) =>
      `Nazwa \`${m[1]}\` jest zadeklarowana drugi raz. Zmienną deklarujesz z typem tylko raz. Potem używasz samej nazwy: \`${m[1]} = …;\`.`,
  },
  {
    wzor: /switch condition type .* requires explicit conversion|statement requires expression of integer type/,
    podpowiedz: () =>
      "`switch` działa tylko na liczbach całkowitych i znakach (`int`, `char`). Napisu (`string`) nie da się w nim użyć. Wtedy pomoże łańcuch `if … else if`.",
  },
  {
    wzor: /unannotated fall-through between switch labels/,
    podpowiedz: () =>
      "Na końcu tego `case` brakuje `break;`. Bez niego program przejdzie dalej, do następnego `case`.",
  },
  {
    wzor: /result of comparison of constant .* is always (true|false)/,
    podpowiedz: (m) =>
      `Ten warunek jest zawsze ${m[1] === "true" ? "prawdziwy" : "fałszywy"}. Sprawdź operatory i zakres wartości.`,
  },
  {
    wzor: /'(\w+)' is a private member of '(\w+)'/,
    podpowiedz: (m) => {
      const duza = m[1].charAt(0).toUpperCase() + m[1].slice(1)
      return `Pole \`${m[1]}\` jest prywatne: stoi w sekcji \`private:\` klasy \`${m[2]}\`. Spoza klasy, np. w \`main\`, nie da się go użyć bezpośrednio. Zmienisz je tylko metodą tej klasy, np. setterem \`set${duza}(…)\`, a odczytasz getterem \`get${duza}()\`.`
    },
  },
  {
    wzor: /logical not is only applied to the left hand side/,
    podpowiedz: () =>
      "Operator `!` działa tylko na to, co stoi tuż za nim. `!a > 5` znaczy `(!a) > 5`. Jeśli chodzi o „nie większe niż 5”, napisz `!(a > 5)`.",
  },
]

const LINIA = /^program\.cpp:(\d+):(\d+): (fatal error|error|warning): (.*)$/

/** Zamienia surowy tekst kompilatora na listę diagnoz (bez notatek „note:”). */
export function rozbierzKomunikaty(tekst: string): Diagnoza[] {
  const wynik: Diagnoza[] = []
  let biezaca: Diagnoza | null = null
  let wNotatce = false
  for (const linia of tekst.split("\n")) {
    const m = linia.match(LINIA)
    if (m) {
      const rodzaj = m[3] === "warning" ? "ostrzezenie" : "blad"
      biezaca = {
        rodzaj,
        linia: Number(m[1]),
        kolumna: Number(m[2]),
        komunikat: m[4].replace(/\s*\[-W[^\]]+\]$/, ""),
        fragment: "",
      }
      wynik.push(biezaca)
      wNotatce = false
      continue
    }
    // Notatki (także z plików bibliotek) pomijamy razem z ich fragmentami kodu.
    if (/^\S+:\d+:\d+: note:/.test(linia) || /^In file included/.test(linia)) {
      wNotatce = true
      continue
    }
    if (
      /^\d+ (errors?|warnings?)( and \d+ (errors?|warnings?))? generated\.?$/.test(
        linia
      )
    ) {
      continue
    }
    const linker = linia.match(/^wasm-ld: error: (.*)$/)
    if (linker) {
      biezaca = {
        rodzaj: "blad",
        linia: 0,
        kolumna: 0,
        komunikat: linker[1],
        fragment: "",
      }
      wynik.push(biezaca)
      wNotatce = false
      continue
    }
    // Fragment kodu z daszkiem ma postać „   6 |     int x = 1” albo „     |     ^”.
    if (biezaca && !wNotatce && /^\s*\d*\s\|/.test(linia)) {
      biezaca.fragment += (biezaca.fragment ? "\n" : "") + linia
    }
  }
  for (const d of wynik) {
    const regula = REGULY.find((r) => r.wzor.test(d.komunikat))
    if (regula)
      d.podpowiedz = regula.podpowiedz(d.komunikat.match(regula.wzor)!)
  }
  return wynik
}
