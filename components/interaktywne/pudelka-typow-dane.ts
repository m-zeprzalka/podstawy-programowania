/**
 * Logika przykładu „Pudełka typów”: odczyt wartości wpisanej jak w kodzie C++,
 * zapis w zmiennej wybranego typu i to, co wypisze `cout`.
 * Wszystkie reguły odpowiadają C++17 skompilowanemu przez g++ na 64-bitowym PC
 * (char ze znakiem, int 4 bajty, float i double według IEEE 754).
 */

import {
  dokladnie,
  dziesietnaNaTekst,
  parsujDziesietna,
  rowne,
  rozloz,
  type Dziesietna,
} from "@/components/interaktywne/zmiennoprzecinkowe-dane"

const B0 = BigInt(0)
const B1 = BigInt(1)
const B2 = BigInt(2)

export type TypId =
  "bool" | "char" | "unsigned char" | "short" | "int" | "float" | "double"

export type InfoTypu = {
  id: TypId
  /** sizeof(typ) w bajtach. */
  bajty: number
  /** Nazwa zmiennej w przykładowym kodzie. */
  zmienna: string
  /** Co trzyma pudełko, krótko. */
  co: string
  /** Zakres do wyświetlenia. */
  zakres: string
  rodzaj: "logiczny" | "calkowity" | "ulamkowy"
  zeZnakiem?: boolean
  min?: bigint
  max?: bigint
  /** Nazwa typu w komunikatach g++ (short → short int). */
  nazwaGcc: string
}

export const TYPY: InfoTypu[] = [
  {
    id: "bool",
    bajty: 1,
    zmienna: "zyje",
    co: "wartość logiczną",
    zakres: "tylko false albo true",
    rodzaj: "logiczny",
    nazwaGcc: "bool",
  },
  {
    id: "char",
    bajty: 1,
    zmienna: "runa",
    co: "jeden znak, a naprawdę liczbę",
    zakres: "od -128 do 127",
    rodzaj: "calkowity",
    zeZnakiem: true,
    min: BigInt(-128),
    max: BigInt(127),
    nazwaGcc: "char",
  },
  {
    id: "unsigned char",
    bajty: 1,
    zmienna: "sila",
    co: "małą liczbę bez minusa",
    zakres: "od 0 do 255",
    rodzaj: "calkowity",
    zeZnakiem: false,
    min: B0,
    max: BigInt(255),
    nazwaGcc: "unsigned char",
  },
  {
    id: "short",
    bajty: 2,
    zmienna: "strzaly",
    co: "liczbę całkowitą",
    zakres: "od -32768 do 32767",
    rodzaj: "calkowity",
    zeZnakiem: true,
    min: BigInt(-32768),
    max: BigInt(32767),
    nazwaGcc: "short int",
  },
  {
    id: "int",
    bajty: 4,
    zmienna: "zloto",
    co: "liczbę całkowitą",
    zakres: "od -2147483648 do 2147483647",
    rodzaj: "calkowity",
    zeZnakiem: true,
    min: BigInt(-2147483648),
    max: BigInt(2147483647),
    nazwaGcc: "int",
  },
  {
    id: "float",
    bajty: 4,
    zmienna: "mana",
    co: "liczbę z ułamkiem",
    zakres: "ok. 7 cyfr znaczących, liczby do ok. ±3,4·10³⁸",
    rodzaj: "ulamkowy",
    nazwaGcc: "float",
  },
  {
    id: "double",
    bajty: 8,
    zmienna: "odleglosc",
    co: "liczbę z ułamkiem, dokładniej",
    zakres: "ok. 15–16 cyfr znaczących, liczby do ok. ±1,8·10³⁰⁸",
    rodzaj: "ulamkowy",
    nazwaGcc: "double",
  },
]

export const typ = (id: TypId) => TYPY.find((t) => t.id === id) ?? TYPY[4]

/* ------------------------------------------------------------------ */
/* Odczyt wartości (literału)                                          */
/* ------------------------------------------------------------------ */

export type Literal =
  | { rodzaj: "calkowita"; wartosc: bigint }
  | { rodzaj: "ulamek"; wartosc: number; dokladna: Dziesietna }
  | { rodzaj: "znak"; kod: number }
  | { rodzaj: "logiczna"; wartosc: boolean }
  | { rodzaj: "napis"; tekst: string }

export type Odczyt =
  | { ok: true; literal: Literal; kod: string }
  | { ok: false; pusty?: boolean; blad: string }

const LONG_LONG_MAX = BigInt("9223372036854775807")

const SEKWENCJE: Record<string, number> = {
  "\\n": 10,
  "\\t": 9,
  "\\0": 0,
  "\\\\": 92,
  "\\'": 39,
  '\\"': 34,
}

/** Czyta wartość wpisaną tak, jak w kodzie C++ (np. 300, 3.99, 'A', true). */
export function odczytaj(wejscie: string): Odczyt {
  // Klawiatury w telefonach wstawiają typograficzne cudzysłowy i minus.
  const kod = wejscie
    .trim()
    .replace(/[‘’‚′]/g, "'")
    .replace(/[“”„″]/g, '"')
    .replace(/[−–]/g, "-")
  if (kod === "") return { ok: false, pusty: true, blad: "Wpisz wartość." }

  if (kod === "true" || kod === "false") {
    return {
      ok: true,
      kod,
      literal: { rodzaj: "logiczna", wartosc: kod === "true" },
    }
  }
  if (/^(true|false)$/i.test(kod)) {
    return {
      ok: false,
      blad: `W C++ piszemy małymi literami: ${kod.toLowerCase()}. Wielkość liter ma znaczenie.`,
    }
  }

  if (kod.startsWith("'")) {
    if (kod.length < 2 || !kod.endsWith("'")) {
      return { ok: false, blad: "Brakuje zamykającego apostrofu: 'A'." }
    }
    const srodek = kod.slice(1, -1)
    if (srodek === "") {
      return {
        ok: false,
        blad: "Między apostrofami musi być jeden znak, np. 'A'.",
      }
    }
    if (srodek in SEKWENCJE) {
      return {
        ok: true,
        kod,
        literal: { rodzaj: "znak", kod: SEKWENCJE[srodek] },
      }
    }
    if ([...srodek].some((z) => z.charCodeAt(0) > 127)) {
      return {
        ok: false,
        blad: "Polskie litery i inne znaki spoza ASCII nie mieszczą się w jednym bajcie char. Wpisz zwykłą literę, np. 'A'.",
      }
    }
    if (srodek.length > 1) {
      return {
        ok: false,
        blad: "W apostrofach mieści się jeden znak, np. 'A'. Dłuższy tekst piszemy w cudzysłowie: \"Smok\".",
      }
    }
    const c = srodek.charCodeAt(0)
    if (srodek === "'" || srodek === "\\" || c < 32) {
      return { ok: false, blad: "Wpisz jeden zwykły znak, np. 'A'." }
    }
    return { ok: true, kod, literal: { rodzaj: "znak", kod: c } }
  }

  if (kod.startsWith('"')) {
    if (kod.length < 2 || !kod.endsWith('"')) {
      return { ok: false, blad: 'Brakuje zamykającego cudzysłowu: "tekst".' }
    }
    return {
      ok: true,
      kod,
      literal: { rodzaj: "napis", tekst: kod.slice(1, -1) },
    }
  }

  if (/^[+-]?\d+,\d+$/.test(kod)) {
    return {
      ok: false,
      blad: `W C++ ułamek piszemy z kropką: ${kod.replace(",", ".")}, a nie ${kod}.`,
    }
  }

  if (/^[+-]?0[xXbB]/.test(kod)) {
    return {
      ok: false,
      blad: "Zapis szesnastkowy i dwójkowy pomijamy w tym przykładzie. Wpisz liczbę dziesiętną.",
    }
  }

  if (/^[+-]?0\d+$/.test(kod)) {
    return {
      ok: false,
      blad: "Zero na początku liczby całkowitej to w C++ zapis ósemkowy: 010 to 8, a nie 10. Usuń zero z przodu.",
    }
  }

  if (/^[+-]?\d+$/.test(kod)) {
    const wartosc = BigInt(kod.replace(/^\+/, ""))
    const abs = wartosc < B0 ? -wartosc : wartosc
    if (abs > LONG_LONG_MAX) {
      return {
        ok: false,
        blad: "Ta liczba jest za duża nawet dla long long, największego typu całkowitego. Kompilator zgłosi problem.",
      }
    }
    return { ok: true, kod, literal: { rodzaj: "calkowita", wartosc } }
  }

  if (/^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(kod)) {
    const dokladna = parsujDziesietna(kod)
    const wartosc = Number(kod)
    if (!dokladna) return { ok: false, blad: "Ta liczba ma za dużo cyfr." }
    if (!Number.isFinite(wartosc)) {
      return { ok: false, blad: "Ta liczba jest za duża nawet dla double." }
    }
    if (wartosc === 0 && dokladna.n !== B0) {
      return {
        ok: false,
        blad: "Ta liczba jest za mała nawet dla double: zostałoby z niej 0.",
      }
    }
    return { ok: true, kod, literal: { rodzaj: "ulamek", wartosc, dokladna } }
  }

  if (/^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?[fFlLuU]+$/.test(kod)) {
    return {
      ok: false,
      blad: "Przyrostki f, L i u pomijamy w tym przykładzie. Wpisz samą liczbę.",
    }
  }

  if (/^[A-Za-z_]\w*$/.test(kod)) {
    return {
      ok: false,
      blad: `Bez cudzysłowu i apostrofów C++ uzna „${kod}” za nazwę innej zmiennej, a takiej tu nie ma. Jeden znak piszemy w apostrofach ('A'), a tekst w cudzysłowie ("Smok").`,
    }
  }

  return {
    ok: false,
    blad: "Nie rozumiem tej wartości. Wpisz liczbę (300, 3.99), znak w apostrofach ('A') albo true lub false.",
  }
}

/* ------------------------------------------------------------------ */
/* Zapis do pudełka                                                     */
/* ------------------------------------------------------------------ */

export type Ton = "ok" | "info" | "uwaga" | "blad"

/** Zdanie wyjaśnienia; fragmenty w `backtickach` to kod. */
export type Zdanie = { ton: Ton; tekst: string }

export type Stan =
  | "ok"
  | "zaokraglone"
  | "uciete"
  | "zamienione"
  | "przepelnienie"
  | "nieprzewidywalne"
  | "blad-kompilacji"
  | "pulapka"

export type Wypis =
  | { rodzaj: "tekst"; tekst: string }
  | { rodzaj: "niewidoczny"; opis: string }
  | { rodzaj: "dziwny"; opis: string }

export type Wynik = {
  stan: Stan
  /** Co jest w pudełku (gdy da się to powiedzieć). */
  zapisane?: {
    /** Główny zapis, np. „44”, „true”, „0.100000001490116…”. */
    tekst: string
    /** Znak, który wypisze cout (dla char z kodem drukowalnym). */
    znak?: string
    /** Dopisek, np. „spacja”. */
    dopisek?: string
    /** Dokładna wartość ułamka i wpisana wartość do porównania cyfr. */
    ulamek?: { zapisana: Dziesietna; wpisana?: Dziesietna }
  }
  /** Bity zapisanej wartości (od najstarszego). */
  bity?: string
  /** Bity liczby, które nie zmieściły się w pudełku (przepełnienie). */
  nadmiar?: string
  /** Co wypisze `cout << zmienna;`. */
  wypis?: Wypis
  /** Komunikat g++ przy błędzie kompilacji. */
  bladKompilacji?: string
  zdania: Zdanie[]
}

/** Zawija liczbę do n bitów (uzupełnienie do dwóch), jak robi to g++. */
export function zawin(v: bigint, bity: number, zeZnakiem: boolean): bigint {
  const mod = B1 << BigInt(bity)
  let u = ((v % mod) + mod) % mod
  if (zeZnakiem && u >= mod / B2) u -= mod
  return u
}

/** Bity liczby całkowitej w kodzie uzupełnień do dwóch. */
export function bityCalkowite(v: bigint, bity: number): string {
  return zawin(v, bity, false).toString(2).padStart(bity, "0")
}

function bityFloat(x: number): string {
  const dv = new DataView(new ArrayBuffer(4))
  dv.setFloat32(0, x)
  return dv.getUint32(0).toString(2).padStart(32, "0")
}

/**
 * Liczba całkowita zaokrąglona do najbliższego float (remis → parzysta),
 * w jednym kroku, jak przy konwersji long → float. Math.fround(Number(v))
 * zaokrąglałby dwa razy i dla dużych liczb mógłby dać inny wynik.
 */
export function calkowitaNaFloat(v: bigint): number {
  const ujemna = v < B0
  const a = ujemna ? -v : v
  const dlugosc = a.toString(2).length
  if (dlugosc <= 24) return Number(v)
  const przesun = BigInt(dlugosc - 24)
  let q = a >> przesun
  const r = a & ((B1 << przesun) - B1)
  const polowa = B1 << (przesun - B1)
  if (r > polowa || (r === polowa && (q & B1) === B1)) q += B1
  const wynik = Number(q) * 2 ** (dlugosc - 24)
  return ujemna ? -wynik : wynik
}

/** Najwyższy bit poza n bitami pudełka (dla dodatnich liczb za dużych). */
function nadmiarowe(v: bigint, bity: number): string | undefined {
  if (v <= B0) return undefined
  const wszystkie = v.toString(2)
  if (wszystkie.length <= bity) return undefined
  return wszystkie.slice(0, wszystkie.length - bity)
}

/** Zapis liczby całkowitej jak w kodzie (zwykły minus). */
const calk = (v: bigint | number) => String(v)

/** Opis znaku o danym kodzie dla `cout << (char)kod`. */
export function wypisZnaku(kod: number): Wypis {
  if (kod >= 33 && kod <= 126) {
    return { rodzaj: "tekst", tekst: String.fromCharCode(kod) }
  }
  if (kod === 32) return { rodzaj: "niewidoczny", opis: "spacja" }
  if (kod === 10)
    return { rodzaj: "niewidoczny", opis: "przejście do nowej linii" }
  if (kod === 9) return { rodzaj: "niewidoczny", opis: "tabulator (odstęp)" }
  if (kod >= 0 && kod < 32) {
    return { rodzaj: "niewidoczny", opis: "niewidoczny znak sterujący" }
  }
  if (kod === 127)
    return { rodzaj: "niewidoczny", opis: "niewidoczny znak DEL" }
  return {
    rodzaj: "dziwny",
    opis: "bajt spoza ASCII: na ekranie pojawi się dziwny znak, często �",
  }
}

/** Zapis wartości wpisanej przez użytkownika do zmiennej typu `t`. */
export function zapisz(t: InfoTypu, lit: Literal, kod: string): Wynik {
  if (lit.rodzaj === "napis") return zNapisu(t)
  if (t.rodzaj === "logiczny") return doBool(lit, kod)
  if (t.rodzaj === "calkowity") return doCalkowitego(t, lit, kod)
  return doUlamkowego(t, lit)
}

function zNapisu(t: InfoTypu): Wynik {
  if (t.id === "bool") {
    return {
      stan: "pulapka",
      zapisane: { tekst: "true" },
      bity: "00000001",
      wypis: { rodzaj: "tekst", tekst: "1" },
      zdania: [
        {
          ton: "uwaga",
          tekst:
            "To pułapka! Tekst w cudzysłowie to nie wartość logiczna, tylko napis.",
        },
        {
          ton: "info",
          tekst:
            'C++ sprawdza tylko, czy napis istnieje. A on zawsze istnieje, więc wychodzi true. Nawet `"false"` da true!',
        },
        {
          ton: "ok",
          tekst:
            "Pisz bez cudzysłowu: `bool zyje = true;` albo `bool zyje = false;`.",
        },
      ],
    }
  }
  const komunikat =
    t.rodzaj === "ulamkowy"
      ? `error: cannot convert ‘const char*’ to ‘${t.nazwaGcc}’ in initialization`
      : `error: invalid conversion from ‘const char*’ to ‘${t.nazwaGcc}’ [-fpermissive]`
  return {
    stan: "blad-kompilacji",
    bladKompilacji: komunikat,
    zdania: [
      {
        ton: "blad",
        tekst: `Tekstu w cudzysłowie nie da się włożyć do pudełka \`${t.id}\`. Program się nie skompiluje.`,
      },
      {
        ton: "info",
        tekst:
          t.id === "char" || t.id === "unsigned char"
            ? "Jeden znak piszemy w apostrofach: `'A'`. Cudzysłów jest dla tekstu (typ `string`)."
            : "Liczbę piszemy bez cudzysłowu, np. `300`. Cudzysłów jest dla tekstu (typ `string`).",
      },
    ],
  }
}

function doBool(
  lit: Exclude<Literal, { rodzaj: "napis" }>,
  kod: string
): Wynik {
  let wartosc: boolean
  const zdania: Zdanie[] = []
  switch (lit.rodzaj) {
    case "logiczna":
      wartosc = lit.wartosc
      zdania.push({
        ton: "ok",
        tekst: `\`${lit.wartosc}\` to wartość logiczna, więc pasuje do \`bool\` idealnie.`,
      })
      break
    case "calkowita":
      wartosc = lit.wartosc !== B0
      zdania.push({
        ton: wartosc && lit.wartosc !== B1 ? "uwaga" : "info",
        tekst: `W \`bool\` mieści się tylko \`false\` albo \`true\`. Zero daje \`false\`, a każda inna liczba daje \`true\`. Tu: ${calk(lit.wartosc)} → \`${wartosc}\`.`,
      })
      break
    case "ulamek":
      wartosc = lit.wartosc !== 0
      zdania.push({
        ton: "uwaga",
        tekst: `W \`bool\` mieści się tylko \`false\` albo \`true\`. Zero daje \`false\`, a każda inna liczba (także z ułamkiem) daje \`true\`. Tu: ${kod} → \`${wartosc}\`.`,
      })
      break
    case "znak":
      wartosc = lit.kod !== 0
      zdania.push({
        ton: "uwaga",
        tekst: `Znak to liczba (kod ${lit.kod}). ${lit.kod === 0 ? "Zero daje `false`." : "Nie jest zerem, więc daje `true`."}`,
      })
      break
  }
  zdania.push({
    ton: "info",
    tekst: `\`cout\` wypisuje \`true\` jako 1, a \`false\` jako 0. Słowo zobaczysz po \`cout << boolalpha << zyje;\`.`,
  })
  return {
    stan: lit.rodzaj === "logiczna" ? "ok" : "zamienione",
    zapisane: { tekst: String(wartosc) },
    bity: wartosc ? "00000001" : "00000000",
    wypis: { rodzaj: "tekst", tekst: wartosc ? "1" : "0" },
    zdania,
  }
}

function doCalkowitego(
  t: InfoTypu,
  lit: Exclude<Literal, { rodzaj: "napis" }>,
  kod: string
): Wynik {
  const bity = t.bajty * 8
  const min = t.min as bigint
  const max = t.max as bigint
  const zdania: Zdanie[] = []
  let stan: Stan = "ok"
  let v: bigint
  let nadmiar: string | undefined

  switch (lit.rodzaj) {
    case "logiczna":
      v = lit.wartosc ? B1 : B0
      zdania.push({
        ton: "info",
        tekst: `\`true\` zamienia się na 1, a \`false\` na 0. Tu: \`${lit.wartosc}\` → ${calk(v)}.`,
      })
      break
    case "znak":
      v = BigInt(lit.kod)
      zdania.push({
        ton: "info",
        tekst: `Znak w apostrofach to dla C++ liczba: kod z tablicy ASCII. Tu: ${calk(v)}.`,
      })
      break
    case "ulamek": {
      const uciete = Math.trunc(lit.wartosc)
      const ucieteBig = BigInt(uciete)
      if (ucieteBig < min || ucieteBig > max) {
        return {
          stan: "nieprzewidywalne",
          zdania: [
            {
              ton: "blad",
              tekst: `${uciete === lit.wartosc ? `${kod} to ${calk(ucieteBig)}` : `Po ucięciu ułamka zostaje ${calk(ucieteBig)}`}, a to nie mieści się w \`${t.id}\` (od ${calk(min)} do ${calk(max)}).`,
            },
            {
              ton: "blad",
              tekst:
                "Gdy liczba zmiennoprzecinkowa (z kropką albo z e) nie mieści się w typie całkowitym, wynik jest nieprzewidywalny. Nie da się powiedzieć, co będzie w pudełku ani na ekranie.",
            },
          ],
        }
      }
      v = ucieteBig
      if (uciete !== lit.wartosc) {
        stan = "uciete"
        zdania.push({
          ton: "uwaga",
          tekst: `\`${t.id}\` trzyma tylko liczby całkowite. Część po kropce zostaje ucięta, a nie zaokrąglona: ${kod} → ${calk(v)}.`,
        })
        if (lit.wartosc < 0) {
          zdania.push({
            ton: "info",
            tekst: `Ucinanie idzie zawsze w stronę zera, także dla liczb ujemnych. Dlatego wychodzi ${calk(v)}, a nie ${calk(v - B1)}.`,
          })
        }
      } else {
        zdania.push({
          ton: "info",
          tekst: `Ta liczba nie ma nic po kropce, więc nic nie ginie: ${calk(v)}.`,
        })
      }
      break
    }
    case "calkowita":
      v = lit.wartosc
      break
  }

  let zapisana = v
  if (v < min || v > max) {
    zapisana = zawin(v, bity, Boolean(t.zeZnakiem))
    stan = "przepelnienie"
    nadmiar = nadmiarowe(v, bity)
    const mod = B1 << BigInt(bity)
    const k = (v - zapisana) / mod
    const dzialanie =
      k > B0
        ? `${calk(v)} − ${k === B1 ? "" : `${calk(k)} × `}${calk(mod)} = ${calk(zapisana)}`
        : `${calk(v)} + ${k === -B1 ? "" : `${calk(-k)} × `}${calk(mod)} = ${calk(zapisana)}`
    zdania.push({
      ton: "blad",
      tekst: `${calk(v)} nie mieści się w \`${t.id}\` (od ${calk(min)} do ${calk(max)}). To przepełnienie.`,
    })
    zdania.push({
      ton: "uwaga",
      tekst: `Pudełko ma tylko ${bity} ${bity === 32 ? "bity" : "bitów"}. Wartość przekręca się jak licznik kilometrów: ${dzialanie}.`,
    })
    if (t.zeZnakiem && zapisana < B0 && v > B0) {
      zdania.push({
        ton: "info",
        tekst: "Pierwszy bit to bit znaku. Gdy wynosi 1, liczba jest ujemna.",
      })
    }
    zdania.push({
      ton: "info",
      tekst: "Kompilator nie zawsze ostrzeże o przepełnieniu. Pilnuj zakresu.",
    })
  } else if (lit.rodzaj === "calkowita") {
    zdania.push({
      ton: "ok",
      tekst: `${calk(v)} mieści się w \`${t.id}\` (od ${calk(min)} do ${calk(max)}). Zostaje bez zmian.`,
    })
  }

  let wypis: Wypis
  let dopisek: string | undefined
  let znak: string | undefined
  if (t.id === "char" || t.id === "unsigned char") {
    const kod = Number(zapisana)
    // Bajt 0–255, tak jak trafia na ekran.
    const bajt = kod < 0 ? kod + 256 : kod
    wypis = wypisZnaku(bajt)
    const v = calk(zapisana)
    let ekran: string
    if (wypis.rodzaj === "tekst") {
      znak = wypis.tekst
      ekran = `: ${v} → \`${wypis.tekst}\`.`
    } else if (bajt === 32) {
      dopisek = "spacja"
      ekran = `. Kod 32 to spacja, więc na ekranie widać tylko pusty odstęp.`
    } else if (wypis.rodzaj === "niewidoczny") {
      dopisek = wypis.opis
      ekran = `. Kod ${v} to ${wypis.opis}, więc na ekranie nic nie widać.`
    } else {
      dopisek = "bajt spoza ASCII"
      ekran = `. Kod ${v} jest poza zwykłym ASCII (0–127), więc na ekranie pojawi się dziwny znak.`
    }
    zdania.push({
      ton: "info",
      tekst: `\`${t.id}\` trzyma liczbę, a \`cout\` wypisuje znak o tym kodzie${ekran}`,
    })
  } else {
    wypis = { rodzaj: "tekst", tekst: calk(zapisana) }
  }

  return {
    stan,
    zapisane: { tekst: calk(zapisana), znak, dopisek },
    bity: bityCalkowite(zapisana, bity),
    nadmiar,
    wypis,
    zdania,
  }
}

function doUlamkowego(
  t: InfoTypu,
  lit: Exclude<Literal, { rodzaj: "napis" }>
): Wynik {
  const czyFloat = t.id === "float"
  let x: number
  let wpisana: Dziesietna
  const zdania: Zdanie[] = []

  switch (lit.rodzaj) {
    case "logiczna":
      x = lit.wartosc ? 1 : 0
      wpisana = { n: BigInt(x), s: 0 }
      zdania.push({
        ton: "info",
        tekst: `\`true\` zamienia się na 1, a \`false\` na 0. Tu: \`${lit.wartosc}\` → ${x}.`,
      })
      break
    case "znak":
      x = lit.kod
      wpisana = { n: BigInt(x), s: 0 }
      zdania.push({
        ton: "info",
        tekst: `Znak w apostrofach to dla C++ liczba: kod z tablicy ASCII. Tu: ${x}.`,
      })
      break
    case "calkowita":
      x = czyFloat ? calkowitaNaFloat(lit.wartosc) : Number(lit.wartosc)
      wpisana = { n: lit.wartosc, s: 0 }
      break
    case "ulamek":
      x = czyFloat ? Math.fround(lit.wartosc) : lit.wartosc
      wpisana = lit.dokladna
      if (!Number.isFinite(x)) {
        return {
          stan: "nieprzewidywalne",
          zdania: [
            {
              ton: "blad",
              tekst:
                "Ta liczba jest za duża dla `float` (największa to ok. 3,4·10³⁸). Nie mieści się, wynik jest nieprzewidywalny.",
            },
            { ton: "info", tekst: "Do tak dużych liczb użyj `double`." },
          ],
        }
      }
      break
  }

  const zapisana = dokladnie(x) as Dziesietna
  const dokladnyTekst = Object.is(x, -0) ? "-0" : dziesietnaNaTekst(zapisana)
  const dokladnieTak = rowne(zapisana, wpisana)
  let stan: Stan = "ok"
  if (dokladnieTak) {
    zdania.push({
      ton: "ok",
      tekst: `Tę liczbę da się zapisać w bitach dokładnie. W pudełku jest dokładnie ${dokladnyTekst}.`,
    })
    if (Object.is(x, -0)) {
      zdania.push({
        ton: "info",
        tekst:
          "To tak zwane ujemne zero. `float` i `double` mają na nie osobny zapis (bit znaku = 1), więc `cout` wypisze -0.",
      })
    }
  } else {
    stan = "zaokraglone"
    zdania.push({
      ton: "uwaga",
      tekst: `Tej liczby nie da się zapisać w bitach dokładnie. W pudełku ląduje najbliższa liczba, jaką ${czyFloat ? "float" : "double"} umie zapisać.`,
    })
    zdania.push({
      ton: "info",
      tekst: czyFloat
        ? "`float` pamięta ok. 7 cyfr znaczących. Dalsze cyfry już się nie zgadzają."
        : "`double` pamięta ok. 15–16 cyfr znaczących. Dalsze cyfry już się nie zgadzają.",
    })
  }

  const naEkranie = coutLiczba(x)
  if (naEkranie.includes("e")) {
    zdania.push({
      ton: "info",
      tekst: `\`cout\` pokazuje domyślnie 6 cyfr znaczących. Bardzo duże i bardzo małe liczby wypisuje w zapisie naukowym: ${naEkranie} to ${opisNaukowy(naEkranie)}.`,
    })
  } else if (naEkranie !== dokladnyTekst) {
    zdania.push({
      ton: "info",
      tekst: `\`cout\` pokazuje domyślnie 6 cyfr znaczących i pomija zera na końcu. Dlatego widać ${naEkranie}, choć w pudełku jest więcej cyfr.`,
    })
  }

  return {
    stan,
    zapisane: {
      tekst: dokladnyTekst,
      ulamek: { zapisana, wpisana },
    },
    bity: czyFloat ? bityFloat(x) : rozloz(x).bity,
    wypis: { rodzaj: "tekst", tekst: naEkranie },
    zdania,
  }
}

/** „1.23457e+06” → „1.23457 · 10⁶” */
function opisNaukowy(tekst: string) {
  const [m, e] = tekst.split("e")
  const wykl = Number(e)
  const sup = String(wykl)
    .replace("-", "⁻")
    .replace(/\d/g, (c) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[Number(c)])
  return `${m} · 10${sup}`
}

/* ------------------------------------------------------------------ */
/* cout << liczba zmiennoprzecinkowa                                     */
/* ------------------------------------------------------------------ */

/**
 * Domyślny wypis liczby zmiennoprzecinkowej przez `cout` (jak printf "%g"
 * z precyzją 6): 6 cyfr znaczących, bez zer na końcu, zapis naukowy dla
 * wykładnika < -4 lub ≥ 6. Zaokrągla dokładną wartość binarną, a remis
 * rozstrzyga do parzystej (tak robi glibc).
 */
export function coutLiczba(x: number, precyzja = 6): string {
  if (Number.isNaN(x)) return "nan"
  if (!Number.isFinite(x)) return x > 0 ? "inf" : "-inf"
  if (x === 0) return Object.is(x, -0) ? "-0" : "0"

  const d = dokladnie(x) as Dziesietna
  const ujemna = d.n < B0
  const pelne = (ujemna ? -d.n : d.n).toString()
  let wykladnik = pelne.length - 1 - d.s
  const cyfry = pelne.replace(/0+$/, "")

  let zostaw = cyfry.slice(0, precyzja)
  if (cyfry.length > precyzja) {
    const reszta = cyfry.slice(precyzja)
    const pierwsza = Number(reszta[0])
    const wGore =
      pierwsza > 5 ||
      (pierwsza === 5 &&
        (/[1-9]/.test(reszta.slice(1)) ||
          Number(zostaw[zostaw.length - 1]) % 2 === 1))
    if (wGore) {
      const wieksza = (BigInt(zostaw) + B1).toString()
      if (wieksza.length > zostaw.length) {
        zostaw = wieksza.slice(0, precyzja)
        wykladnik += 1
      } else {
        zostaw = wieksza
      }
    }
  }
  zostaw = zostaw.padEnd(precyzja, "0")

  let wynik: string
  if (wykladnik < precyzja && wykladnik >= -4) {
    let calkowita: string
    let ulamek: string
    if (wykladnik >= 0) {
      calkowita = zostaw.slice(0, wykladnik + 1)
      ulamek = zostaw.slice(wykladnik + 1)
    } else {
      calkowita = "0"
      ulamek = "0".repeat(-wykladnik - 1) + zostaw
    }
    ulamek = ulamek.replace(/0+$/, "")
    wynik = ulamek ? `${calkowita}.${ulamek}` : calkowita
  } else {
    const reszta = zostaw.slice(1).replace(/0+$/, "")
    const mantysa = reszta ? `${zostaw[0]}.${reszta}` : zostaw[0]
    const e = String(Math.abs(wykladnik)).padStart(2, "0")
    wynik = `${mantysa}e${wykladnik < 0 ? "-" : "+"}${e}`
  }
  return (ujemna ? "-" : "") + wynik
}

/* ------------------------------------------------------------------ */
/* Dokładna wartość ułamka do wyświetlenia                               */
/* ------------------------------------------------------------------ */

export type ZapisDokladny =
  | {
      rodzaj: "zwykly"
      /** Cyfry zgodne z wpisaną liczbą. */
      zgodne: string
      /** Cyfry, które się różnią. */
      rozne: string
      skrocone: boolean
    }
  | { rodzaj: "naukowy"; mantysa: string; wykladnik: number; skrocone: boolean }

const MAKS_CYFR = 40

/**
 * Dokładna wartość z pudełka do pokazania na ekranie: zwykły zapis
 * (najwyżej 40 cyfr znaczących) albo naukowy dla bardzo dużych/małych liczb.
 */
export function zapisDokladny(
  zapisana: Dziesietna,
  wpisana?: Dziesietna
): ZapisDokladny {
  const ujemna = zapisana.n < B0
  const pelne = (ujemna ? -zapisana.n : zapisana.n).toString()
  const wykladnik = zapisana.n === B0 ? 0 : pelne.length - 1 - zapisana.s

  if (wykladnik > 24 || wykladnik < -8) {
    const cyfry = pelne.replace(/0+$/, "")
    const skrocone = cyfry.length > MAKS_CYFR
    const c = cyfry.slice(0, MAKS_CYFR)
    const mantysa =
      (ujemna ? "-" : "") + (c.length > 1 ? `${c[0]}.${c.slice(1)}` : c)
    return { rodzaj: "naukowy", mantysa, wykladnik, skrocone }
  }

  const tekst = dziesietnaNaTekst(zapisana)
  // Pozycja, w której kończy się MAKS_CYFR cyfr znaczących.
  let koniec = tekst.length
  let znaczace = 0
  let start = false
  for (let i = 0; i < tekst.length; i++) {
    const c = tekst[i]
    if (c < "0" || c > "9") continue
    if (c !== "0") start = true
    if (start) znaczace++
    if (znaczace === MAKS_CYFR) {
      koniec = i + 1
      break
    }
  }
  const pokaz = tekst.slice(0, koniec)
  const skrocone = koniec < tekst.length

  let zgodnych = pokaz.length
  if (wpisana) {
    const wz = dziesietnaNaTekst(wpisana)
    const [wc, wu = ""] = wz.split(".")
    const [zc, zu = ""] = tekst.split(".")
    const dl = Math.max(wu.length, zu.length)
    const a = dl ? `${wc}.${wu.padEnd(dl, "0")}` : wc
    const b = dl ? `${zc}.${zu.padEnd(dl, "0")}` : zc
    let i = 0
    while (i < a.length && i < b.length && a[i] === b[i]) i++
    zgodnych = a === b ? pokaz.length : Math.min(i, pokaz.length)
  }
  return {
    rodzaj: "zwykly",
    zgodne: pokaz.slice(0, zgodnych),
    rozne: pokaz.slice(zgodnych),
    skrocone,
  }
}
