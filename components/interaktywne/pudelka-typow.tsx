"use client"

import * as React from "react"
import {
  ArrowCounterClockwiseIcon,
  CheckCircleIcon,
  InfoIcon,
  WarningIcon,
  XCircleIcon,
} from "@phosphor-icons/react"

import { odmiana, sup } from "@/components/interaktywne/liczby-dane"
import {
  odczytaj,
  typ as daneTypu,
  TYPY,
  zapisDokladny,
  zapisz,
  type InfoTypu,
  type Stan,
  type Ton,
  type TypId,
  type Wynik,
  type Zdanie,
} from "@/components/interaktywne/pudelka-typow-dane"
import { Lab, LabLabel } from "@/components/kurs/lab"
import { Button } from "@/components/ui/button"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { cn } from "@/lib/utils"

const PRZYKLADY: { typ: TypId; wartosc: string }[] = [
  { typ: "int", wartosc: "3.99" },
  { typ: "int", wartosc: "-3.99" },
  { typ: "char", wartosc: "300" },
  { typ: "int", wartosc: "'A'" },
  { typ: "short", wartosc: "40000" },
  { typ: "int", wartosc: "3000000000" },
  { typ: "unsigned char", wartosc: "-1" },
  { typ: "float", wartosc: "0.1" },
  { typ: "float", wartosc: "123456789" },
  { typ: "double", wartosc: "1234567.0" },
  { typ: "bool", wartosc: "5" },
  { typ: "bool", wartosc: '"false"' },
]

const BAJTY: [string, string, string] = ["bajt", "bajty", "bajtów"]
const BITY: [string, string, string] = ["bit", "bity", "bitów"]

const STEMPEL: Record<Stan, { tekst: string; ton: Ton }> = {
  ok: { tekst: "mieści się", ton: "ok" },
  zaokraglone: { tekst: "zaokrąglone", ton: "uwaga" },
  uciete: { tekst: "ucięte", ton: "uwaga" },
  zamienione: { tekst: "zamienione", ton: "uwaga" },
  przepelnienie: { tekst: "przepełnienie", ton: "blad" },
  nieprzewidywalne: { tekst: "nie mieści się", ton: "blad" },
  "blad-kompilacji": { tekst: "błąd kompilacji", ton: "blad" },
  pulapka: { tekst: "pułapka", ton: "uwaga" },
}

const KOLOR_STEMPLA: Record<Ton, string> = {
  ok: "border-signal bg-signal-soft text-signal-ink",
  info: "border-border bg-muted text-muted-foreground",
  uwaga: "border-amber bg-amber-soft text-amber-ink",
  blad: "border-destructive bg-destructive/10 text-destructive",
}

const KOLOR_KODU: Record<Ton, string> = {
  ok: "bg-signal-soft text-signal-ink",
  info: "bg-muted",
  uwaga: "bg-amber-soft text-amber-ink",
  blad: "bg-destructive/10 text-destructive",
}

/** Rozmiar kwadracików-bitów: małe typy rysujemy większe, żeby było je widać. */
function rozmiarBitu(bajty: number) {
  if (bajty === 1) return "size-6 text-[0.6875rem]"
  if (bajty === 2) {
    return "size-3.5 text-[0.5625rem] @md:size-5 @md:text-[0.6875rem]"
  }
  return "size-3.5 text-[0.5625rem]"
}

const IKONA_TONU = {
  ok: CheckCircleIcon,
  info: InfoIcon,
  uwaga: WarningIcon,
  blad: XCircleIcon,
}

const KOLOR_IKONY: Record<Ton, string> = {
  ok: "text-signal-ink",
  info: "text-muted-foreground",
  uwaga: "text-amber-ink",
  blad: "text-destructive",
}

type Rola = "znak" | "wykladnik" | "wartosc"

/** Do czego służy i-ty bit (od najstarszego) w danym typie. */
function rolaBitu(t: InfoTypu, i: number): Rola {
  if (i === 0 && (t.zeZnakiem || t.rodzaj === "ulamkowy")) return "znak"
  if (t.id === "float" && i <= 8) return "wykladnik"
  if (t.id === "double" && i <= 11) return "wykladnik"
  return "wartosc"
}

const KOLOR_BITU: Record<Rola, { wl: string; wyl: string }> = {
  znak: {
    wl: "border-destructive bg-destructive text-primary-foreground",
    wyl: "border-destructive/60 text-destructive",
  },
  wykladnik: {
    wl: "border-chart-3 bg-chart-3 text-primary-foreground",
    wyl: "border-chart-3/60 text-chart-3",
  },
  wartosc: {
    wl: "border-signal bg-signal text-signal-foreground",
    wyl: "border-input text-muted-foreground",
  },
}

/** Tekst z fragmentami kodu w `backtickach`. */
function ZKodem({ tekst }: { tekst: string }) {
  const czesci = tekst.split(/`([^`]+)`/)
  return (
    <>
      {czesci.map((c, i) =>
        i % 2 ? (
          <code
            key={i}
            className="bg-muted px-1 font-mono text-[0.8125rem] whitespace-nowrap"
          >
            {c}
          </code>
        ) : (
          <React.Fragment key={i}>{c}</React.Fragment>
        )
      )}
    </>
  )
}

/**
 * „Pudełka typów”: zmienna to pudełko o stałym rozmiarze i rodzaju.
 * Wybierz typ, wpisz wartość i zobacz, co naprawdę trafia do pudełka
 * (bity, ucięcie, przepełnienie, zaokrąglenie), co wypisze `cout` i dlaczego.
 *
 * @example <PudelkaTypow typ="char" wartosc="300" />
 */
export function PudelkaTypow({
  typ = "int",
  wartosc = "3.99",
}: {
  /** Typ na start: "bool", "char", "unsigned char", "short", "int", "float" albo "double". */
  typ?: TypId
  /** Wartość na start, zapisana jak w kodzie: 300, 3.99, 'A', true. */
  wartosc?: string | number
}) {
  const typStart: TypId = TYPY.some((x) => x.id === typ) ? typ : "int"
  const [typId, setTypId] = React.useState<TypId>(typStart)
  const [tekst, setTekst] = React.useState(() => String(wartosc))
  const idTyp = React.useId()
  const idWartosc = React.useId()
  const idOpis = React.useId()
  const idPrzyklady = React.useId()

  const t = daneTypu(typId)
  const odczyt = odczytaj(tekst)
  const wynik = odczyt.ok ? zapisz(t, odczyt.literal, odczyt.kod) : null
  const zdania: Zdanie[] = odczyt.ok
    ? (wynik?.zdania ?? [])
    : [{ ton: odczyt.pusty ? "info" : "uwaga", tekst: odczyt.blad }]
  const kodWartosci = odczyt.ok ? odczyt.kod : tekst.trim()
  const bity = t.bajty * 8

  return (
    <Lab
      tytul="Pudełka typów"
      opis={
        <>
          Zmienna to pudełko o stałym rozmiarze. Wybierz typ i wpisz wartość.
          Zobacz, co naprawdę trafi do środka i co pokaże ekran.
        </>
      }
      akcje={
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() => {
            setTypId(typStart)
            setTekst(String(wartosc))
          }}
          aria-label="Przywróć wartości początkowe"
        >
          <ArrowCounterClockwiseIcon />
        </Button>
      }
      stopka="Rozmiary i zakresy jak w g++ na typowym 64-bitowym komputerze."
    >
      <div className="flex flex-col gap-5">
        {/* Typ */}
        <div className="flex flex-col gap-2">
          <LabLabel id={idTyp}>Typ pudełka</LabLabel>
          <ToggleGroup
            value={[typId]}
            onValueChange={(v) => {
              if (v[0]) setTypId(v[0] as TypId)
            }}
            variant="outline"
            aria-labelledby={idTyp}
            className="w-full flex-wrap"
          >
            {TYPY.map((x) => (
              <ToggleGroupItem key={x.id} value={x.id}>
                {x.id}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>

        {/* Wartość */}
        <div className="flex flex-col gap-3">
          <Field data-invalid={(!odczyt.ok && !odczyt.pusty) || undefined}>
            <FieldLabel htmlFor={idWartosc}>Wartość do włożenia</FieldLabel>
            <Input
              id={idWartosc}
              value={tekst}
              onChange={(e) => setTekst(e.target.value)}
              autoComplete="off"
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck={false}
              maxLength={40}
              aria-invalid={(!odczyt.ok && !odczyt.pusty) || undefined}
              aria-describedby={idOpis}
              className="h-10 font-mono text-base md:h-9 md:text-sm"
            />
            <FieldDescription id={idOpis}>
              Liczba (300, 3.99), jeden znak w apostrofach (&apos;A&apos;) albo
              true lub false.
            </FieldDescription>
          </Field>
          <div className="flex flex-col gap-2">
            <LabLabel id={idPrzyklady}>Przykłady</LabLabel>
            <div
              role="group"
              aria-labelledby={idPrzyklady}
              className="flex flex-wrap gap-1.5"
            >
              {PRZYKLADY.map((p) => (
                <Button
                  key={`${p.typ}-${p.wartosc}`}
                  variant="outline"
                  size="sm"
                  aria-pressed={typId === p.typ && tekst === p.wartosc}
                  onClick={() => {
                    setTypId(p.typ)
                    setTekst(p.wartosc)
                  }}
                  className="h-10 aria-pressed:border-foreground/40 aria-pressed:bg-muted md:h-8"
                >
                  {p.wartosc}
                  <span className="text-muted-foreground" aria-hidden>
                    →
                  </span>
                  <span className="sr-only">do</span>
                  {p.typ}
                </Button>
              ))}
            </div>
          </div>
        </div>

        {/* Kod */}
        <div className="flex flex-col gap-2">
          <LabLabel>Kod</LabLabel>
          <pre className="overflow-x-auto border bg-muted/30 px-3 py-2 font-mono text-[0.8125rem]/6">
            <code>
              <span className="text-chart-3">{t.id}</span> {t.zmienna} ={" "}
              <span
                className={cn(
                  "px-0.5",
                  wynik
                    ? KOLOR_KODU[STEMPEL[wynik.stan].ton]
                    : !odczyt.ok && odczyt.pusty
                      ? "bg-muted"
                      : "bg-destructive/10 text-destructive"
                )}
              >
                {kodWartosci || "…"}
              </span>
              ;{"\n"}cout {"<<"} {t.zmienna};
            </code>
          </pre>
        </div>

        {/* Pudełko */}
        <Pudelko t={t} wynik={wynik} bity={bity} />

        {/* Ekran */}
        <div className="flex flex-col gap-2">
          <LabLabel>Ekran</LabLabel>
          <Ekran wynik={wynik} />
        </div>

        {/* Wyjaśnienie */}
        <div className="flex flex-col gap-2">
          <LabLabel>Dlaczego?</LabLabel>
          <ul className="flex flex-col gap-2">
            {zdania.map((z, i) => {
              const Ikona = IKONA_TONU[z.ton]
              return (
                <li key={i} className="flex gap-2 text-sm/relaxed">
                  <Ikona
                    weight="fill"
                    aria-hidden
                    className={cn("mt-1 size-4 shrink-0", KOLOR_IKONY[z.ton])}
                  />
                  <span className="min-w-0">
                    <ZKodem tekst={z.tekst} />
                  </span>
                </li>
              )
            })}
          </ul>
        </div>

        <p className="sr-only" aria-live="polite" aria-atomic>
          {podsumowanie(t, wynik, zdania)}
        </p>
      </div>
    </Lab>
  )
}

/** Krótki opis wyniku dla czytników ekranu. */
function podsumowanie(t: InfoTypu, wynik: Wynik | null, zdania: Zdanie[]) {
  if (!wynik) return zdania[0]?.tekst.replace(/`/g, "") ?? ""
  const stan = STEMPEL[wynik.stan].tekst
  if (!wynik.zapisane) return `${t.id}: ${stan}.`
  const ekran =
    wynik.wypis?.rodzaj === "tekst" ? wynik.wypis.tekst : wynik.wypis?.opis
  return `${t.id}: ${stan}. W pudełku: ${wynik.zapisane.tekst}. Na ekranie: ${ekran}.`
}

function Pudelko({
  t,
  wynik,
  bity,
}: {
  t: InfoTypu
  wynik: Wynik | null
  bity: number
}) {
  const stempel = wynik ? STEMPEL[wynik.stan] : null
  const ciag = wynik?.bity
  const nadmiar = wynik?.nadmiar

  return (
    <figure className="@container flex flex-col gap-3 border-2 border-foreground/70 bg-background p-3">
      <figcaption className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <span className="bg-primary px-2 py-0.5 font-mono text-sm font-semibold text-primary-foreground">
          {t.id} {t.zmienna}
        </span>
        <span className="font-mono text-xs text-muted-foreground">
          {t.bajty} {odmiana(t.bajty, BAJTY)} = {bity} {odmiana(bity, BITY)}
        </span>
        {stempel ? (
          <span
            className={cn(
              "ml-auto border px-2 py-0.5 font-mono text-[0.6875rem] font-semibold tracking-widest uppercase",
              KOLOR_STEMPLA[stempel.ton]
            )}
          >
            {stempel.tekst}
          </span>
        ) : null}
      </figcaption>

      <p className="text-xs text-muted-foreground">
        Mieści {t.co}: {t.zakres}.
      </p>

      {nadmiar ? (
        <div className="flex flex-col gap-1.5">
          <p className="text-xs text-destructive">
            Te bity się nie mieszczą i przepadają:
          </p>
          <div className="flex flex-wrap gap-px" aria-hidden>
            {nadmiar.split("").map((b, i) => (
              <span
                key={i}
                className={cn(
                  "flex items-center justify-center border border-dashed border-destructive font-mono leading-none text-destructive line-through",
                  rozmiarBitu(t.bajty)
                )}
              >
                {b}
              </span>
            ))}
          </div>
        </div>
      ) : null}

      <div
        role="img"
        aria-label={
          ciag
            ? `Bity w pudełku: ${ciag.replace(/(.{8})(?!$)/g, "$1 ")}`
            : "Nie wiadomo, jakie bity są w pudełku"
        }
        className={cn(
          "grid w-fit gap-x-2 gap-y-2",
          t.bajty >= 4
            ? "grid-cols-2 @lg:grid-cols-4"
            : t.bajty === 2
              ? "grid-cols-2"
              : "grid-cols-1"
        )}
      >
        {Array.from({ length: t.bajty }, (_, b) => (
          <div key={b} className="flex flex-col gap-1" aria-hidden>
            <div className="flex gap-px">
              {Array.from({ length: 8 }, (_, j) => {
                const i = b * 8 + j
                const bit = ciag?.[i]
                const kolor = KOLOR_BITU[rolaBitu(t, i)]
                return (
                  <span
                    key={j}
                    className={cn(
                      "flex items-center justify-center border font-mono leading-none motion-safe:transition-colors",
                      rozmiarBitu(t.bajty),
                      bit === undefined
                        ? "border-dashed border-input bg-muted"
                        : bit === "1"
                          ? kolor.wl
                          : cn("border-dashed bg-background", kolor.wyl)
                    )}
                  >
                    {bit}
                  </span>
                )
              })}
            </div>
            <span className="font-mono text-[0.625rem] text-muted-foreground">
              bajt {b + 1}
            </span>
          </div>
        ))}
      </div>

      <Legenda t={t} />

      <div className="flex flex-col gap-1 border-t pt-3">
        <LabLabel>W środku</LabLabel>
        <WSrodku wynik={wynik} />
      </div>
    </figure>
  )
}

function Probka({ rola }: { rola: Rola }) {
  return (
    <span
      aria-hidden
      className={cn("inline-block size-2.5 border", KOLOR_BITU[rola].wl)}
    />
  )
}

function Legenda({ t }: { t: InfoTypu }) {
  const klasa =
    "flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground"
  if (t.id === "bool") {
    return (
      <p className={klasa}>
        bool zajmuje cały bajt, choć potrzebuje tylko jednego bitu.
      </p>
    )
  }
  if (t.rodzaj === "ulamkowy") {
    const [w, m] = t.id === "float" ? [8, 23] : [11, 52]
    return (
      <ul className={klasa}>
        <li className="flex items-center gap-1.5">
          <Probka rola="znak" /> znak (1 = minus)
        </li>
        <li className="flex items-center gap-1.5">
          <Probka rola="wykladnik" /> wykładnik, {w} bitów: gdzie stoi kropka
        </li>
        <li className="flex items-center gap-1.5">
          <Probka rola="wartosc" /> mantysa, {m} {odmiana(m, BITY)}: cyfry
        </li>
      </ul>
    )
  }
  return (
    <ul className={klasa}>
      {t.zeZnakiem ? (
        <li className="flex items-center gap-1.5">
          <Probka rola="znak" /> bit znaku (1 = liczba ujemna)
        </li>
      ) : null}
      <li className="flex items-center gap-1.5">
        <Probka rola="wartosc" />
        {t.zeZnakiem ? "bity liczby" : "wszystkie bity to liczba, bez znaku"}
      </li>
    </ul>
  )
}

function WSrodku({ wynik }: { wynik: Wynik | null }) {
  if (!wynik || !wynik.zapisane) {
    return (
      <p className="font-mono text-xl text-muted-foreground">
        ?
        <span className="ml-2 font-sans text-sm">
          {wynik?.stan === "blad-kompilacji"
            ? "program się nie skompiluje"
            : wynik?.stan === "nieprzewidywalne"
              ? "nie wiadomo"
              : "najpierw wpisz poprawną wartość"}
        </span>
      </p>
    )
  }
  const { tekst, znak, dopisek, ulamek } = wynik.zapisane
  if (ulamek && tekst !== "-0") {
    const zapis = zapisDokladny(ulamek.zapisana, ulamek.wpisana)
    return (
      <div className="flex flex-col gap-1">
        <p className="font-mono text-lg break-all tabular-nums md:text-xl">
          {zapis.rodzaj === "zwykly" ? (
            <>
              {zapis.zgodne}
              {zapis.rozne ? (
                <mark className="bg-amber-soft text-amber-ink">
                  {zapis.rozne}
                </mark>
              ) : null}
              {zapis.skrocone ? "…" : null}
            </>
          ) : (
            <>
              {zapis.mantysa}
              {zapis.skrocone ? "…" : null}{" "}
              <span className="whitespace-nowrap">
                · 10{sup(zapis.wykladnik)}
              </span>
            </>
          )}
        </p>
        {zapis.rodzaj === "zwykly" && zapis.rozne ? (
          <p className="text-xs text-muted-foreground">
            Wyróżnione cyfry nie zgadzają się z wpisaną liczbą.
            {zapis.skrocone ? " Dalsze cyfry pominięte." : null}
          </p>
        ) : zapis.skrocone ? (
          <p className="text-xs text-muted-foreground">
            Dalsze cyfry pominięte.
          </p>
        ) : null}
      </div>
    )
  }
  return (
    <p className="flex flex-wrap items-baseline gap-x-3 font-mono text-xl tabular-nums">
      <span>{tekst}</span>
      {znak ? (
        <span className="flex items-baseline gap-1.5 font-sans text-sm text-muted-foreground">
          czyli znak
          <span className="border bg-card px-1.5 font-mono text-base text-foreground">
            {znak}
          </span>
        </span>
      ) : null}
      {dopisek ? (
        <span className="font-sans text-sm text-muted-foreground">
          {dopisek}
        </span>
      ) : null}
    </p>
  )
}

function Ekran({ wynik }: { wynik: Wynik | null }) {
  let tresc: React.ReactNode
  if (!wynik) {
    tresc = (
      <span className="text-konsola-info">Program jeszcze nie działa.</span>
    )
  } else if (wynik.bladKompilacji) {
    tresc = (
      <span className="flex flex-col gap-1">
        <span className="text-konsola-blad">{wynik.bladKompilacji}</span>
        <span className="text-konsola-info">
          Program się nie skompiluje, więc nic nie wypisze.
        </span>
      </span>
    )
  } else if (!wynik.wypis) {
    tresc = (
      <span className="text-konsola-info">
        ??? (wynik jest nieprzewidywalny)
      </span>
    )
  } else if (wynik.wypis.rodzaj === "tekst") {
    tresc = <span className="whitespace-pre">{wynik.wypis.tekst}</span>
  } else if (wynik.wypis.rodzaj === "niewidoczny") {
    tresc = (
      <span className="text-konsola-info">
        (nic nie widać: {wynik.wypis.opis})
      </span>
    )
  } else {
    tresc = (
      <span className="flex flex-wrap items-baseline gap-x-2">
        <span className="text-konsola-blad">�</span>
        <span className="text-konsola-info">(dziwny znak)</span>
      </span>
    )
  }
  return (
    <div className="min-h-11 overflow-x-auto bg-konsola px-3 py-2.5 font-mono text-sm break-words text-konsola-tekst">
      {tresc}
    </div>
  )
}
