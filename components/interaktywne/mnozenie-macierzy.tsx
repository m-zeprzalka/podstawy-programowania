"use client"

import * as React from "react"
import {
  ArrowCounterClockwiseIcon,
  CaretLeftIcon,
  CaretRightIcon,
  CheckIcon,
  DiceFiveIcon,
  PauseIcon,
  PlayIcon,
  WarningIcon,
  XIcon,
} from "@phosphor-icons/react"

import { Lab, LabLabel } from "@/components/kurs/lab"
import { Button } from "@/components/ui/button"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { cn } from "@/lib/utils"

import {
  losujMacierz,
  pasuja,
  przebiegMnozenia,
  wNawiasie,
  WYMIARY,
  wZakresie,
  ZAKRES,
  type KrokMnozenia,
  type Macierz,
  type WymiaryId,
} from "./mnozenie-macierzy-dane"

/** Odstęp między krokami w trybie „Odtwórz”. */
const TEMPO_MS = 1100

/** „1 liczbę”, „2 liczby”, „5 liczb”. */
const liczb = (n: number) =>
  `${n} ${n === 1 ? "liczbę" : n >= 2 && n <= 4 ? "liczby" : "liczb"}`

/**
 * Mnożenie macierzy krok po kroku: c[i][j] to wiersz i z a razy kolumna j
 * z b. Schemat Falka (b nad wynikiem, a po lewej) pokazuje, które liczby
 * się mnożą. Obok kod C++ z trzema pętlami (i, j, k), zmienne i ekran.
 * Wymiary do wyboru, w tym jeden niepasujący, który pokazuje, dlaczego
 * mnożenie się nie uda.
 *
 * @example <MnozenieMacierzy />
 * @example <MnozenieMacierzy wymiary="2x2-2x1" />
 */
export function MnozenieMacierzy({
  wymiary = "2x2-2x2",
  tytul = "Mnożenie macierzy: wiersz razy kolumna",
}: {
  /** Wymiary na start, np. "2x3-3x2" (a: 2×3, b: 3×2). */
  wymiary?: WymiaryId
  tytul?: string
}) {
  const startId = WYMIARY.some((w) => w.id === wymiary) ? wymiary : "2x2-2x2"
  const [id, setId] = React.useState<WymiaryId>(startId)
  const opisWymiarow = WYMIARY.find((w) => w.id === id)!
  const [a, setA] = React.useState<Macierz>(opisWymiarow.startA)
  const [b, setB] = React.useState<Macierz>(opisWymiarow.startB)
  // -1 to stan przed pierwszym krokiem.
  const [nr, setNr] = React.useState(-1)
  const [graj, setGraj] = React.useState(false)
  const wymiaryId = React.useId()

  const ok = pasuja(a, b)
  const przebieg = React.useMemo(
    () => (ok ? przebiegMnozenia(a, b) : null),
    [a, b, ok]
  )
  const ostatni = przebieg ? przebieg.kroki.length - 1 : -1
  const odtwarza = graj && nr < ostatni
  const krok: KrokMnozenia | null =
    przebieg && nr >= 0 ? przebieg.kroki[nr] : null
  const poprzedni = przebieg && nr > 0 ? przebieg.kroki[nr - 1] : null

  React.useEffect(() => {
    if (!odtwarza) return
    const t = window.setTimeout(
      () => setNr((k) => Math.min(k + 1, ostatni)),
      nr < 0 ? 400 : TEMPO_MS
    )
    return () => window.clearTimeout(t)
  }, [odtwarza, nr, ostatni])

  const idz = (k: number) => {
    setGraj(false)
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

  const wybierz = (nowe: WymiaryId) => {
    const w = WYMIARY.find((x) => x.id === nowe)!
    setId(nowe)
    setA(w.startA)
    setB(w.startB)
    idz(-1)
  }

  const losuj = () => {
    setA(losujMacierz(a.length, a[0].length))
    setB(losujMacierz(b.length, b[0].length))
    idz(-1)
  }

  /** Zmiana liczby nie cofa kroków: przebieg liczy się od nowa. */
  const zmien =
    (m: Macierz, set: (m: Macierz) => void) =>
    (w: number, k: number, v: number) =>
      set(m.map((r, x) => r.map((y, z) => (x === w && z === k ? v : y))))

  return (
    <Lab
      tytul={tytul}
      opis="Każda liczba wyniku c to wiersz z macierzy a razy kolumna z macierzy b: mnożymy liczby parami i dodajemy iloczyny. Zmień liczby i przejdź przez obliczenia krok po kroku."
      akcje={
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() => wybierz(id)}
          aria-label="Przywróć liczby startowe"
        >
          <ArrowCounterClockwiseIcon />
        </Button>
      }
      stopka="Po co to? Tak gry i programy graficzne obracają, skalują i przesuwają obiekty: każdy punkt modelu mnoży się przez macierz."
    >
      <div className="flex flex-col gap-5">
        {/* Wymiary */}
        <div className="flex flex-col gap-2">
          <LabLabel id={wymiaryId}>
            Wymiary · <span className="normal-case">a · b</span>
          </LabLabel>
          <ToggleGroup
            aria-labelledby={wymiaryId}
            variant="outline"
            spacing={0}
            value={[id]}
            onValueChange={(v) => {
              if (v[0]) wybierz(v[0] as WymiaryId)
            }}
            className="grid w-full grid-cols-2 sm:grid-cols-3"
          >
            {WYMIARY.map((w) => {
              const zle = w.a[1] !== w.b[0]
              return (
                <ToggleGroupItem
                  key={w.id}
                  value={w.id}
                  aria-label={`a: ${w.a[0]} na ${w.a[1]}, b: ${w.b[0]} na ${w.b[1]}${zle ? ", nie pasują" : ""}`}
                  className="w-full gap-1.5 px-2 tabular-nums"
                >
                  {w.a[0]}×{w.a[1]} · {w.b[0]}×{w.b[1]}
                  {zle ? (
                    <XIcon
                      data-icon="inline-end"
                      weight="bold"
                      className="text-destructive group-aria-pressed/toggle:text-primary-foreground"
                    />
                  ) : null}
                </ToggleGroupItem>
              )
            })}
          </ToggleGroup>
        </div>

        <Zasada a={a} b={b} opis={opisWymiarow.opis} />

        <div className="@container">
          <div className="grid items-start gap-5 @xl:grid-cols-[auto_minmax(0,1fr)]">
            {/* Schemat Falka */}
            <div className="flex flex-col gap-2">
              <Schemat
                a={a}
                b={b}
                krok={krok}
                onZmianaA={zmien(a, setA)}
                onZmianaB={zmien(b, setB)}
              />
              <Button
                variant="ghost"
                size="sm"
                onClick={losuj}
                className="w-fit"
              >
                <DiceFiveIcon data-icon="inline-start" />
                Losuj liczby
              </Button>
            </div>

            {/* Sterowanie, opis kroku, rozpisanie */}
            <div className="flex min-w-0 flex-col gap-3">
              {ok ? (
                <>
                  <div className="grid grid-cols-2 gap-2">
                    <Button
                      variant="outline"
                      onClick={() => idz(nr - 1)}
                      disabled={nr < 0}
                    >
                      <CaretLeftIcon data-icon="inline-start" />
                      Wstecz
                    </Button>
                    <Button
                      onClick={() => idz(nr + 1)}
                      disabled={nr >= ostatni}
                    >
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
                      {krok
                        ? `krok ${nr + 1} z ${ostatni + 1}`
                        : "przed startem"}
                    </p>
                    <p
                      aria-live={odtwarza ? "off" : "polite"}
                      className="min-h-16 border-l-2 border-signal pl-3 text-sm/relaxed"
                    >
                      {krok
                        ? krok.opis
                        : "Kliknij „Dalej”, żeby wykonać pierwszą linijkę, lub „Odtwórz”."}
                    </p>
                  </div>
                  <Rozpisanie a={a} b={b} krok={krok} />
                </>
              ) : (
                <NiePasuja a={a} b={b} />
              )}
            </div>
          </div>
        </div>

        {/* Kod, zmienne, ekran */}
        {przebieg ? (
          <div className="@container">
            <div className="grid gap-5 @xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] @xl:grid-rows-[auto_1fr]">
              <div className="flex min-w-0 flex-col gap-2 @xl:col-start-2 @xl:row-start-1">
                <LabLabel>Zmienne</LabLabel>
                <Zmienne krok={krok} poprzedni={poprzedni} />
              </div>

              <div className="flex min-w-0 flex-col gap-2 @xl:col-start-1 @xl:row-span-2 @xl:row-start-1">
                <LabLabel>Kod C++</LabLabel>
                <Kod kod={przebieg.kod} krok={krok} />
              </div>

              <div className="flex min-w-0 flex-col gap-2 @xl:col-start-2 @xl:row-start-2 @xl:self-start">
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
        ) : (
          <p className="border border-dashed px-3 py-2 text-sm text-muted-foreground">
            Kod pojawi się, gdy wymiary będą pasować. Tablica b musi mieć tyle
            wierszy, ile kolumn ma a.
          </p>
        )}
      </div>
    </Lab>
  )
}

/* ---------- zasada wymiarów ---------- */

function Zasada({ a, b, opis }: { a: Macierz; b: Macierz; opis: string }) {
  const ok = pasuja(a, b)
  const kolor = cn("font-semibold", ok ? "text-signal-ink" : "text-destructive")
  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm/relaxed">
        <span className="font-medium">Zasada:</span> liczba kolumn a musi równać
        się liczbie wierszy b. Wynik c ma tyle wierszy co a i tyle kolumn co b.
      </p>
      <p
        className={cn(
          "flex flex-wrap items-center gap-x-3 gap-y-1 border px-3 py-2 font-mono text-sm tabular-nums",
          ok
            ? "border-signal/40 bg-signal-soft"
            : "border-destructive/50 bg-destructive/10"
        )}
      >
        <span>
          a: {a.length}×<span className={kolor}>{a[0].length}</span>
        </span>
        <span>
          b: <span className={kolor}>{b.length}</span>×{b[0].length}
        </span>
        <span className={cn("flex items-center gap-1", kolor)}>
          {ok ? (
            <CheckIcon className="size-4" weight="bold" aria-hidden />
          ) : (
            <XIcon className="size-4" weight="bold" aria-hidden />
          )}
          kolumny a {ok ? "=" : "≠"} wiersze b
        </span>
        <span>
          {ok ? `c: ${a.length}×${b[0].length}` : "c: nie da się policzyć"}
        </span>
      </p>
      <p className="text-sm/relaxed text-muted-foreground">{opis}</p>
    </div>
  )
}

/* ---------- schemat Falka ---------- */

/** Rozmiar kratki macierzy (mniejsza na wąskim ekranie). */
const KRATKA = "size-9 sm:size-10"
const SZEROKOSC_KRATKI = "w-9 sm:w-10"
const WYSOKOSC_KRATKI = "h-9 sm:h-10"

function Schemat({
  a,
  b,
  krok,
  onZmianaA,
  onZmianaB,
}: {
  a: Macierz
  b: Macierz
  krok: KrokMnozenia | null
  onZmianaA: (w: number, k: number, v: number) => void
  onZmianaB: (w: number, k: number, v: number) => void
}) {
  const ok = pasuja(a, b)
  const liczy = krok && krok.rodzaj !== "wypisz"
  const i = liczy ? krok.i : null
  const j = liczy ? krok.j : null
  const k = krok?.rodzaj === "dodaj" ? krok.k : null

  const tlo = (wLinii: boolean, para: boolean) =>
    para
      ? "bg-signal text-signal-foreground font-semibold"
      : wLinii
        ? "bg-signal-soft"
        : "bg-card"

  return (
    <figure className="flex flex-col gap-2">
      <div className="grid w-fit grid-cols-[auto_auto] gap-x-3 gap-y-2">
        <div className="flex items-end justify-end p-1 font-mono text-xs text-muted-foreground">
          <span>a · b = c</span>
        </div>
        <Siatka
          nazwa="b"
          wiersze={b.length}
          kolumny={b[0].length}
          indeksW="k"
          indeksK="j"
        >
          {(w, kol) => (
            <PoleKomorki
              nazwa={`b[${w}][${kol}]`}
              wartosc={b[w][kol]}
              onZmiana={(v) => onZmianaB(w, kol, v)}
              className={tlo(kol === j, kol === j && w === k)}
            />
          )}
        </Siatka>
        <Siatka
          nazwa="a"
          wiersze={a.length}
          kolumny={a[0].length}
          indeksW="i"
          indeksK="k"
        >
          {(w, kol) => (
            <PoleKomorki
              nazwa={`a[${w}][${kol}]`}
              wartosc={a[w][kol]}
              onZmiana={(v) => onZmianaA(w, kol, v)}
              className={tlo(w === i, w === i && kol === k)}
            />
          )}
        </Siatka>
        {ok ? (
          <Siatka
            nazwa="c"
            wiersze={a.length}
            kolumny={b[0].length}
            indeksW="i"
            indeksK="j"
          >
            {(w, kol) => {
              const v = krok?.c[w][kol] ?? null
              const biezaca = w === i && kol === j
              const swieza = biezaca && krok?.rodzaj === "zapisz"
              return (
                <span
                  className={cn(
                    KRATKA,
                    "flex items-center justify-center font-mono text-sm tabular-nums",
                    biezaca
                      ? "bg-amber-soft outline-2 -outline-offset-2 outline-amber"
                      : w === i || kol === j
                        ? "bg-muted/60"
                        : "bg-card",
                    v === null && "text-muted-foreground"
                  )}
                >
                  <span className="sr-only">
                    {`c[${w}][${kol}] = ${v ?? "jeszcze nie policzone"}`}
                  </span>
                  {v !== null ? (
                    <span
                      aria-hidden
                      key={swieza ? `nowa-${w}-${kol}` : "stara"}
                      className={cn(
                        "font-semibold",
                        swieza &&
                          "text-amber-ink motion-safe:animate-in motion-safe:duration-300 motion-safe:zoom-in-50 motion-safe:fade-in"
                      )}
                    >
                      {v}
                    </span>
                  ) : biezaca ? (
                    <span aria-hidden className="text-xs text-amber-ink">
                      {krok?.suma}
                    </span>
                  ) : (
                    <span aria-hidden>?</span>
                  )}
                </span>
              )
            }}
          </Siatka>
        ) : (
          <div className="flex flex-col items-center justify-center gap-1 border border-dashed border-destructive/60 p-3 text-center font-mono text-xs text-destructive">
            <XIcon className="size-5" weight="bold" aria-hidden />c nie istnieje
          </div>
        )}
      </div>
      <figcaption className="max-w-[20rem] text-xs/relaxed text-muted-foreground">
        a: wiersz i, kolumna k · b: wiersz k, kolumna j · c: wiersz i, kolumna
        j. Liczby w a i b można zmieniać (od {ZAKRES.min} do {ZAKRES.max}).
      </figcaption>
    </figure>
  )
}

/** Macierz z numerami wierszy i kolumn; nazwa w lewym górnym rogu. */
function Siatka({
  nazwa,
  wiersze,
  kolumny,
  indeksW,
  indeksK,
  children,
}: {
  nazwa: string
  wiersze: number
  kolumny: number
  indeksW: string
  indeksK: string
  children: (w: number, k: number) => React.ReactNode
}) {
  return (
    <div
      role="group"
      aria-label={`Macierz ${nazwa}: ${wiersze} na ${kolumny}`}
      className="grid w-fit grid-cols-[1.25rem_auto] gap-1"
    >
      <span
        className="self-end text-center font-mono text-sm font-semibold"
        aria-hidden
      >
        {nazwa}
      </span>
      <div
        aria-hidden
        className="grid gap-px font-mono text-[0.625rem] text-muted-foreground"
        style={{ gridTemplateColumns: `repeat(${kolumny}, auto)` }}
      >
        {Array.from({ length: kolumny }, (_, k) => (
          <span
            key={k}
            className={cn("text-center", SZEROKOSC_KRATKI)}
            title={`${indeksK} = ${k}`}
          >
            {k}
          </span>
        ))}
      </div>
      <div
        aria-hidden
        className="grid gap-px py-px font-mono text-[0.625rem] text-muted-foreground"
        style={{ gridTemplateRows: `repeat(${wiersze}, auto)` }}
      >
        {Array.from({ length: wiersze }, (_, w) => (
          <span
            key={w}
            className={cn("flex items-center justify-center", WYSOKOSC_KRATKI)}
            title={`${indeksW} = ${w}`}
          >
            {w}
          </span>
        ))}
      </div>
      <div
        className="grid gap-px border bg-border"
        style={{ gridTemplateColumns: `repeat(${kolumny}, auto)` }}
      >
        {Array.from({ length: wiersze }, (_, w) =>
          Array.from({ length: kolumny }, (_, k) => (
            <React.Fragment key={`${w}-${k}`}>{children(w, k)}</React.Fragment>
          ))
        )}
      </div>
    </div>
  )
}

/** Edytowalna kratka macierzy: liczba całkowita od -9 do 9. */
function PoleKomorki({
  nazwa,
  wartosc,
  onZmiana,
  className,
}: {
  nazwa: string
  wartosc: number
  onZmiana: (v: number) => void
  className?: string
}) {
  const [szkic, setSzkic] = React.useState<string | null>(null)
  const poprawna = (t: string) => {
    const n = Number(t)
    return (
      t.trim() !== "" &&
      Number.isInteger(n) &&
      n >= ZAKRES.min &&
      n <= ZAKRES.max
    )
  }
  const bledny = szkic !== null && !poprawna(szkic)
  return (
    <input
      type="number"
      min={ZAKRES.min}
      max={ZAKRES.max}
      step={1}
      aria-label={nazwa}
      aria-invalid={bledny || undefined}
      value={szkic ?? String(wartosc)}
      onChange={(e) => {
        const t = e.target.value
        setSzkic(t)
        if (poprawna(t)) onZmiana(wZakresie(Number(t)))
      }}
      onBlur={() => setSzkic(null)}
      onFocus={(e) => e.currentTarget.select()}
      className={cn(
        KRATKA,
        "min-w-0 [appearance:textfield] text-center font-mono text-sm tabular-nums outline-none motion-safe:transition-colors [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none",
        "focus-visible:relative focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
        bledny && "text-destructive ring-2 ring-destructive ring-inset",
        className
      )}
    />
  )
}

/* ---------- rozpisanie sumy ---------- */

function Rozpisanie({
  a,
  b,
  krok,
}: {
  a: Macierz
  b: Macierz
  krok: KrokMnozenia | null
}) {
  const K = a[0].length
  const liczy = krok && krok.rodzaj !== "wypisz"

  if (!liczy) {
    return (
      <div className="flex flex-col gap-1.5 border bg-muted/30 px-3 py-2.5">
        <LabLabel>Wzór</LabLabel>
        <p className="flex flex-wrap gap-x-1.5 font-mono text-sm">
          <span>c[i][j] =</span>
          {Array.from({ length: K }, (_, k) => (
            <span key={k} className="whitespace-nowrap">
              a[i][{k}]·b[{k}][j]{k < K - 1 ? " +" : ""}
            </span>
          ))}
        </p>
        <p className="text-xs/relaxed text-muted-foreground">
          {krok
            ? "Wszystkie liczby c są policzone."
            : `Wiersz a i kolumna b mają po ${liczb(K)}. Mnożymy je parami: pierwszą z pierwszą, drugą z drugą…`}
        </p>
      </div>
    )
  }

  const { i, j } = krok as { i: number; j: number }
  // Ile składników sumy jest już dodanych.
  const gotowe =
    krok.rodzaj === "zeruj" ? 0 : krok.rodzaj === "zapisz" ? K : krok.k! + 1
  const iloczyny = Array.from({ length: K }, (_, k) => a[i][k] * b[k][j])
  const styl = (k: number) =>
    krok.rodzaj === "dodaj" && k === krok.k
      ? "bg-signal px-0.5 text-signal-foreground"
      : k < gotowe
        ? "text-signal-ink"
        : "text-muted-foreground"

  return (
    <div className="flex flex-col gap-1.5 border bg-muted/30 px-3 py-2.5 font-mono text-sm">
      <LabLabel>
        Liczymy{" "}
        <span className="normal-case">
          c[{i}][{j}]
        </span>
      </LabLabel>
      <p className="flex flex-wrap gap-x-1.5">
        <span>
          c[{i}][{j}] =
        </span>
        {iloczyny.map((_, k) => (
          <span key={k} className="whitespace-nowrap">
            <span className={styl(k)}>
              a[{i}][{k}]·b[{k}][{j}]
            </span>
            {k < K - 1 ? " +" : ""}
          </span>
        ))}
      </p>
      <p className="flex flex-wrap gap-x-1.5 tabular-nums">
        <span>=</span>
        {iloczyny.map((_, k) => (
          <span key={k} className="whitespace-nowrap">
            <span className={styl(k)}>
              {a[i][k]}·{wNawiasie(b[k][j])}
            </span>
            {k < K - 1 ? " +" : ""}
          </span>
        ))}
      </p>
      <p className="flex flex-wrap gap-x-1.5 tabular-nums">
        <span>=</span>
        {iloczyny.map((p, k) => (
          <span key={k} className="whitespace-nowrap">
            <span className={styl(k)}>{k < gotowe ? wNawiasie(p) : "?"}</span>
            {k < K - 1 ? " +" : ""}
          </span>
        ))}
        {gotowe === K ? (
          <span className="font-semibold text-amber-ink">= {krok.suma}</span>
        ) : null}
      </p>
      <p className="font-sans text-xs/relaxed text-muted-foreground">
        {gotowe === K
          ? krok.rodzaj === "zapisz"
            ? `Wpisane: c[${i}][${j}] = ${krok.suma}.`
            : `Wszystkie iloczyny dodane. Teraz suma trafi do c[${i}][${j}].`
          : `suma = ${krok.suma}, dodane ${gotowe} z ${K} iloczynów.`}
      </p>
    </div>
  )
}

/* ---------- niepasujące wymiary ---------- */

function NiePasuja({ a, b }: { a: Macierz; b: Macierz }) {
  const K = a[0].length
  const WB = b.length
  return (
    <div
      aria-live="polite"
      className="flex flex-col gap-2 border border-destructive/60 bg-destructive/10 px-3 py-2.5 text-sm/relaxed"
    >
      <p className="flex items-center gap-2 font-medium">
        <WarningIcon
          className="size-4 shrink-0 text-destructive"
          weight="fill"
          aria-hidden
        />
        Tych macierzy nie da się pomnożyć.
      </p>
      <p>
        Wiersz a ma {liczb(K)}, a kolumna b ma {liczb(WB)}. Każda liczba z
        wiersza potrzebuje pary z kolumny:
      </p>
      <p className="flex flex-wrap gap-x-1.5 font-mono">
        <span>c[0][0] =</span>
        {Array.from({ length: Math.max(K, WB) }, (_, k) => {
          const brakA = k >= K
          const brakB = k >= WB
          return (
            <span key={k} className="whitespace-nowrap">
              <span className={cn(brakA && "text-destructive line-through")}>
                a[0][{k}]
              </span>
              ·
              <span className={cn(brakB && "text-destructive line-through")}>
                b[{k}][0]
              </span>
              {k < Math.max(K, WB) - 1 ? " +" : ""}
            </span>
          )
        })}
      </p>
      <p>
        {K > WB
          ? `b[${WB}][0] nie istnieje, bo b ma tylko wiersze od 0 do ${WB - 1}. Dla a[0][${WB}] zabrakło pary.`
          : `a[0][${K}] nie istnieje, bo a ma tylko kolumny od 0 do ${K - 1}. Dla b[${K}][0] zabrakło pary.`}
      </p>
    </div>
  )
}

/* ---------- zmienne i kod ---------- */

function Zmienne({
  krok,
  poprzedni,
}: {
  krok: KrokMnozenia | null
  poprzedni: KrokMnozenia | null
}) {
  const nazwy = ["i", "j", "k", "suma"] as const
  return (
    <dl className="grid grid-cols-4 gap-px border bg-border">
      {nazwy.map((n) => {
        const v = krok?.[n] ?? null
        const zmiana = v !== null && v !== (poprzedni?.[n] ?? null)
        return (
          <div
            key={n}
            className="flex min-w-0 flex-col gap-0.5 bg-card px-2.5 py-2"
          >
            <dt className="font-mono text-xs text-muted-foreground">{n}</dt>
            <dd
              className={cn(
                "font-mono text-base tabular-nums",
                v === null && "text-muted-foreground/60",
                zmiana && "font-semibold text-signal-ink"
              )}
            >
              {v ?? "—"}
            </dd>
          </div>
        )
      })}
    </dl>
  )
}

function Kod({ kod, krok }: { kod: string[]; krok: KrokMnozenia | null }) {
  return (
    <ol
      aria-label="Kod programu"
      className="border bg-muted/30 py-2 font-mono text-xs/5"
    >
      {kod.map((tekst, nr) => {
        const stan =
          krok && nr >= krok.linia && nr <= krok.doLinii
            ? "teraz"
            : krok?.kontekst.includes(nr)
              ? "petla"
              : "zwykla"
        const wciecie = tekst.length - tekst.trimStart().length
        const tresc = tekst.trimStart()
        return (
          <li
            key={nr}
            aria-current={stan === "teraz" ? "step" : undefined}
            className={cn(
              "flex border-l-2 border-transparent pr-3",
              stan === "teraz" &&
                "border-signal bg-signal font-medium text-signal-foreground",
              stan === "petla" && "border-signal bg-signal-soft"
            )}
          >
            <span
              className={cn(
                "w-8 shrink-0 pr-2.5 text-right tabular-nums select-none",
                stan === "teraz"
                  ? "text-signal-foreground/80"
                  : "text-muted-foreground"
              )}
              aria-hidden
            >
              {nr + 1}
            </span>
            <code
              className={cn(
                "min-w-0 flex-1 break-words whitespace-pre-wrap",
                tresc.startsWith("//") &&
                  stan !== "teraz" &&
                  "text-muted-foreground"
              )}
              style={{ paddingLeft: `${wciecie + 4}ch`, textIndent: "-4ch" }}
            >
              {tresc || " "}
            </code>
          </li>
        )
      })}
    </ol>
  )
}
