"use client"

import * as React from "react"
import {
  ArrowCounterClockwiseIcon,
  ArrowDownIcon,
  ArrowRightIcon,
  CaretLeftIcon,
  CaretRightIcon,
  PauseIcon,
  PlayIcon,
} from "@phosphor-icons/react"

import { Lab, LabLabel } from "@/components/kurs/lab"
import { Button } from "@/components/ui/button"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { cn } from "@/lib/utils"

import {
  KOLEJNOSC_STOSU,
  PROGRAMY_STOSU,
  type KrokStosu,
  type Przekazanie,
  type ProgramStosuId,
  type Ramka,
  type ZmiennaRamki,
} from "./stos-wywolan-dane"

/** Odstęp między krokami w trybie „Odtwórz”. */
const TEMPO_MS = 1600

/** Wysokość ramki w rem (nagłówek + wiersze zmiennych), do rezerwy miejsca. */
const wysokoscRamki = (r: Ramka) => 2.3 + Math.max(1, r.zmienne.length) * 2.5

/** Ile miejsca potrzebuje stos w najwyższym kroku programu (rem). */
function wysokoscStosu(kroki: KrokStosu[]) {
  let maks = 6
  for (const k of kroki) {
    let h = k.stos.reduce((s, r) => s + wysokoscRamki(r) + 0.5, 0)
    const z = k.zdarzenie
    if (z?.rodzaj === "argumenty") h += 5.5
    if (z?.rodzaj === "powrot") h += 2.5
    maks = Math.max(maks, h)
  }
  return maks
}

/** „1 ramka”, „2 ramki”, „5 ramek”. */
const ramki = (n: number) =>
  n === 1 ? "1 ramka" : n >= 2 && n <= 4 ? `${n} ramki` : `${n} ramek`

/**
 * Stos wywołań krok po kroku: argumenty kopiują się do parametrów, funkcja
 * liczy, wartość wraca przez return, a ramka funkcji znika ze stosu.
 * Kod z podświetloną linią, stos ramek (main na dole) i ekran programu.
 *
 * @example <StosWywolan program="kopia" />
 * @example <StosWywolan program="zagniezdzone" programy={["zagniezdzone"]} />
 */
export function StosWywolan({
  program = "zwracanie",
  programy = KOLEJNOSC_STOSU,
  tytul = "Stos wywołań",
}: {
  /** Program na start: "zwracanie", "kopia", "referencja" lub "zagniezdzone". */
  program?: ProgramStosuId
  /** Programy w przełączniku (przy jednym przełącznika nie ma). */
  programy?: ProgramStosuId[]
  tytul?: string
}) {
  const lista = programy.filter((id) => id in PROGRAMY_STOSU)
  const dostepne = lista.length ? lista : KOLEJNOSC_STOSU
  const [id, setId] = React.useState<ProgramStosuId>(
    dostepne.includes(program) ? program : dostepne[0]
  )
  const p = PROGRAMY_STOSU[id]
  const ostatni = p.kroki.length - 1

  // -1 to stan przed pierwszym krokiem.
  const [nr, setNr] = React.useState(-1)
  const [graj, setGraj] = React.useState(false)
  // Animujemy tylko ruch do przodu; cofanie pokazuje stan od razu.
  const [animuj, setAnimuj] = React.useState(false)
  const programId = React.useId()
  const odtwarza = graj && nr < ostatni

  React.useEffect(() => {
    if (!odtwarza) return
    const t = window.setTimeout(
      () => {
        setAnimuj(true)
        setNr((k) => Math.min(k + 1, ostatni))
      },
      nr < 0 ? 400 : TEMPO_MS
    )
    return () => window.clearTimeout(t)
  }, [odtwarza, nr, ostatni])

  const krok: KrokStosu | null = nr >= 0 ? p.kroki[nr] : null
  const minWysokosc = React.useMemo(() => wysokoscStosu(p.kroki), [p])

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
    setAnimuj(true)
    setGraj(true)
  }

  return (
    <Lab
      tytul={tytul}
      opis="Każde wywołanie funkcji dostaje na stosie własną ramkę: miejsce na parametry i zmienne lokalne. Przejdź program krok po kroku i patrz, jak wartości wchodzą do funkcji i z niej wracają."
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
      stopka="Stos rośnie w górę: nowa ramka ląduje na szczycie, a znika ta, która skończyła pracę. main leży na dnie."
    >
      <div className="flex flex-col gap-6">
        {dostepne.length > 1 ? (
          <div className="flex flex-col gap-2">
            <LabLabel id={programId}>Program</LabLabel>
            <ToggleGroup
              aria-labelledby={programId}
              variant="outline"
              value={[id]}
              onValueChange={(v) => {
                if (!v[0]) return
                setId(v[0] as ProgramStosuId)
                idz(-1)
              }}
              className="grid w-full grid-cols-2 sm:flex sm:w-fit"
            >
              {dostepne.map((pid) => (
                <ToggleGroupItem
                  key={pid}
                  value={pid}
                  className="w-full px-3 sm:w-auto"
                >
                  {PROGRAMY_STOSU[pid].nazwa}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </div>
        ) : null}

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
              {krok
                ? `krok ${nr + 1} z ${ostatni + 1} · linia ${krok.linia + 1}`
                : "przed startem"}
            </p>
            <p
              aria-live="polite"
              className="min-h-12 border-l-2 border-signal pl-3 text-sm/relaxed"
            >
              {krok
                ? krok.opis
                : `${p.cel} Kliknij „Dalej”, żeby wykonać pierwszy krok, lub „Odtwórz”.`}
            </p>
            {p.uwaga && nr === ostatni ? (
              <p className="border-l-2 border-amber bg-amber-soft px-3 py-2 text-sm/relaxed motion-safe:animate-in motion-safe:fade-in">
                <ZKodem tekst={p.uwaga} />
              </p>
            ) : null}
          </div>
        </div>

        {/* Na wąskim ekranie: stos, kod, ekran; na szerokim kod po lewej. */}
        <div className="grid gap-5 md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] md:grid-rows-[auto_1fr]">
          <Stos
            krok={krok}
            nr={nr}
            animuj={animuj}
            minWysokosc={minWysokosc}
            className="md:col-start-2 md:row-start-1"
          />
          <Kod
            kod={p.kod}
            krok={krok}
            className="md:col-start-1 md:row-span-2 md:row-start-1"
          />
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

/** Tekst, w którym fragmenty w `odwrotnych apostrofach` są kodem. */
function ZKodem({ tekst }: { tekst: string }) {
  return tekst.split("`").map((kawalek, i) =>
    i % 2 ? (
      <code
        key={i}
        className="bg-muted px-1 font-mono text-[0.9em] whitespace-nowrap text-foreground"
      >
        {kawalek}
      </code>
    ) : (
      kawalek
    )
  )
}

/* ---------- stos ---------- */

type StanRamki = "dziala" | "czeka" | "konczy" | "znika"

function Stos({
  krok,
  nr,
  animuj,
  minWysokosc,
  className,
}: {
  krok: KrokStosu | null
  nr: number
  animuj: boolean
  minWysokosc: number
  className?: string
}) {
  const stos = krok?.stos ?? []
  const z = krok?.zdarzenie ?? null
  const szczyt = stos.length - 1
  const zmienione = new Set(krok?.zmienione ?? [])
  // Ramka zdjęta w tym kroku: znika z animacją (tylko przy ruchu do przodu).
  const duch =
    animuj && (z?.rodzaj === "zdjecie" || z?.rodzaj === "koniec")
      ? z.ramka
      : null

  return (
    <div className={cn("flex min-w-0 flex-col gap-2", className)}>
      <div className="flex items-baseline justify-between gap-3">
        <LabLabel>Stos wywołań</LabLabel>
        <span className="font-mono text-[0.6875rem] text-muted-foreground tabular-nums">
          {ramki(stos.length)}
        </span>
      </div>
      <div
        className="flex flex-col justify-end gap-2 border bg-muted/30 p-2"
        style={{ minHeight: `${minWysokosc}rem` }}
      >
        {z?.rodzaj === "argumenty" ? (
          <Wywolanie
            key={`arg-${nr}`}
            funkcja={z.funkcja}
            przekazania={z.przekazania}
            animuj={animuj}
          />
        ) : null}

        <div className="relative flex flex-col gap-2">
          {/* Zdjęta ramka znika nad szczytem (miejsce po niej jest wolne). */}
          {duch ? (
            <RamkaStosu
              key={`duch-${nr}`}
              ramka={duch}
              indeks={stos.length}
              stan="znika"
              className="pointer-events-none absolute inset-x-0 bottom-full mb-2 motion-safe:animate-out motion-safe:duration-700 motion-safe:fill-mode-forwards motion-safe:fade-out motion-safe:slide-out-to-top-6 motion-reduce:hidden"
              aria-hidden
            />
          ) : null}
          <ol
            aria-label={
              stos.length
                ? `Stos wywołań od szczytu: ${stos
                    .map((r) => r.funkcja)
                    .reverse()
                    .join(", ")}`
                : "Stos wywołań jest pusty"
            }
            className="flex flex-col gap-2"
          >
            {/* Od szczytu do dna, tak jak na ekranie. */}
            {[...stos].reverse().map((ramka, odGory) => {
              const i = szczyt - odGory
              const naSzczycie = i === szczyt
              const stan: StanRamki = !naSzczycie
                ? "czeka"
                : z?.rodzaj === "powrot"
                  ? "konczy"
                  : "dziala"
              const nowa = naSzczycie && z?.rodzaj === "wywolanie"
              return (
                <li
                  key={`${i}-${ramka.funkcja}`}
                  className="flex flex-col gap-2"
                >
                  <RamkaStosu
                    key={nowa ? `nowa-${nr}` : "ramka"}
                    ramka={ramka}
                    indeks={i}
                    stos={stos}
                    stan={stan}
                    zmienione={zmienione}
                    przekazania={nowa ? z.przekazania : undefined}
                    odbior={
                      naSzczycie && z?.rodzaj === "zdjecie"
                        ? { dokad: z.dokad, funkcja: z.ramka.funkcja }
                        : undefined
                    }
                    animuj={animuj}
                    nr={nr}
                    className={cn(
                      nowa &&
                        animuj &&
                        "motion-safe:animate-in motion-safe:duration-300 motion-safe:fade-in motion-safe:slide-in-from-top-4"
                    )}
                  />
                  {/* Wartość z return w drodze do ramki niżej */}
                  {naSzczycie && z?.rodzaj === "powrot" && i > 0 ? (
                    <Powrot
                      key={`powrot-${nr}`}
                      wartosc={z.wartosc}
                      dokad={stos[i - 1].funkcja}
                      animuj={animuj}
                    />
                  ) : null}
                </li>
              )
            })}
          </ol>

          {stos.length === 0 ? (
            <p className="px-1 py-6 text-center text-sm text-muted-foreground">
              {krok
                ? "Stos jest pusty. Program się zakończył."
                : "Stos jest pusty. Program jeszcze nie ruszył."}
            </p>
          ) : null}
        </div>
      </div>
    </div>
  )
}

/** Wywołanie w przygotowaniu: argumenty policzone, ramki jeszcze nie ma. */
function Wywolanie({
  funkcja,
  przekazania,
  animuj,
}: {
  funkcja: string
  przekazania: Przekazanie[]
  animuj: boolean
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-1.5 border-2 border-dashed border-signal/60 px-2.5 py-2",
        animuj &&
          "motion-safe:animate-in motion-safe:duration-300 motion-safe:fade-in motion-safe:slide-in-from-bottom-2"
      )}
    >
      <p className="font-mono text-[0.6875rem] text-muted-foreground">
        <span>wywołanie · ramki jeszcze nie ma</span>
      </p>
      <p className="flex flex-wrap items-center gap-1 font-mono text-sm">
        <span className="font-semibold">{funkcja}(</span>
        {przekazania.map((a, i) => (
          <React.Fragment key={a.dokad}>
            {i > 0 ? <span>,</span> : null}
            <span className="inline-flex items-center gap-1 border bg-card px-1.5 py-0.5 text-xs">
              {a.ref ? (
                <>
                  <span className="font-semibold text-amber-ink">{a.skad}</span>
                  <span className="text-muted-foreground">
                    (oryginał, nie kopia)
                  </span>
                </>
              ) : (
                <>
                  {a.skad !== String(a.wartosc) ? (
                    <>
                      <span className="text-muted-foreground">{a.skad}</span>
                      <span className="sr-only"> ma wartość </span>
                      <ArrowRightIcon
                        className="size-3 text-muted-foreground"
                        aria-hidden
                      />
                    </>
                  ) : null}
                  <span className="font-semibold text-signal-ink tabular-nums">
                    {a.wartosc}
                  </span>
                </>
              )}
            </span>
          </React.Fragment>
        ))}
        <span className="font-semibold">)</span>
      </p>
    </div>
  )
}

/** Wartość z return w drodze do ramki niżej. */
function Powrot({
  wartosc,
  dokad,
  animuj,
}: {
  wartosc: number | null
  dokad: string
  animuj: boolean
}) {
  return (
    <p
      className={cn(
        "flex items-center justify-center gap-2 font-mono text-xs",
        animuj &&
          "motion-safe:animate-in motion-safe:delay-150 motion-safe:duration-500 motion-safe:fill-mode-backwards motion-safe:fade-in motion-safe:slide-in-from-top-3"
      )}
    >
      <ArrowDownIcon className="size-3.5 text-signal-ink" aria-hidden />
      {wartosc === null ? (
        <span className="border border-dashed px-2 py-0.5 text-muted-foreground">
          void: nic nie wraca do {dokad}
        </span>
      ) : (
        <span className="border-2 border-signal bg-signal-soft px-2 py-0.5">
          return <strong className="text-signal-ink">{wartosc}</strong> → do{" "}
          {dokad}
        </span>
      )}
      <ArrowDownIcon className="size-3.5 text-signal-ink" aria-hidden />
    </p>
  )
}

const ETYKIETA_STANU: Record<StanRamki, string> = {
  dziala: "działa",
  czeka: "czeka",
  konczy: "kończy",
  znika: "znika",
}

function RamkaStosu({
  ramka,
  indeks,
  stos,
  stan,
  zmienione,
  przekazania,
  odbior,
  animuj = false,
  nr = 0,
  className,
  ...props
}: {
  ramka: Ramka
  indeks: number
  /** Cały stos (do opisu referencji). */
  stos?: Ramka[]
  stan: StanRamki
  zmienione?: Set<string>
  /** Przy nowej ramce: skąd parametry dostały wartości. */
  przekazania?: Przekazanie[]
  /** Przy zdjęciu ramki wyżej: zmienna, do której trafiła wartość. */
  odbior?: { dokad: string | null; funkcja: string }
  animuj?: boolean
  nr?: number
  className?: string
} & React.ComponentProps<"div">) {
  const opisZmiennych = ramka.zmienne.length
    ? ramka.zmienne.map((z) => `${z.nazwa} = ${z.wartosc}`).join(", ")
    : "bez zmiennych"
  return (
    <div
      role="group"
      aria-label={`Ramka ${ramka.funkcja}, ${ETYKIETA_STANU[stan]}: ${opisZmiennych}`}
      className={cn(
        "border-2 bg-card",
        stan === "dziala" && "border-signal",
        stan === "czeka" && "border-border",
        (stan === "konczy" || stan === "znika") &&
          "border-dashed border-muted-foreground/50",
        className
      )}
      {...props}
    >
      <div
        className={cn(
          "flex items-center justify-between gap-2 border-b px-2.5 py-1",
          stan === "dziala" && "bg-signal-soft",
          stan === "czeka" && "bg-muted/50"
        )}
      >
        <span className="min-w-0 truncate font-mono text-sm font-semibold">
          {ramka.funkcja}
        </span>
        <span
          className={cn(
            "flex shrink-0 items-center gap-1 font-mono text-[0.6875rem]",
            stan === "dziala" && "text-signal-ink",
            stan === "czeka" && "text-amber-ink",
            (stan === "konczy" || stan === "znika") && "text-muted-foreground"
          )}
        >
          {stan === "czeka" ? (
            <PauseIcon weight="fill" className="size-3" aria-hidden />
          ) : stan === "dziala" ? (
            <span className="size-1.5 bg-signal" aria-hidden />
          ) : null}
          {ETYKIETA_STANU[stan]}
          {stan === "czeka" && ramka.czeka !== null
            ? ` · linia ${ramka.czeka + 1}`
            : ""}
        </span>
      </div>
      <ul className="divide-y">
        {ramka.zmienne.map((z) => (
          <Wiersz
            key={z.nazwa}
            z={z}
            stos={stos}
            zmieniona={zmienione?.has(`${indeks}:${z.nazwa}`) ?? false}
            przekazanie={przekazania?.find((a) => a.dokad === z.nazwa)}
            odebrana={
              odbior && odbior.dokad === z.nazwa ? odbior.funkcja : undefined
            }
            animuj={animuj}
            nr={nr}
            wyciszona={stan === "konczy" || stan === "znika"}
          />
        ))}
        {ramka.zmienne.length === 0 ? (
          <li className="px-2.5 py-1.5 text-xs text-muted-foreground">
            jeszcze bez zmiennych
          </li>
        ) : null}
      </ul>
    </div>
  )
}

/** Jedna zmienna w ramce: rola, nazwa, skąd przyszła, pudełko z wartością. */
function Wiersz({
  z,
  stos,
  zmieniona,
  przekazanie,
  odebrana,
  animuj,
  nr,
  wyciszona,
}: {
  z: ZmiennaRamki
  stos?: Ramka[]
  zmieniona: boolean
  przekazanie?: Przekazanie
  /** Nazwa funkcji, z której wróciła wartość. */
  odebrana?: string
  animuj: boolean
  nr: number
  wyciszona: boolean
}) {
  const oryginal = z.ref ? stos?.[z.ref.ramka]?.funkcja : undefined
  const notka = z.ref
    ? `& to samo co ${z.ref.nazwa} w ${oryginal ?? "main"}`
    : przekazanie
      ? przekazanie.skad === String(przekazanie.wartosc)
        ? `kopia liczby ${przekazanie.skad}`
        : `kopia z ${przekazanie.skad}`
      : odebrana
        ? `wróciło z ${odebrana}`
        : null

  // Skąd „wpada” wartość: parametr z dołu (od wołającego), wynik z góry.
  const animacja = !animuj
    ? null
    : przekazanie
      ? "motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-10 motion-safe:delay-200 motion-safe:duration-500 motion-safe:fill-mode-backwards"
      : odebrana
        ? "motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-top-10 motion-safe:delay-150 motion-safe:duration-500 motion-safe:fill-mode-backwards"
        : zmieniona
          ? "motion-safe:animate-in motion-safe:fade-in motion-safe:zoom-in-75 motion-safe:duration-300"
          : null

  return (
    <li
      className={cn(
        "grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 px-2.5 py-1",
        wyciszona && "opacity-70"
      )}
    >
      <span className="flex min-w-0 flex-col">
        <span className="flex flex-wrap items-baseline gap-x-2">
          <span className="font-mono text-sm break-all">{z.nazwa}</span>
          <span className="font-mono text-[0.625rem] tracking-wider text-muted-foreground uppercase">
            {z.rola === "parametr" ? "parametr" : "lokalna"}
          </span>
        </span>
        {notka ? (
          <span
            className={cn(
              "font-mono text-[0.6875rem] leading-tight",
              z.ref ? "text-amber-ink" : "text-signal-ink"
            )}
          >
            {notka}
          </span>
        ) : null}
      </span>
      <span
        key={animacja ? `${nr}-${z.nazwa}` : z.nazwa}
        className={cn(
          "min-w-10 border-2 px-1.5 py-0.5 text-center font-mono text-sm font-semibold tabular-nums",
          zmieniona
            ? "border-signal bg-signal-soft text-signal-ink"
            : "border-border bg-muted/40",
          z.ref && "border-dashed border-amber",
          animacja
        )}
      >
        {z.wartosc}
      </span>
    </li>
  )
}

/* ---------- kod ---------- */

/** Kod z podświetloną linią i liniami, w których funkcje czekają. */
function Kod({
  kod,
  krok,
  className,
}: {
  kod: string[]
  krok: KrokStosu | null
  className?: string
}) {
  // Linie wywołań, w których czekają ramki pod szczytem.
  const czekaja = new Map<number, string[]>()
  for (const r of krok?.stos ?? [])
    if (r.czeka !== null)
      czekaja.set(r.czeka, [...(czekaja.get(r.czeka) ?? []), r.funkcja])

  return (
    <div className={cn("flex min-w-0 flex-col gap-2", className)}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <LabLabel>Kod programu</LabLabel>
        <p className="flex items-center gap-3 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <span className="size-2.5 border-l-2 border-signal bg-signal-soft" />
            teraz
          </span>
          <span className="flex items-center gap-1.5">
            <span className="size-2.5 border-l-2 border-amber bg-amber-soft" />
            czeka na wynik
          </span>
        </p>
      </div>
      <ol
        aria-label="Kod programu"
        className="border bg-muted/30 py-2 font-mono text-xs/6"
      >
        {kod.map((tekst, nr) => {
          const biezaca = krok?.linia === nr
          const czekajace = czekaja.get(nr)
          const wciecie = tekst.length - tekst.trimStart().length
          const tresc = tekst.trimStart()
          const fragment =
            biezaca && krok.fragment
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
                biezaca && "border-signal bg-signal-soft",
                !biezaca && czekajace && "border-amber bg-amber-soft"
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
                {czekajace ? (
                  <span className="ml-2 inline-flex items-center gap-1 border border-amber bg-card px-1 [text-indent:0] align-middle text-[0.625rem]/4 font-medium text-amber-ink">
                    <PauseIcon weight="fill" className="size-2.5" aria-hidden />
                    {czekajace.join(", ")} czeka
                  </span>
                ) : null}
              </code>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
