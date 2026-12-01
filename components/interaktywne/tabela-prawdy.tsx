"use client"

import * as React from "react"
import {
  ArrowCounterClockwiseIcon,
  CheckCircleIcon,
  KeyholeIcon,
  LockOpenIcon,
  TreasureChestIcon,
  XCircleIcon,
} from "@phosphor-icons/react"

import { Lab, LabLabel } from "@/components/kurs/lab"
import { Button } from "@/components/ui/button"
import { Field, FieldLabel } from "@/components/ui/field"
import { Switch } from "@/components/ui/switch"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { cn } from "@/lib/utils"

type Operator = "&&" | "||" | "!"

const OPERATORY: { op: Operator; czytaj: string }[] = [
  { op: "&&", czytaj: "i" },
  { op: "||", czytaj: "lub" },
  { op: "!", czytaj: "nie" },
]

const WIERSZE: [boolean, boolean][] = [
  [false, false],
  [false, true],
  [true, false],
  [true, true],
]

/** Wiersz z bieżącymi wartościami A i B. */
const BIEZACY =
  "bg-signal-soft shadow-[inset_3px_0_0_0_var(--signal)] hover:bg-signal-soft"

/** Węższe komórki na telefonie, żeby tabela z 4 kolumnami się zmieściła. */
const KOMORKA = "px-1.5 sm:px-2"

const slowo = (v: boolean) => (v ? "prawda" : "fałsz")
const zMalej = (s: string) => s.charAt(0).toLowerCase() + s.slice(1)

/** Mała „lampka”: świeci dla prawdy, jak bit 1. */
function Lampka({ on, className }: { on: boolean; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "inline-block size-3 shrink-0 border",
        on
          ? "border-signal bg-signal shadow-[0_0_8px_-1px_var(--signal)]"
          : "border-dashed border-input bg-background",
        className
      )}
    />
  )
}

/** Literał true/false w kodzie, podświetlony. */
function Literal({ v }: { v: boolean }) {
  return (
    <span className="bg-signal-soft px-0.5 text-signal-ink">{String(v)}</span>
  )
}

/** Wartość logiczna w tabeli: lampka + słowo. */
function Wartosc({ v }: { v: boolean }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <Lampka on={v} />
      <span className={cn(v ? "text-signal-ink" : "text-muted-foreground")}>
        {slowo(v)}
      </span>
    </span>
  )
}

/**
 * Operatory logiczne `&&` (i), `||` (lub) i `!` (nie) na dwóch zdaniach z gry.
 * Przełączniki A i B, wyniki wszystkich operatorów, pełna tabela prawdy
 * z bieżącym wierszem i drzwi do lochu otwierane przez `if (A && B)`.
 *
 * @example <TabelaPrawdy operator="||" />
 */
export function TabelaPrawdy({
  operator = "&&",
  zdanieA = "Bohater ma klucz",
  zdanieB = "Bohater ma co najmniej 5. poziom",
  nazwaA = "maKlucz",
  nazwaB = "poziomOk",
  a = true,
  b = false,
}: {
  /** Operator wybrany na start w tabeli prawdy. */
  operator?: Operator
  /** Zdanie A, np. „Bohater ma klucz”. */
  zdanieA?: string
  /** Zdanie B, np. „Bohater ma co najmniej 5. poziom”. */
  zdanieB?: string
  /** Nazwa zmiennej bool dla zdania A. */
  nazwaA?: string
  /** Nazwa zmiennej bool dla zdania B. */
  nazwaB?: string
  /** Wartość A na start. */
  a?: boolean
  /** Wartość B na start. */
  b?: boolean
}) {
  const opStart: Operator = OPERATORY.some((o) => o.op === operator)
    ? operator
    : "&&"
  const [wA, setA] = React.useState(a)
  const [wB, setB] = React.useState(b)
  const [op, setOp] = React.useState<Operator>(opStart)
  const idA = React.useId()
  const idB = React.useId()
  const idOp = React.useId()

  const i = wA && wB
  const lub = wA || wB
  const otwarte = i

  const wyniki = [
    {
      kod: `${nazwaA} && ${nazwaB}`,
      czytaj: `${nazwaA} i ${nazwaB}`,
      v: i,
      op: "&&" as Operator,
    },
    {
      kod: `${nazwaA} || ${nazwaB}`,
      czytaj: `${nazwaA} lub ${nazwaB}`,
      v: lub,
      op: "||" as Operator,
    },
    { kod: `!${nazwaA}`, czytaj: `nie ${nazwaA}`, v: !wA, op: "!" as Operator },
    { kod: `!${nazwaB}`, czytaj: `nie ${nazwaB}`, v: !wB, op: "!" as Operator },
  ]

  return (
    <Lab
      tytul="Tabela prawdy"
      opis={
        <>
          Przełącz zdania A i B. Zobacz, co dają operatory && (i), || (lub) oraz
          ! (nie) i czy bohater wejdzie do lochu.
        </>
      }
      akcje={
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() => {
            setA(a)
            setB(b)
            setOp(opStart)
          }}
          aria-label="Przywróć wartości początkowe"
        >
          <ArrowCounterClockwiseIcon />
        </Button>
      }
      stopka="cout wypisuje prawdę jako 1, a fałsz jako 0."
    >
      <div className="flex flex-col gap-6">
        {/* Zdania i drzwi */}
        <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_11rem]">
          <div className="flex flex-col gap-2">
            <LabLabel>Zdania</LabLabel>
            <Zdanie
              id={idA}
              litera="A"
              zdanie={zdanieA}
              nazwa={nazwaA}
              v={wA}
              onChange={setA}
            />
            <Zdanie
              id={idB}
              litera="B"
              zdanie={zdanieB}
              nazwa={nazwaB}
              v={wB}
              onChange={setB}
            />
          </div>
          <Drzwi
            otwarte={otwarte}
            nazwaA={nazwaA}
            nazwaB={nazwaB}
            wA={wA}
            wB={wB}
          />
        </div>

        {/* Wyniki */}
        <div className="flex flex-col gap-2">
          <LabLabel>Wyniki</LabLabel>
          <dl className="grid grid-cols-2 gap-px border bg-border md:grid-cols-4">
            {wyniki.map((w) => (
              <div
                key={w.kod}
                className={cn(
                  "flex min-w-0 flex-col gap-1.5 bg-card p-3",
                  w.op === op && "shadow-[inset_0_3px_0_0_var(--signal)]"
                )}
              >
                <dt className="flex flex-col gap-0.5">
                  <code className="font-mono text-[0.8125rem] font-medium break-words">
                    {w.kod}
                  </code>
                  <span className="text-xs text-muted-foreground">
                    czytaj: „{w.czytaj}”
                  </span>
                </dt>
                <dd className="mt-auto flex items-center gap-2 pt-1">
                  <Lampka on={w.v} />
                  <span
                    className={cn(
                      "font-mono text-xl font-medium",
                      w.v ? "text-signal-ink" : "text-foreground"
                    )}
                  >
                    {slowo(w.v)}
                  </span>
                </dd>
                <dd className="font-mono text-xs text-muted-foreground">
                  cout: {w.v ? 1 : 0}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Tabela prawdy */}
        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-2">
            <LabLabel id={idOp}>Tabela prawdy dla operatora</LabLabel>
            <ToggleGroup
              value={[op]}
              onValueChange={(v) => {
                if (v[0]) setOp(v[0] as Operator)
              }}
              variant="outline"
              aria-labelledby={idOp}
              className="w-full flex-wrap"
            >
              {OPERATORY.map((o) => (
                <ToggleGroupItem key={o.op} value={o.op} className="min-w-20">
                  <span className="font-semibold">{o.op}</span>
                  <span className="font-sans opacity-75">{o.czytaj}</span>
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </div>

          {op === "!" ? (
            <div className="grid gap-3 sm:grid-cols-2">
              <TabelaNie nazwa={nazwaA} v={wA} />
              <TabelaNie nazwa={nazwaB} v={wB} />
            </div>
          ) : (
            <div className="border">
              <Table className="text-xs sm:text-sm">
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead className={cn(KOMORKA, "font-mono")}>
                      {nazwaA}
                    </TableHead>
                    <TableHead className={cn(KOMORKA, "font-mono")}>
                      {nazwaB}
                    </TableHead>
                    <TableHead
                      className={cn(KOMORKA, "font-mono whitespace-normal")}
                    >
                      {nazwaA} {op} {nazwaB}
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {WIERSZE.map(([ra, rb]) => {
                    const teraz = ra === wA && rb === wB
                    const wynik = op === "&&" ? ra && rb : ra || rb
                    return (
                      <TableRow
                        key={`${ra}-${rb}`}
                        aria-current={teraz ? "true" : undefined}
                        className={cn(teraz && BIEZACY)}
                      >
                        <TableCell className={KOMORKA}>
                          <Wartosc v={ra} />
                          {teraz ? (
                            <span className="sr-only"> (teraz)</span>
                          ) : null}
                        </TableCell>
                        <TableCell className={KOMORKA}>
                          <Wartosc v={rb} />
                        </TableCell>
                        <TableCell className={cn(KOMORKA, "font-medium")}>
                          <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                            <Wartosc v={wynik} />
                            {op === "||" && ra && rb ? (
                              <span className="bg-amber-soft px-1.5 py-0.5 text-xs font-medium text-amber-ink">
                                też prawda!
                              </span>
                            ) : null}
                          </span>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </div>
          )}

          <Regula op={op} />

          <p
            aria-live="polite"
            className="border-l-2 border-signal pl-3 text-sm/relaxed"
          >
            <Czytanie
              op={op}
              wA={wA}
              wB={wB}
              zdanieA={zdanieA}
              zdanieB={zdanieB}
              nazwaA={nazwaA}
              nazwaB={nazwaB}
            />
          </p>
        </div>

        {/* Kod */}
        <Kod
          wA={wA}
          wB={wB}
          nazwaA={nazwaA}
          nazwaB={nazwaB}
          otwarte={otwarte}
        />
      </div>
    </Lab>
  )
}

/** Tabela prawdy dla `!`: działa na jedno zdanie, więc ma dwa wiersze. */
function TabelaNie({ nazwa, v }: { nazwa: string; v: boolean }) {
  return (
    <div className="border">
      <Table className="text-xs sm:text-sm">
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead className={cn(KOMORKA, "font-mono")}>{nazwa}</TableHead>
            <TableHead className={cn(KOMORKA, "font-mono")}>!{nazwa}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {[false, true].map((r) => {
            const teraz = r === v
            return (
              <TableRow
                key={String(r)}
                aria-current={teraz ? "true" : undefined}
                className={cn(teraz && BIEZACY)}
              >
                <TableCell className={KOMORKA}>
                  <Wartosc v={r} />
                  {teraz ? <span className="sr-only"> (teraz)</span> : null}
                </TableCell>
                <TableCell className={cn(KOMORKA, "font-medium")}>
                  <Wartosc v={!r} />
                </TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </div>
  )
}

function Zdanie({
  id,
  litera,
  zdanie,
  nazwa,
  v,
  onChange,
}: {
  id: string
  litera: string
  zdanie: string
  nazwa: string
  v: boolean
  onChange: (v: boolean) => void
}) {
  return (
    <Field
      orientation="horizontal"
      className={cn(
        "items-start border p-3 motion-safe:transition-colors",
        v ? "border-signal bg-signal-soft" : "bg-card"
      )}
    >
      <Switch
        id={id}
        checked={v}
        onCheckedChange={(c) => onChange(c)}
        className="mt-0.5"
      />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <FieldLabel htmlFor={id} className="text-sm/snug font-medium">
          <span>
            <span className="font-mono text-muted-foreground">{litera}:</span>{" "}
            {zdanie}
          </span>
        </FieldLabel>
        <span className="font-mono text-xs text-muted-foreground">
          {nazwa} ={" "}
          <span className={cn(v ? "text-signal-ink" : "text-foreground")}>
            {String(v)}
          </span>{" "}
          ({slowo(v)})
        </span>
      </div>
    </Field>
  )
}

function Drzwi({
  otwarte,
  nazwaA,
  nazwaB,
  wA,
  wB,
}: {
  otwarte: boolean
  nazwaA: string
  nazwaB: string
  wA: boolean
  wB: boolean
}) {
  return (
    <figure className="flex flex-col gap-2">
      <LabLabel>Drzwi do lochu</LabLabel>
      <div
        aria-hidden
        className="relative flex h-44 items-end justify-center overflow-hidden border bg-muted"
        style={{
          backgroundImage:
            "linear-gradient(var(--border) 1px, transparent 1px), linear-gradient(90deg, var(--border) 1px, transparent 1px)",
          backgroundSize: "28px 14px",
        }}
      >
        <div className="relative h-32 w-22 border-4 border-b-0 border-foreground/60 bg-konsola [perspective:500px]">
          {/* Wnętrze lochu, widoczne po otwarciu */}
          <div className="absolute inset-0 flex items-end justify-center pb-3">
            <TreasureChestIcon weight="fill" className="size-10 text-amber" />
          </div>
          {/* Skrzydło drzwi */}
          <div
            className={cn(
              "absolute inset-0 origin-left bg-card motion-safe:transition-transform motion-safe:duration-700 motion-safe:ease-out",
              otwarte && "[transform:rotateY(-78deg)]"
            )}
          >
            <div className="absolute inset-0 grid grid-cols-3 divide-x divide-amber-ink/25 border border-amber-ink/40 bg-amber-soft">
              <span />
              <span />
              <span />
            </div>
            <span className="absolute top-1/2 right-1.5 flex size-6 -translate-y-1/2 items-center justify-center bg-card text-amber-ink">
              {otwarte ? (
                <LockOpenIcon weight="bold" className="size-4" />
              ) : (
                <KeyholeIcon weight="fill" className="size-4" />
              )}
            </span>
          </div>
        </div>
      </div>
      <figcaption className="flex flex-col gap-2">
        <span
          aria-live="polite"
          className={cn(
            "text-sm font-medium",
            otwarte ? "text-signal-ink" : "text-foreground"
          )}
        >
          {otwarte ? "Otwarte! Bohater wchodzi." : "Zamknięte."}
        </span>
        <ul className="flex flex-col gap-1 font-mono text-xs">
          {[
            [nazwaA, wA],
            [nazwaB, wB],
          ].map(([n, v]) => (
            <li
              key={String(n)}
              className={cn(
                "flex items-center gap-1.5",
                v ? "text-signal-ink" : "text-muted-foreground"
              )}
            >
              {v ? (
                <CheckCircleIcon weight="fill" className="size-3.5 shrink-0" />
              ) : (
                <XCircleIcon weight="fill" className="size-3.5 shrink-0" />
              )}
              <span className="truncate">{n}</span>
              <span className="sr-only">
                {v ? "spełnione" : "niespełnione"}
              </span>
            </li>
          ))}
        </ul>
      </figcaption>
    </figure>
  )
}

function Regula({ op }: { op: Operator }) {
  if (op === "||") {
    return (
      <p className="border-l-2 border-amber bg-amber-soft px-3 py-2 text-sm/relaxed">
        <span className="font-mono font-semibold">||</span> (lub) daje prawdę,
        gdy choć jedno zdanie jest prawdziwe.{" "}
        <strong>Także wtedy, gdy oba są prawdziwe!</strong> To nie jest
        „albo-albo”.
      </p>
    )
  }
  if (op === "!") {
    return (
      <p className="border-l-2 border-border bg-muted px-3 py-2 text-sm/relaxed">
        <span className="font-mono font-semibold">!</span> (nie) odwraca
        wartość: prawda staje się fałszem, a fałsz prawdą. Działa na jedno
        zdanie.
      </p>
    )
  }
  return (
    <p className="border-l-2 border-border bg-muted px-3 py-2 text-sm/relaxed">
      <span className="font-mono font-semibold">&&</span> (i) daje prawdę tylko
      wtedy, gdy oba zdania są prawdziwe. Wystarczy jeden fałsz, żeby całość
      była fałszem.
    </p>
  )
}

function Czytanie({
  op,
  wA,
  wB,
  zdanieA,
  zdanieB,
  nazwaA,
  nazwaB,
}: {
  op: Operator
  wA: boolean
  wB: boolean
  zdanieA: string
  zdanieB: string
  nazwaA: string
  nazwaB: string
}) {
  if (op === "!") {
    return (
      <span className="flex flex-col gap-1">
        {[
          { zdanie: zdanieA, nazwa: nazwaA, v: wA },
          { zdanie: zdanieB, nazwa: nazwaB, v: wB },
        ].map((x) => (
          <span key={x.nazwa}>
            „Nieprawda, że {zMalej(x.zdanie)}”:{" "}
            <code className="font-mono">!{x.nazwa}</code> to{" "}
            <strong>{slowo(!x.v)}</strong>, bo{" "}
            <code className="font-mono">{x.nazwa}</code> to {slowo(x.v)}.
          </span>
        ))}
      </span>
    )
  }
  const wynik = op === "&&" ? wA && wB : wA || wB
  let bo: string
  if (op === "&&") {
    bo = wynik
      ? "oba zdania są prawdziwe"
      : !wA && !wB
        ? "oba zdania są fałszywe"
        : !wA
          ? "zdanie A jest fałszywe"
          : "zdanie B jest fałszywe"
  } else {
    bo = !wynik
      ? "oba zdania są fałszywe"
      : wA && wB
        ? "oba zdania są prawdziwe, a to też się liczy"
        : wA
          ? "zdanie A jest prawdziwe"
          : "zdanie B jest prawdziwe"
  }
  return (
    <>
      „{zdanieA} {op === "&&" ? "i" : "lub"} {zMalej(zdanieB)}”: to{" "}
      <strong>{slowo(wynik)}</strong>, bo {bo}.
    </>
  )
}

function Kod({
  wA,
  wB,
  nazwaA,
  nazwaB,
  otwarte,
}: {
  wA: boolean
  wB: boolean
  nazwaA: string
  nazwaB: string
  otwarte: boolean
}) {
  const linie: { tresc: React.ReactNode; galaz?: "tak" | "nie" }[] = [
    {
      tresc: (
        <>
          <span className="text-chart-3">bool</span> {nazwaA} ={" "}
          <Literal v={wA} />;
        </>
      ),
    },
    {
      tresc: (
        <>
          <span className="text-chart-3">bool</span> {nazwaB} ={" "}
          <Literal v={wB} />;
        </>
      ),
    },
    {
      tresc: (
        <>
          <span className="text-chart-3">if</span> ({nazwaA} && {nazwaB})
        </>
      ),
    },
    { tresc: "{", galaz: "tak" },
    { tresc: '    cout << "Drzwi otwarte!" << endl;', galaz: "tak" },
    { tresc: "}", galaz: "tak" },
    { tresc: <span className="text-chart-3">else</span>, galaz: "nie" },
    { tresc: "{", galaz: "nie" },
    { tresc: '    cout << "Drzwi zamknięte." << endl;', galaz: "nie" },
    { tresc: "}", galaz: "nie" },
  ]
  const wykonana = otwarte ? "tak" : "nie"

  return (
    <div className="flex flex-col gap-2">
      <LabLabel>Kod</LabLabel>
      <ol
        aria-label="Kod programu"
        className="overflow-x-auto border bg-muted/30 py-2 font-mono text-xs/6 sm:text-[0.8125rem]/6"
      >
        {linie.map((l, n) => {
          const aktywna = l.galaz === wykonana
          const pominieta = l.galaz && !aktywna
          return (
            <li
              key={n}
              className={cn(
                "flex min-w-max border-l-2 border-transparent pr-4 motion-safe:transition-[opacity,background-color]",
                aktywna && "border-signal bg-signal-soft",
                pominieta && "opacity-45"
              )}
            >
              <span
                aria-hidden
                className="w-7 shrink-0 pr-2 text-right text-muted-foreground tabular-nums select-none sm:w-9 sm:pr-3"
              >
                {n + 1}
              </span>
              <code className="whitespace-pre">{l.tresc}</code>
            </li>
          )
        })}
      </ol>
      <p className="font-mono text-xs text-muted-foreground">
        warunek: {String(wA)} && {String(wB)} →{" "}
        <span className={cn(otwarte ? "text-signal-ink" : "text-foreground")}>
          {String(otwarte)}
        </span>
        , więc działa {otwarte ? "pierwszy blok" : "blok else"}
      </p>
      <div
        role="log"
        aria-label="Wyjście programu"
        className="bg-konsola px-3 py-2.5 font-mono text-sm text-konsola-tekst"
      >
        {otwarte ? "Drzwi otwarte!" : "Drzwi zamknięte."}
      </div>
    </div>
  )
}
