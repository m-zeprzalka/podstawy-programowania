"use client"

import * as React from "react"
import {
  ArrowCounterClockwiseIcon,
  CheckIcon,
  CircleIcon,
  MinusIcon,
  PlusIcon,
  TargetIcon,
  XIcon,
} from "@phosphor-icons/react"

import { Lab, LabLabel } from "@/components/kurs/lab"
import { Button } from "@/components/ui/button"
import { Slider } from "@/components/ui/slider"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { cn } from "@/lib/utils"

type Tryb = "miedzy" | "poza"

/** Ustawienie osi: końce a < b i czy każdy z nich należy do zbioru. */
type Przedzial = {
  a: number
  b: number
  /** Pełne kółko przy a: liczba a należy do zbioru. */
  aDomkniety: boolean
  /** Pełne kółko przy b: liczba b należy do zbioru. */
  bDomkniety: boolean
  /** "miedzy": przedział od a do b (&&). "poza": dwie półproste (||). */
  tryb: Tryb
}

const DOMYSLNY: Przedzial = {
  a: 3,
  b: 5,
  aDomkniety: true,
  bDomkniety: false,
  tryb: "miedzy",
}

/* ---------- logika ---------- */

/** Operatory porównania dla lewego i prawego końca. */
function operatory(p: Przedzial) {
  return p.tryb === "miedzy"
    ? {
        l: p.aDomkniety ? ">=" : ">",
        p: p.bDomkniety ? "<=" : "<",
        laczy: "&&",
      }
    : {
        l: p.aDomkniety ? "<=" : "<",
        p: p.bDomkniety ? ">=" : ">",
        laczy: "||",
      }
}

function porownaj(x: number, op: string, y: number) {
  switch (op) {
    case ">=":
      return x >= y
    case ">":
      return x > y
    case "<=":
      return x <= y
    default:
      return x < y
  }
}

function spelnia(p: Przedzial, x: number) {
  const o = operatory(p)
  const l = porownaj(x, o.l, p.a)
  const r = porownaj(x, o.p, p.b)
  return p.tryb === "miedzy" ? l && r : l || r
}

/** Liczba w zapisie matematycznym (minus typograficzny). */
const mat = (n: number) => (n < 0 ? `−${-n}` : String(n))

function zapisMatematyczny(p: Przedzial, z: string) {
  if (p.tryb === "miedzy")
    return `${z} ∈ ${p.aDomkniety ? "<" : "("}${mat(p.a)}, ${mat(p.b)}${p.bDomkniety ? ">" : ")"}`
  return `${z} ∈ (−∞, ${mat(p.a)}${p.aDomkniety ? ">" : ")"} ∪ ${p.bDomkniety ? "<" : "("}${mat(p.b)}, +∞)`
}

function warunekCpp(p: Przedzial, z: string) {
  const o = operatory(p)
  return `${z} ${o.l} ${p.a} ${o.laczy} ${z} ${o.p} ${p.b}`
}

function zdanie(p: Przedzial, z: string) {
  if (p.tryb === "miedzy") {
    const l = p.aDomkniety ? `co najmniej ${p.a}` : `więcej niż ${p.a}`
    const r = p.bDomkniety ? `co najwyżej ${p.b}` : `mniej niż ${p.b}`
    return `Prawda, gdy ${z} wynosi ${l} i jednocześnie ${r}.`
  }
  const l = p.aDomkniety ? `co najwyżej ${p.a}` : `mniej niż ${p.a}`
  const r = p.bDomkniety ? `co najmniej ${p.b}` : `więcej niż ${p.b}`
  return `Prawda, gdy ${z} wynosi ${l} lub ${r}.`
}

const nalezy = (n: number, tak: boolean) =>
  `Liczba ${n} ${tak ? "należy" : "nie należy"} do zbioru`

/** Co jest nie tak w ustawieniu `ja` względem celu. Pusta lista = dobrze. */
function uwagi(cel: Przedzial, ja: Przedzial, z: string): string[] {
  if (cel.tryb !== ja.tryb)
    return [
      cel.tryb === "miedzy"
        ? `Warunek łączy porównania znakiem &&: ${z} musi spełnić oba naraz. To jeden odcinek, więc przełącz na „Między”.`
        : `Warunek łączy porównania znakiem ||: wystarczy jedno z nich. To dwie półproste, więc przełącz na „Poza”.`,
    ]
  const o = operatory(cel)
  const lista: string[] = []
  const koniec = (
    nazwa: string,
    jest: number,
    ma: number,
    jestPelne: boolean,
    maPelne: boolean,
    op: string
  ) => {
    if (jest !== ma)
      lista.push(
        `${nazwa} koniec stoi na ${jest}, a warunek mówi o liczbie ${ma}.`
      )
    else if (jestPelne !== maPelne)
      lista.push(
        maPelne
          ? `${nazwa} koniec: znak ${op} obejmuje ${ma}, więc kółko ma być pełne.`
          : `${nazwa} koniec: znak ${op} nie obejmuje ${ma}, więc kółko ma być puste.`
      )
  }
  koniec("Lewy", ja.a, cel.a, ja.aDomkniety, cel.aDomkniety, o.l)
  koniec("Prawy", ja.b, cel.b, ja.bDomkniety, cel.bDomkniety, o.p)
  return lista
}

/** Czy oba ustawienia obejmują te same liczby całkowite z zakresu osi. */
function teSameLiczby(p: Przedzial, q: Przedzial, min: number, max: number) {
  for (let x = min - 1; x <= max + 1; x++)
    if (spelnia(p, x) !== spelnia(q, x)) return false
  return true
}

function popraw(p: Przedzial, min: number, max: number): Przedzial {
  const a = Math.min(Math.max(Math.round(p.a), min), max - 1)
  const b = Math.min(Math.max(Math.round(p.b), a + 1), max)
  return { ...p, a, b }
}

/* ---------- komponent ---------- */

/**
 * Oś liczbowa ⇄ warunek w C++. Przesuwasz końce przedziału, przełączasz
 * pełne/puste kółka i tryb „Między” (&&) albo „Poza” (||), a komponent
 * pokazuje zapis matematyczny, warunek w C++ i zdanie po polsku.
 * Punkt testowy sprawdza, czy warunek jest prawdziwy dla danej liczby.
 * Z propem `zadanie` to wyzwanie: ustaw oś zgodnie z podanym warunkiem.
 *
 * @example <OsLiczbowa zmienna="odleglosc" opis="Łuk trafia cele w odległości od 3 do 5 pól (5 już za daleko)." />
 * @example <OsLiczbowa zadanie={{ a: 2, b: 7, aDomkniety: false, bDomkniety: true, tryb: "miedzy" }} />
 */
export function OsLiczbowa({
  min = 0,
  max = 10,
  zmienna = "x",
  tytul,
  opis,
  start,
  zadanie,
}: {
  /** Najmniejsza liczba na osi (domyślnie 0). */
  min?: number
  /** Największa liczba na osi (domyślnie 10). */
  max?: number
  /** Nazwa zmiennej w warunku, np. "odleglosc". */
  zmienna?: string
  tytul?: string
  /** Opis sytuacji z gry, np. zasięg łuku. */
  opis?: React.ReactNode
  /** Ustawienie początkowe (domyślnie <3, 5) w trybie „Między”). */
  start?: Partial<Przedzial>
  /** Warunek do odtworzenia na osi (tryb wyzwania). */
  zadanie?: Przedzial
}) {
  const lo = Math.round(Math.min(min, max - 2))
  const hi = Math.round(Math.max(max, lo + 2))
  // Ustawienie z MDX czytamy raz, przy pierwszym renderze.
  const [poczatek] = React.useState(() =>
    popraw({ ...DOMYSLNY, ...start }, lo, hi)
  )
  const cel = zadanie ? popraw(zadanie, lo, hi) : null

  const [p, setP] = React.useState<Przedzial>(poczatek)
  const [x, setX] = React.useState(() =>
    Math.min(hi, Math.max(lo, poczatek.a + 1))
  )
  const [sprawdzone, setSprawdzone] = React.useState(false)
  const xId = React.useId()

  const ustaw = (zmiana: Partial<Przedzial>) => {
    setP((s) => popraw({ ...s, ...zmiana }, lo, hi))
    setSprawdzone(false)
  }
  const reset = () => {
    setP(poczatek)
    setX(Math.min(hi, Math.max(lo, poczatek.a + 1)))
    setSprawdzone(false)
  }

  const z = zmienna
  const o = operatory(p)
  const wynikL = porownaj(x, o.l, p.a)
  const wynikP = porownaj(x, o.p, p.b)
  const prawda = spelnia(p, x)
  const listaUwag = cel ? uwagi(cel, p, z) : []
  const ukryj = cel !== null && !(sprawdzone && listaUwag.length === 0)

  return (
    <Lab
      tytul={
        tytul ?? (cel ? "Wyzwanie: warunek na osi" : "Oś liczbowa i warunek")
      }
      opis={
        opis ?? (
          <>
            Ustaw końce przedziału. Pełne kółko: liczba należy do zbioru. Puste
            kółko: nie należy. Zobacz, jaki warunek w C++ to opisuje.
          </>
        )
      }
      akcje={
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={reset}
          aria-label="Ustaw od nowa"
        >
          <ArrowCounterClockwiseIcon />
        </Button>
      }
      stopka={
        <>
          Na osi są tylko liczby całkowite. Dla zmiennej typu double ten sam
          warunek obejmuje też wartości między kreskami, np. {p.a},5 (w C++
          zapisane jako {p.a}.5).
        </>
      }
    >
      <div className="flex flex-col gap-5">
        {cel ? (
          <div className="flex flex-col gap-2 border border-signal/40 bg-signal-soft p-3">
            <p className="flex items-center gap-1.5 text-sm font-medium">
              <TargetIcon className="size-4 text-signal-ink" aria-hidden />
              Ustaw oś zgodnie z tym warunkiem:
            </p>
            <code className="font-mono text-sm font-semibold break-words">
              if ({warunekCpp(cel, z)})
            </code>
          </div>
        ) : null}

        <ToggleGroup
          aria-label="Rodzaj zbioru"
          variant="outline"
          spacing={0}
          className="w-full sm:w-fit"
          value={[p.tryb]}
          onValueChange={(v) => {
            if (v[0]) ustaw({ tryb: v[0] as Tryb })
          }}
        >
          <ToggleGroupItem value="miedzy" className="flex-1 px-4">
            Między (&amp;&amp;)
          </ToggleGroupItem>
          <ToggleGroupItem value="poza" className="flex-1 px-4">
            Poza (||)
          </ToggleGroupItem>
        </ToggleGroup>

        <Os
          p={p}
          min={lo}
          max={hi}
          x={x}
          prawda={prawda}
          zmienna={z}
          onZmiana={ustaw}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <Koniec
            nazwa="a"
            etykieta="Lewy koniec"
            wartosc={p.a}
            domkniety={p.aDomkniety}
            min={lo}
            max={p.b - 1}
            onWartosc={(a) => ustaw({ a })}
            onDomkniety={(aDomkniety) => ustaw({ aDomkniety })}
          />
          <Koniec
            nazwa="b"
            etykieta="Prawy koniec"
            wartosc={p.b}
            domkniety={p.bDomkniety}
            min={p.a + 1}
            max={hi}
            onWartosc={(b) => ustaw({ b })}
            onDomkniety={(bDomkniety) => ustaw({ bDomkniety })}
          />
        </div>

        {/* Odczyty */}
        <div aria-live="polite" className="flex flex-col gap-2">
          <dl className="grid gap-px border bg-border sm:grid-cols-2">
            <div className="flex min-w-0 flex-col gap-1 bg-card p-3">
              <dt className="font-mono text-[0.6875rem] font-medium tracking-widest text-muted-foreground uppercase">
                Zapis matematyczny
              </dt>
              <dd className="font-mono text-lg font-medium break-words">
                {ukryj ? "?" : zapisMatematyczny(p, z)}
              </dd>
            </div>
            <div className="flex min-w-0 flex-col gap-1 bg-card p-3">
              <dt className="font-mono text-[0.6875rem] font-medium tracking-widest text-muted-foreground uppercase">
                Warunek w C++
              </dt>
              <dd className="font-mono text-lg font-medium break-words text-signal-ink">
                {ukryj ? "?" : `if (${warunekCpp(p, z)})`}
              </dd>
            </div>
          </dl>
          {ukryj ? (
            <p className="text-sm/relaxed text-muted-foreground">
              Warunek dla Twojego ustawienia pojawi się, gdy oś będzie pasować
              do zadania.
            </p>
          ) : (
            <p className="text-sm/relaxed">
              {zdanie(p, z)}{" "}
              <span className="text-muted-foreground">
                {nalezy(p.a, p.aDomkniety)}, a liczba {p.b}{" "}
                {p.bDomkniety ? "należy" : "nie należy"}.
              </span>
            </p>
          )}
        </div>

        {/* Punkt testowy */}
        <div className="flex flex-col gap-3 border p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <LabLabel id={xId}>Sprawdź liczbę: {z}</LabLabel>
            <div className="flex">
              <Button
                variant="outline"
                size="icon-sm"
                onClick={() => setX((v) => Math.max(lo, v - 1))}
                disabled={x <= lo}
                aria-label={`Zmniejsz ${z} o 1`}
              >
                <MinusIcon />
              </Button>
              <output
                aria-labelledby={xId}
                className="flex h-9 min-w-12 items-center justify-center border-y px-2 font-mono text-sm tabular-nums md:h-8"
              >
                {x}
              </output>
              <Button
                variant="outline"
                size="icon-sm"
                onClick={() => setX((v) => Math.min(hi, v + 1))}
                disabled={x >= hi}
                aria-label={`Zwiększ ${z} o 1`}
              >
                <PlusIcon />
              </Button>
            </div>
          </div>
          <Slider
            aria-labelledby={xId}
            min={lo}
            max={hi}
            step={1}
            value={[x]}
            onValueChange={(v) => setX(Array.isArray(v) ? v[0] : (v as number))}
            className="py-2"
          />
          <p
            aria-live="polite"
            className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-sm"
          >
            {ukryj ? (
              <span>
                {z} = {x}
              </span>
            ) : (
              <>
                <code>
                  {x} {o.l} {p.a} {o.laczy} {x} {o.p} {p.b}
                </code>
                <span className="text-muted-foreground" aria-hidden>
                  →
                </span>
                <code>
                  {String(wynikL)} {o.laczy} {String(wynikP)}
                </code>
                <span className="text-muted-foreground" aria-hidden>
                  →
                </span>
              </>
            )}
            <span
              className={cn(
                "inline-flex items-center gap-1 px-1.5 py-0.5 font-semibold",
                prawda
                  ? "bg-signal-soft text-signal-ink"
                  : "bg-destructive/10 text-destructive"
              )}
            >
              {prawda ? (
                <CheckIcon className="size-3.5" aria-hidden />
              ) : (
                <XIcon className="size-3.5" aria-hidden />
              )}
              {prawda ? "prawda" : "fałsz"}
            </span>
          </p>
        </div>

        {cel ? (
          <div className="flex flex-col gap-3">
            <Button
              onClick={() => setSprawdzone(true)}
              className="w-full sm:w-fit"
            >
              <CheckIcon data-icon="inline-start" />
              Sprawdź
            </Button>
            <div aria-live="polite">
              {sprawdzone ? (
                listaUwag.length === 0 ? (
                  <p className="flex gap-2 border-l-2 border-signal pl-3 text-sm/relaxed">
                    <CheckIcon
                      className="mt-0.5 size-4 shrink-0 text-signal-ink"
                      aria-hidden
                    />
                    Dobrze! Oś pasuje do warunku.
                  </p>
                ) : (
                  <div className="flex flex-col gap-2 border-l-2 border-destructive pl-3 text-sm/relaxed">
                    {teSameLiczby(cel, p, lo, hi) ? (
                      <p>
                        Obejmujesz te same liczby całkowite, ale warunek ma inne
                        znaki. Dopasuj także kółka.
                      </p>
                    ) : (
                      <p>Jeszcze nie. Popraw:</p>
                    )}
                    <ul className="flex flex-col gap-1">
                      {listaUwag.map((u) => (
                        <li key={u} className="flex gap-2">
                          <XIcon
                            className="mt-1 size-3.5 shrink-0 text-destructive"
                            aria-hidden
                          />
                          {u}
                        </li>
                      ))}
                    </ul>
                    <p className="font-mono text-xs text-muted-foreground">
                      Twój warunek: if ({warunekCpp(p, z)})
                    </p>
                  </div>
                )
              ) : null}
            </div>
          </div>
        ) : null}
      </div>
    </Lab>
  )
}

/* ---------- sterowanie końcem ---------- */

function Koniec({
  nazwa,
  etykieta,
  wartosc,
  domkniety,
  min,
  max,
  onWartosc,
  onDomkniety,
}: {
  nazwa: string
  etykieta: string
  wartosc: number
  domkniety: boolean
  min: number
  max: number
  onWartosc: (v: number) => void
  onDomkniety: (v: boolean) => void
}) {
  return (
    <fieldset className="flex min-w-0 flex-col gap-2">
      <legend className="mb-2 text-sm font-medium">
        {etykieta}{" "}
        <code className="font-mono text-xs text-muted-foreground">{nazwa}</code>
      </legend>
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex">
          <Button
            variant="outline"
            size="icon"
            onClick={() => onWartosc(wartosc - 1)}
            disabled={wartosc <= min}
            aria-label={`Przesuń ${nazwa} w lewo`}
          >
            <MinusIcon />
          </Button>
          <output
            className="flex h-10 min-w-12 items-center justify-center border-y px-2 font-mono text-sm tabular-nums md:h-9"
            aria-label={`${nazwa} = ${wartosc}`}
          >
            {wartosc}
          </output>
          <Button
            variant="outline"
            size="icon"
            onClick={() => onWartosc(wartosc + 1)}
            disabled={wartosc >= max}
            aria-label={`Przesuń ${nazwa} w prawo`}
          >
            <PlusIcon />
          </Button>
        </div>
        <ToggleGroup
          aria-label={`Czy ${nazwa} należy do zbioru`}
          variant="outline"
          spacing={0}
          value={[domkniety ? "tak" : "nie"]}
          onValueChange={(v) => {
            if (v[0]) onDomkniety(v[0] === "tak")
          }}
        >
          <ToggleGroupItem value="tak" className="px-2.5">
            <CircleIcon weight="fill" data-icon="inline-start" />
            należy
          </ToggleGroupItem>
          <ToggleGroupItem value="nie" className="px-2.5">
            <CircleIcon weight="bold" data-icon="inline-start" />
            nie należy
          </ToggleGroupItem>
        </ToggleGroup>
      </div>
    </fieldset>
  )
}

/* ---------- rysunek osi ---------- */

const SZER = 360
const MARGINES = 24
const Y_OSI = 50

function Os({
  p,
  min,
  max,
  x,
  prawda,
  zmienna,
  onZmiana,
}: {
  p: Przedzial
  min: number
  max: number
  x: number
  prawda: boolean
  zmienna: string
  onZmiana: (z: Partial<Przedzial>) => void
}) {
  const svgRef = React.useRef<SVGSVGElement>(null)
  const grot = `${React.useId().replace(/:/g, "")}-grot`
  const [ciagniety, setCiagniety] = React.useState<"a" | "b" | null>(null)
  const [fokus, setFokus] = React.useState<"a" | "b" | null>(null)
  const krok = (SZER - 2 * MARGINES) / (max - min)
  const X = (v: number) => MARGINES + (v - min) * krok
  const coIle = max - min > 12 ? 2 : 1

  const wartoscZ = (clientX: number) => {
    const svg = svgRef.current
    if (!svg) return null
    const r = svg.getBoundingClientRect()
    const u = ((clientX - r.left) / r.width) * SZER
    return Math.round((u - MARGINES) / krok + min)
  }

  const przesun = (ktory: "a" | "b", v: number) =>
    onZmiana(
      ktory === "a"
        ? { a: Math.min(Math.max(v, min), p.b - 1) }
        : { b: Math.max(Math.min(v, max), p.a + 1) }
    )

  const klawisz = (ktory: "a" | "b") => (e: React.KeyboardEvent) => {
    const v = ktory === "a" ? p.a : p.b
    const mapa: Record<string, number> = {
      ArrowLeft: v - 1,
      ArrowDown: v - 1,
      ArrowRight: v + 1,
      ArrowUp: v + 1,
      Home: min,
      End: max,
    }
    if (e.key in mapa) {
      e.preventDefault()
      przesun(ktory, mapa[e.key])
    } else if (e.key === " " || e.key === "Enter") {
      e.preventDefault()
      onZmiana(
        ktory === "a"
          ? { aDomkniety: !p.aDomkniety }
          : { bDomkniety: !p.bDomkniety }
      )
    }
  }

  // Zacieniowana część osi: odcinek albo dwie półproste do krańców.
  const odcinki: [number, number, boolean, boolean][] =
    p.tryb === "miedzy"
      ? [[X(p.a), X(p.b), false, false]]
      : [
          [6, X(p.a), true, false],
          [X(p.b), SZER - 6, false, true],
        ]

  const liczby = Array.from({ length: max - min + 1 }, (_, i) => min + i)
  const opis = `Oś liczbowa od ${min} do ${max}. ${
    p.tryb === "miedzy"
      ? `Zaznaczony odcinek od ${p.a} do ${p.b}`
      : `Zaznaczone wszystko na lewo od ${p.a} i na prawo od ${p.b}`
  }. ${p.a}: ${p.aDomkniety ? "pełne kółko" : "puste kółko"}, ${p.b}: ${
    p.bDomkniety ? "pełne kółko" : "puste kółko"
  }. Liczby spełniające warunek: ${
    liczby.filter((n) => spelnia(p, n)).join(", ") || "brak"
  }.`

  return (
    <div className="flex flex-col gap-1.5">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${SZER} 100`}
        className="mx-auto block h-auto w-full max-w-[34rem] touch-none font-mono select-none"
        role="group"
        aria-label={opis}
        onPointerMove={(e) => {
          if (!ciagniety) return
          const v = wartoscZ(e.clientX)
          if (v !== null) przesun(ciagniety, v)
        }}
        onPointerUp={() => setCiagniety(null)}
        onPointerCancel={() => setCiagniety(null)}
      >
        <defs>
          <marker
            id={grot}
            viewBox="0 0 10 10"
            refX={9}
            refY={5}
            markerWidth={8}
            markerHeight={8}
            markerUnits="userSpaceOnUse"
            orient="auto-start-reverse"
          >
            <path d="M0,0 L10,5 L0,10 z" className="fill-muted-foreground" />
          </marker>
        </defs>

        {/* oś */}
        <line
          x1={4}
          x2={SZER - 4}
          y1={Y_OSI}
          y2={Y_OSI}
          strokeWidth={1.5}
          markerStart={`url(#${grot})`}
          markerEnd={`url(#${grot})`}
          className="stroke-muted-foreground"
        />

        {/* zbiór */}
        {odcinki.map(([x1, x2]) => (
          <g key={`${x1}-${x2}`}>
            <rect
              x={Math.min(x1, x2)}
              y={Y_OSI - 13}
              width={Math.abs(x2 - x1)}
              height={13}
              className="fill-signal-soft"
            />
            <line
              x1={x1}
              x2={x2}
              y1={Y_OSI}
              y2={Y_OSI}
              strokeWidth={5}
              className="stroke-signal motion-safe:transition-all motion-safe:duration-200"
            />
          </g>
        ))}

        {/* kreski i liczby */}
        {liczby.map((n) => {
          const tak = spelnia(p, n)
          return (
            <g key={n}>
              <line
                x1={X(n)}
                x2={X(n)}
                y1={Y_OSI - 5}
                y2={Y_OSI + 5}
                strokeWidth={1.25}
                className={tak ? "stroke-signal" : "stroke-muted-foreground"}
              />
              {(n - min) % coIle === 0 || n === p.a || n === p.b ? (
                <text
                  x={X(n)}
                  y={Y_OSI + 22}
                  textAnchor="middle"
                  fontSize={14}
                  className={cn(
                    tak
                      ? "fill-signal-ink font-semibold"
                      : "fill-muted-foreground"
                  )}
                >
                  {n}
                </text>
              ) : null}
            </g>
          )
        })}

        {/* punkt testowy */}
        <g aria-hidden>
          <path
            d={`M${X(x) - 6},${Y_OSI - 30} L${X(x) + 6},${Y_OSI - 30} L${X(x)},${Y_OSI - 19} Z`}
            className={prawda ? "fill-signal" : "fill-destructive"}
          />
          <text
            x={Math.min(
              Math.max(X(x), zmienna.length * 3.7 + 2),
              SZER - zmienna.length * 3.7 - 2
            )}
            y={Y_OSI - 36}
            textAnchor="middle"
            fontSize={12}
            className={cn(
              "font-medium",
              prawda ? "fill-signal-ink" : "fill-destructive"
            )}
          >
            {zmienna}
          </text>
        </g>

        {/* końce: przeciąganie, klawiatura, Enter przełącza kółko */}
        {(["a", "b"] as const).map((k) => {
          const v = k === "a" ? p.a : p.b
          const pelne = k === "a" ? p.aDomkniety : p.bDomkniety
          return (
            <g
              key={k}
              role="slider"
              tabIndex={0}
              aria-label={`Koniec ${k}. Strzałki przesuwają, Enter przełącza kółko.`}
              aria-valuemin={k === "a" ? min : p.a + 1}
              aria-valuemax={k === "a" ? p.b - 1 : max}
              aria-valuenow={v}
              aria-valuetext={`${v}, ${pelne ? "należy do zbioru" : "nie należy do zbioru"}`}
              className="cursor-grab outline-none active:cursor-grabbing"
              onKeyDown={klawisz(k)}
              onFocus={() => setFokus(k)}
              onBlur={() => setFokus(null)}
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture?.(e.pointerId)
                setCiagniety(k)
              }}
            >
              <circle cx={X(v)} cy={Y_OSI} r={16} fill="transparent" />
              {fokus === k ? (
                <circle
                  cx={X(v)}
                  cy={Y_OSI}
                  r={12}
                  fill="none"
                  strokeWidth={2}
                  className="stroke-ring"
                />
              ) : null}
              <circle
                cx={X(v)}
                cy={Y_OSI}
                r={7}
                strokeWidth={2.5}
                className={cn(
                  "stroke-signal",
                  pelne ? "fill-signal" : "fill-card"
                )}
              />
              <text
                x={X(v)}
                y={Y_OSI + 40}
                textAnchor="middle"
                fontSize={12}
                className="fill-muted-foreground"
              >
                {k}
              </text>
            </g>
          )
        })}
      </svg>
      <p className="text-xs text-muted-foreground">
        Kółka można przeciągać. Z klawiatury: Tab, strzałki, Enter przełącza
        pełne/puste.
      </p>
    </div>
  )
}
