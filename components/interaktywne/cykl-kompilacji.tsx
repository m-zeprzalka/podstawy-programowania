"use client"

import * as React from "react"
import {
  AppWindowIcon,
  ArrowBendUpLeftIcon,
  ArrowCounterClockwiseIcon,
  ArrowDownIcon,
  ArrowLeftIcon,
  BinaryIcon,
  BooksIcon,
  CaretLeftIcon,
  CaretRightIcon,
  CheckCircleIcon,
  CheckIcon,
  FileCodeIcon,
  FileCppIcon,
  FastForwardIcon,
  GearSixIcon,
  HashIcon,
  LinkIcon,
  PauseIcon,
  PlayIcon,
  TerminalWindowIcon,
  WrenchIcon,
  XCircleIcon,
  type Icon,
} from "@phosphor-icons/react"

import { Lab, LabLabel } from "@/components/kurs/lab"
import { Button } from "@/components/ui/button"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { cn } from "@/lib/utils"

import {
  ETAPY,
  KOD_BIBLIOTEK,
  NAZWY_BLEDOW,
  PETLE,
  SCENARIUSZE,
  type Blad,
  type EtapId,
  type Rozkaz,
  type ScenariuszId,
  type Wersja,
} from "./cykl-kompilacji-dane"

/** Odstęp między etapami w trybie „Przepuść cały program”. */
const TEMPO_MS = 1000

const IKONY: Record<EtapId, Icon> = {
  zrodlo: FileCppIcon,
  preprocesor: HashIcon,
  zmodyfikowany: FileCodeIcon,
  kompilator: GearSixIcon,
  maszynowy: BinaryIcon,
  linker: LinkIcon,
  exe: AppWindowIcon,
  uruchom: PlayIcon,
  wynik: TerminalWindowIcon,
}

const OSTATNI = ETAPY.length - 1

type StanEtapu = "zrobiony" | "biezacy" | "blad" | "czeka" | "zatrzymany"

const OPIS_STANU: Record<StanEtapu, string> = {
  zrobiony: "zrobione",
  biezacy: "teraz",
  blad: "tu zatrzymał się błąd",
  czeka: "jeszcze nie",
  zatrzymany: "nie doszło do tego etapu",
}

/**
 * Taśma „Cykl rozwoju programu w C++” (W01, slajd 17): kod źródłowy →
 * preprocesor → kompilator → kod maszynowy → linker z kodem bibliotek →
 * plik wykonywalny → uruchomienie → wynik. Można wprowadzić błąd i zobaczyć,
 * na którym etapie program się zatrzyma, a potem go poprawić.
 *
 * @example <CyklKompilacji bladStartowy="srednik" />
 */
export function CyklKompilacji({
  bladStartowy = "brak",
}: {
  /** "brak", "include", "srednik", "linker", "zero" albo "wzor". */
  bladStartowy?: ScenariuszId
}) {
  const [scenId, setScenId] = React.useState<ScenariuszId>(bladStartowy)
  const [poprawiony, setPoprawiony] = React.useState(false)
  const [krok, setKrok] = React.useState(0)
  const [graj, setGraj] = React.useState(false)
  const etykietaId = React.useId()
  const tytulId = React.useId()

  const scen = SCENARIUSZE.find((s) => s.id === scenId) ?? SCENARIUSZE[0]
  const wersja = poprawiony && scen.poprawiona ? scen.poprawiona : scen.wersja
  const blad = poprawiony ? undefined : scen.blad
  const stop = blad ? ETAPY.findIndex((e) => e.id === blad.etap) : OSTATNI
  const naBledzie = Boolean(blad) && krok === stop
  const odtwarza = graj && krok < stop
  const etap = ETAPY[krok]

  React.useEffect(() => {
    if (!odtwarza) return
    const id = window.setTimeout(
      () => setKrok((k) => Math.min(k + 1, stop)),
      TEMPO_MS
    )
    return () => window.clearTimeout(id)
  }, [odtwarza, krok, stop])

  const idz = (n: number) => {
    setGraj(false)
    setKrok(Math.max(0, Math.min(n, stop)))
  }

  const przelaczOdtwarzanie = () => {
    if (odtwarza) {
      setGraj(false)
      return
    }
    if (krok >= stop) setKrok(0)
    setGraj(true)
  }

  const wybierz = (id: ScenariuszId) => {
    setScenId(id)
    setPoprawiony(false)
    setGraj(false)
    setKrok(0)
  }

  const popraw = () => {
    setPoprawiony(true)
    setKrok(0)
    setGraj(true)
  }

  const stanEtapu = (i: number): StanEtapu => {
    if (naBledzie && i === stop) return "blad"
    if (i === krok) return "biezacy"
    if (i < krok) return "zrobiony"
    if (naBledzie && i > stop) return "zatrzymany"
    return "czeka"
  }

  // Pętla powrotna rysowana od etapu z błędem do kodu źródłowego.
  const petla = naBledzie ? stop : -1

  return (
    <Lab
      tytul="Cykl rozwoju programu w C++"
      opis="Przepuść program przez kolejne etapy: od tekstu w pliku .cpp do wyniku na ekranie. Potem wprowadź do niego błąd i zobacz, na którym etapie program utknie."
      akcje={
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() => wybierz(scenId)}
          aria-label="Od nowa"
        >
          <ArrowCounterClockwiseIcon />
        </Button>
      }
      stopka="W tym kursie kompilator Clang i linker działają w przeglądarce. Zamiast pliku .exe powstaje plik .wasm (WebAssembly), który uruchamia przeglądarka."
    >
      <div className="flex flex-col gap-5">
        {/* Wybór błędu */}
        <div className="flex flex-col gap-2">
          <LabLabel id={etykietaId}>Wprowadź błąd</LabLabel>
          <ToggleGroup
            value={[scenId]}
            onValueChange={(v) => {
              if (v[0]) wybierz(v[0] as ScenariuszId)
            }}
            variant="outline"
            aria-labelledby={etykietaId}
            className="w-full flex-wrap"
          >
            {SCENARIUSZE.map((s) => (
              <ToggleGroupItem key={s.id} value={s.id}>
                {s.etykieta}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>

        {/* Sterowanie */}
        <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
          <Button
            variant="outline"
            onClick={() => idz(krok - 1)}
            disabled={krok <= 0}
          >
            <CaretLeftIcon data-icon="inline-start" />
            Wstecz
          </Button>
          <Button onClick={() => idz(krok + 1)} disabled={krok >= stop}>
            Dalej
            <CaretRightIcon data-icon="inline-end" />
          </Button>
          <Button
            variant="outline"
            className="col-span-2"
            onClick={przelaczOdtwarzanie}
            aria-pressed={odtwarza}
          >
            {odtwarza ? (
              <PauseIcon data-icon="inline-start" weight="fill" />
            ) : (
              <FastForwardIcon data-icon="inline-start" weight="fill" />
            )}
            {odtwarza ? "Pauza" : "Przepuść cały program"}
          </Button>
          <Button
            variant="ghost"
            className="col-span-2"
            onClick={() => wybierz(scenId)}
          >
            <ArrowCounterClockwiseIcon data-icon="inline-start" />
            Od nowa
          </Button>
        </div>

        <div className="flex flex-col gap-5 md:grid md:grid-cols-[15.5rem_minmax(0,1fr)] md:items-start">
          {/* Taśma etapów */}
          <div className="order-last flex flex-col gap-2 md:order-none">
            <LabLabel>Taśma</LabLabel>
            <ol aria-label="Etapy budowania programu" className="flex flex-col">
              {ETAPY.map((e, i) => (
                <WierszEtapu
                  key={e.id}
                  nr={i}
                  stan={stanEtapu(i)}
                  petla={petla}
                  ostatni={i === OSTATNI}
                  przygaszonyLacznik={naBledzie && i >= stop}
                />
              ))}
            </ol>
            <Legenda />
          </div>

          {/* Panel bieżącego etapu */}
          <section
            aria-labelledby={tytulId}
            className="flex min-w-0 flex-col gap-3 border bg-background p-3 md:p-4"
          >
            <div aria-live="polite" className="flex flex-col gap-1.5">
              <p className="font-mono text-[0.6875rem] tracking-widest text-muted-foreground uppercase">
                Etap {krok + 1} z {ETAPY.length} ·{" "}
                {etap.rodzaj === "plik" ? "plik" : "narzędzie"}
              </p>
              <h4
                id={tytulId}
                className={cn(
                  "flex flex-wrap items-baseline gap-x-2 text-base font-semibold",
                  naBledzie && "text-destructive"
                )}
              >
                {etap.nazwa}
                {etap.rozszerzenie ? (
                  <span className="font-mono text-xs font-normal text-muted-foreground">
                    {etap.rozszerzenie}
                  </span>
                ) : null}
              </h4>
              <p className="text-sm/relaxed">
                <ZKodem tekst={etap.opis} />
              </p>
              {naBledzie && blad ? (
                <p className="sr-only">
                  {NAZWY_BLEDOW[blad.rodzaj]}. {bezZnacznikow(blad.wyjasnienie)}
                </p>
              ) : null}
            </div>

            <ZawartoscEtapu
              etap={etap.id}
              wersja={wersja}
              blad={naBledzie ? blad : undefined}
              poprawiony={poprawiony}
              onPopraw={popraw}
            />
          </section>
        </div>
      </div>
    </Lab>
  )
}

/* ---------- Taśma ---------- */

function WierszEtapu({
  nr,
  stan,
  petla,
  ostatni,
  przygaszonyLacznik,
}: {
  nr: number
  stan: StanEtapu
  petla: number
  ostatni: boolean
  przygaszonyLacznik: boolean
}) {
  const e = ETAPY[nr]
  const Ikona = IKONY[e.id]
  const wPetli = petla > 0

  return (
    <li
      aria-current={stan === "biezacy" || stan === "blad" ? "step" : undefined}
      className="grid grid-cols-[1rem_minmax(0,1fr)]"
    >
      {/* Pętla powrotna: lewa kolumna, wiersz z etapem */}
      <div className="relative" aria-hidden>
        {wPetli && nr === 0 ? (
          <>
            <span className="absolute top-1/2 bottom-0 left-1/2 w-0.5 -translate-x-1/2 bg-destructive" />
            <span className="absolute top-1/2 right-0 left-1/2 h-0.5 -translate-y-1/2 bg-destructive" />
            <CaretRightIcon
              weight="fill"
              className="absolute top-1/2 -right-1.5 size-3.5 -translate-y-1/2 text-destructive"
            />
          </>
        ) : null}
        {wPetli && nr > 0 && nr < petla ? (
          <span className="absolute inset-y-0 left-1/2 w-0.5 -translate-x-1/2 bg-destructive" />
        ) : null}
        {wPetli && nr === petla ? (
          <>
            <span className="absolute top-0 bottom-1/2 left-1/2 w-0.5 -translate-x-1/2 bg-destructive" />
            <span className="absolute top-1/2 right-0 left-1/2 h-0.5 -translate-y-1/2 bg-destructive" />
          </>
        ) : null}
      </div>

      <div className="flex min-w-0 items-stretch gap-1">
        <div
          className={cn(
            "flex min-h-10 min-w-0 flex-1 items-center gap-2 border px-2.5 py-1.5 text-sm motion-safe:transition-colors motion-safe:duration-300",
            e.rodzaj === "narzedzie" ? "bg-muted/60 font-medium" : "bg-card",
            stan === "biezacy" &&
              "border-signal bg-signal-soft motion-safe:animate-bit-on",
            stan === "blad" &&
              "border-destructive bg-destructive/10 text-destructive",
            stan === "czeka" && "text-muted-foreground",
            stan === "zatrzymany" &&
              "border-dashed bg-transparent text-muted-foreground opacity-60"
          )}
        >
          <Ikona
            className={cn(
              "size-4 shrink-0",
              stan === "biezacy" && "text-signal-ink"
            )}
            weight={e.rodzaj === "narzedzie" ? "fill" : "regular"}
            aria-hidden
          />
          <span className="min-w-0 flex-1 leading-tight">
            {e.nazwa}
            {e.rozszerzenie ? (
              <span className="ml-1.5 font-mono text-[0.6875rem] font-normal whitespace-nowrap text-muted-foreground">
                {e.rozszerzenie}
              </span>
            ) : null}
            <span className="sr-only"> ({OPIS_STANU[stan]})</span>
          </span>
          {stan === "zrobiony" ? (
            <CheckIcon
              className="size-3.5 shrink-0 text-signal-ink"
              weight="bold"
              aria-hidden
            />
          ) : stan === "blad" ? (
            <XCircleIcon
              className="size-4 shrink-0"
              weight="fill"
              aria-hidden
            />
          ) : stan === "biezacy" ? (
            <span className="size-2 shrink-0 bg-signal" aria-hidden />
          ) : null}
        </div>

        {e.id === "linker" ? (
          <>
            <ArrowLeftIcon
              className="size-3.5 shrink-0 self-center text-muted-foreground"
              aria-hidden
            />
            <div
              className={cn(
                "flex w-[6.25rem] shrink-0 items-center gap-1.5 border border-dashed bg-card px-2 py-1 text-xs leading-tight",
                stan === "czeka" || stan === "zatrzymany"
                  ? "text-muted-foreground"
                  : "",
                stan === "zatrzymany" && "opacity-60"
              )}
            >
              <BooksIcon className="size-4 shrink-0" aria-hidden />
              <span>
                {KOD_BIBLIOTEK.nazwa}
                <span className="sr-only">: dołącza go linker</span>
              </span>
            </div>
          </>
        ) : null}
      </div>

      {/* Łącznik do następnego etapu */}
      {ostatni ? null : (
        <>
          <div className="relative h-4" aria-hidden>
            {nr < petla ? (
              <span className="absolute inset-y-0 left-1/2 w-0.5 -translate-x-1/2 bg-destructive" />
            ) : null}
          </div>
          <div
            className={cn(
              "flex h-4 items-center pl-3 text-muted-foreground",
              przygaszonyLacznik && "opacity-30"
            )}
            aria-hidden
          >
            <ArrowDownIcon className="size-3.5" />
          </div>
        </>
      )}
    </li>
  )
}

function Legenda() {
  return (
    <div className="flex flex-col gap-1.5 pl-4 text-xs text-muted-foreground">
      <p className="flex flex-wrap gap-x-4 gap-y-1">
        <span className="flex items-center gap-1.5">
          <span className="size-3 border bg-card" aria-hidden />
          plik
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-3 border bg-muted" aria-hidden />
          narzędzie
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-0.5 w-3 bg-destructive" aria-hidden />
          powrót do kodu
        </span>
      </p>
    </div>
  )
}

/* ---------- Panel z zawartością etapu ---------- */

function ZawartoscEtapu({
  etap,
  wersja,
  blad,
  poprawiony,
  onPopraw,
}: {
  etap: EtapId
  wersja: Wersja
  blad?: Blad
  poprawiony: boolean
  onPopraw: () => void
}) {
  const uwaga = wersja.uwagi?.[etap]
  const blok = blad ? (
    <BlokBledu blad={blad} wersja={wersja} onPopraw={onPopraw} />
  ) : null

  switch (etap) {
    case "zrodlo":
      return (
        <Plik nazwa="loch.cpp" ikona={FileCppIcon}>
          <Kod
            linie={wersja.kod}
            wyroznione={wersja.linie}
            rodzaj={poprawiony ? "poprawka" : "blad"}
          />
        </Plik>
      )
    case "preprocesor":
      return (
        blok ?? (
          <Lista
            punkty={[
              "Usuwa komentarze, czyli wszystko od `//` do końca linii.",
              "W miejsce `#include <iostream>` wkleja zawartość pliku `iostream`.",
            ]}
          />
        )
      )
    case "zmodyfikowany":
      return (
        <Plik nazwa="loch.cpp po preprocesorze" ikona={FileCodeIcon}>
          <KodPoPreprocesorze linie={wersja.kod} />
        </Plik>
      )
    case "kompilator":
      return (
        blok ?? (
          <Lista
            punkty={[
              "Kod jest zgodny z zasadami C++.",
              "Powstaje kod maszynowy.",
            ]}
            uwaga={uwaga}
          />
        )
      )
    case "maszynowy":
      return (
        <Plik nazwa="loch.o" ikona={BinaryIcon}>
          <Bajty rozkazy={wersja.rozkazy ?? []} legenda={wersja.legenda} />
        </Plik>
      )
    case "linker":
      return (
        blok ?? (
          <Lista
            punkty={[
              "Dołącza kod bibliotek, m.in. kod, który stoi za `cout` i `endl`.",
              "Uzupełnia puste adresy w wywołaniach.",
              "Skleja wszystko w jeden plik wykonywalny.",
            ]}
            uwaga={uwaga}
          />
        )
      )
    case "exe":
      return (
        <Plik nazwa="loch.exe" ikona={AppWindowIcon}>
          <div className="flex flex-col gap-2 p-3 text-sm/relaxed">
            <p className="font-mono text-base tracking-wide">
              4d 5a <span className="text-muted-foreground">…</span>
            </p>
            <p className="text-muted-foreground">
              <ZKodem tekst="Każdy plik .exe w Windows zaczyna się od bajtów `4d 5a`, czyli liter MZ. Plik .wasm z naszego kursu zaczyna się od `00 61 73 6d`, czyli znaku zero i liter asm." />
            </p>
          </div>
        </Plik>
      )
    case "uruchom":
      return (
        blok ?? (
          <Lista
            punkty={[
              "Program trafia do pamięci.",
              "Procesor wykonuje rozkazy po kolei.",
              "Na końcu `return 0;` przekazuje systemowi: sukces.",
            ]}
            uwaga={uwaga}
          />
        )
      )
    case "wynik":
      return (
        <div className="flex flex-col gap-3">
          <Konsola linie={wersja.wyjscie ?? []} />
          {blok ?? (
            <p className="flex items-start gap-2 text-sm/relaxed font-medium text-signal-ink">
              <CheckCircleIcon
                className="mt-0.5 size-4 shrink-0"
                weight="fill"
                aria-hidden
              />
              {poprawiony
                ? "Działa! Po poprawce program przeszedł przez wszystkie etapy i wypisał dobry wynik."
                : "Program przeszedł przez wszystkie etapy i wypisał dobry wynik."}
            </p>
          )}
        </div>
      )
  }
}

function Plik({
  nazwa,
  ikona: Ikona,
  children,
}: {
  nazwa: string
  ikona: Icon
  children: React.ReactNode
}) {
  return (
    <figure className="flex min-w-0 flex-col border">
      <figcaption className="flex items-center gap-1.5 border-b bg-muted/60 px-2.5 py-1.5 font-mono text-xs">
        <Ikona className="size-3.5 shrink-0" aria-hidden />
        {nazwa}
      </figcaption>
      {children}
    </figure>
  )
}

function Kod({
  linie,
  wyroznione,
  rodzaj,
}: {
  linie: string[]
  wyroznione: number[]
  rodzaj: "blad" | "poprawka"
}) {
  return (
    <ol className="overflow-x-auto py-1.5 font-mono text-xs/5">
      {linie.map((tekst, i) => {
        const w = wyroznione.includes(i + 1)
        return (
          <li
            key={i}
            className={cn(
              "flex min-w-max border-l-2 border-transparent pr-3",
              w &&
                (rodzaj === "blad"
                  ? "border-amber bg-amber-soft"
                  : "border-signal bg-signal-soft")
            )}
          >
            <span
              className="w-7 shrink-0 pr-2 text-right text-muted-foreground tabular-nums select-none"
              aria-hidden
            >
              {i + 1}
            </span>
            <code className="whitespace-pre">{tekst || " "}</code>
            {w ? (
              <span
                className={cn(
                  "ml-3 self-center font-sans text-[0.625rem] font-medium uppercase",
                  rodzaj === "blad" ? "text-amber-ink" : "text-signal-ink"
                )}
              >
                {rodzaj === "blad" ? "← błąd" : "← poprawka"}
              </span>
            ) : null}
          </li>
        )
      })}
    </ol>
  )
}

/** Kod po preprocesorze: bez komentarzy, #include zastąpione plikiem. */
function KodPoPreprocesorze({ linie }: { linie: string[] }) {
  const wynik = linie
    .filter((l) => !l.trimStart().startsWith("//"))
    .map((l) => l.replace(/\s*\/\/.*$/, ""))
  return (
    <div className="flex flex-col overflow-x-auto py-1.5 font-mono text-xs/5">
      {wynik.map((tekst, i) =>
        tekst.startsWith("#include") ? (
          <div
            key={i}
            className="mx-2 my-1 border border-dashed bg-muted/50 px-2.5 py-2 font-sans text-xs/relaxed text-muted-foreground"
          >
            <span className="font-medium text-foreground">
              Tu było {tekst}.
            </span>{" "}
            <ZKodem tekst="Teraz stoją tu tysiące linii z pliku `iostream`, m.in. informacje o tym, czym są `cout` i `endl`." />
          </div>
        ) : (
          <code key={i} className="block min-w-max px-3 whitespace-pre">
            {tekst || " "}
          </code>
        )
      )}
      <p className="mx-3 mt-1.5 font-sans text-xs text-muted-foreground">
        Komentarze zniknęły. Kompilator ich nie potrzebuje.
      </p>
    </div>
  )
}

function Bajty({ rozkazy, legenda }: { rozkazy: Rozkaz[]; legenda?: string }) {
  return (
    <div className="flex flex-col gap-3 p-3">
      <p className="flex flex-wrap gap-x-2 gap-y-1 font-mono text-xs/5">
        {rozkazy.map((r, i) => (
          <span
            key={i}
            className={cn(
              "px-0.5",
              r.znacznik === "wywolanie" && "bg-amber-soft text-amber-ink",
              r.znacznik === "wazne" &&
                "bg-muted font-semibold text-chart-3 ring-1 ring-chart-3"
            )}
          >
            {r.bajty}
          </span>
        ))}
      </p>
      <div className="flex flex-col gap-1.5 text-xs/relaxed">
        <p className="text-muted-foreground">
          <ZKodem tekst="Tak wygląda funkcja `main` po kompilacji: bajty zapisane szesnastkowo (g++, procesor x86-64)." />
        </p>
        <p>
          <span className="bg-amber-soft px-1 font-mono text-amber-ink">
            e8 00 00 00 00
          </span>{" "}
          <ZKodem tekst="to rozkaz „wywołaj funkcję” z pustym adresem. Kod `cout` jest w bibliotece, więc adres wpisze dopiero linker." />
        </p>
        {legenda ? (
          <p>
            <span
              className="mr-1.5 inline-block size-2.5 bg-muted ring-1 ring-chart-3"
              aria-hidden
            />
            <ZKodem tekst={legenda} />
          </p>
        ) : null}
      </div>
    </div>
  )
}

function Konsola({
  linie,
  blad,
}: {
  linie: string[]
  /** Komunikat o awarii programu (zamiast „[koniec programu]”). */
  blad?: string
}) {
  return (
    <div
      role="log"
      aria-label="Konsola programu"
      className="flex min-h-16 flex-col bg-konsola px-3 py-2 font-mono text-xs/5 text-konsola-tekst"
    >
      {linie.map((l, i) => (
        <span key={i} className="whitespace-pre-wrap">
          {l}
        </span>
      ))}
      {blad ? (
        <span className="mt-1 whitespace-pre-wrap text-konsola-blad">
          {blad}
        </span>
      ) : (
        <span className="mt-1 text-konsola-info">[koniec programu]</span>
      )}
    </div>
  )
}

function Lista({ punkty, uwaga }: { punkty: string[]; uwaga?: string }) {
  return (
    <div className="flex flex-col gap-2">
      <ul className="flex flex-col gap-1.5 text-sm/relaxed">
        {punkty.map((p) => (
          <li key={p} className="flex items-start gap-2">
            <CheckIcon
              className="mt-1 size-3.5 shrink-0 text-signal-ink"
              weight="bold"
              aria-hidden
            />
            <span>
              <ZKodem tekst={p} />
            </span>
          </li>
        ))}
      </ul>
      {uwaga ? (
        <p className="border-l-2 border-amber bg-amber-soft px-3 py-2 text-sm/relaxed">
          <ZKodem tekst={uwaga} />
        </p>
      ) : null}
    </div>
  )
}

function BlokBledu({
  blad,
  wersja,
  onPopraw,
}: {
  blad: Blad
  wersja: Wersja
  onPopraw: () => void
}) {
  const petla =
    blad.rodzaj === "wykonania" || blad.rodzaj === "logiczny"
      ? PETLE.uruchomienie
      : PETLE.budowanie
  return (
    <div className="flex flex-col gap-3">
      {blad.rodzaj === "wykonania" ? (
        <Konsola
          linie={wersja.wyjscie ?? []}
          blad="Błąd działania programu: dzielenie przez zero. Kompilator tego nie wykrył, bo dzielnik był znany dopiero w trakcie działania."
        />
      ) : null}
      <div className="flex flex-col gap-2.5 border border-destructive bg-destructive/5 p-3">
        <p className="flex items-center gap-2 text-sm font-semibold text-destructive">
          <XCircleIcon className="size-4 shrink-0" weight="fill" aria-hidden />
          {NAZWY_BLEDOW[blad.rodzaj]}
        </p>
        {blad.komunikaty?.map((k) => (
          <div key={k.tekst} className="flex min-w-0 flex-col gap-0.5">
            <span className="text-xs text-muted-foreground">{k.skad}:</span>
            <code
              lang="en"
              className="bg-background px-2 py-1 font-mono text-xs whitespace-pre-wrap"
            >
              {k.tekst}
            </code>
          </div>
        ))}
        {wersja.oczekiwane ? (
          <p className="bg-background px-2 py-1 font-mono text-xs">
            {wersja.oczekiwane}
          </p>
        ) : null}
        <p className="text-sm/relaxed">
          <ZKodem tekst={blad.wyjasnienie} />
        </p>
        <p className="flex items-start gap-2 text-sm/relaxed">
          <ArrowBendUpLeftIcon
            className="mt-0.5 size-4 shrink-0 text-destructive"
            weight="bold"
            aria-hidden
          />
          <span>
            {`Wróć do kodu źródłowego. Na schemacie z wykładu to strzałka „${petla}”. `}
            <ZKodem tekst={blad.naprawa} />
          </span>
        </p>
        <Button onClick={onPopraw} className="self-start">
          <WrenchIcon data-icon="inline-start" />
          Popraw i zbuduj od nowa
        </Button>
      </div>
    </div>
  )
}

/** Tekst z fragmentami kodu w `backtickach`. */
function ZKodem({ tekst }: { tekst: string }) {
  return tekst.split("`").map((czesc, i) =>
    i % 2 ? (
      <code
        key={i}
        className="bg-muted px-1 font-mono text-[0.9em] whitespace-nowrap"
      >
        {czesc}
      </code>
    ) : (
      <React.Fragment key={i}>{czesc}</React.Fragment>
    )
  )
}

const bezZnacznikow = (tekst: string) => tekst.replaceAll("`", "")
