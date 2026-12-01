"use client"

import * as React from "react"
import {
  ArrowCounterClockwiseIcon,
  DiceFiveIcon,
  MinusIcon,
  PlayIcon,
  PlusIcon,
} from "@phosphor-icons/react"

import { Lab, LabLabel } from "@/components/kurs/lab"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { cn } from "@/lib/utils"

const MIN = 0
const MAX = 100
/** Najwięcej możliwych wyników (słupków na wykresie). */
const MAKS_WYNIKOW = 20
/** Ile ostatnich uruchomień programu widać w konsoli. */
const MAKS_URUCHOMIEN = 5

const PRESETY = [
  { id: "k6", nazwa: "k6", a: 1, b: 6 },
  { id: "k20", nazwa: "k20", a: 1, b: 20 },
  { id: "obrazenia", nazwa: "Obrażenia 5–10", a: 5, b: 10 },
] as const

type Tryb = "bez" | "srand"

type Rzut = { surowa: number; reszta: number; wynik: number }

type Uruchomienie = { nr: number; ziarno: number; wynik: number }

/**
 * Generator liczb pseudolosowych (mulberry32). Zwraca liczby od 0 do
 * 2147483647, czyli z tego samego zakresu co rand() w g++. To samo ziarno
 * daje zawsze ten sam ciąg, tak jak srand(ziarno) w C++.
 */
function generator(ziarno: number) {
  let t = ziarno >>> 0
  return () => {
    t = (t + 0x6d2b79f5) >>> 0
    let r = Math.imul(t ^ (t >>> 15), 1 | t)
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r
    return ((r ^ (r >>> 14)) >>> 0) >>> 1
  }
}

const ogranicz = (v: number, od: number, doo: number) =>
  Math.min(doo, Math.max(od, Math.round(v)))

/** a i b z propsów: a ≤ b, najwyżej 20 możliwych wyników. */
function poprawZakres(a: number, b: number) {
  const na = ogranicz(Number.isFinite(a) ? a : 1, MIN, MAX)
  const nb = ogranicz(Number.isFinite(b) ? b : 6, na, na + MAKS_WYNIKOW - 1)
  return { a: na, b: Math.min(nb, MAX) }
}

const liczba = (n: number) => n.toLocaleString("pl-PL")
const razy = (n: number) => `${liczba(n)} ${n === 1 ? "raz" : "razy"}`

/** Kod programu z bieżącym zakresem; komentarze wyrównane w jednej kolumnie. */
function kodProgramu(a: number, b: number, tryb: Tryb) {
  const srand =
    tryb === "srand" ? "    srand(time(NULL));" : "    // srand(time(NULL));"
  const rand = `    int rzut = ${a} + rand() % ${b - a + 1};`
  const kolumna = Math.max(srand.length, rand.length) + 2
  return [
    "#include <iostream>",
    "#include <cstdlib>   // rand, srand",
    "#include <ctime>     // time",
    "using namespace std;",
    "",
    "int main()",
    "{",
    srand.padEnd(kolumna) +
      (tryb === "srand"
        ? "// ziarno losowania: inne przy każdym uruchomieniu"
        : "// wyłączone: wynik zawsze ten sam"),
    rand.padEnd(kolumna) + `// liczba od ${a} do ${b}`,
    '    cout << "Wypadło: " << rzut << endl;',
    "    return 0;",
    "}",
  ]
}

/**
 * Losowanie liczby z zakresu wzorem `a + rand() % (b - a + 1)`: rachunek
 * krok po kroku dla ostatniego rzutu, wykres tysięcy rzutów i pokaz,
 * po co jest `srand(time(NULL))`.
 *
 * @example <RzutKoscia a={5} b={10} />
 */
export function RzutKoscia({
  a: aStartowe = 1,
  b: bStartowe = 6,
  tytul = "Rzut kością: liczba z zakresu",
}: {
  /** Najmniejszy możliwy wynik (0–100). */
  a?: number
  /** Największy możliwy wynik (a ≤ b, najwyżej 20 możliwych wyników). */
  b?: number
  tytul?: string
}) {
  const startowe = poprawZakres(aStartowe, bStartowe)
  const [{ a, b }, setZakres] = React.useState(startowe)
  const ileWynikow = b - a + 1

  const [zliczenia, setZliczenia] = React.useState<number[]>(() =>
    Array(ileWynikow).fill(0)
  )
  const [ostatni, setOstatni] = React.useState<Rzut | null>(null)
  const [rzutow, setRzutow] = React.useState(0)
  const [seria, setSeria] = React.useState(0)
  const losujRef = React.useRef<(() => number) | null>(null)

  const [tryb, setTryb] = React.useState<Tryb>("srand")
  const [uruchomienia, setUruchomienia] = React.useState<Uruchomienie[]>([])
  const ziarnoRef = React.useRef(0)
  const zakresId = React.useId()
  const trybId = React.useId()

  const wyczyscRzuty = (n: number) => {
    setZliczenia(Array(n).fill(0))
    setOstatni(null)
    setRzutow(0)
  }

  const ustawZakres = (na: number, nb: number) => {
    setZakres({ a: na, b: nb })
    wyczyscRzuty(nb - na + 1)
    setUruchomienia([])
  }

  const ustawA = (v: number) => {
    const na = ogranicz(v, MIN, MAX)
    let nb = Math.max(b, na)
    if (nb - na + 1 > MAKS_WYNIKOW) nb = na + MAKS_WYNIKOW - 1
    ustawZakres(na, nb)
  }

  const ustawB = (v: number) => {
    const nb = ogranicz(v, MIN, MAX)
    let na = Math.min(a, nb)
    if (nb - na + 1 > MAKS_WYNIKOW) na = nb - MAKS_WYNIKOW + 1
    ustawZakres(na, nb)
  }

  const rzuc = (ile: number) => {
    if (!losujRef.current) {
      losujRef.current = generator(Date.now() ^ (Math.random() * 2 ** 31))
    }
    const losuj = losujRef.current
    const nowe = [...zliczenia]
    let rzut: Rzut | null = null
    for (let k = 0; k < ile; k++) {
      const surowa = losuj()
      const reszta = surowa % ileWynikow
      nowe[reszta]++
      rzut = { surowa, reszta, wynik: a + reszta }
    }
    setZliczenia(nowe)
    setOstatni(rzut)
    setRzutow((r) => r + ile)
    setSeria((s) => s + 1)
  }

  const uruchom = () => {
    let ziarno = 1
    if (tryb === "srand") {
      // time(NULL): sekundy od 1970 roku; każde uruchomienie jest później.
      const teraz = Math.floor(Date.now() / 1000)
      ziarno = Math.max(teraz, ziarnoRef.current + 1)
      ziarnoRef.current = ziarno
    }
    const wynik = a + (generator(ziarno)() % ileWynikow)
    setUruchomienia((u) =>
      [...u, { nr: (u.at(-1)?.nr ?? 0) + 1, ziarno, wynik }].slice(
        -MAKS_URUCHOMIEN
      )
    )
  }

  const reset = () => {
    setZakres(startowe)
    wyczyscRzuty(startowe.b - startowe.a + 1)
    setTryb("srand")
    setUruchomienia([])
  }

  const preset = PRESETY.find((p) => p.a === a && p.b === b)
  const kod = kodProgramu(a, b, tryb)

  return (
    <Lab
      tytul={tytul}
      opis="rand() daje dużą losową liczbę. Reszta z dzielenia (%) i dodawanie zamieniają ją w liczbę z wybranego zakresu, np. rzut kością."
      akcje={
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={reset}
          aria-label="Wyczyść i przywróć zakres startowy"
        >
          <ArrowCounterClockwiseIcon />
        </Button>
      }
      stopka="Liczby z rand() tylko wyglądają na losowe: komputer liczy je wzorem z ziarna. Pokazane wartości są przykładowe."
    >
      <div className="flex flex-col gap-6">
        {/* Zakres */}
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="flex flex-col gap-2">
            <LabLabel id={zakresId}>Kość</LabLabel>
            <ToggleGroup
              aria-labelledby={zakresId}
              variant="outline"
              value={preset ? [preset.id] : []}
              onValueChange={(v) => {
                const p = PRESETY.find((x) => x.id === v[0])
                if (p) ustawZakres(p.a, p.b)
              }}
              className="w-full sm:w-fit"
            >
              {PRESETY.map((p) => (
                <ToggleGroupItem
                  key={p.id}
                  value={p.id}
                  className="flex-auto px-3 sm:flex-none"
                >
                  {p.nazwa}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </div>
          <div className="flex gap-4">
            <PoleLiczby nazwa="a" etykieta="od" wartosc={a} onZmiana={ustawA} />
            <PoleLiczby nazwa="b" etykieta="do" wartosc={b} onZmiana={ustawB} />
          </div>
        </div>

        {/* Wzór */}
        <dl className="grid grid-cols-[auto_minmax(0,1fr)] items-baseline gap-x-4 gap-y-1.5 border bg-muted/30 px-3 py-2.5 font-mono">
          <dt className="text-[0.6875rem] font-medium tracking-widest text-muted-foreground uppercase">
            Wzór
          </dt>
          <dd className="text-sm text-muted-foreground">
            a + rand() % (b - a + 1)
          </dd>
          <dt className="text-[0.6875rem] font-medium tracking-widest text-muted-foreground uppercase">
            Teraz
          </dt>
          <dd className="flex flex-wrap items-baseline gap-x-3">
            <code className="text-base font-semibold sm:text-lg">
              {a} + rand() % {ileWynikow}
            </code>
            <span className="text-xs text-muted-foreground">
              bo {b} - {a} + 1 = {ileWynikow}
            </span>
          </dd>
        </dl>

        {/* Rzuty */}
        <div className="flex flex-col gap-4">
          <div className="grid gap-2 sm:grid-cols-3">
            <Button onClick={() => rzuc(1)}>
              <DiceFiveIcon data-icon="inline-start" weight="fill" />
              Rzuć raz
            </Button>
            <Button variant="outline" onClick={() => rzuc(100)}>
              Rzuć 100 razy
            </Button>
            <Button variant="outline" onClick={() => rzuc(10000)}>
              Rzuć 10&nbsp;000 razy
            </Button>
          </div>

          <p className="sr-only" aria-live="polite">
            {ostatni
              ? `Rzutów razem: ${liczba(rzutow)}. Ostatnio wypadło ${ostatni.wynik}.`
              : ""}
          </p>

          <div className="grid gap-4 sm:grid-cols-[auto_minmax(0,1fr)] sm:items-start">
            <Kosc wynik={ostatni?.wynik ?? null} seria={seria} />
            <Rachunek a={a} b={b} n={ileWynikow} rzut={ostatni} />
          </div>
        </div>

        <Histogram a={a} zliczenia={zliczenia} rzutow={rzutow} />

        {/* srand */}
        <div className="flex flex-col gap-3 border-t pt-5">
          <div className="flex flex-col gap-2">
            <LabLabel id={trybId}>Ziarno losowania</LabLabel>
            <ToggleGroup
              aria-labelledby={trybId}
              variant="outline"
              value={[tryb]}
              onValueChange={(v) => {
                if (!v[0]) return
                setTryb(v[0] as Tryb)
                setUruchomienia([])
              }}
              className="w-full sm:w-fit"
            >
              <ToggleGroupItem value="bez" className="flex-1 px-3 sm:flex-none">
                bez srand
              </ToggleGroupItem>
              <ToggleGroupItem
                value="srand"
                className="flex-1 px-3 sm:flex-none"
              >
                srand(time(NULL))
              </ToggleGroupItem>
            </ToggleGroup>
          </div>

          <KodProgramu kod={kod} />

          <Button variant="outline" onClick={uruchom} className="sm:w-fit">
            <PlayIcon data-icon="inline-start" weight="fill" />
            Uruchom program jeszcze raz
          </Button>

          <div className="flex flex-col gap-2">
            <LabLabel>Ekran (kolejne uruchomienia)</LabLabel>
            <ol
              role="log"
              aria-live="polite"
              aria-label="Wyniki kolejnych uruchomień programu"
              className="flex min-h-16 flex-col bg-konsola px-3 py-2 font-mono text-[0.8125rem]/6 text-konsola-tekst"
            >
              {uruchomienia.length ? (
                uruchomienia.map((u, i) => (
                  <li
                    key={u.nr}
                    className={cn(
                      "flex flex-wrap items-baseline justify-between gap-x-4",
                      i === uruchomienia.length - 1 &&
                        "motion-safe:animate-in motion-safe:duration-300 motion-safe:fade-in"
                    )}
                  >
                    <span>Wypadło: {u.wynik}</span>
                    <span className="text-xs text-konsola-info">
                      #{u.nr} · ziarno {u.ziarno}
                    </span>
                  </li>
                ))
              ) : (
                <li className="text-xs text-konsola-info">
                  Kliknij „Uruchom program jeszcze raz” kilka razy.
                </li>
              )}
            </ol>
          </div>

          <p className="border-l-2 border-signal pl-3 text-sm/relaxed">
            {tryb === "bez" ? (
              <>
                Bez <code className="font-mono whitespace-nowrap">srand</code>{" "}
                ziarno jest zawsze takie samo (1), więc każde uruchomienie daje
                ten sam wynik.
              </>
            ) : (
              <>
                <code className="font-mono whitespace-nowrap">
                  srand(time(NULL))
                </code>{" "}
                ustawia ziarno na aktualny czas, więc każde uruchomienie losuje
                od nowa (wynik może się czasem powtórzyć, jak przy prawdziwej
                kości).
              </>
            )}
          </p>
        </div>
      </div>
    </Lab>
  )
}

/** Pole liczby z przyciskami − i +. Wpisaną wartość zatwierdza Enter albo wyjście z pola. */
function PoleLiczby({
  nazwa,
  etykieta,
  wartosc,
  onZmiana,
}: {
  nazwa: string
  etykieta: string
  wartosc: number
  onZmiana: (v: number) => void
}) {
  const id = React.useId()
  const [szkic, setSzkic] = React.useState<string | null>(null)

  const zatwierdz = () => {
    if (szkic === null) return
    const v = Number(szkic)
    if (szkic.trim() !== "" && Number.isInteger(v)) onZmiana(v)
    setSzkic(null)
  }

  return (
    <div className="flex min-w-0 flex-col gap-2">
      <label
        htmlFor={id}
        className="flex items-baseline gap-2 text-sm font-medium"
      >
        {etykieta}
        <code className="font-mono text-xs font-normal text-muted-foreground">
          {nazwa}
        </code>
      </label>
      <div className="flex">
        <Button
          variant="outline"
          size="icon"
          onClick={() => onZmiana(wartosc - 1)}
          disabled={wartosc <= MIN}
          aria-label={`Zmniejsz ${nazwa} o 1`}
        >
          <MinusIcon />
        </Button>
        <Input
          id={id}
          type="number"
          inputMode="numeric"
          min={MIN}
          max={MAX}
          step={1}
          value={szkic ?? String(wartosc)}
          onChange={(e) => setSzkic(e.target.value)}
          onBlur={zatwierdz}
          onKeyDown={(e) => {
            if (e.key === "Enter") zatwierdz()
          }}
          className="h-10 w-16 border-x-0 text-center font-mono text-base tabular-nums md:h-9 md:text-sm"
        />
        <Button
          variant="outline"
          size="icon"
          onClick={() => onZmiana(wartosc + 1)}
          disabled={wartosc >= MAX}
          aria-label={`Zwiększ ${nazwa} o 1`}
        >
          <PlusIcon />
        </Button>
      </div>
    </div>
  )
}

/** Duża kość z wynikiem ostatniego rzutu. */
function Kosc({ wynik, seria }: { wynik: number | null; seria: number }) {
  return (
    <div className="flex items-center gap-3 sm:flex-col sm:items-start sm:gap-2">
      <LabLabel className="sm:order-first">Wypadło</LabLabel>
      <div
        className={cn(
          "flex size-20 items-center justify-center border-2 font-mono text-4xl font-semibold tabular-nums sm:size-24",
          wynik === null
            ? "border-dashed border-input text-muted-foreground/50"
            : "border-signal bg-signal-soft"
        )}
      >
        <span
          key={seria}
          className={cn(
            wynik !== null &&
              "motion-safe:animate-in motion-safe:duration-300 motion-safe:zoom-in-75 motion-safe:fade-in"
          )}
        >
          {wynik ?? "?"}
        </span>
      </div>
    </div>
  )
}

/** Rachunek dla ostatniego rzutu w trzech krokach. */
function Rachunek({
  a,
  b,
  n,
  rzut,
}: {
  a: number
  b: number
  n: number
  rzut: Rzut | null
}) {
  const kroki = [
    {
      wyrazenie: "rand()",
      wynik: rzut?.surowa,
      opis: "przykładowa liczba z rand()",
    },
    {
      wyrazenie: `${rzut?.surowa ?? "liczba"} % ${n}`,
      wynik: rzut?.reszta,
      opis: `reszta z dzielenia przez ${n}: zawsze od 0 do ${n - 1}`,
    },
    {
      wyrazenie: `${a} + ${rzut?.reszta ?? "reszta"}`,
      wynik: rzut?.wynik,
      opis: `dodajemy a: wynik od ${a} do ${b}`,
    },
  ]
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <LabLabel>Jak powstał ostatni wynik</LabLabel>
      <ol className="flex flex-col border">
        {kroki.map((k, i) => (
          <li key={i} className="flex gap-3 border-b px-3 py-2 last:border-b-0">
            <span
              className="flex size-5 shrink-0 items-center justify-center bg-muted font-mono text-xs text-muted-foreground"
              aria-hidden
            >
              {i + 1}
            </span>
            <div className="flex min-w-0 flex-col gap-0.5">
              <p className="flex flex-wrap items-baseline gap-x-2 font-mono text-sm break-all">
                <code>{k.wyrazenie}</code>
                <span className="text-muted-foreground">=</span>
                <span
                  className={cn(
                    "font-semibold tabular-nums",
                    i === 2 && rzut && "text-signal-ink"
                  )}
                >
                  {k.wynik ?? "?"}
                </span>
              </p>
              <p className="text-xs text-muted-foreground">{k.opis}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  )
}

/** Słupek na każdą możliwą liczbę + reszty z dzielenia pod spodem. */
function Histogram({
  a,
  zliczenia,
  rzutow,
}: {
  a: number
  zliczenia: number[]
  rzutow: number
}) {
  const n = zliczenia.length
  const najwiecej = Math.max(...zliczenia, 1)
  const najmniej = Math.min(...zliczenia)
  const srednia = rzutow / n
  const gesto = n > 10
  const kolumny = {
    gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))`,
  } as React.CSSProperties

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3">
        <LabLabel>Ile razy wypadła każda liczba</LabLabel>
        <span className="font-mono text-xs text-muted-foreground tabular-nums">
          rzutów: {liczba(rzutow)}
        </span>
      </div>

      <div className="flex flex-col gap-1" aria-hidden>
        <div className="pt-5">
          <div
            className="relative grid h-32 items-end gap-0.5 border-b border-foreground/40"
            style={kolumny}
          >
            {zliczenia.map((ile, r) => (
              <div
                key={r}
                title={`${a + r}: ${razy(ile)}`}
                className="flex h-full items-end justify-center"
              >
                <div
                  className="relative w-full max-w-10 bg-signal motion-safe:transition-[height] motion-safe:duration-300"
                  style={{ height: `${(ile / najwiecej) * 100}%` }}
                >
                  {ile ? (
                    <span
                      className={cn(
                        "absolute bottom-full left-1/2 mb-0.5 -translate-x-1/2 font-mono text-[0.625rem] text-muted-foreground tabular-nums",
                        gesto && "hidden sm:block"
                      )}
                    >
                      {ile}
                    </span>
                  ) : null}
                </div>
              </div>
            ))}
            {rzutow > 0 ? (
              <div
                className="pointer-events-none absolute inset-x-0 border-t border-dashed border-foreground/60"
                style={{ bottom: `${(srednia / najwiecej) * 100}%` }}
              />
            ) : null}
          </div>
        </div>
        <div
          className={cn(
            "grid gap-0.5 font-mono font-semibold tabular-nums",
            gesto ? "text-[0.625rem] sm:text-xs" : "text-xs"
          )}
          style={kolumny}
        >
          {zliczenia.map((_, r) => (
            <span key={r} className="text-center">
              {a + r}
            </span>
          ))}
        </div>
        <div
          className="grid gap-0.5 font-mono text-[0.625rem] text-muted-foreground tabular-nums"
          style={kolumny}
        >
          {zliczenia.map((_, r) => (
            <span key={r} className="text-center">
              {r}
            </span>
          ))}
        </div>
      </div>

      <table className="sr-only">
        <caption>Ile razy wypadła każda liczba</caption>
        <thead>
          <tr>
            <th scope="col">liczba</th>
            <th scope="col">reszta z dzielenia</th>
            <th scope="col">ile razy</th>
          </tr>
        </thead>
        <tbody>
          {zliczenia.map((ile, r) => (
            <tr key={r}>
              <td>{a + r}</td>
              <td>{r}</td>
              <td>{ile}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <p className="text-sm/relaxed text-muted-foreground">
        {rzutow === 0
          ? "Rzuć kilka razy, żeby zobaczyć wykres."
          : `Najrzadziej ${razy(najmniej)}, najczęściej ${razy(najwiecej)}, średnio ${srednia.toLocaleString("pl-PL", { maximumFractionDigits: 1 })} (przerywana linia).${rzutow < 1000 ? " Rzuć więcej razy, a słupki się wyrównają." : ""}`}
      </p>
      <p className="border-l-2 border-amber pl-3 text-sm/relaxed">
        Szare liczby pod słupkami to sama reszta{" "}
        <code className="font-mono whitespace-nowrap">rand() % {n}</code>: od 0
        do {n - 1}.{" "}
        {a === 0 ? (
          <>
            Dodanie <code className="font-mono whitespace-nowrap">0</code>{" "}
            niczego nie przesuwa.
          </>
        ) : (
          <>
            Dopiero <code className="font-mono whitespace-nowrap">+ {a}</code>{" "}
            przesuwa je na {a}–{a + n - 1}.
          </>
        )}
      </p>
    </div>
  )
}

/** Kod programu; komentarze wyszarzone, długie linie zawinięte. */
function KodProgramu({ kod }: { kod: string[] }) {
  return (
    <ol
      aria-label="Kod programu"
      className="border bg-muted/30 py-2 font-mono text-xs/6"
    >
      {kod.map((tekst, nr) => {
        const wciecie = tekst.length - tekst.trimStart().length
        const tresc = tekst.trimStart()
        const komentarz = tresc.indexOf("//")
        return (
          <li key={nr} className="flex pr-3">
            <span
              className="w-8 shrink-0 pr-2.5 text-right text-muted-foreground tabular-nums select-none"
              aria-hidden
            >
              {nr + 1}
            </span>
            <code
              className="min-w-0 flex-1 break-words whitespace-pre-wrap"
              style={{ paddingLeft: `${wciecie + 4}ch`, textIndent: "-4ch" }}
            >
              {komentarz >= 0 ? (
                <>
                  {tresc.slice(0, komentarz)}
                  {/* Komentarz zawija się w całości do następnej linii. */}
                  <span className="inline-block indent-0 text-muted-foreground">
                    {tresc.slice(komentarz)}
                  </span>
                </>
              ) : (
                tresc || " "
              )}
            </code>
          </li>
        )
      })}
    </ol>
  )
}
