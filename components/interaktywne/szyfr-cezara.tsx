"use client"

import * as React from "react"
import { ArrowCounterClockwiseIcon } from "@phosphor-icons/react"

import { Lab, LabLabel } from "@/components/kurs/lab"
import { Button } from "@/components/ui/button"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { cn } from "@/lib/utils"

import { PoleLiczby } from "./pole-liczby"
import {
  ALFABET,
  kodProgramu,
  MAKS_DLUGOSC,
  PRZESUNIECIE,
  przetworz,
  rachunek,
  skok,
  szyfrujZnak,
  type Rachunek,
  type Tryb,
} from "./szyfr-cezara-dane"

const KROK_KATA = 360 / 26

const wZakresie = (v: number) =>
  Math.min(PRZESUNIECIE.max, Math.max(PRZESUNIECIE.min, Math.round(v)))

/** Numer litery w alfabecie (0 = A) albo null dla innych znaków. */
const pozycja = (znak: string) =>
  /^[A-Za-z]$/.test(znak) ? ALFABET.indexOf(znak.toUpperCase()) : null

/**
 * Szyfr Cezara: koło z dwoma pierścieniami alfabetu, szyfrowanie
 * i odszyfrowanie na żywo, rachunek na kodach ASCII dla klikniętej litery
 * oraz program w C++, który robi to samo.
 *
 * @example <SzyfrCezara tekst="SMOK SPI" przesuniecie={3} />
 */
export function SzyfrCezara({
  tekst: tekstStartowy = "SMOK SPI",
  przesuniecie = 3,
  tytul = "Szyfr Cezara",
}: {
  /** Tekst na start (do 40 znaków). */
  tekst?: string
  /** Przesunięcie na start, od 0 do 25. */
  przesuniecie?: number
  tytul?: string
}) {
  const start = {
    tekst: Array.from(tekstStartowy).slice(0, MAKS_DLUGOSC).join(""),
    k: wZakresie(przesuniecie),
  }
  const [tekst, setTekst] = React.useState(start.tekst)
  const [k, setK] = React.useState(start.k)
  const [tryb, setTryb] = React.useState<Tryb>("szyfruj")
  const [wybrany, setWybrany] = React.useState(0)
  const idPola = React.useId()
  const idOpisu = React.useId()
  const idTrybu = React.useId()

  const s = skok(k, tryb)
  const wynik = przetworz(tekst, k, tryb)
  const znaki = Array.from(tekst)
  const wyniki = Array.from(wynik)
  const i = Math.min(wybrany, Math.max(0, znaki.length - 1))
  const znak = znaki[i] ?? ""
  const r = rachunek(znak, s)

  // Pozycja litery jawnej na zewnętrznym pierścieniu.
  const jawna = r ? (tryb === "szyfruj" ? r.pozycja : r.nowaPozycja) : null

  const zmienTryb = (t: Tryb) => {
    if (t === tryb) return
    // Wynik trafia do pola: od razu widać drogę powrotną.
    setTekst(wynik)
    setTryb(t)
  }

  const reset = () => {
    setTekst(start.tekst)
    setK(start.k)
    setTryb("szyfruj")
    setWybrany(0)
  }

  const szyfruje = tryb === "szyfruj"

  return (
    <Lab
      tytul={tytul}
      opis="Każda litera przesuwa się w alfabecie o tyle samo miejsc. Za Z wracamy do A. Zmień przesunięcie i kliknij literę, żeby zobaczyć rachunek na kodach ASCII."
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
      stopka="Szyfr Cezara łatwo złamać: wystarczy wypróbować 25 przesunięć. Dziś to zabawa, a nie ochrona danych."
    >
      <div className="flex flex-col gap-6">
        <div className="@container">
          <div className="grid items-center gap-6 @xl:grid-cols-[minmax(0,1fr)_minmax(0,17rem)]">
            {/* Ustawienia */}
            <div className="flex min-w-0 flex-col gap-5">
              <div className="flex flex-col gap-2">
                <LabLabel id={idTrybu}>Tryb</LabLabel>
                <ToggleGroup
                  aria-labelledby={idTrybu}
                  variant="outline"
                  spacing={0}
                  value={[tryb]}
                  onValueChange={(v) => {
                    if (v[0]) zmienTryb(v[0] as Tryb)
                  }}
                  className="w-full sm:w-fit"
                >
                  <ToggleGroupItem
                    value="szyfruj"
                    className="flex-1 px-4 sm:flex-none"
                  >
                    Szyfruj
                  </ToggleGroupItem>
                  <ToggleGroupItem
                    value="odszyfruj"
                    className="flex-1 px-4 sm:flex-none"
                  >
                    Odszyfruj
                  </ToggleGroupItem>
                </ToggleGroup>
              </div>

              <Field>
                <FieldLabel htmlFor={idPola}>
                  {szyfruje ? "Tekst jawny" : "Szyfrogram"}
                </FieldLabel>
                <Input
                  id={idPola}
                  value={tekst}
                  maxLength={MAKS_DLUGOSC}
                  onChange={(e) => setTekst(e.target.value)}
                  autoComplete="off"
                  spellCheck={false}
                  aria-describedby={idOpisu}
                  className="h-10 font-mono text-base md:text-sm"
                />
                <FieldDescription id={idOpisu}>
                  Zmiana trybu wstawia wynik do pola. Inne znaki niż A–Z i a–z
                  zostają bez zmian.
                </FieldDescription>
              </Field>

              <PoleLiczby
                zmienna={{
                  nazwa: "przesuniecie",
                  etykieta: "Przesunięcie",
                  ...PRZESUNIECIE,
                }}
                wartosc={k}
                onZmiana={setK}
              />
            </div>

            <Kolo k={k} jawna={jawna} />
          </div>
        </div>

        {/* Znak po znaku */}
        <div className="flex flex-col gap-2">
          <LabLabel>
            {szyfruje ? "Tekst jawny → szyfrogram" : "Szyfrogram → tekst jawny"}
          </LabLabel>
          {znaki.length ? (
            <Tasma
              znaki={znaki}
              wyniki={wyniki}
              wybrany={i}
              onWybierz={setWybrany}
            />
          ) : (
            <p className="border border-dashed px-3 py-2 text-sm text-muted-foreground">
              Wpisz tekst, np. SMOK SPI.
            </p>
          )}
        </div>

        <RachunekLitery
          znak={znak}
          r={r}
          k={k}
          tryb={tryb}
          wynik={znak.length === 1 ? szyfrujZnak(znak, s) : znak}
        />

        {/* Program i ekran */}
        <div className="flex flex-col gap-5">
          <div className="flex min-w-0 flex-col gap-2">
            <LabLabel>Program</LabLabel>
            <KodProgramu kod={kodProgramu(tekst, k, tryb)} r={r} />
          </div>
          <div className="flex min-w-0 flex-col gap-2">
            <LabLabel>Ekran</LabLabel>
            <div
              role="log"
              aria-label="Wyjście programu"
              className="min-h-10 bg-konsola px-3 py-2 font-mono text-[0.8125rem]/6 break-words whitespace-pre-wrap text-konsola-tekst"
            >
              {wynik || " "}
            </div>
          </div>
        </div>
      </div>
    </Lab>
  )
}

/* ---------- koło ---------- */

const R_ZEWN = 146
const R_LITERY_ZEWN = 128
const R_PODZIAL = 110
const R_LITERY_WEWN = 92
const R_SRODEK = 74

/** Zaokrąglone, żeby serwer i przeglądarka dały ten sam tekst (hydratacja). */
const r3 = (v: number) => Math.round(v * 1000) / 1000 + 0

const punkt = (r: number, stopnie: number) => {
  const rad = (stopnie * Math.PI) / 180
  return [r3(r * Math.sin(rad)), r3(-r * Math.cos(rad))] as const
}

/** Wycinek pierścienia od r1 do r2 wokół kąta 0 (szerokość jednej litery). */
function wycinek(r1: number, r2: number) {
  const pol = KROK_KATA / 2
  const [ax, ay] = punkt(r2, -pol)
  const [bx, by] = punkt(r2, pol)
  const [cx, cy] = punkt(r1, pol)
  const [dx, dy] = punkt(r1, -pol)
  return `M ${ax} ${ay} A ${r2} ${r2} 0 0 1 ${bx} ${by} L ${cx} ${cy} A ${r1} ${r1} 0 0 0 ${dx} ${dy} Z`
}

/**
 * Dwa pierścienie: zewnętrzny z alfabetem jawnym (stoi w miejscu)
 * i wewnętrzny z szyfrem (obraca się o przesunięcie). Litery zostają
 * pionowo, bo każda obraca się w przeciwną stronę niż pierścień.
 */
function Kolo({ k, jawna }: { k: number; jawna: number | null }) {
  const obrot = -k * KROK_KATA
  const animacja =
    "motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-out"
  const szyfrJawnej =
    jawna !== null ? ALFABET[(jawna + k) % 26] : ALFABET[k % 26]

  return (
    <figure className="mx-auto flex w-full max-w-[17rem] flex-col gap-2">
      <svg
        viewBox="-150 -150 300 300"
        role="img"
        aria-label={`Koło szyfru z przesunięciem ${k}: pod A stoi ${ALFABET[k % 26]}, pod B stoi ${ALFABET[(k + 1) % 26]}, i tak dalej.`}
        className="w-full font-mono select-none"
      >
        <circle r={R_ZEWN} className="fill-card stroke-border" />
        <circle r={R_PODZIAL} className="fill-muted stroke-border" />
        <circle r={R_SRODEK} className="fill-card stroke-border" />

        {/* wyróżniona para liter */}
        {jawna !== null ? (
          <path
            d={wycinek(R_SRODEK, R_ZEWN)}
            className={cn("fill-signal-soft stroke-signal", animacja)}
            strokeWidth={1.5}
            style={{ transform: `rotate(${jawna * KROK_KATA}deg)` }}
          />
        ) : null}

        {/* przegródki pierścienia zewnętrznego */}
        {Array.from(ALFABET, (_, i) => {
          const [x1, y1] = punkt(R_PODZIAL, (i + 0.5) * KROK_KATA)
          const [x2, y2] = punkt(R_ZEWN, (i + 0.5) * KROK_KATA)
          return (
            <line
              key={i}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              className="stroke-border"
            />
          )
        })}

        {/* alfabet jawny */}
        {Array.from(ALFABET, (litera, i) => {
          const [x, y] = punkt(R_LITERY_ZEWN, i * KROK_KATA)
          return (
            <text
              key={litera}
              x={x}
              y={y}
              textAnchor="middle"
              dominantBaseline="central"
              className={cn(
                "fill-foreground text-[13px]",
                i === jawna && "font-bold"
              )}
            >
              {litera}
            </text>
          )
        })}

        {/* alfabet szyfru: obracany pierścień */}
        <g className={animacja} style={{ transform: `rotate(${obrot}deg)` }}>
          {Array.from(ALFABET, (_, i) => {
            const [x1, y1] = punkt(R_SRODEK, (i + 0.5) * KROK_KATA)
            const [x2, y2] = punkt(R_PODZIAL, (i + 0.5) * KROK_KATA)
            return (
              <line
                key={i}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                className="stroke-border"
              />
            )
          })}
          {Array.from(ALFABET, (litera, i) => {
            const [x, y] = punkt(R_LITERY_WEWN, i * KROK_KATA)
            const wyrozniona = jawna !== null && litera === szyfrJawnej
            return (
              <text
                key={litera}
                x={x}
                y={y}
                textAnchor="middle"
                dominantBaseline="central"
                className={cn(
                  "fill-signal-ink text-[13px]",
                  wyrozniona && "font-bold",
                  animacja
                )}
                style={{
                  transform: `rotate(${-obrot}deg)`,
                  transformBox: "fill-box",
                  transformOrigin: "center",
                }}
              >
                {litera}
              </text>
            )
          })}
        </g>

        {/* środek */}
        <text
          y={-6}
          textAnchor="middle"
          dominantBaseline="central"
          className="fill-foreground text-[34px] font-semibold tabular-nums"
        >
          {k}
        </text>
        <text
          y={24}
          textAnchor="middle"
          dominantBaseline="central"
          className="fill-muted-foreground font-sans text-[10px]"
        >
          przesunięcie
        </text>
      </svg>
      <figcaption className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
        <span>na zewnątrz: tekst jawny</span>
        <span className="text-signal-ink">w środku: szyfr</span>
      </figcaption>
    </figure>
  )
}

/* ---------- taśma znaków ---------- */

function Tasma({
  znaki,
  wyniki,
  wybrany,
  onWybierz,
}: {
  znaki: string[]
  wyniki: string[]
  wybrany: number
  onWybierz: (i: number) => void
}) {
  const refy = React.useRef<(HTMLButtonElement | null)[]>([])
  const n = znaki.length

  const onKeyDown = (e: React.KeyboardEvent) => {
    const ruchy: Record<string, number> = {
      ArrowLeft: wybrany - 1,
      ArrowRight: wybrany + 1,
      Home: 0,
      End: n - 1,
    }
    if (e.key in ruchy) {
      e.preventDefault()
      const cel = Math.max(0, Math.min(n - 1, ruchy[e.key]))
      onWybierz(cel)
      refy.current[cel]?.focus()
    }
  }

  const pokaz = (z: string) =>
    z === " " ? <span className="text-muted-foreground">␣</span> : z

  return (
    <div
      role="group"
      aria-label="Znaki tekstu. Strzałki w lewo i w prawo przechodzą między znakami."
      onKeyDown={onKeyDown}
      className="flex flex-wrap gap-1"
    >
      {znaki.map((z, i) => {
        const litera = pozycja(z) !== null
        const aktywny = i === wybrany
        return (
          <button
            key={i}
            ref={(el) => {
              refy.current[i] = el
            }}
            type="button"
            tabIndex={aktywny ? 0 : -1}
            aria-pressed={aktywny}
            aria-label={
              litera
                ? `${z} na ${wyniki[i]}`
                : `${z === " " ? "spacja" : z}: bez zmian`
            }
            onClick={() => onWybierz(i)}
            onFocus={() => onWybierz(i)}
            className={cn(
              "flex w-8 flex-col items-center border py-1 font-mono leading-tight outline-none motion-safe:transition-colors",
              "focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
              aktywny
                ? "border-signal bg-signal-soft"
                : litera
                  ? "bg-muted/40 hover:border-foreground/40"
                  : "border-dashed hover:border-foreground/40"
            )}
          >
            <span
              className={cn("text-base", !litera && "text-muted-foreground")}
              aria-hidden
            >
              {pokaz(z)}
            </span>
            <span className="text-[0.625rem] text-muted-foreground" aria-hidden>
              ↓
            </span>
            <span
              className={cn(
                "text-base font-semibold",
                litera ? "text-signal-ink" : "text-muted-foreground"
              )}
              aria-hidden
            >
              {pokaz(wyniki[i] ?? z)}
            </span>
          </button>
        )
      })}
    </div>
  )
}

/* ---------- rachunek ---------- */

function RachunekLitery({
  znak,
  r,
  k,
  tryb,
  wynik,
}: {
  znak: string
  r: Rachunek | null
  k: number
  tryb: Tryb
  wynik: string
}) {
  if (!znak) return null

  if (!r) {
    const nazwa = znak === " " ? "Spacja" : `Znak „${znak}”`
    return (
      <div
        aria-live="polite"
        className="border-l-2 border-muted-foreground/40 pl-3 text-sm/relaxed"
      >
        {nazwa} nie jest literą A–Z ani a–z, więc funkcja zwraca go bez zmian (
        <code className="font-mono text-[0.8125rem]">return c;</code>).
      </div>
    )
  }

  const b = `'${r.baza}'`
  const zawija = r.suma >= 26
  const wiersze: [React.ReactNode, React.ReactNode, string][] = [
    [`'${r.znak}'`, `${r.kod}`, "kod litery"],
    [
      `'${r.znak}' - ${b}`,
      `${r.kod} - ${r.kodBazy} = ${r.pozycja}`,
      "numer w alfabecie",
    ],
    [
      `(${r.pozycja} + ${r.przesuniecie}) % 26`,
      zawija ? `${r.suma} % 26 = ${r.nowaPozycja}` : `${r.nowaPozycja}`,
      "nowy numer",
    ],
    [
      `${b} + ${r.nowaPozycja}`,
      <>
        {r.kodBazy} + {r.nowaPozycja} = {r.wynikKod} ={" "}
        <span className="font-semibold text-signal-ink">
          &apos;{wynik}&apos;
        </span>
      </>,
      "nowa litera",
    ],
  ]

  return (
    <div aria-live="polite" className="flex flex-col gap-2">
      <LabLabel>
        Rachunek dla <span className="normal-case">&apos;{r.znak}&apos;</span>
      </LabLabel>
      <div className="overflow-x-auto border">
        <table className="w-full border-collapse font-mono text-[0.8125rem] tabular-nums">
          <caption className="sr-only">
            Rachunek na kodach ASCII dla litery {r.znak}
          </caption>
          <tbody>
            {wiersze.map(([wyrazenie, wartosc, opis], nr) => (
              <tr key={nr} className="border-b last:border-b-0">
                <th
                  scope="row"
                  className="bg-muted/40 px-3 py-2 text-left font-normal whitespace-nowrap"
                >
                  {wyrazenie}
                </th>
                <td className="px-3 py-2 whitespace-nowrap">{wartosc}</td>
                <td className="hidden px-3 py-2 font-sans text-xs text-muted-foreground sm:table-cell">
                  {opis}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {tryb === "odszyfruj" || zawija ? (
        <ul className="flex flex-col gap-1 text-xs/relaxed text-muted-foreground">
          {tryb === "odszyfruj" ? (
            <li>
              Odszyfrowanie dodaje 26 - {k} = {26 - k}. Krok o {26 - k} do
              przodu to to samo, co {k} do tyłu.
            </li>
          ) : null}
          {zawija ? (
            <li>
              Wyszło {r.suma}, czyli więcej niż 25. Reszta z dzielenia przez 26
              zawija alfabet: za {r.baza === "A" ? "Z" : "z"} znowu jest{" "}
              {r.baza}.
            </li>
          ) : null}
        </ul>
      ) : null}
    </div>
  )
}

/* ---------- kod ---------- */

/** Kod programu; podświetlona linijka `return`, którą wybiera litera. */
function KodProgramu({ kod, r }: { kod: string[]; r: Rachunek | null }) {
  const szukany = r ? `return '${r.baza}' +` : "return c;"
  const wyrozniona = kod.findIndex((l) => l.includes(szukany))
  return (
    <ol
      aria-label="Kod programu"
      className="border bg-muted/30 py-2 font-mono text-xs/6"
    >
      {kod.map((tekst, nr) => {
        const wciecie = tekst.length - tekst.trimStart().length
        const tresc = tekst.trimStart()
        // Komentarz, ale nie „//” wpisane przez kogoś w tekst do szyfrowania.
        const komentarz = tresc.startsWith("string tekst")
          ? -1
          : tresc.indexOf("//")
        return (
          <li
            key={nr}
            className={cn(
              "flex border-l-2 border-transparent pr-3",
              nr === wyrozniona && "border-signal bg-signal-soft"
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
              {komentarz >= 0 ? (
                <>
                  {tresc.slice(0, komentarz)}
                  <span className="text-muted-foreground">
                    {tresc.slice(komentarz)}
                  </span>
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
