"use client"

import * as React from "react"
import {
  ArrowCounterClockwiseIcon,
  ArrowRightIcon,
  CaretLeftIcon,
  CaretRightIcon,
  LightbulbIcon,
  MinusIcon,
  PlusIcon,
} from "@phosphor-icons/react"

import { Lab, LabLabel } from "@/components/kurs/lab"
import { Button } from "@/components/ui/button"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { cn } from "@/lib/utils"

type Wariant = "tura++" | "++tura" | "tura--" | "--tura"

const WARIANTY: Wariant[] = ["tura++", "++tura", "tura--", "--tura"]

const MIN = 0
const MAX = 99

type Czynnosc = "odczyt" | "zmiana"

function opisWariantu(w: Wariant) {
  const operator = w.includes("++") ? "++" : "--"
  const prefiks = w.startsWith(operator)
  const plus = operator === "++"
  return {
    operator,
    prefiks,
    delta: plus ? 1 : -1,
    /** Kolejność kroków: forma prefiksowa najpierw zmienia, postfiksowa najpierw odczytuje. */
    kroki: (prefiks ? ["zmiana", "odczyt"] : ["odczyt", "zmiana"]) as [
      Czynnosc,
      Czynnosc,
    ],
    nazwaOperacji: plus ? "inkrementacja" : "dekrementacja",
    nazwaFormy: prefiks ? "forma prefiksowa" : "forma postfiksowa",
    zwieksza: plus ? "zwiększa" : "zmniejsza",
    zwiekszaja: plus ? "zwiększają" : "zmniejszają",
    podsumowanie: prefiks
      ? `${w}: najpierw się ${plus ? "zwiększa" : "zmniejsza"}, potem oddaje nową wartość`
      : `${w}: najpierw oddaje starą wartość, potem się ${plus ? "zwiększa" : "zmniejsza"}`,
  }
}

/**
 * `++tura` kontra `tura++` (i `--`) rozpisane na dwa kroki: odczyt wartości
 * i zmianę zmiennej. Pudełka `tura` i `zapis` pokazują, co dzieje się
 * w każdym kroku instrukcji `int zapis = tura++;`.
 *
 * @example <PrePost wariant="++tura" start={5} />
 */
export function PrePost({
  wariant: wariantStartowy = "tura++",
  start: startPoczatkowy = 5,
}: {
  /** "tura++", "++tura", "tura--" albo "--tura". */
  wariant?: Wariant
  /** Początkowa wartość zmiennej tura (0–99). */
  start?: number
}) {
  const [wariant, setWariant] = React.useState<Wariant>(wariantStartowy)
  const [start, setStart] = React.useState(() =>
    Math.min(MAX, Math.max(MIN, Math.round(startPoczatkowy)))
  )
  const [krok, setKrok] = React.useState(0)
  // Animujemy tylko ruch do przodu, cofanie pokazuje stan od razu.
  const [animuj, setAnimuj] = React.useState(false)
  const formaId = React.useId()
  const startId = React.useId()

  const o = opisWariantu(wariant)
  const nowa = start + o.delta
  const krokZmiany = o.kroki.indexOf("zmiana") + 1
  const krokOdczytu = o.kroki.indexOf("odczyt") + 1
  const tura = krok >= krokZmiany ? nowa : start
  const zapis = krok >= krokOdczytu ? (o.prefiks ? nowa : start) : null
  const czynnosc: Czynnosc | null = krok > 0 ? o.kroki[krok - 1] : null

  const idz = (n: number, zAnimacja = false) => {
    setAnimuj(zAnimacja)
    setKrok(Math.max(0, Math.min(2, n)))
  }

  const zmienStart = (n: number) => {
    setStart(Math.min(MAX, Math.max(MIN, n)))
    idz(0)
  }

  const status =
    krok === 0
      ? `Linia 1 już się wykonała: tura = ${start}. Linia 2 czeka. Kliknij „Dalej”.`
      : czynnosc === "odczyt"
        ? `Krok ${krok}, odczyt: ${wariant} oddaje ${o.prefiks ? "nową" : "starą"} wartość, ${zapis}. Ta liczba trafia do zmiennej zapis.`
        : `Krok ${krok}, zmiana: tura ${o.zwieksza} się o 1 i ma teraz wartość ${nowa}.${zapis !== null ? ` W zapis zostaje ${zapis}.` : ""}`

  return (
    <Lab
      tytul="tura++ czy ++tura?"
      opis="Wybierz formę operatora i wykonaj linię 2 krok po kroku. Obserwuj, kiedy zmienia się tura, a kiedy jej wartość trafia do zapis."
      akcje={
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() => idz(0)}
          aria-label="Od nowa"
        >
          <ArrowCounterClockwiseIcon />
        </Button>
      }
      stopka="++ to inkrementacja (zwiększenie o 1), -- to dekrementacja (zmniejszenie o 1). Operator przed nazwą to forma prefiksowa, za nazwą: forma postfiksowa."
    >
      <div className="flex flex-col gap-5">
        {/* Ustawienia */}
        <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between">
          <div className="flex flex-col gap-2">
            <LabLabel id={formaId}>Forma</LabLabel>
            <ToggleGroup
              value={[wariant]}
              onValueChange={(v) => {
                if (!v[0]) return
                setWariant(v[0] as Wariant)
                idz(0)
              }}
              variant="outline"
              aria-labelledby={formaId}
              className="w-full flex-wrap sm:w-fit"
            >
              {WARIANTY.map((w) => (
                <ToggleGroupItem
                  key={w}
                  value={w}
                  className="flex-1 sm:flex-none"
                >
                  {w}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </div>
          <div className="flex flex-col gap-2">
            <LabLabel id={startId}>Wartość początkowa tury</LabLabel>
            <div
              role="group"
              aria-labelledby={startId}
              className="flex items-center"
            >
              <Button
                variant="outline"
                size="icon"
                onClick={() => zmienStart(start - 1)}
                disabled={start <= MIN}
                aria-label="Zmniejsz wartość początkową"
              >
                <MinusIcon />
              </Button>
              <output
                aria-live="polite"
                className="flex h-10 min-w-14 items-center justify-center border-y px-3 font-mono text-base font-semibold tabular-nums md:h-9"
              >
                {start}
              </output>
              <Button
                variant="outline"
                size="icon"
                onClick={() => zmienStart(start + 1)}
                disabled={start >= MAX}
                aria-label="Zwiększ wartość początkową"
              >
                <PlusIcon />
              </Button>
            </div>
          </div>
        </div>

        {/* Kod */}
        <ol
          aria-label="Kod"
          className="overflow-x-auto border bg-muted/30 py-2 font-mono text-sm/7"
        >
          <li className="flex min-w-max pr-4">
            <NrLinii nr={1} />
            <code className="whitespace-pre">int tura = {start};</code>
          </li>
          <li
            aria-current={krok > 0 ? "step" : undefined}
            className={cn(
              "flex min-w-max border-l-2 border-transparent pr-4",
              krok > 0 && "border-foreground/40 bg-muted"
            )}
          >
            <NrLinii nr={2} />
            <code className="whitespace-pre">
              int{" "}
              <Kawalek aktywny={czynnosc === "odczyt"} rodzaj="odczyt">
                {"zapis = "}
              </Kawalek>
              {o.prefiks ? (
                <>
                  <Kawalek aktywny={czynnosc === "zmiana"} rodzaj="zmiana">
                    {o.operator}
                  </Kawalek>
                  <Kawalek aktywny={czynnosc !== null} rodzaj={czynnosc}>
                    tura
                  </Kawalek>
                </>
              ) : (
                <>
                  <Kawalek aktywny={czynnosc !== null} rodzaj={czynnosc}>
                    tura
                  </Kawalek>
                  <Kawalek aktywny={czynnosc === "zmiana"} rodzaj="zmiana">
                    {o.operator}
                  </Kawalek>
                </>
              )}
              ;
            </code>
          </li>
        </ol>

        {/* Pudełka */}
        <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 sm:gap-4">
          <Pudelko
            nazwa="tura"
            wartosc={tura}
            podswietlenie={czynnosc === "zmiana" ? "zmiana" : null}
            klucz={`${wariant}-${start}-${tura}`}
            animuj={animuj && czynnosc === "zmiana"}
            plakietka={
              czynnosc === "zmiana" ? (o.delta > 0 ? "+1" : "−1") : undefined
            }
          />
          <div
            className={cn(
              "flex flex-col items-center gap-1 font-mono text-[0.6875rem] text-muted-foreground",
              czynnosc === "odczyt" && "text-signal-ink"
            )}
            aria-hidden
          >
            <ArrowRightIcon
              className="size-5"
              weight={czynnosc === "odczyt" ? "bold" : "regular"}
            />
            <span>{czynnosc === "odczyt" ? "kopia" : " "}</span>
          </div>
          <Pudelko
            nazwa="zapis"
            wartosc={zapis}
            podswietlenie={czynnosc === "odczyt" ? "odczyt" : null}
            klucz={`${wariant}-${start}-${zapis}`}
            animuj={animuj && czynnosc === "odczyt"}
            przylot
          />
        </div>

        {/* Kroki */}
        <div className="flex flex-col gap-3">
          <ol className="grid gap-2 sm:grid-cols-2" aria-label="Kroki linii 2">
            {o.kroki.map((c, i) => {
              const n = i + 1
              const zrobiony = krok >= n
              const biezacy = krok === n
              return (
                <li key={c}>
                  <button
                    type="button"
                    onClick={() => idz(n, n === krok + 1)}
                    aria-current={biezacy ? "step" : undefined}
                    className={cn(
                      "flex h-full w-full flex-col gap-1 border p-3 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring motion-safe:transition-colors",
                      !zrobiony && "border-dashed text-muted-foreground",
                      zrobiony && "bg-card",
                      biezacy &&
                        (c === "zmiana"
                          ? "border-amber bg-amber-soft text-foreground"
                          : "border-signal bg-signal-soft text-foreground")
                    )}
                  >
                    <span className="font-mono text-[0.6875rem] font-medium tracking-widest uppercase">
                      Krok {n} · {c}
                    </span>
                    <span className="text-sm/relaxed">
                      {c === "odczyt" ? (
                        <>
                          {o.prefiks ? "Nowa" : "Stara"} wartość trafia do{" "}
                          <code className="font-mono">zapis</code>.
                        </>
                      ) : (
                        <>
                          <code className="font-mono">tura</code> {o.zwieksza}{" "}
                          się o 1.
                        </>
                      )}
                    </span>
                  </button>
                </li>
              )
            })}
          </ol>

          <div className="grid grid-cols-2 gap-2 sm:flex">
            <Button
              variant="outline"
              onClick={() => idz(krok - 1)}
              disabled={krok <= 0}
            >
              <CaretLeftIcon data-icon="inline-start" />
              Wstecz
            </Button>
            <Button onClick={() => idz(krok + 1, true)} disabled={krok >= 2}>
              Dalej
              <CaretRightIcon data-icon="inline-end" />
            </Button>
            <Button
              variant="ghost"
              className="col-span-2"
              onClick={() => idz(0)}
            >
              <ArrowCounterClockwiseIcon data-icon="inline-start" />
              Od nowa
            </Button>
          </div>

          <div aria-live="polite" className="flex flex-col gap-2">
            <p className="min-h-12 border-l-2 border-signal pl-3 text-sm/relaxed">
              {status}
            </p>
            {krok === 2 ? (
              <p className="bg-signal-soft px-3 py-2 text-sm/relaxed">
                <span className="font-mono font-semibold">
                  {o.podsumowanie}.
                </span>{" "}
                Wynik: tura = {tura}, zapis = {zapis}. To {o.nazwaOperacji},{" "}
                {o.nazwaFormy}.
              </p>
            ) : null}
          </div>
        </div>

        {/* Uwagi */}
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5 border p-3 text-sm/relaxed">
            <LabLabel>Osobna instrukcja</LabLabel>
            <p>
              Gdy{" "}
              <code className="font-mono font-medium">tura{o.operator};</code>{" "}
              albo{" "}
              <code className="font-mono font-medium">{o.operator}tura;</code>{" "}
              stoi w osobnej linii, obie formy robią to samo: {o.zwiekszaja}{" "}
              turę o 1, tak jak{" "}
              <code className="font-mono font-medium whitespace-nowrap">
                tura = tura {o.delta > 0 ? "+" : "-"} 1;
              </code>
              . Różnica wychodzi dopiero wtedy, gdy wartość od razu trafia
              dalej, np. do zapis.
            </p>
          </div>
          <div className="flex flex-col gap-1.5 border p-3 text-sm/relaxed">
            <LabLabel className="flex items-center gap-1.5">
              <LightbulbIcon className="size-3.5 text-amber-ink" aria-hidden />
              Dobra rada
            </LabLabel>
            <p>
              Unikaj zmieniania i odczytywania tej samej zmiennej w jednej linii
              z cout, np.{" "}
              <code className="font-mono font-medium whitespace-nowrap">
                cout {"<<"} tura++ {"<<"} tura;
              </code>
              . Taki kod jest mylący, a starsze wersje C++ nie gwarantowały
              nawet, jaki będzie wynik. Lepiej rozpisz to na dwie instrukcje.
            </p>
          </div>
        </div>
      </div>
    </Lab>
  )
}

function NrLinii({ nr }: { nr: number }) {
  return (
    <span
      className="w-9 shrink-0 pr-3 text-right text-muted-foreground tabular-nums select-none"
      aria-hidden
    >
      {nr}
    </span>
  )
}

/** Kawałek linii 2 podświetlany w bieżącym kroku. */
function Kawalek({
  aktywny,
  rodzaj,
  children,
}: {
  aktywny: boolean
  rodzaj: Czynnosc | null
  children: React.ReactNode
}) {
  return (
    <mark
      className={cn(
        "bg-transparent text-inherit motion-safe:transition-colors",
        aktywny &&
          (rodzaj === "zmiana"
            ? "border-b-2 border-amber bg-amber-soft font-semibold text-amber-ink"
            : "bg-signal text-signal-foreground")
      )}
    >
      {children}
    </mark>
  )
}

function Pudelko({
  nazwa,
  wartosc,
  podswietlenie,
  klucz,
  animuj,
  plakietka,
  przylot = false,
}: {
  nazwa: string
  wartosc: number | null
  podswietlenie: Czynnosc | null
  klucz: string
  animuj: boolean
  plakietka?: string
  /** Wartość „przylatuje” z lewej (kopia z innego pudełka). */
  przylot?: boolean
}) {
  return (
    <div
      className={cn(
        "relative flex min-w-0 flex-col gap-1 border-2 bg-card p-3 motion-safe:transition-colors",
        podswietlenie === "zmiana" && "border-amber bg-amber-soft",
        podswietlenie === "odczyt" && "border-signal bg-signal-soft"
      )}
    >
      <span className="flex items-baseline gap-1.5 font-mono text-xs">
        <span className="text-muted-foreground">int</span>
        <span className="font-semibold">{nazwa}</span>
      </span>
      <span
        key={klucz}
        className={cn(
          "font-mono text-3xl font-semibold tabular-nums sm:text-4xl",
          wartosc === null && "text-muted-foreground",
          animuj &&
            (przylot
              ? "motion-safe:animate-in motion-safe:duration-500 motion-safe:fade-in motion-safe:slide-in-from-left-16"
              : "motion-safe:animate-in motion-safe:duration-300 motion-safe:zoom-in-50 motion-safe:fade-in")
        )}
      >
        {wartosc ?? "?"}
        {wartosc === null ? (
          <span className="sr-only"> (jeszcze bez wartości)</span>
        ) : null}
      </span>
      {plakietka ? (
        <span
          className="absolute top-2 right-2 border border-amber bg-card px-1.5 font-mono text-xs font-semibold text-amber-ink"
          aria-hidden
        >
          {plakietka}
        </span>
      ) : null}
    </div>
  )
}
