"use client"

import * as React from "react"
import {
  ArrowCounterClockwiseIcon,
  ArrowRightIcon,
  CaretDownIcon,
  CaretLeftIcon,
  CaretRightIcon,
  PauseIcon,
  PlayIcon,
  WarningIcon,
} from "@phosphor-icons/react"

import { Lab, LabLabel } from "@/components/kurs/lab"
import { Button } from "@/components/ui/button"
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

import {
  OPERACJE,
  przebiegOperacji,
  przygotujWartosci,
  type KrokTablicy,
  type OperacjaId,
} from "./tablica-dane"

/** Odstęp między krokami w trybie „Odtwórz”. */
const TEMPO_MS = 1100

/**
 * Tablica jako rząd szuflad z indeksami od 0. Kliknięcie szuflady pokazuje,
 * jak się do niej odwołać (`lup[2]`), a szuflada za ostatnią pokazuje, że
 * `lup[ROZMIAR]` leży poza tablicą. Cztery operacje (suma, maksimum,
 * odwracanie, przesunięcie) można wykonać krok po kroku.
 *
 * @example <Tablica operacja="odwracanie" wartosci={[12, 5, 30, 8, 30, 1]} />
 */
export function Tablica({
  operacja = "suma",
  wartosci,
  tytul = "Tablica: szuflady z łupem",
}: {
  /** Operacja na start: "suma", "maksimum", "odwracanie" albo "przesuniecie". */
  operacja?: OperacjaId
  /** Wartości łupu w szufladach (od 2 do 8 liczb całkowitych). */
  wartosci?: number[]
  tytul?: string
}) {
  const [start] = React.useState(() => przygotujWartosci(wartosci))
  const n = start.length

  const [op, setOp] = React.useState<OperacjaId>(
    OPERACJE.some((o) => o.id === operacja) ? operacja : "suma"
  )
  // -1 to stan przed pierwszym krokiem.
  const [nr, setNr] = React.useState(-1)
  const [graj, setGraj] = React.useState(false)
  // Animujemy tylko ruch do przodu; cofanie pokazuje stan od razu.
  const [animuj, setAnimuj] = React.useState(false)
  const [wybrana, setWybrana] = React.useState<number | null>(null)
  const [podglad, setPodglad] = React.useState<number | null>(null)
  const szufladyRef = React.useRef<(HTMLButtonElement | null)[]>([])
  const operacjaId = React.useId()

  const przebieg = React.useMemo(() => przebiegOperacji(op, start), [op, start])
  const ostatni = przebieg.kroki.length - 1
  const odtwarza = graj && nr < ostatni

  React.useEffect(() => {
    if (!odtwarza) return
    const id = window.setTimeout(
      () => {
        setAnimuj(true)
        setNr((k) => Math.min(k + 1, ostatni))
      },
      nr < 0 ? 400 : TEMPO_MS
    )
    return () => window.clearTimeout(id)
  }, [odtwarza, nr, ostatni])

  const krok: KrokTablicy | null = nr >= 0 ? przebieg.kroki[nr] : null
  const poprzedni = nr > 0 ? przebieg.kroki[nr - 1] : null
  const tablica = krok?.tablica ?? start
  // Tylko zmienne, które w tym kroku istnieją (w stałej kolejności).
  const zmienne = przebieg.zmienne.flatMap((nazwa) => {
    const w = krok?.zmienne[nazwa]
    return w === null || w === undefined ? [] : [[nazwa, w] as const]
  })
  const opisOperacji = OPERACJE.find((o) => o.id === op)

  const idz = (k: number, zAnimacja = false) => {
    setGraj(false)
    setAnimuj(zAnimacja)
    setNr(Math.max(-1, Math.min(k, ostatni)))
  }

  const przelaczOdtwarzanie = () => {
    if (odtwarza) {
      setGraj(false)
      return
    }
    if (nr >= ostatni) setNr(-1)
    setGraj(true)
  }

  const zmienOperacje = (v: OperacjaId) => {
    setOp(v)
    idz(-1)
  }

  // Szuflady 0…n-1 plus „duch” o indeksie n (poza tablicą).
  const pokazana = podglad ?? wybrana
  const fokus = wybrana ?? 0

  const przejdz = (k: number) => {
    const cel = Math.max(0, Math.min(n, k))
    setWybrana(cel)
    setPodglad(null)
    szufladyRef.current[cel]?.focus()
  }

  const onKeyDown = (e: React.KeyboardEvent) => {
    const ruchy: Record<string, number> = {
      ArrowLeft: fokus - 1,
      ArrowRight: fokus + 1,
      Home: 0,
      End: n,
    }
    if (e.key in ruchy) {
      e.preventDefault()
      przejdz(ruchy[e.key])
    }
  }

  const kolumny = {
    gridTemplateColumns: `repeat(${n + 1}, minmax(0, 1fr))`,
  } as React.CSSProperties

  const duchAktywny = pokazana === n

  return (
    <Lab
      tytul={tytul}
      opis="Tablica to rząd szuflad pod jedną nazwą. Kliknij szufladę, żeby zobaczyć, jak się do niej odwołać w kodzie. Potem wybierz operację i wykonaj ją krok po kroku."
      akcje={
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() => idz(-1)}
          aria-label="Od nowa"
        >
          <ArrowCounterClockwiseIcon />
        </Button>
      }
      stopka="Szuflady numerujemy od 0, więc ostatnia ma indeks ROZMIAR - 1. lup[ROZMIAR] leży już poza tablicą."
    >
      <div className="flex flex-col gap-6">
        {/* Szuflady */}
        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-1">
            <LabLabel>
              Tablica lup · <span className="normal-case">ROZMIAR = {n}</span>
            </LabLabel>

            {/* Strzałka i */}
            <div className="relative h-8" aria-hidden>
              {krok?.i != null ? (
                <div
                  className="absolute bottom-0 left-0 flex flex-col items-center text-signal-ink motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-out"
                  style={{
                    width: `calc((100% - ${n} * 0.25rem) / ${n + 1})`,
                    transform: `translateX(calc(${krok.i} * (100% + 0.25rem)))`,
                  }}
                >
                  <span className="font-mono text-xs leading-none font-semibold">
                    i
                  </span>
                  <CaretDownIcon weight="fill" className="size-4" />
                </div>
              ) : null}
            </div>

            <div
              role="group"
              aria-label={`Tablica lup: ${n} szuflad i jedna poza tablicą. Strzałki w lewo i w prawo przechodzą między szufladami.`}
              onKeyDown={onKeyDown}
              onPointerLeave={() => setPodglad(null)}
              className="grid gap-1"
              style={kolumny}
            >
              {Array.from({ length: n + 1 }, (_, k) => {
                const duch = k === n
                const zapisana = krok?.zapisane.includes(k) ?? false
                const czytana = krok?.czytane.includes(k) ?? false
                const rekord = krok?.rekord === k
                const aktywna = pokazana === k
                return (
                  <button
                    key={k}
                    ref={(el) => {
                      szufladyRef.current[k] = el
                    }}
                    type="button"
                    tabIndex={k === fokus ? 0 : -1}
                    aria-pressed={wybrana === k}
                    aria-label={
                      duch
                        ? `lup[${k}]: poza tablicą`
                        : `lup[${k}] = ${tablica[k]}`
                    }
                    onClick={() => {
                      setWybrana(k)
                      setPodglad(null)
                    }}
                    onFocus={() => setWybrana(k)}
                    onPointerEnter={(e) => {
                      if (e.pointerType === "mouse") setPodglad(k)
                    }}
                    className="group flex min-w-0 flex-col gap-1 outline-none"
                  >
                    <span
                      className={cn(
                        "relative flex h-14 items-center justify-center overflow-hidden border-2 font-mono text-[0.9375rem] font-semibold tabular-nums motion-safe:transition-colors sm:text-lg",
                        "group-focus-visible:ring-2 group-focus-visible:ring-ring group-focus-visible:ring-offset-2 group-focus-visible:ring-offset-card",
                        duch
                          ? aktywna
                            ? "border-dashed border-destructive bg-destructive/10 text-destructive"
                            : "border-dashed border-input text-muted-foreground/60 group-hover:border-foreground/40"
                          : zapisana
                            ? "border-signal bg-signal-soft"
                            : rekord
                              ? "border-amber bg-amber-soft text-amber-ink"
                              : czytana
                                ? "border-signal bg-card"
                                : "border-border bg-muted/40 group-hover:border-foreground/40",
                        aktywna &&
                          !duch &&
                          "outline-2 outline-offset-2 outline-foreground"
                      )}
                    >
                      {duch ? (
                        <span aria-hidden>{aktywna ? "!" : "?"}</span>
                      ) : (
                        <span
                          key={zapisana && animuj ? `${nr}-${k}` : k}
                          className={cn(
                            zapisana &&
                              animuj &&
                              "motion-safe:animate-in motion-safe:duration-300 motion-safe:fade-in motion-safe:slide-in-from-top-3"
                          )}
                        >
                          {tablica[k]}
                        </span>
                      )}
                      {/* uchwyt szuflady */}
                      <span
                        className="absolute bottom-1.5 left-1/2 h-0.5 w-1/3 -translate-x-1/2 bg-current opacity-25"
                        aria-hidden
                      />
                    </span>
                    <span
                      className={cn(
                        "text-center font-mono text-xs tabular-nums",
                        duch
                          ? aktywna
                            ? "font-semibold text-destructive"
                            : "text-muted-foreground/60"
                          : aktywna
                            ? "font-semibold text-foreground"
                            : "text-muted-foreground"
                      )}
                      aria-hidden
                    >
                      {k}
                    </span>
                  </button>
                )
              })}
            </div>

            <p className="flex flex-wrap items-baseline gap-x-3 font-mono text-[0.6875rem] text-muted-foreground">
              <span>indeksy od 0 do {n - 1} (ROZMIAR - 1)</span>
              <span
                className={cn(
                  "ml-auto font-semibold text-destructive",
                  !duchAktywny && "invisible"
                )}
                aria-hidden={!duchAktywny}
              >
                poza tablicą!
              </span>
            </p>
          </div>

          {/* Adres wybranej szuflady */}
          <Adres k={pokazana} n={n} tablica={tablica} />
        </div>

        {/* Operacja */}
        <div className="flex flex-col gap-2">
          <LabLabel id={operacjaId}>Operacja</LabLabel>
          <ToggleGroup
            aria-labelledby={operacjaId}
            variant="outline"
            value={[op]}
            onValueChange={(v) => {
              if (v[0]) zmienOperacje(v[0] as OperacjaId)
            }}
            className="grid w-full grid-cols-2 sm:flex sm:w-fit"
          >
            {OPERACJE.map((o) => (
              <ToggleGroupItem
                key={o.id}
                value={o.id}
                className="w-full px-3 sm:w-auto"
              >
                {o.nazwa}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>

        {/* Sterowanie i opis kroku */}
        <div className="flex flex-col gap-3">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <Button
              variant="outline"
              onClick={() => idz(nr - 1)}
              disabled={nr < 0}
            >
              <CaretLeftIcon data-icon="inline-start" />
              Wstecz
            </Button>
            <Button onClick={() => idz(nr + 1, true)} disabled={nr >= ostatni}>
              Dalej
              <CaretRightIcon data-icon="inline-end" />
            </Button>
            <Button
              variant="outline"
              onClick={przelaczOdtwarzanie}
              aria-pressed={odtwarza}
            >
              {odtwarza ? (
                <PauseIcon data-icon="inline-start" weight="fill" />
              ) : (
                <PlayIcon data-icon="inline-start" weight="fill" />
              )}
              {odtwarza ? "Pauza" : "Odtwórz"}
            </Button>
            <Button variant="ghost" onClick={() => idz(-1)}>
              <ArrowCounterClockwiseIcon data-icon="inline-start" />
              Od nowa
            </Button>
          </div>
          <div className="flex flex-col gap-1">
            <p className="font-mono text-xs text-muted-foreground tabular-nums">
              {krok ? `krok ${nr + 1} z ${ostatni + 1}` : "przed startem"}
            </p>
            <p
              aria-live="polite"
              className="min-h-12 border-l-2 border-signal pl-3 text-sm/relaxed"
            >
              {krok
                ? krok.opis
                : `${opisOperacji?.cel ?? ""} Kliknij „Dalej”, żeby wykonać pierwszą linijkę, albo „Odtwórz”.`}
            </p>
          </div>
        </div>

        {/* Na wąskim ekranie: zmienne, kod, ekran; na szerokim kod po lewej. */}
        <div className="grid gap-5 md:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] md:grid-rows-[auto_1fr]">
          {/* Zmienne */}
          <div className="flex min-w-0 flex-col gap-2 md:col-start-2 md:row-start-1">
            <LabLabel>Zmienne</LabLabel>
            {zmienne.length ? (
              <div className="border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>nazwa</TableHead>
                      <TableHead>wartość</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {zmienne.map(([nazwa, wartosc]) => (
                      <TableRow key={nazwa}>
                        <TableCell className="font-mono">{nazwa}</TableCell>
                        <TableCell
                          className={cn(
                            "font-mono tabular-nums",
                            wartosc !== poprzedni?.zmienne[nazwa] &&
                              "font-semibold text-signal-ink"
                          )}
                        >
                          {wartosc}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            ) : (
              <p className="border px-3 py-2 text-sm text-muted-foreground">
                {krok
                  ? "Teraz nie ma żadnych zmiennych poza tablicą."
                  : "Na razie jest tylko tablica lup."}
              </p>
            )}
          </div>

          <Kod
            kod={przebieg.kod}
            krok={krok}
            className="md:col-start-1 md:row-span-2 md:row-start-1"
          />

          {/* Ekran */}
          <div className="flex min-w-0 flex-col gap-2 md:col-start-2 md:row-start-2 md:self-start">
            <LabLabel>Ekran</LabLabel>
            <div
              role="log"
              aria-label="Wyjście programu"
              className="min-h-16 bg-konsola px-3 py-2 font-mono text-[0.8125rem]/6 break-words whitespace-pre-wrap text-konsola-tekst"
            >
              {krok?.wyjscie || (
                <span className="text-xs text-konsola-info">
                  Program jeszcze nic nie wypisał.
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </Lab>
  )
}

/** Panel pod szufladami: jak odwołać się do wybranej szuflady. */
function Adres({
  k,
  n,
  tablica,
}: {
  k: number | null
  n: number
  tablica: number[]
}) {
  if (k === null) {
    return (
      <p className="flex min-h-16 items-center border border-dashed px-3 py-2 text-sm text-muted-foreground">
        Kliknij szufladę, żeby zobaczyć, jak się do niej odwołać w kodzie.
      </p>
    )
  }

  if (k >= n) {
    return (
      <div
        aria-live="polite"
        className="flex min-h-16 flex-col justify-center gap-1 border border-destructive bg-destructive/10 px-3 py-2"
      >
        <p className="flex flex-wrap items-center gap-x-2 font-mono text-lg font-semibold">
          <code>lup[{k}]</code>
          <ArrowRightIcon
            className="size-4 text-muted-foreground"
            aria-hidden
          />
          <span className="flex items-center gap-1.5 text-destructive">
            <WarningIcon weight="fill" className="size-4" aria-hidden />
            poza tablicą!
          </span>
        </p>
        <p className="text-sm/relaxed">
          Szuflady lup[{k}] nie ma. C++ nie sprawdza granic tablicy, więc
          program przeczyta cudzą pamięć albo się wysypie.
        </p>
      </div>
    )
  }

  const notka =
    k === 0
      ? "Pierwsza szuflada ma indeks 0, nie 1."
      : k === n - 1
        ? `Ostatnia szuflada: indeks ROZMIAR - 1, czyli ${n - 1}.`
        : `To ${k + 1}. szuflada od lewej, bo liczymy od 0.`

  return (
    <div
      aria-live="polite"
      className="flex min-h-16 flex-col justify-center gap-1 border bg-muted/30 px-3 py-2"
    >
      <p className="flex flex-wrap items-center gap-x-2 font-mono text-lg font-semibold">
        <code>lup[{k}]</code>
        <ArrowRightIcon className="size-4 text-muted-foreground" aria-hidden />
        <span className="text-signal-ink tabular-nums">{tablica[k]}</span>
      </p>
      <p className="text-sm text-muted-foreground">{notka}</p>
    </div>
  )
}

/** Kod operacji z podświetloną linijką (albo całą pętlą) bieżącego kroku. */
function Kod({
  kod,
  krok,
  className,
}: {
  kod: string[]
  krok: KrokTablicy | null
  className?: string
}) {
  return (
    <div className={cn("flex min-w-0 flex-col gap-2", className)}>
      <LabLabel>Kod · wnętrze funkcji main</LabLabel>
      <ol
        aria-label="Kod programu"
        className="border bg-muted/30 py-2 font-mono text-xs/6"
      >
        {kod.map((tekst, nr) => {
          const biezaca =
            krok !== null && nr >= krok.linia && nr <= krok.doLinii
          const wciecie = tekst.length - tekst.trimStart().length
          const tresc = tekst.trimStart()
          const fragment =
            biezaca && krok.fragment && nr === krok.linia
              ? ([
                  krok.fragment[0] - wciecie,
                  krok.fragment[1] - wciecie,
                ] as const)
              : null
          const komentarz = tresc.startsWith("//")
          return (
            <li
              key={nr}
              aria-current={biezaca ? "step" : undefined}
              className={cn(
                "flex border-l-2 border-transparent pr-3",
                biezaca && "border-signal bg-signal-soft"
              )}
            >
              <span
                className="w-8 shrink-0 pr-2.5 text-right text-muted-foreground tabular-nums select-none"
                aria-hidden
              >
                {nr + 1}
              </span>
              {/* Długie linie zawijają się z wcięciem wiszącym. */}
              <code
                className={cn(
                  "min-w-0 flex-1 break-words whitespace-pre-wrap",
                  komentarz && "text-muted-foreground"
                )}
                style={{
                  paddingLeft: `${wciecie + 4}ch`,
                  textIndent: "-4ch",
                }}
              >
                {fragment ? (
                  <>
                    {tresc.slice(0, fragment[0])}
                    <mark className="-mx-0.5 bg-signal px-0.5 text-signal-foreground">
                      {tresc.slice(fragment[0], fragment[1])}
                    </mark>
                    {tresc.slice(fragment[1])}
                  </>
                ) : (
                  tresc || " "
                )}
              </code>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
