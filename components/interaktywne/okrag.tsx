"use client"

import * as React from "react"
import {
  ArrowCounterClockwiseIcon,
  PauseIcon,
  PlayIcon,
} from "@phosphor-icons/react"

import { Lab, LabLabel, LabReadout, LabReadouts } from "@/components/kurs/lab"
import { Button } from "@/components/ui/button"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { cn } from "@/lib/utils"

import {
  EKRAN,
  KAT,
  kodOkregu,
  naDwa,
  obliczPunkt,
  PROMIEN,
  SRODEK,
  wyjscieOkregu,
  type OsY,
  type ZywaLiczba,
} from "./okrag-dane"
import { PoleLiczby } from "./pole-liczby"

/** Nazwy z kodu (cos, x…) zostają małymi literami: C++ rozróżnia wielkość liter. */
const KOD_W_ETYKIECIE = "[&_dt]:normal-case [&_dt]:tracking-normal"

/** Prędkość animacji: stopnie na milisekundę (pełne koło w 6 sekund). */
const PREDKOSC = 0.06

const ZAPYTANIE_RUCH = "(prefers-reduced-motion: reduce)"

/** Czy ktoś ogranicza animacje (na serwerze zakładamy, że tak). */
function useOgraniczRuch() {
  return React.useSyncExternalStore(
    (zmiana) => {
      const m = window.matchMedia(ZAPYTANIE_RUCH)
      m.addEventListener("change", zmiana)
      return () => m.removeEventListener("change", zmiana)
    },
    () => window.matchMedia(ZAPYTANIE_RUCH).matches,
    () => true
  )
}

const wZakresie = (v: number, z: { min: number; max: number }) =>
  Math.min(z.max, Math.max(z.min, Math.round(v)))

/** Bardzo mała liczba po polsku, np. -0.000000000000005 (zamiast -5e-15). */
function malaLiczba(v: number) {
  const zaokraglona = Number(v.toPrecision(1))
  const miejsca = Math.min(20, -Math.floor(Math.log10(Math.abs(zaokraglona))))
  return zaokraglona.toFixed(miejsca)
}

/**
 * Ruch po okręgu w grze: punkt (kryształ) na okręgu liczony z sinusa
 * i cosinusa. Suwaki kąta i promienia, rysunek z rzutami na osie, odczyty
 * (radiany, cos, sin, x, y) i kod C++ z <cmath>, który wypisze dokładnie
 * te same liczby. Przełącznik pokazuje, że na ekranie oś y rośnie w dół.
 *
 * @example <Okrag />
 * @example <Okrag kat={90} promien={100} os="matematyka" />
 */
export function Okrag({
  kat = 30,
  promien = 80,
  os = "ekran",
  animacja = false,
  tytul = "Ruch po okręgu: sinus i cosinus",
}: {
  /** Kąt na start w stopniach, od 0 do 360. */
  kat?: number
  /** Promień na start w pikselach, od 20 do 120. */
  promien?: number
  /** "ekran" (y w dół, jak w grach) albo "matematyka" (y w górę). */
  os?: OsY
  /** Czy kryształ ma krążyć od razu (nie rusza, gdy ktoś ogranicza animacje). */
  animacja?: boolean
  tytul?: string
}) {
  const start = {
    stopnie: wZakresie(kat, KAT),
    promien: wZakresie(promien, PROMIEN),
    os: os === "matematyka" ? ("matematyka" as const) : ("ekran" as const),
  }
  const [stopnie, setStopnie] = React.useState(start.stopnie)
  const [r, setR] = React.useState(start.promien)
  const [osY, setOsY] = React.useState<OsY>(start.os)
  // null: nikt jeszcze nie kliknął „Animuj” ani „Pauza”.
  const [wybor, setWybor] = React.useState<boolean | null>(null)
  const ograniczRuch = useOgraniczRuch()
  // Sam startuje tylko wtedy, gdy ktoś o to poprosił w MDX i nie ogranicza ruchu.
  const gra = wybor ?? (animacja && !ograniczRuch)
  const setGra = (v: boolean) => setWybor(v)
  const osId = React.useId()

  // Jeden stopień co ok. 17 ms; kąt zawsze jest liczbą całkowitą jak w kodzie.
  React.useEffect(() => {
    if (!gra) return
    let id = 0
    let poprzedni = performance.now()
    let reszta = 0
    const klatka = (t: number) => {
      reszta += (t - poprzedni) * PREDKOSC
      poprzedni = t
      const krok = Math.floor(reszta)
      if (krok > 0) {
        reszta -= krok
        setStopnie((s) => (s + krok) % 360)
      }
      id = requestAnimationFrame(klatka)
    }
    id = requestAnimationFrame(klatka)
    return () => cancelAnimationFrame(id)
  }, [gra])

  const p = obliczPunkt(stopnie, r, osY)
  const { kod, zywe } = React.useMemo(
    () => kodOkregu(stopnie, r, osY),
    [stopnie, r, osY]
  )
  const wartosci = {
    kat: naDwa(p.kat),
    cos: naDwa(p.cos),
    sin: naDwa(p.sin),
    x: naDwa(p.x),
    y: naDwa(p.y),
  }
  // "-0.00": wynik to malutka liczba ujemna, bo PI jest przybliżone.
  const ujemneZero = (["cos", "sin"] as const).find(
    (n) => wartosci[n] === "-0.00"
  )
  const znak = osY === "ekran" ? "+" : "-"

  const reset = () => {
    setGra(false)
    setStopnie(start.stopnie)
    setR(start.promien)
    setOsY(start.os)
  }

  return (
    <Lab
      tytul={tytul}
      opis="Kryształ krąży wokół środka. Jego x liczy cosinus, a y sinus. Zmień kąt i promień albo przeciągnij kryształ po okręgu."
      akcje={
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={reset}
          aria-label="Przywróć wartości startowe"
        >
          <ArrowCounterClockwiseIcon />
        </Button>
      }
      stopka="Funkcje sin i cos z <cmath> biorą kąt w radianach, dlatego najpierw zamieniamy stopnie: stopnie * PI / 180."
    >
      <div className="flex flex-col gap-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <PoleLiczby
            zmienna={{
              nazwa: "stopnie",
              etykieta: "Kąt",
              ...KAT,
              podpowiedz: "W stopniach, od 0 do 360.",
            }}
            wartosc={stopnie}
            onZmiana={(v) => {
              setGra(false)
              setStopnie(v)
            }}
          />
          <PoleLiczby
            zmienna={{
              nazwa: "promien",
              etykieta: "Promień",
              ...PROMIEN,
              podpowiedz: "W pikselach ekranu.",
            }}
            wartosc={r}
            onZmiana={setR}
          />
        </div>

        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="flex flex-col gap-2">
            <LabLabel id={osId}>Oś y</LabLabel>
            <ToggleGroup
              aria-labelledby={osId}
              variant="outline"
              spacing={0}
              value={[osY]}
              onValueChange={(v) => {
                if (v[0]) setOsY(v[0] as OsY)
              }}
            >
              <ToggleGroupItem value="ekran" className="px-3">
                jak na ekranie
              </ToggleGroupItem>
              <ToggleGroupItem value="matematyka" className="px-3">
                jak w matematyce
              </ToggleGroupItem>
            </ToggleGroup>
          </div>
          <Button
            variant={gra ? "outline" : "default"}
            onClick={() => setGra(!gra)}
            aria-pressed={gra}
          >
            {gra ? (
              <PauseIcon data-icon="inline-start" weight="fill" />
            ) : (
              <PlayIcon data-icon="inline-start" weight="fill" />
            )}
            {gra ? "Pauza" : "Animuj"}
          </Button>
        </div>

        <p className="border-l-2 border-signal pl-3 text-sm/relaxed">
          {osY === "ekran"
            ? "W grafice oś y rośnie w dół. Dodatni sinus przesuwa kryształ w dół, więc kąt rośnie zgodnie z ruchem wskazówek zegara."
            : "Minus przy sinusie odwraca oś y. Kąt rośnie przeciwnie do ruchu wskazówek zegara, jak na lekcji matematyki."}
        </p>

        <div className="@container">
          <div className="grid items-start gap-5 @xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
            <Rysunek
              stopnie={stopnie}
              promien={r}
              os={osY}
              onKat={(s) => {
                setGra(false)
                setStopnie(s)
              }}
            />

            <div className="flex min-w-0 flex-col gap-2">
              <LabLabel>Odczyty · tak samo wypisze program</LabLabel>
              <LabReadouts
                aria-live={gra ? "off" : "polite"}
                className="grid-cols-2 sm:grid-cols-2 [&_dd]:whitespace-normal"
              >
                <LabReadout label="Kąt" value={`${stopnie}°`} hint="stopnie" />
                <LabReadout
                  label="Radiany"
                  value={wartosci.kat}
                  hint="stopnie * PI / 180"
                />
                <LabReadout
                  label="cos(kąt)"
                  value={
                    <span className="text-signal-ink">{wartosci.cos}</span>
                  }
                  hint="w poziomie"
                  className={KOD_W_ETYKIECIE}
                />
                <LabReadout
                  label="sin(kąt)"
                  value={<span className="text-amber-ink">{wartosci.sin}</span>}
                  hint="w pionie"
                  className={KOD_W_ETYKIECIE}
                />
                <LabReadout
                  label="x"
                  value={wartosci.x}
                  className={KOD_W_ETYKIECIE}
                  hint={`${SRODEK.x} + ${r} * cos`}
                />
                <LabReadout
                  label="y"
                  value={wartosci.y}
                  className={KOD_W_ETYKIECIE}
                  hint={`${SRODEK.y} ${znak} ${r} * sin`}
                />
              </LabReadouts>
              {ujemneZero ? (
                <p className="text-xs/relaxed text-muted-foreground">
                  -0.00 to nie błąd. {ujemneZero}(kąt) wynosi tu{" "}
                  <code className="font-mono">
                    {malaLiczba(Math[ujemneZero](p.kat))}
                  </code>
                  : PI w programie jest tylko przybliżeniem, więc wynik nie jest
                  idealnym zerem.
                </p>
              ) : null}
            </div>
          </div>
        </div>

        <div className="@container">
          <div className="grid items-start gap-5 @xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
            <div className="flex min-w-0 flex-col gap-2">
              <LabLabel>Kod C++</LabLabel>
              <Kod kod={kod} zywe={zywe} />
            </div>
            <div className="flex min-w-0 flex-col gap-2">
              <LabLabel>Ekran</LabLabel>
              <pre
                aria-label="Wyjście programu"
                className="overflow-x-auto bg-konsola px-3 py-2 font-mono text-[0.8125rem]/6 text-konsola-tekst"
              >
                {wyjscieOkregu(p)}
              </pre>
            </div>
          </div>
        </div>
      </div>
    </Lab>
  )
}

/* ---------- rysunek ---------- */

/** Margines wokół ekranu 300 × 300 na podziałkę osi. */
const MARGINES = { lewy: 30, gora: 22, prawy: 14, dol: 10 }

function Rysunek({
  stopnie,
  promien,
  os,
  onKat,
}: {
  stopnie: number
  promien: number
  os: OsY
  onKat: (stopnie: number) => void
}) {
  const svgRef = React.useRef<SVGSVGElement>(null)
  const [ciagnie, setCiagnie] = React.useState(false)
  const p = obliczPunkt(stopnie, promien, os)
  const cx = SRODEK.x
  const cy = SRODEK.y
  // +1: y w dół (ekran), -1: y w górę (matematyka).
  const kier = os === "ekran" ? 1 : -1

  /** Kąt w stopniach z położenia wskaźnika (0–359). */
  const katZ = (e: React.PointerEvent) => {
    const svg = svgRef.current
    if (!svg) return null
    const ctm = svg.getScreenCTM()
    if (!ctm) return null
    const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(ctm.inverse())
    const dx = pt.x - cx
    const dy = (pt.y - cy) * kier
    if (dx === 0 && dy === 0) return null
    const s = Math.round((Math.atan2(dy, dx) * 180) / Math.PI)
    return (s + 360) % 360
  }

  // Łuk kąta: od kierunku 0° do punktu.
  const RA = 26
  const katRys = (stopnie * Math.PI) / 180
  const lukX = cx + RA * Math.cos(katRys)
  const lukY = cy + kier * RA * Math.sin(katRys)
  const luk =
    stopnie > 0 && stopnie < 360
      ? `M ${cx + RA} ${cy} A ${RA} ${RA} 0 ${stopnie > 180 ? 1 : 0} ${kier === 1 ? 1 : 0} ${lukX} ${lukY}`
      : null
  const polowa = katRys / 2
  const etykietaKata = {
    x: cx + 42 * Math.cos(polowa),
    y: cy + kier * 42 * Math.sin(polowa) + 4,
  }

  // Napisy 0°, 90°, 180°, 270° tuż za okręgiem.
  const kierunki = [0, 90, 180, 270].map((s) => {
    const k = (s * Math.PI) / 180
    // Góra i dół dalej od okręgu, żeby napis nie chował się pod kryształem.
    const d = promien + (s % 180 === 0 ? 12 : 21)
    return {
      s,
      x: cx + d * Math.cos(k),
      y: cy + kier * d * Math.sin(k) + 4,
    }
  })

  const szer = EKRAN + MARGINES.lewy + MARGINES.prawy
  const wys = EKRAN + MARGINES.gora + MARGINES.dol
  const podzialka = [0, 150, 300]

  return (
    <figure className="flex min-w-0 flex-col gap-2">
      <svg
        ref={svgRef}
        viewBox={`${-MARGINES.lewy} ${-MARGINES.gora} ${szer} ${wys}`}
        className={cn(
          "mx-auto block h-auto w-full max-w-[22rem] touch-none font-mono select-none",
          ciagnie ? "cursor-grabbing" : "cursor-grab"
        )}
        role="img"
        aria-label={`Ekran ${EKRAN} na ${EKRAN} pikseli. Okrąg o środku (${cx}, ${cy}) i promieniu ${promien}. Kryształ na kącie ${stopnie} stopni, w punkcie x = ${naDwa(p.x)}, y = ${naDwa(p.y)}.`}
        onPointerDown={(e) => {
          if (e.button !== 0) return
          const s = katZ(e)
          if (s === null) return
          e.currentTarget.setPointerCapture(e.pointerId)
          setCiagnie(true)
          onKat(s)
        }}
        onPointerMove={(e) => {
          if (!ciagnie) return
          const s = katZ(e)
          if (s !== null) onKat(s)
        }}
        onPointerUp={() => setCiagnie(false)}
        onPointerCancel={() => setCiagnie(false)}
      >
        {/* ekran */}
        <rect
          x={0}
          y={0}
          width={EKRAN}
          height={EKRAN}
          className="fill-muted/40 stroke-border"
        />
        {/* podziałka: x w prawo, y w dół */}
        <g fontSize={10} className="fill-muted-foreground">
          {podzialka.map((v) => (
            <text key={`x${v}`} x={v} y={-8} textAnchor="middle">
              {v}
            </text>
          ))}
          {podzialka.map((v) => (
            <text key={`y${v}`} x={-6} y={v + 3.5} textAnchor="end">
              {v}
            </text>
          ))}
          <text x={75} y={-8} textAnchor="middle">
            x →
          </text>
          <text x={-16} y={72} textAnchor="middle">
            y
          </text>
          <text x={-16} y={84} textAnchor="middle">
            ↓
          </text>
        </g>

        {/* osie przez środek */}
        <line
          x1={0}
          x2={EKRAN}
          y1={cy}
          y2={cy}
          strokeDasharray="3 4"
          className="stroke-muted-foreground/40"
        />
        <line
          x1={cx}
          x2={cx}
          y1={0}
          y2={EKRAN}
          strokeDasharray="3 4"
          className="stroke-muted-foreground/40"
        />

        {/* okrąg */}
        <circle
          cx={cx}
          cy={cy}
          r={promien}
          fill="none"
          strokeWidth={1.5}
          className="stroke-muted-foreground/70"
        />

        {/* kierunki */}
        <g fontSize={10} className="fill-muted-foreground">
          {kierunki.map((k) => (
            <text
              key={k.s}
              x={k.x}
              y={k.y}
              textAnchor={k.s === 0 ? "start" : k.s === 180 ? "end" : "middle"}
            >
              {k.s}°
            </text>
          ))}
        </g>

        {/* łuk kąta */}
        {luk ? (
          <path
            d={luk}
            fill="none"
            strokeWidth={1.5}
            className="stroke-foreground/70"
          />
        ) : stopnie === 360 ? (
          <circle
            cx={cx}
            cy={cy}
            r={RA}
            fill="none"
            strokeWidth={1.5}
            className="stroke-foreground/70"
          />
        ) : null}
        {stopnie > 0 ? (
          <text
            x={etykietaKata.x}
            y={etykietaKata.y}
            fontSize={11}
            textAnchor="middle"
            className="fill-foreground font-semibold"
          >
            {stopnie}°
          </text>
        ) : null}

        {/* promień */}
        <line
          x1={cx}
          y1={cy}
          x2={p.x}
          y2={p.y}
          strokeWidth={1.5}
          className="stroke-foreground/60"
        />

        {/* rzuty: cos w poziomie, sin w pionie */}
        <line
          x1={cx}
          y1={cy}
          x2={p.x}
          y2={cy}
          strokeWidth={4}
          strokeLinecap="round"
          className="stroke-signal"
        />
        <line
          x1={p.x}
          y1={cy}
          x2={p.x}
          y2={p.y}
          strokeWidth={4}
          strokeLinecap="round"
          className="stroke-amber"
        />

        {/* środek */}
        <circle cx={cx} cy={cy} r={3} className="fill-foreground" />

        {/* kryształ */}
        <g transform={`translate(${p.x} ${p.y})`}>
          <circle r={16} fill="transparent" />
          <path
            d="M0 -10 L7 -3 L0 10 L-7 -3 Z"
            strokeWidth={1.5}
            strokeLinejoin="round"
            className="fill-chart-3 stroke-foreground"
          />
          <path
            d="M-7 -3 L7 -3 M-3 -3 L0 10 L3 -3"
            fill="none"
            strokeWidth={0.75}
            className="stroke-foreground/60"
          />
        </g>
      </svg>
      <figcaption className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <span className="h-1 w-4 bg-signal" aria-hidden />
          promień · cos (w poziomie)
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-1 w-4 bg-amber" aria-hidden />
          promień · sin (w pionie)
        </span>
      </figcaption>
    </figure>
  )
}

/* ---------- kod ---------- */

/** Pełny program; liczby z suwaków i znak przy sinusie są wyróżnione. */
function Kod({ kod, zywe }: { kod: string[]; zywe: ZywaLiczba[] }) {
  return (
    <ol
      aria-label="Kod programu"
      className="border bg-muted/30 py-2 font-mono text-xs/5"
    >
      {kod.map((tekst, nr) => {
        const wciecie = tekst.length - tekst.trimStart().length
        const tresc = tekst.trimStart()
        const zywa = zywe.find((z) => z.linia === nr)
        return (
          <li key={nr} className="flex pr-3">
            <span
              className="w-8 shrink-0 pr-2.5 text-right text-muted-foreground tabular-nums select-none"
              aria-hidden
            >
              {nr + 1}
            </span>
            <code
              className={cn(
                "min-w-0 flex-1 break-words whitespace-pre-wrap",
                tresc.startsWith("//") && "text-muted-foreground"
              )}
              style={{ paddingLeft: `${wciecie + 4}ch`, textIndent: "-4ch" }}
            >
              {zywa ? (
                <>
                  {tresc.slice(0, zywa.od - wciecie)}
                  <mark className="-mx-0.5 bg-signal-soft px-0.5 font-semibold text-signal-ink">
                    {tresc.slice(zywa.od - wciecie, zywa.do - wciecie)}
                  </mark>
                  {tresc.slice(zywa.do - wciecie)}
                </>
              ) : (
                tresc || " "
              )}
            </code>
          </li>
        )
      })}
    </ol>
  )
}
