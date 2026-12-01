"use client"

import * as React from "react"
import {
  ArrowCounterClockwiseIcon,
  CaretRightIcon,
  PauseIcon,
  PlayIcon,
  SquaresFourIcon,
} from "@phosphor-icons/react"

import { Lab, LabLabel } from "@/components/kurs/lab"
import { Button } from "@/components/ui/button"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { cn } from "@/lib/utils"

import {
  KSZTALTY,
  SZEROKOSC,
  WYSOKOSC,
  wzor,
  ZNAKI,
  type Ksztalt,
  type Zdarzenie,
  type Znak,
} from "./generator-wzorow-dane"
import { PoleLiczby } from "./pole-liczby"

/** Odstęp między znakami przy rysowaniu krok po kroku. */
const TEMPO_MS = 280

const ograniczRuch = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches

const wZakresie = (v: number, z: { min: number; max: number }) =>
  Math.min(z.max, Math.max(z.min, Math.round(v)))

/**
 * Generator wzorów: zagnieżdżone pętle for rysują wzór ze znaków
 * (prostokąt, schodki, choinka, ramka, przekątna). Obok siebie: kod C++
 * z bieżącymi liczbami, ekran programu i kratki z numerem wiersza i oraz
 * kolumny j. „Rysuj krok po kroku” wypisuje znak po znaku.
 *
 * @example <GeneratorWzorow ksztalt="schodki" wysokosc={5} />
 */
export function GeneratorWzorow({
  ksztalt = "prostokat",
  wysokosc = 4,
  szerokosc = 6,
}: {
  /** "prostokat", "schodki", "choinka", "ramka" albo "przekatna". */
  ksztalt?: Ksztalt
  /** Liczba wierszy, od 1 do 8. */
  wysokosc?: number
  /** Liczba kolumn (prostokąt i ramka), od 1 do 12. */
  szerokosc?: number
}) {
  const start = {
    k: KSZTALTY.some((x) => x.id === ksztalt) ? ksztalt : "prostokat",
    h: wZakresie(wysokosc, WYSOKOSC),
    w: wZakresie(szerokosc, SZEROKOSC),
  }
  const [k, setK] = React.useState<Ksztalt>(start.k)
  const [h, setH] = React.useState(start.h)
  const [w, setW] = React.useState(start.w)
  const [z, setZ] = React.useState<Znak>("#")
  /** Indeks ostatniego wypisanego zdarzenia; null = cały wzór. */
  const [krok, setKrok] = React.useState<number | null>(null)
  const [gra, setGra] = React.useState(false)
  const [spokojnie, setSpokojnie] = React.useState(false)
  const ksztaltId = React.useId()
  // Przycisk, który znika po kliknięciu, oddaje fokus temu, co go zastąpiło.
  const rysujRef = React.useRef<HTMLButtonElement>(null)
  const dalejRef = React.useRef<HTMLButtonElement>(null)
  const doFokusu = React.useRef<"rysuj" | "dalej" | null>(null)
  React.useEffect(() => {
    if (!doFokusu.current) return
    const cel = doFokusu.current === "rysuj" ? rysujRef : dalejRef
    cel.current?.focus()
    doFokusu.current = null
  })

  const opisKsztaltu = KSZTALTY.find((x) => x.id === k)!
  const wz = React.useMemo(() => wzor(k, h, w, z), [k, h, w, z])
  const ostatni = wz.zdarzenia.length - 1
  const koniec = krok !== null && krok >= ostatni
  const biezace = krok === null ? null : wz.zdarzenia[krok]
  const widoczne =
    krok === null ? wz.zdarzenia : wz.zdarzenia.slice(0, krok + 1)

  // Rysowanie: jeden znak co TEMPO_MS, aż do końca wzoru.
  React.useEffect(() => {
    if (!gra || krok === null || krok >= ostatni) return
    const t = window.setTimeout(() => setKrok(krok + 1), TEMPO_MS)
    return () => window.clearTimeout(t)
  }, [gra, krok, ostatni])

  /** Zmiana ustawień wraca do całego wzoru. */
  const zmien = (f: () => void) => {
    f()
    setKrok(null)
    setGra(false)
  }

  const rysuj = () => {
    const r = ograniczRuch()
    setSpokojnie(r)
    setKrok(0)
    setGra(!r)
  }

  return (
    <Lab
      tytul="Generator wzorów"
      opis="Pętla w pętli rysuje wzór ze znaków. Wybierz kształt, a potem narysuj go krok po kroku."
      akcje={
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() =>
            zmien(() => {
              setK(start.k)
              setH(start.h)
              setW(start.w)
              setZ("#")
            })
          }
          aria-label="Przywróć wartości startowe"
        >
          <ArrowCounterClockwiseIcon />
        </Button>
      }
      stopka="Pętla wewnętrzna wykonuje się od nowa w każdym obrocie pętli zewnętrznej."
    >
      <div className="flex flex-col gap-5">
        {/* Ustawienia */}
        <div className="flex flex-col gap-2">
          <p id={ksztaltId} className="text-sm font-medium">
            Kształt
          </p>
          <ToggleGroup
            aria-labelledby={ksztaltId}
            variant="outline"
            spacing={1}
            className="flex-wrap"
            value={[k]}
            onValueChange={(v) => {
              if (v[0]) zmien(() => setK(v[0] as Ksztalt))
            }}
          >
            {KSZTALTY.map((x) => (
              <ToggleGroupItem key={x.id} value={x.id} className="px-3">
                {x.nazwa}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          <PoleLiczby
            zmienna={{ nazwa: "wysokosc", etykieta: "Wysokość", ...WYSOKOSC }}
            wartosc={h}
            onZmiana={(v) => zmien(() => setH(v))}
          />
          {opisKsztaltu.zSzerokoscia ? (
            <PoleLiczby
              zmienna={{
                nazwa: "szerokosc",
                etykieta: "Szerokość",
                ...SZEROKOSC,
              }}
              wartosc={w}
              onZmiana={(v) => zmien(() => setW(v))}
            />
          ) : null}
          <WyborZnaku znak={z} onZmiana={(v) => zmien(() => setZ(v))} />
        </div>

        <p className="text-sm/relaxed text-muted-foreground">
          {opisKsztaltu.opis}
        </p>

        {/* Rysowanie krok po kroku */}
        {krok === null ? (
          <Button
            ref={rysujRef}
            onClick={() => {
              doFokusu.current = "dalej"
              rysuj()
            }}
            className="w-full sm:w-fit"
          >
            <PlayIcon data-icon="inline-start" />
            Rysuj krok po kroku
          </Button>
        ) : (
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap gap-2">
              {koniec ? (
                <Button variant="outline" onClick={rysuj}>
                  <ArrowCounterClockwiseIcon data-icon="inline-start" />
                  Od nowa
                </Button>
              ) : spokojnie ? null : (
                <Button variant="outline" onClick={() => setGra((g) => !g)}>
                  {gra ? (
                    <PauseIcon data-icon="inline-start" />
                  ) : (
                    <PlayIcon data-icon="inline-start" />
                  )}
                  {gra ? "Pauza" : "Graj"}
                </Button>
              )}
              <Button
                ref={dalejRef}
                onClick={() => {
                  setGra(false)
                  setKrok(Math.min(ostatni, krok + 1))
                }}
                disabled={koniec}
              >
                Dalej
                <CaretRightIcon data-icon="inline-end" />
              </Button>
              <Button
                variant="ghost"
                onClick={() => {
                  doFokusu.current = "rysuj"
                  zmien(() => {})
                }}
              >
                <SquaresFourIcon data-icon="inline-start" />
                Pokaż całość
              </Button>
            </div>
            <p className="font-mono text-xs text-muted-foreground tabular-nums">
              krok {krok + 1} z {ostatni + 1}
            </p>
          </div>
        )}

        <div className="@container">
          <div className="grid items-start gap-5 @xl:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
            <div className="flex min-w-0 flex-col gap-2">
              <LabLabel>Kod · wnętrze funkcji main</LabLabel>
              <Kod kod={wz.kod} biezace={biezace} />
              {biezace ? (
                <Zmienne biezace={biezace} mowi={!gra || koniec} />
              ) : null}
            </div>
            <div className="flex min-w-0 flex-col gap-5">
              <Ekran
                zdarzenia={widoczne}
                wiersze={wz.wiersze}
                kursor={krok !== null}
              />
              <Kratki
                ksztalt={k}
                znak={z}
                zdarzenia={widoczne}
                biezace={biezace}
                wiersze={wz.wiersze}
                kolumny={wz.kolumny}
              />
            </div>
          </div>
        </div>
      </div>
    </Lab>
  )
}

/* ---------- znak ---------- */

function WyborZnaku({
  znak,
  onZmiana,
}: {
  znak: Znak
  onZmiana: (z: Znak) => void
}) {
  const id = React.useId()
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <p id={id} className="text-sm font-medium">
        Znak
      </p>
      <ToggleGroup
        aria-labelledby={id}
        variant="outline"
        spacing={0}
        value={[znak]}
        onValueChange={(v) => {
          if (v[0]) onZmiana(v[0] as Znak)
        }}
      >
        {ZNAKI.map((x) => (
          <ToggleGroupItem
            key={x}
            value={x}
            aria-label={`Znak ${x}`}
            className="w-10 font-mono text-sm md:w-9"
          >
            {x}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </div>
  )
}

/* ---------- kod ---------- */

function Kod({ kod, biezace }: { kod: string[]; biezace: Zdarzenie | null }) {
  return (
    <ol
      aria-label="Kod programu"
      className="border bg-muted/30 py-2 font-mono text-xs/5"
    >
      {kod.map((tekst, i) => {
        const stan =
          biezace?.linia === i
            ? "teraz"
            : biezace?.kontekst.includes(i)
              ? "petla"
              : "zwykla"
        // Długie linie zawijają się z wcięciem wiszącym (o 4 znaki głębiej).
        const wciecie = tekst.length - tekst.trimStart().length
        return (
          <li
            key={i}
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
                "w-7 shrink-0 pr-2 text-right tabular-nums select-none",
                stan === "teraz"
                  ? "text-signal-foreground/80"
                  : "text-muted-foreground"
              )}
              aria-hidden
            >
              {i + 1}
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

/** Bieżące i oraz j przy rysowaniu krok po kroku. */
function Zmienne({ biezace: d, mowi }: { biezace: Zdarzenie; mowi: boolean }) {
  const co =
    d.tekst === "\n"
      ? "koniec wiersza"
      : d.tekst === " "
        ? "spacja"
        : `znak ${d.tekst}`
  return (
    <div
      aria-live={mowi ? "polite" : "off"}
      className="flex flex-wrap items-center gap-x-3 gap-y-1 border px-3 py-1.5"
    >
      <LabLabel>Zmienne</LabLabel>
      <span className="flex flex-wrap gap-x-3 font-mono text-xs tabular-nums">
        <span className="px-1">i = {d.i}</span>
        {d.j !== undefined ? <span className="px-1">j = {d.j}</span> : null}
      </span>
      <span className="text-xs text-muted-foreground">{co}</span>
    </div>
  )
}

/* ---------- ekran ---------- */

function Ekran({
  zdarzenia,
  wiersze,
  kursor,
}: {
  zdarzenia: Zdarzenie[]
  wiersze: number
  kursor: boolean
}) {
  const tekst = zdarzenia.map((d) => d.tekst).join("")
  return (
    <div className="flex flex-col gap-2">
      <LabLabel>Ekran</LabLabel>
      <pre
        aria-label="Ekran programu"
        className="overflow-x-auto bg-konsola px-3 py-2 font-mono text-[0.8125rem]/6 text-konsola-tekst"
        // Stała wysokość: ekran nie skacze, gdy wiersze się dopisują.
        style={{ minHeight: `${wiersze * 1.5 + 1}rem` }}
      >
        {tekst}
        {kursor ? (
          <span
            aria-hidden
            className="inline-block h-[1.1em] w-[0.6em] translate-y-[0.15em] bg-konsola-wejscie/70"
          />
        ) : null}
      </pre>
    </div>
  )
}

/* ---------- kratki ---------- */

function Kratki({
  ksztalt,
  znak,
  zdarzenia,
  biezace,
  wiersze,
  kolumny,
}: {
  ksztalt: Ksztalt
  znak: Znak
  zdarzenia: Zdarzenie[]
  biezace: Zdarzenie | null
  wiersze: number
  kolumny: number
}) {
  // Kratka [i][kolumna] → zdarzenie, które ją wypisało. Ostatnia kolumna
  // to miejsce na znak końca wiersza (endl).
  const siatka: (Zdarzenie | undefined)[][] = Array.from(
    { length: wiersze },
    () => Array(kolumny + 1).fill(undefined)
  )
  const dlugosc = Array(wiersze).fill(0)
  for (const d of zdarzenia) {
    if (d.kolumna !== undefined) {
      siatka[d.i][d.kolumna] = d
      dlugosc[d.i] = d.kolumna + 1
    } else {
      siatka[d.i][dlugosc[d.i]] = d
    }
  }
  const choinka = ksztalt === "choinka"
  const kolBiezaca = biezace?.kolumna

  return (
    <figure className="flex flex-col gap-2">
      <LabLabel>Kratki · wiersz i, kolumna j</LabLabel>
      <div
        role="img"
        aria-label="Kratki z tym samym wzorem co na ekranie. Każda kratka to jeden znak wypisany dla pary i, j."
        className="grid w-full justify-start gap-px font-mono text-xs tabular-nums"
        style={{
          gridTemplateColumns: `1.5rem repeat(${kolumny + 1}, minmax(0, 1.5rem))`,
        }}
      >
        {/* nagłówek kolumn: j */}
        <span aria-hidden />
        {Array.from({ length: kolumny + 1 }, (_, c) => (
          <span
            key={c}
            className={cn(
              "text-center text-[0.625rem] text-muted-foreground",
              !choinka && c === kolBiezaca && "font-semibold text-signal-ink"
            )}
          >
            {choinka || c === kolumny ? "" : c}
          </span>
        ))}
        {siatka.map((wiersz, i) => (
          <React.Fragment key={i}>
            <span
              className={cn(
                "flex items-center justify-center text-[0.625rem] text-muted-foreground",
                biezace?.i === i && "font-semibold text-signal-ink"
              )}
            >
              {i}
            </span>
            {wiersz.map((d, c) => (
              <Kratka key={c} d={d} znak={znak} teraz={d === biezace && !!d} />
            ))}
          </React.Fragment>
        ))}
      </div>
      <figcaption className="text-xs/relaxed text-muted-foreground">
        {choinka
          ? "Wiersz to i. Obie pętle wewnętrzne liczą j od 0, dlatego nad kratkami nie ma numerów j."
          : "Wiersz to i, kolumna to j. Znak ↵ to cout << endl na końcu wiersza."}
      </figcaption>
    </figure>
  )
}

function Kratka({
  d,
  znak,
  teraz,
}: {
  d: Zdarzenie | undefined
  znak: Znak
  teraz: boolean
}) {
  if (!d) return <span className="aspect-square bg-muted/50" />
  const endl = d.tekst === "\n"
  const spacja = d.tekst === " "
  const opis = endl
    ? `i = ${d.i}: cout << endl`
    : `i = ${d.i}, j = ${d.j}: ${spacja ? "spacja" : d.tekst}`
  return (
    <span
      title={opis}
      className={cn(
        "flex aspect-square items-center justify-center border motion-safe:transition-colors motion-safe:duration-150",
        teraz
          ? "border-signal bg-signal font-semibold text-signal-foreground"
          : endl
            ? "border-transparent text-muted-foreground"
            : d.tekst === znak
              ? "border-signal/50 bg-signal-soft font-semibold text-signal-ink"
              : spacja
                ? "border-dashed border-muted-foreground/40 bg-card"
                : "bg-card text-muted-foreground"
      )}
    >
      {endl ? "↵" : spacja ? "" : d.tekst}
    </span>
  )
}
