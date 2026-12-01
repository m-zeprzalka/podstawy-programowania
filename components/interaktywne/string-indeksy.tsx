"use client"

import * as React from "react"
import {
  ArrowCounterClockwiseIcon,
  CheckIcon,
  WarningIcon,
  XIcon,
} from "@phosphor-icons/react"

import { Lab, LabLabel } from "@/components/kurs/lab"
import { Button } from "@/components/ui/button"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { cn } from "@/lib/utils"

import {
  bajty,
  kodProgramu,
  kodSklejania,
  kodZeZnakiem,
  literal,
  MAKS_BAJTOW,
  przytnij,
  PRZYKLADY,
  PULAPKA,
  rozbierz,
  TYTUL,
  uruchom,
  wynikSklejania,
  znakCpp,
  type ZnakNapisu,
} from "./string-indeksy-dane"

const dekoder = new TextDecoder()

/** Bajty z ekranu jako tekst: samotny bajt litery to �, a '\0' nie widać. */
const naEkran = (b: number[]) =>
  dekoder.decode(new Uint8Array(b)).replace(/\0/g, "")

/**
 * Napis `string` jako rząd szuflad: znak, indeks od 0 i kod bajtu.
 * Odczyty `length()`, `[0]`, `at(i)` i ostatniego znaku, szuflada za
 * ostatnią (`at()` zgłasza błąd, `[]` daje '\0'), polskie litery jako
 * dwa bajty UTF-8 oraz sklejanie napisów operatorem +.
 *
 * @example <StringIndeksy napis="Żmija" />
 */
export function StringIndeksy({
  napis = "Smok",
  sklejanie = true,
  tytul = "Napis: szuflady ze znakami",
}: {
  /** Napis na start (do 16 bajtów, polska litera to 2 bajty). */
  napis?: string
  /** Czy pokazać sekcję o sklejaniu napisów operatorem +. */
  sklejanie?: boolean
  tytul?: string
}) {
  const start = przytnij(napis)
  const startI = (s: string) => (bajty(s).length > 1 ? 1 : 0)
  const [tekst, setTekst] = React.useState(start)
  const [wybrana, setWybrana] = React.useState(() => startI(start))
  const [tytulNapisu, setTytulNapisu] = React.useState(TYTUL)
  const idPola = React.useId()
  const idOpisu = React.useId()
  const idPrzykladow = React.useId()

  const b = bajty(tekst)
  const n = b.length
  // Wybrana szuflada nie może uciec za „ducha” po skróceniu napisu.
  const i = Math.min(wybrana, n)

  const zmienTekst = (v: string) => setTekst(przytnij(v))
  const reset = () => {
    setTekst(start)
    setWybrana(startI(start))
    setTytulNapisu(TYTUL)
  }

  const znaki = rozbierz(tekst)
  const wielobajtowe = znaki.filter((z) => z.szuflady.length > 1)
  const przyklad = PRZYKLADY.find((p) => p === tekst)

  return (
    <Lab
      tytul={tytul}
      opis="Napis string to rząd szuflad ze znakami, jak tablica. Wpisz imię i kliknij szufladę, żeby odczytać znak."
      akcje={
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={reset}
          aria-label="Przywróć przykład"
        >
          <ArrowCounterClockwiseIcon />
        </Button>
      }
      stopka="Szuflady numerujemy od 0, więc ostatnia ma indeks length() - 1. W każdej leży jeden bajt (char)."
    >
      <div className="flex flex-col gap-6">
        {/* Napis */}
        <div className="flex flex-col gap-3">
          <Field>
            <FieldLabel htmlFor={idPola}>
              Napis <code className="font-mono text-xs">imie</code>
            </FieldLabel>
            <Input
              id={idPola}
              value={tekst}
              onChange={(e) => zmienTekst(e.target.value)}
              autoComplete="off"
              spellCheck={false}
              aria-describedby={idOpisu}
              className="h-10 font-mono text-base md:text-sm"
            />
            <FieldDescription id={idOpisu}>
              Do {MAKS_BAJTOW} bajtów. Spróbuj też spacji i polskiej litery.
            </FieldDescription>
          </Field>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <LabLabel id={idPrzykladow}>Przykłady</LabLabel>
            <ToggleGroup
              aria-labelledby={idPrzykladow}
              variant="outline"
              spacing={0}
              value={przyklad ? [przyklad] : []}
              onValueChange={(v) => {
                if (v[0]) zmienTekst(v[0] as string)
              }}
            >
              {PRZYKLADY.map((p) => (
                <ToggleGroupItem key={p} value={p} className="px-3">
                  {p}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </div>
        </div>

        {/* Szuflady */}
        <div className="flex flex-col gap-2">
          <LabLabel>
            Szuflady · <span className="normal-case">imie.length() = {n}</span>
          </LabLabel>
          <Szuflady znaki={znaki} n={n} wybrana={i} onWybierz={setWybrana} />
          <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
            <span>W szufladzie: znak i kod bajtu. Pod spodem: indeks.</span>
            <span className="flex items-center gap-1.5">
              <span
                className="inline-block h-3 w-4 border border-dashed border-muted-foreground/60"
                aria-hidden
              />
              za ostatnią
            </span>
          </p>
        </div>

        {/* Odczyty */}
        <div className="flex flex-col gap-3">
          <dl className="grid grid-cols-2 gap-px border bg-border sm:grid-cols-4">
            <Odczyt
              kod="imie.length()"
              wartosc={n}
              opis="size() daje to samo"
              akcent
            />
            <Odczyt
              kod="imie[0]"
              wartosc={n > 0 ? <ZnakBajtu kod={b[0]} /> : "'\\0'"}
              opis={n > 0 ? "pierwsza szuflada" : "pusty napis"}
            />
            <Odczyt
              kod={`imie.at(${i})`}
              wartosc={i < n ? <ZnakBajtu kod={b[i]} /> : "błąd!"}
              opis={i < n ? "kliknięta szuflada" : "out_of_range"}
              blad={i >= n}
            />
            <Odczyt
              kod="imie[imie.length() - 1]"
              wartosc={n > 0 ? <ZnakBajtu kod={b[n - 1]} /> : "—"}
              opis={n > 0 ? `czyli imie[${n - 1}]` : "brak znaków"}
            />
          </dl>
          <OpisSzuflady znaki={znaki} n={n} i={i} />
        </div>

        {wielobajtowe.length > 0 ? (
          <PolskieLitery tekst={tekst} znak={wielobajtowe[0]} />
        ) : null}

        {/* Program */}
        <Program napis={tekst} i={i} />

        {sklejanie ? (
          <Sklejanie
            imie={tekst}
            onImie={zmienTekst}
            tytul={tytulNapisu}
            onTytul={(v) => setTytulNapisu(przytnij(v))}
          />
        ) : null}
      </div>
    </Lab>
  )
}

/* ---------- szuflady ---------- */

function Szuflady({
  znaki,
  n,
  wybrana,
  onWybierz,
}: {
  znaki: ZnakNapisu[]
  n: number
  wybrana: number
  onWybierz: (i: number) => void
}) {
  const refy = React.useRef<(HTMLButtonElement | null)[]>([])

  const przejdz = (k: number) => {
    const cel = Math.max(0, Math.min(n, k))
    onWybierz(cel)
    refy.current[cel]?.focus()
  }

  const onKeyDown = (e: React.KeyboardEvent) => {
    const ruchy: Record<string, number> = {
      ArrowLeft: wybrana - 1,
      ArrowRight: wybrana + 1,
      Home: 0,
      End: n,
    }
    if (e.key in ruchy) {
      e.preventDefault()
      przejdz(ruchy[e.key])
    }
  }

  const przycisk = (
    k: number,
    kod: number | null,
    opis: string,
    glif: React.ReactNode,
    pozycja: "sam" | "pierwszy" | "srodek" | "ostatni"
  ) => {
    const duch = k === n
    const aktywna = wybrana === k
    const wGrupie = pozycja !== "sam"
    return (
      <button
        key={k}
        ref={(el) => {
          refy.current[k] = el
        }}
        type="button"
        tabIndex={k === wybrana ? 0 : -1}
        aria-pressed={aktywna}
        aria-label={opis}
        onClick={() => onWybierz(k)}
        onFocus={() => onWybierz(k)}
        className="group flex w-9 min-w-0 flex-col items-stretch gap-1 outline-none sm:w-10"
      >
        <span
          className={cn(
            "relative flex h-14 flex-col items-center justify-between py-1.5 font-mono motion-safe:transition-colors",
            "group-focus-visible:z-10 group-focus-visible:outline-2 group-focus-visible:outline-offset-2 group-focus-visible:outline-ring",
            duch
              ? aktywna
                ? "border-2 border-dashed border-destructive bg-destructive/10 text-destructive"
                : "border-2 border-dashed border-input text-muted-foreground/70 group-hover:border-foreground/40"
              : wGrupie
                ? cn(
                    "border-y-2 border-amber",
                    pozycja === "pierwszy" && "border-l-2",
                    pozycja === "ostatni" && "border-r-2",
                    aktywna
                      ? "bg-amber/25 ring-2 ring-amber-ink ring-inset"
                      : "bg-amber-soft"
                  )
                : aktywna
                  ? "border-2 border-signal bg-signal-soft"
                  : "border-2 border-border bg-muted/40 group-hover:border-foreground/40"
          )}
        >
          {/* przegródka między bajtami jednej litery */}
          {pozycja === "srodek" || pozycja === "ostatni" ? (
            <span
              className="absolute inset-y-1.5 left-0 border-l border-dashed border-amber"
              aria-hidden
            />
          ) : null}
          <span
            className="flex h-6 items-center text-lg leading-none font-semibold"
            aria-hidden
          >
            {glif}
          </span>
          <span
            className={cn(
              "text-[0.6875rem] leading-none tabular-nums",
              duch ? "" : wGrupie ? "text-amber-ink" : "text-muted-foreground"
            )}
            aria-hidden
          >
            {kod ?? ""}
          </span>
        </span>
        <span
          className={cn(
            "text-center font-mono text-xs tabular-nums",
            aktywna
              ? duch
                ? "font-semibold text-destructive"
                : "font-semibold text-foreground"
              : duch
                ? "text-muted-foreground/70"
                : "text-muted-foreground"
          )}
          aria-hidden
        >
          {k}
        </span>
      </button>
    )
  }

  return (
    <div
      role="group"
      aria-label={`Napis imie: ${n} szuflad i jedna za ostatnią. Strzałki w lewo i w prawo przechodzą między szufladami.`}
      onKeyDown={onKeyDown}
      className="flex flex-wrap gap-x-1 gap-y-3"
    >
      {znaki.map((z) => {
        const ile = z.szuflady.length
        if (ile === 1) {
          const s = z.szuflady[0]
          return przycisk(
            s.indeks,
            s.kod,
            `imie[${s.indeks}] = ${opisZnaku(s.kod)}, kod ${s.kod}`,
            z.znak === " " ? (
              <span className="text-muted-foreground">␣</span>
            ) : (
              z.znak
            ),
            "sam"
          )
        }
        // Litera z kilku bajtów: połączone szuflady, znak nad wszystkimi.
        return (
          <div key={z.szuflady[0].indeks} className="relative flex">
            {z.szuflady.map((s, j) =>
              przycisk(
                s.indeks,
                s.kod,
                `imie[${s.indeks}]: bajt ${s.kod}, ${j + 1}. z ${ile} bajtów litery ${z.znak}`,
                null,
                j === 0 ? "pierwszy" : j === ile - 1 ? "ostatni" : "srodek"
              )
            )}
            <span
              className="pointer-events-none absolute inset-x-0 top-1.5 flex h-6 items-center justify-center font-mono text-lg leading-none font-semibold text-amber-ink"
              aria-hidden
            >
              {z.znak}
            </span>
          </div>
        )
      })}
      {przycisk(
        n,
        0,
        `imie[${n}]: za ostatnim znakiem`,
        <span className="text-xs font-normal">\0</span>,
        "sam"
      )}
    </div>
  )
}

/** Bajt do czytnika ekranu: „S”, „spacja”, „bajt 197”. */
function opisZnaku(kod: number) {
  if (kod === 32) return "spacja"
  return znakCpp(kod) ?? `bajt ${kod}`
}

/** Wartość char: 'S' albo „bajt 197” dla kawałka polskiej litery. */
function ZnakBajtu({ kod }: { kod: number }) {
  const znak = znakCpp(kod)
  if (znak) return <>{znak}</>
  return (
    <span className="text-amber-ink">
      <span className="font-sans text-sm font-normal">bajt </span>
      {kod}
    </span>
  )
}

/* ---------- odczyty ---------- */

function Odczyt({
  kod,
  wartosc,
  opis,
  akcent = false,
  blad = false,
}: {
  kod: string
  wartosc: React.ReactNode
  opis: string
  akcent?: boolean
  blad?: boolean
}) {
  return (
    <div
      className={cn(
        "flex min-w-0 flex-col gap-1 bg-card p-3",
        blad && "bg-destructive/10"
      )}
    >
      <dt className="min-h-[2lh] font-mono text-[0.6875rem] font-medium break-words text-muted-foreground">
        {kod}
      </dt>
      <dd
        className={cn(
          "truncate font-mono text-xl font-medium whitespace-pre tabular-nums md:text-2xl",
          akcent && "text-signal-ink",
          blad && "text-destructive"
        )}
      >
        {wartosc}
      </dd>
      <dd
        className={cn(
          "truncate text-xs text-muted-foreground",
          blad && "font-mono text-destructive"
        )}
      >
        {opis}
      </dd>
    </div>
  )
}

/** Jedno, dwa zdania o wybranej szufladzie. */
function OpisSzuflady({
  znaki,
  n,
  i,
}: {
  znaki: ZnakNapisu[]
  n: number
  i: number
}) {
  let tresc: React.ReactNode
  if (i >= n) {
    tresc = (
      <>
        <Kod>imie.at({i})</Kod> sprawdza indeks. Szuflady {i} nie ma, więc
        zgłasza błąd <Kod>out_of_range</Kod> i program się kończy.{" "}
        <Kod>imie[{i}]</Kod> nie sprawdza i daje znak <Kod>{"'\\0'"}</Kod> (kod
        0), którego nie widać.
      </>
    )
  } else {
    const z = znaki.find((x) => x.szuflady.some((s) => s.indeks === i))!
    if (z.szuflady.length > 1) {
      const nr = z.szuflady.findIndex((s) => s.indeks === i) + 1
      tresc = (
        <>
          Szuflada {i} to {nr}. z {z.szuflady.length} bajtów litery „{z.znak}”.
          Sam bajt nie jest literą, więc na ekranie pojawi się znak �.
        </>
      )
    } else {
      const znak = znakCpp(z.szuflady[0].kod)
      const gdzie =
        i === 0
          ? "Pierwszy znak ma indeks 0, nie 1."
          : i === n - 1
            ? `To ostatni znak: indeks length() - 1, czyli ${n - 1}.`
            : `To ${i + 1}. znak od lewej, bo liczymy od 0.`
      tresc = (
        <>
          <Kod>imie[{i}]</Kod> i <Kod>imie.at({i})</Kod> dają to samo:{" "}
          <Kod>{znak}</Kod>. {gdzie}
        </>
      )
    }
  }
  return (
    <p
      aria-live="polite"
      className={cn(
        "min-h-12 border-l-2 pl-3 text-sm/relaxed",
        i >= n ? "border-destructive" : "border-signal"
      )}
    >
      {tresc}
    </p>
  )
}

function Kod({ children }: { children: React.ReactNode }) {
  return (
    <code className="bg-muted px-1 py-0.5 font-mono text-[0.8125rem]">
      {children}
    </code>
  )
}

/* ---------- polskie litery ---------- */

function PolskieLitery({ tekst, znak }: { tekst: string; znak: ZnakNapisu }) {
  const liter = Array.from(tekst).length
  const kody = znak.szuflady.map((s) => s.kod)
  const ile = kody.length
  return (
    <div className="flex flex-col gap-1.5 border-l-2 border-amber bg-amber-soft px-3 py-2.5 text-sm/relaxed">
      <p>
        W UTF-8 litera „{znak.znak}” zajmuje {ile} szuflady (bajty{" "}
        {kody.join(" i ")}). Dlatego{" "}
        <code className="font-mono text-[0.8125rem]">
          {literal(tekst)}.length()
        </code>{" "}
        zwraca {bajty(tekst).length}, a nie {liter}.
      </p>
      <p className="font-medium">
        Rada: w zadaniach z liczeniem znaków używaj liter bez polskich znaków.
      </p>
      <p className="text-xs/relaxed text-muted-foreground">
        Kody od 128 w górę to bajty liczone od 0 do 255. W programie{" "}
        <code className="font-mono">(int)imie[{znak.szuflady[0].indeks}]</code>{" "}
        wypisze {kodZeZnakiem(kody[0])}, bo char mieści liczby od -128 do 127.
      </p>
    </div>
  )
}

/* ---------- program ---------- */

function Program({ napis, i }: { napis: string; i: number }) {
  const kod = kodProgramu(napis, i)
  const { wyjscie, blad } = uruchom(napis, i)
  const linieWyjscia = naEkran(wyjscie).split("\n").slice(0, -1)
  const liniaAt = kod.findIndex((l) => l.includes("imie.at("))

  return (
    <div className="@container">
      <div className="grid gap-5 @xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <div className="flex min-w-0 flex-col gap-2">
          <LabLabel>Program</LabLabel>
          <KodProgramu
            kod={kod}
            wyroznij={liniaAt}
            blad={blad !== null}
            pominOd={blad !== null ? liniaAt + 1 : undefined}
          />
        </div>
        <div className="flex min-w-0 flex-col gap-2">
          <LabLabel>Ekran</LabLabel>
          <div
            role="log"
            aria-label="Wyjście programu"
            className="min-h-16 bg-konsola px-3 py-2 font-mono text-[0.8125rem]/6 break-words whitespace-pre-wrap text-konsola-tekst"
          >
            {linieWyjscia.map((l, k) => (
              <div key={k}>{l || " "}</div>
            ))}
            {blad ? (
              <div className="mt-1 text-xs/5 text-konsola-blad">{blad}</div>
            ) : null}
          </div>
          {blad ? (
            <p className="text-xs/relaxed text-muted-foreground">
              Błąd pojawia się dopiero w czasie działania. Ostatnia linijka już
              się nie wykonuje.
            </p>
          ) : linieWyjscia.some((l) => l.includes("�")) ? (
            <p className="text-xs/relaxed text-muted-foreground">
              Znak � to pół polskiej litery: jeden bajt sam nie tworzy znaku.
            </p>
          ) : null}
        </div>
      </div>
    </div>
  )
}

/** Kod programu z wyróżnioną linijką; linijki po błędzie są wyszarzone. */
function KodProgramu({
  kod,
  wyroznij,
  blad = false,
  pominOd,
}: {
  kod: readonly string[]
  wyroznij?: number
  blad?: boolean
  pominOd?: number
}) {
  return (
    <ol
      aria-label="Kod programu"
      className="border bg-muted/30 py-2 font-mono text-xs/6"
    >
      {kod.map((tekst, nr) => {
        const wciecie = tekst.length - tekst.trimStart().length
        const biezaca = nr === wyroznij
        const pominieta =
          pominOd !== undefined && nr >= pominOd && nr < kod.length - 1
        return (
          <li
            key={nr}
            className={cn(
              "flex border-l-2 border-transparent pr-3",
              biezaca &&
                (blad
                  ? "border-destructive bg-destructive/10"
                  : "border-signal bg-signal-soft"),
              pominieta && "text-muted-foreground/60"
            )}
          >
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
              {tekst.trimStart() || " "}
            </code>
          </li>
        )
      })}
    </ol>
  )
}

/* ---------- sklejanie ---------- */

function Sklejanie({
  imie,
  onImie,
  tytul,
  onTytul,
}: {
  imie: string
  onImie: (v: string) => void
  tytul: string
  onTytul: (v: string) => void
}) {
  const id = React.useId()
  const kod = kodSklejania(imie, tytul)
  const wynik = wynikSklejania(imie, tytul).split("\n")

  return (
    <div className="flex flex-col gap-4 border-t pt-6">
      <div className="flex flex-col gap-1">
        <LabLabel>Sklejanie napisów: +</LabLabel>
        <p className="text-sm/relaxed text-muted-foreground">
          Operator + skleja napisy w jeden dłuższy. Spację trzeba dokleić
          samodzielnie.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field>
          <FieldLabel htmlFor={`${id}-imie`}>
            <code className="font-mono text-xs">imie</code>
          </FieldLabel>
          <Input
            id={`${id}-imie`}
            value={imie}
            onChange={(e) => onImie(e.target.value)}
            autoComplete="off"
            spellCheck={false}
            className="h-10 font-mono text-base md:text-sm"
          />
        </Field>
        <Field>
          <FieldLabel htmlFor={`${id}-tytul`}>
            <code className="font-mono text-xs">tytul</code>
          </FieldLabel>
          <Input
            id={`${id}-tytul`}
            value={tytul}
            onChange={(e) => onTytul(e.target.value)}
            autoComplete="off"
            spellCheck={false}
            className="h-10 font-mono text-base md:text-sm"
          />
        </Field>
      </div>

      <div className="@container">
        <div className="grid gap-5 @xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
          <div className="flex min-w-0 flex-col gap-2">
            <LabLabel>Program</LabLabel>
            <KodProgramu
              kod={kod}
              wyroznij={kod.findIndex((l) => l.includes("pelne = "))}
            />
          </div>
          <div className="flex min-w-0 flex-col gap-2">
            <LabLabel>Ekran</LabLabel>
            <div
              role="log"
              aria-label="Wyjście programu ze sklejaniem"
              className="min-h-16 bg-konsola px-3 py-2 font-mono text-[0.8125rem]/6 break-words whitespace-pre-wrap text-konsola-tekst"
            >
              <div>{wynik[0] || " "}</div>
              <div>{wynik[1]}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Pułapka: dwa literały */}
      <div className="flex flex-col gap-3">
        <LabLabel>Pułapka: dwa teksty w cudzysłowie</LabLabel>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="flex min-w-0 flex-col border border-destructive/50">
            <p className="flex items-center gap-1.5 border-b border-destructive/30 bg-destructive/10 px-3 py-1.5 text-xs font-medium text-destructive">
              <XIcon weight="bold" className="size-3.5" aria-hidden />
              Nie skompiluje się
            </p>
            <pre className="overflow-x-auto px-3 py-2 font-mono text-xs/6">
              {PULAPKA.zle.join("\n")}
            </pre>
            <p className="mt-auto bg-konsola px-3 py-2 font-mono text-[0.6875rem]/5 break-words text-konsola-blad">
              {PULAPKA.blad}
            </p>
          </div>
          <div className="flex min-w-0 flex-col border border-signal/50">
            <p className="flex items-center gap-1.5 border-b border-signal/30 bg-signal-soft px-3 py-1.5 text-xs font-medium text-signal-ink">
              <CheckIcon weight="bold" className="size-3.5" aria-hidden />
              Działa
            </p>
            <pre className="overflow-x-auto px-3 py-2 font-mono text-xs/6">
              {PULAPKA.dobrze.join("\n")}
            </pre>
            <p className="mt-auto bg-konsola px-3 py-2 font-mono text-[0.8125rem]/5 text-konsola-tekst">
              {PULAPKA.wynik}
            </p>
          </div>
        </div>
        <p className="flex gap-2 text-sm/relaxed">
          <WarningIcon
            weight="fill"
            className="mt-0.5 size-4 shrink-0 text-amber-ink"
            aria-hidden
          />
          <span>
            <code className="font-mono text-[0.8125rem]">&quot;Ala&quot;</code>{" "}
            i{" "}
            <code className="font-mono text-[0.8125rem]">&quot;kot&quot;</code>{" "}
            to zwykłe teksty, a nie string. Do sklejania potrzebny jest choć
            jeden string, tak jak <code className="font-mono">imie</code> w{" "}
            <code className="font-mono text-[0.8125rem]">
              imie + &quot; &quot; + tytul
            </code>
            .
          </span>
        </p>
      </div>
    </div>
  )
}
