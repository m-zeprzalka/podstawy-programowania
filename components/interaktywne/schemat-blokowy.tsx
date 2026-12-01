"use client"

import * as React from "react"
import {
  ArrowCounterClockwiseIcon,
  BugIcon,
  CaretLeftIcon,
  CaretRightIcon,
  CheckIcon,
  ListChecksIcon,
  ScissorsIcon,
  WarningIcon,
  XIcon,
} from "@phosphor-icons/react"

import { Lab, LabLabel } from "@/components/kurs/lab"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Toggle } from "@/components/ui/toggle"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { cn } from "@/lib/utils"

import { PoleLiczby } from "./pole-liczby"
import {
  krawedzKroku,
  nieosiagalne,
  odmiana,
  PROGRAMY_SCHEMATU,
  SKOS,
  wynikProgramu,
  type CiagWejsciowy,
  type Krawedz,
  type Krok,
  type ProgramSchematu,
  type ProgramSchematuId,
  type Punkt,
  type Schemat,
  type Warunek,
  type Wartosci,
  type Wezel,
  type Zmienne,
} from "./schemat-blokowy-dane"

type Tryb = "calosc" | "kroki"

/** Najmniejsza skala rysunku: tekst 12 jednostek ma wtedy ok. 10 px. */
const MIN_SKALA = 0.83
/** Największa skala rysunku na szerokim ekranie. */
const MAKS_SKALA = 1.15
/** Na szerokim ekranie schemat w kolumnie obok ma tyle × szerokość viewBox. */
const SKALA_W_KOLUMNIE = 0.87

/**
 * Układ na szerokim ekranie zależy od szerokości schematu:
 * - obok: schemat | kod, ekran i warunki,
 * - wysoki: schemat | ekran i warunki, pod spodem kod na całą szerokość,
 * - szeroki: schemat, kod, a pod nimi ekran | warunki (wszystko na całą
 *   szerokość).
 */
const UKLADY = {
  obok: "md:grid-cols-[minmax(0,var(--kolumna-schematu))_minmax(0,1fr)] md:grid-rows-[auto_1fr] md:[grid-template-areas:'schemat_kod'_'schemat_wynik']",
  wysoki:
    "md:grid-cols-[minmax(0,var(--kolumna-schematu))_minmax(0,1fr)] md:[grid-template-areas:'schemat_wynik'_'kod_kod']",
  szeroki: "md:[grid-template-areas:'schemat'_'kod'_'wynik']",
} as const

const uklad = (szer: number): keyof typeof UKLADY =>
  szer <= 345 ? "obok" : szer <= 380 ? "wysoki" : "szeroki"

const startowe = (p: ProgramSchematu): Wartosci =>
  Object.fromEntries(p.zmienne.map((z) => [z.nazwa, z.start]))

/** Ostatni stan zmiennych zapisany w krokach (albo brak). */
function ostatnieZmienne(kroki: Krok[]): Zmienne | undefined {
  for (let i = kroki.length - 1; i >= 0; i--)
    if (kroki[i].zmienne) return kroki[i].zmienne
  return undefined
}

/**
 * Interaktywny schemat blokowy zsynchronizowany z kodem C++. Ustawiasz
 * wartości zmiennych, a ścieżka przez schemat, wykonane linie kodu
 * i ekran programu zmieniają się na żywo. Tryb „Krok po kroku” przechodzi
 * ścieżkę blok po bloku. W pętlach (while, do-while, for) pokazuje też
 * numer obrotu, wartości zmiennych i to, ile razy sprawdzono warunek.
 *
 * @example <SchematBlokowy program="else-if" />
 * @example <SchematBlokowy program="while" />
 */
export function SchematBlokowy({
  program,
  tytul,
}: {
  /**
   * "if", "if-else", "else-if", "podium", "switch" albo pętle:
   * "while", "do-while", "for".
   */
  program: ProgramSchematuId
  tytul?: string
}) {
  const p: ProgramSchematu = PROGRAMY_SCHEMATU[program] ?? PROGRAMY_SCHEMATU.if

  const [wartosci, setWartosci] = React.useState<Wartosci>(() => startowe(p))
  const [ciag, setCiag] = React.useState<number[]>(() => p.ciag?.start ?? [])
  const [wariant, setWariant] = React.useState(false)
  const [tryb, setTryb] = React.useState<Tryb>("calosc")
  const [nr, setNr] = React.useState(0)
  const [pokazTesty, setPokazTesty] = React.useState(false)
  const testyId = React.useId()

  const schemat = React.useMemo(() => p.schemat(wariant), [p, wariant])
  const zCiagiem = p.ciag !== undefined
  const przebieg = React.useMemo(
    () => schemat.uruchom(wartosci, zCiagiem ? ciag : undefined),
    [schemat, wartosci, ciag, zCiagiem]
  )
  const martwe = React.useMemo(
    () => nieosiagalne(schemat, p.dziedzina, p.dziedzinaCiagu),
    [schemat, p]
  )

  const { kroki } = przebieg
  const ostatni = kroki.length - 1
  const biezacyNr = tryb === "kroki" ? Math.min(nr, ostatni) : ostatni
  const widoczne = kroki.slice(0, biezacyNr + 1)
  const calaSciezka = biezacyNr === ostatni
  const biezacy = tryb === "kroki" ? kroki[biezacyNr] : null

  // Zmienne obok kodu (tylko w pętlach). W trybie krokowym wyróżniamy te,
  // które zmieniły się w bieżącym kroku.
  const zmienne = schemat.petla ? ostatnieZmienne(widoczne) : undefined
  const zmienione = new Set<string>()
  if (biezacy?.zmienne) {
    const przed = ostatnieZmienne(widoczne.slice(0, -1)) ?? {}
    for (const [n, v] of Object.entries(biezacy.zmienne))
      if (przed[n] !== v) zmienione.add(n)
  }

  const ustawWartosc = (nazwa: string, v: number) => {
    setWartosci((w) => ({ ...w, [nazwa]: v }))
    setNr(0)
  }

  const reset = () => {
    setWartosci(startowe(p))
    setCiag(p.ciag?.start ?? [])
    setWariant(false)
    setNr(0)
    setPokazTesty(false)
  }

  return (
    <Lab
      tytul={tytul ?? p.tytul}
      opis={p.opis}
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
      stopka={p.stopka}
    >
      <div className="flex flex-col gap-5">
        {/* Dane wejściowe */}
        <div
          className={cn("grid gap-4", p.zmienne.length > 1 && "sm:grid-cols-3")}
        >
          {p.zmienne.map((z) => (
            <PoleLiczby
              key={z.nazwa}
              zmienna={z}
              wartosc={wartosci[z.nazwa]}
              onZmiana={(v) => ustawWartosc(z.nazwa, v)}
            />
          ))}
          {p.ciag ? (
            <PoleCiagu
              opis={p.ciag}
              wartosc={ciag}
              onZmiana={(c) => {
                setCiag(c)
                setNr(0)
              }}
            />
          ) : null}
        </div>

        {/* Tryb, wariant, testy */}
        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
          <ToggleGroup
            aria-label="Tryb pokazu"
            variant="outline"
            spacing={0}
            className="w-full sm:w-fit"
            value={[tryb]}
            onValueChange={(v) => {
              if (!v[0]) return
              setTryb(v[0] as Tryb)
              setNr(0)
            }}
          >
            <ToggleGroupItem value="calosc" className="flex-1 px-4">
              Cała ścieżka
            </ToggleGroupItem>
            <ToggleGroupItem value="kroki" className="flex-1 px-4">
              Krok po kroku
            </ToggleGroupItem>
          </ToggleGroup>
          {p.wariant ? (
            <Toggle
              variant="outline"
              pressed={wariant}
              onPressedChange={(v) => {
                setWariant(v)
                setNr(0)
              }}
              className="w-full px-3 sm:w-fit"
            >
              {program === "switch" ? (
                <ScissorsIcon data-icon="inline-start" />
              ) : (
                <BugIcon data-icon="inline-start" />
              )}
              {p.wariant.etykieta}
            </Toggle>
          ) : null}
          {p.testy ? (
            <Button
              variant={pokazTesty ? "secondary" : "outline"}
              aria-expanded={pokazTesty}
              aria-controls={testyId}
              onClick={() => setPokazTesty((v) => !v)}
              className="w-full sm:w-fit"
            >
              <ListChecksIcon data-icon="inline-start" />
              {p.testy.przycisk}
            </Button>
          ) : null}
        </div>

        {wariant && p.wariant ? (
          <p className="border-l-2 border-amber pl-3 text-sm/relaxed">
            <ZKodem tekst={p.wariant.opis} />
          </p>
        ) : null}

        {/* Sterowanie krokami */}
        {tryb === "kroki" ? (
          <div className="flex flex-col gap-3">
            <div className="grid grid-cols-3 gap-2 sm:flex">
              <Button
                variant="outline"
                onClick={() => setNr(biezacyNr - 1)}
                disabled={biezacyNr <= 0}
              >
                <CaretLeftIcon data-icon="inline-start" />
                Wstecz
              </Button>
              <Button
                onClick={() => setNr(biezacyNr + 1)}
                disabled={biezacyNr >= ostatni}
              >
                Dalej
                <CaretRightIcon data-icon="inline-end" />
              </Button>
              <Button
                variant="ghost"
                onClick={() => setNr(0)}
                disabled={biezacyNr === 0}
              >
                <ArrowCounterClockwiseIcon data-icon="inline-start" />
                Od nowa
              </Button>
            </div>
            <div className="flex flex-col gap-1">
              <p className="font-mono text-xs text-muted-foreground tabular-nums">
                krok {biezacyNr + 1} z {ostatni + 1}
                {biezacy?.obrot ? (
                  <>
                    {" · "}
                    <span className="font-medium text-signal-ink">
                      obrót {biezacy.obrot} z {przebieg.obroty}
                    </span>
                  </>
                ) : null}
              </p>
              <p
                aria-live="polite"
                className="min-h-12 border-l-2 border-signal pl-3 text-sm/relaxed"
              >
                {biezacy ? <ZKodem tekst={biezacy.opis} /> : null}
              </p>
            </div>
          </div>
        ) : null}

        <div
          className={cn("grid items-start gap-5", UKLADY[uklad(schemat.szer)])}
          style={
            {
              "--kolumna-schematu": `${Math.round(schemat.szer * SKALA_W_KOLUMNIE)}px`,
            } as React.CSSProperties
          }
        >
          <figure className="flex min-w-0 flex-col gap-2 md:[grid-area:schemat]">
            <LabLabel>Schemat blokowy</LabLabel>
            <Rysunek
              schemat={schemat}
              kroki={widoczne}
              biezacy={biezacy?.wezel ?? null}
              martwe={martwe}
            />
            <Legenda
              zInstrukcja={schemat.wezly.some((w) => w.typ === "instrukcja")}
            />
            {martwe.wezly.size > 0 && schemat.nieosiagalne ? (
              <p
                role="note"
                className="flex gap-2 border border-destructive/40 bg-destructive/5 p-3 text-sm/relaxed"
              >
                <WarningIcon
                  className="mt-0.5 size-4 shrink-0 text-destructive"
                  aria-hidden
                />
                <span>
                  <strong className="font-semibold">Gałąź nieosiągalna.</strong>{" "}
                  <ZKodem tekst={schemat.nieosiagalne} />
                </span>
              </p>
            ) : null}
          </figure>

          <PanelKodu
            schemat={schemat}
            kroki={widoczne}
            biezacy={biezacy?.wezel ?? null}
            calaSciezka={calaSciezka}
            martwe={martwe.wezly}
            zmienne={zmienne}
            zmienione={zmienione}
            pokazZmienne={schemat.petla !== undefined}
            uwaga={p.uwagaKodu}
            className="md:[grid-area:kod]"
          />
          <div
            className={cn(
              "flex min-w-0 flex-col gap-5 md:[grid-area:wynik]",
              uklad(schemat.szer) === "szeroki" &&
                "md:grid md:grid-cols-2 md:items-start"
            )}
          >
            <Ekran kroki={widoczne} />
            {schemat.petla ? (
              <PanelPetli
                warunek={schemat.petla.warunek}
                kroki={widoczne}
                notatka={calaSciezka ? przebieg.notatka : undefined}
              />
            ) : (
              <ListaWarunkow
                kroki={widoczne}
                notatka={calaSciezka ? przebieg.notatka : undefined}
              />
            )}
          </div>
        </div>

        {p.testy && pokazTesty ? (
          <TabelaTestow
            id={testyId}
            p={p}
            schemat={schemat}
            wartosci={wartosci}
            onPokaz={(we) => {
              setWartosci(we)
              setNr(0)
            }}
          />
        ) : null}
      </div>
    </Lab>
  )
}

/* ---------- ciąg liczb (do-while) ---------- */

/** Zamienia tekst „1 1 0” na liczby albo zwraca null, gdy jest błędny. */
function czytajCiag(tekst: string, o: CiagWejsciowy): number[] | null {
  const kawalki = tekst.trim().split(/\s+/).filter(Boolean)
  if (kawalki.length === 0 || kawalki.length > o.maks) return null
  const liczby = kawalki.map(Number)
  return kawalki.every((k) => /^-?\d+$/.test(k)) &&
    liczby.every((n) => n >= o.min && n <= o.max)
    ? liczby
    : null
}

function PoleCiagu({
  opis: o,
  wartosc,
  onZmiana,
}: {
  opis: CiagWejsciowy
  wartosc: number[]
  onZmiana: (c: number[]) => void
}) {
  const id = React.useId()
  const podpowiedzId = React.useId()
  const przykladyId = React.useId()
  const [szkic, setSzkic] = React.useState<string | null>(null)
  const bledny = szkic !== null && czytajCiag(szkic, o) === null
  const tekst = wartosc.join(" ")

  return (
    <div className="flex min-w-0 flex-col gap-2">
      <label
        htmlFor={id}
        className="flex flex-wrap items-baseline gap-x-2 text-sm font-medium"
      >
        {o.etykieta}
        <code className="font-mono text-xs font-normal text-muted-foreground">
          {o.nazwa}
        </code>
      </label>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <Input
          id={id}
          inputMode="numeric"
          autoComplete="off"
          spellCheck={false}
          value={szkic ?? tekst}
          aria-invalid={bledny || undefined}
          aria-describedby={podpowiedzId}
          onChange={(e) => {
            const t = e.target.value
            setSzkic(t)
            const c = czytajCiag(t, o)
            if (c) onZmiana(c)
          }}
          onBlur={() => setSzkic(null)}
          className="h-10 w-36 font-mono text-sm tracking-wider md:h-9 md:text-sm"
        />
        <div
          role="group"
          aria-labelledby={przykladyId}
          className="flex items-center gap-1.5"
        >
          <span id={przykladyId} className="text-xs text-muted-foreground">
            Przykłady:
          </span>
          {o.przyklady.map((c) => {
            const t = c.join(" ")
            return (
              <Button
                key={t}
                variant={t === tekst ? "secondary" : "outline"}
                size="xs"
                aria-pressed={t === tekst}
                onClick={() => {
                  setSzkic(null)
                  onZmiana(c)
                }}
                className="min-w-9"
              >
                {t}
              </Button>
            )
          })}
        </div>
      </div>
      <p
        id={podpowiedzId}
        className={cn(
          "text-xs/relaxed text-muted-foreground",
          bledny && "text-destructive"
        )}
      >
        {bledny
          ? `Wpisz od 1 do ${o.maks} liczb od ${o.min} do ${o.max}, oddzielonych spacją.`
          : o.podpowiedz}
      </p>
    </div>
  )
}

/* ---------- rysunek schematu ---------- */

/** Krótki opis bloku do tekstu alternatywnego. */
function nazwaBloku(w: Wezel) {
  if (w.typ === "start" || w.typ === "stop") return w.tekst[0]
  return w.tekst.join(" ")
}

function opisSciezki(s: Schemat, kroki: Krok[]) {
  return kroki
    .map((k) => {
      const w = s.wezly.find((x) => x.id === k.wezel)
      if (!w) return ""
      if (k.warunek)
        return `${w.tekst[0]}: ${k.warunek.podstawienia[0]}, ${k.warunek.wynik ? "T" : "N"}`
      return nazwaBloku(w)
    })
    .join(" → ")
}

/** Czy punkt leży na łamanej (z dokładnością do pół jednostki). */
function naTrasie(pt: Punkt, trasa: readonly Punkt[]) {
  for (let i = 0; i < trasa.length - 1; i++) {
    const [x1, y1] = trasa[i]
    const [x2, y2] = trasa[i + 1]
    const wPoziomie =
      Math.abs(y1 - y2) < 0.5 &&
      Math.abs(pt[1] - y1) < 0.5 &&
      pt[0] >= Math.min(x1, x2) - 0.5 &&
      pt[0] <= Math.max(x1, x2) + 0.5
    const wPionie =
      Math.abs(x1 - x2) < 0.5 &&
      Math.abs(pt[0] - x1) < 0.5 &&
      pt[1] >= Math.min(y1, y2) - 0.5 &&
      pt[1] <= Math.max(y1, y2) + 0.5
    if (wPoziomie || wPionie) return true
  }
  return false
}

function Rysunek({
  schemat: s,
  kroki,
  biezacy,
  martwe,
}: {
  schemat: Schemat
  kroki: Krok[]
  biezacy: string | null
  martwe: { wezly: Set<string>; krawedzie: Set<Krawedz> }
}) {
  const id = React.useId().replace(/:/g, "")
  const odwiedzone = new Set(kroki.map((k) => k.wezel))
  const warunki = new Map<string, Warunek>()
  for (const k of kroki) if (k.warunek) warunki.set(k.wezel, k.warunek)
  const aktywne = new Set<Krawedz>()
  for (let i = 0; i < kroki.length - 1; i++) {
    const kr = krawedzKroku(s, kroki, i)
    if (kr) aktywne.add(kr)
  }
  // Martwe są tylko strzałki prowadzące do martwego bloku (wspólne
  // odcinki dalej należą do innych, żywych strzałek).
  const martweStrzalki = new Set(
    [...martwe.krawedzie].filter((k) => martwe.wezly.has(k.do))
  )
  const stanKrawedzi = (k: Krawedz) =>
    aktywne.has(k) ? "aktywna" : martweStrzalki.has(k) ? "martwa" : "zwykla"
  const kolejnosc = { zwykla: 0, martwa: 1, aktywna: 2 } as const
  const krawedzie = [...s.krawedzie].sort(
    (a, b) => kolejnosc[stanKrawedzi(a)] - kolejnosc[stanKrawedzi(b)]
  )

  const grot = (stan: string) => `url(#${id}-${stan})`

  return (
    <div className="overflow-x-auto">
      <svg
        viewBox={`0 0 ${s.szer} ${s.wys}`}
        width="100%"
        role="img"
        aria-label={`Schemat blokowy. Ścieżka programu: ${opisSciezki(s, kroki)}.`}
        className="mx-auto block h-auto font-mono select-none"
        style={{ minWidth: s.szer * MIN_SKALA, maxWidth: s.szer * MAKS_SKALA }}
      >
        <defs>
          {(["zwykla", "aktywna", "martwa"] as const).map((stan) => (
            <marker
              key={stan}
              id={`${id}-${stan}`}
              viewBox="0 0 10 10"
              refX={10}
              refY={5}
              markerWidth={stan === "aktywna" ? 10 : 8}
              markerHeight={stan === "aktywna" ? 10 : 8}
              markerUnits="userSpaceOnUse"
              orient="auto"
            >
              <path
                d="M0,0 L10,5 L0,10 z"
                className={cn(
                  stan === "aktywna" && "fill-signal",
                  stan === "martwa" && "fill-destructive",
                  stan === "zwykla" && "fill-muted-foreground"
                )}
              />
            </marker>
          ))}
        </defs>

        {/* ramki bloków instrukcji */}
        {s.ramki?.map((r) => (
          <g key={r.tekst}>
            <rect
              x={r.rx}
              y={r.ry}
              width={r.rw}
              height={r.rh}
              fill="none"
              strokeDasharray="4 3"
              className="stroke-muted-foreground/50"
            />
            <text
              x={r.x}
              y={r.y}
              textAnchor={r.wyrownanie ?? "middle"}
              fontSize={10}
              className="fill-muted-foreground"
            >
              {r.tekst}
            </text>
          </g>
        ))}

        {/* strzałki */}
        {krawedzie.map((k) => {
          const stan = stanKrawedzi(k)
          return (
            <polyline
              key={`${k.z}-${k.do}-${k.galaz ?? ""}`}
              points={k.trasa.map((pt) => pt.join(",")).join(" ")}
              fill="none"
              strokeWidth={stan === "aktywna" ? 2.5 : 1.25}
              strokeDasharray={stan === "martwa" ? "5 4" : undefined}
              strokeLinejoin="round"
              markerEnd={grot(stan)}
              className={cn(
                "motion-safe:transition-[stroke] motion-safe:duration-200",
                stan === "aktywna" && "stroke-signal",
                stan === "martwa" && "stroke-destructive",
                stan === "zwykla" &&
                  (k.uwaga ? "stroke-amber" : "stroke-muted-foreground/70")
              )}
            />
          )
        })}

        {/* punkty łączenia */}
        {s.kropki.map((pt) => {
          const aktywna = [...aktywne].some((k) => naTrasie(pt, k.trasa))
          return (
            <circle
              key={pt.join(",")}
              cx={pt[0]}
              cy={pt[1]}
              r={aktywna ? 3.5 : 2.5}
              className={aktywna ? "fill-signal" : "fill-muted-foreground"}
            />
          )
        })}

        {/* bloki */}
        {s.wezly.map((w) => (
          <Blok
            key={w.id}
            w={w}
            warunek={warunki.get(w.id)}
            stan={
              martwe.wezly.has(w.id)
                ? "martwy"
                : w.id === biezacy
                  ? "biezacy"
                  : odwiedzone.has(w.id)
                    ? "odwiedzony"
                    : "zwykly"
            }
          />
        ))}

        {/* napisy przy strzałkach */}
        {krawedzie.flatMap((k) => {
          const stan = stanKrawedzi(k)
          return (k.napisy ?? []).map((n) => {
            const galaz = n.tekst === "T" || n.tekst === "N"
            return (
              <text
                key={`${k.z}-${k.do}-${n.tekst}`}
                x={n.x}
                y={n.y}
                textAnchor={n.wyrownanie ?? "middle"}
                fontSize={galaz ? 13 : 10.5}
                strokeWidth={4}
                strokeLinejoin="round"
                className={cn(
                  "stroke-card [paint-order:stroke]",
                  galaz ? "font-semibold" : "font-medium",
                  stan === "aktywna"
                    ? "fill-signal-ink"
                    : stan === "martwa"
                      ? "fill-destructive"
                      : k.uwaga
                        ? "fill-amber-ink"
                        : "fill-muted-foreground"
                )}
              >
                {n.tekst}
              </text>
            )
          })
        })}
      </svg>
    </div>
  )
}

type StanBloku = "zwykly" | "odwiedzony" | "biezacy" | "martwy"

function ksztalt(w: Wezel) {
  const l = w.x - w.w / 2
  const r = w.x + w.w / 2
  const t = w.y - w.h / 2
  const b = w.y + w.h / 2
  switch (w.typ) {
    case "decyzja":
      return `M${w.x},${t} L${r},${w.y} L${w.x},${b} L${l},${w.y} Z`
    case "wejscie":
    case "wyjscie":
      return `M${l + SKOS},${t} L${r},${t} L${r - SKOS},${b} L${l},${b} Z`
    case "instrukcja":
      return `M${l},${t} L${r},${t} L${r},${b} L${l},${b} Z`
    default: {
      const k = w.h / 2
      return `M${l + k},${t} L${r - k},${t} A${k},${k} 0 0 1 ${r - k},${b} L${l + k},${b} A${k},${k} 0 0 1 ${l + k},${t} Z`
    }
  }
}

function Blok({
  w,
  warunek,
  stan,
}: {
  w: Wezel
  warunek?: Warunek
  stan: StanBloku
}) {
  const tekstGlowny = cn(
    stan === "biezacy" ? "fill-signal-foreground" : "fill-foreground",
    stan === "martwy" && "fill-muted-foreground"
  )
  const tekstPomocniczy =
    stan === "biezacy" ? "fill-signal-foreground" : "fill-muted-foreground"

  let tresc: React.ReactNode
  if (w.typ === "decyzja") {
    tresc = warunek ? (
      <>
        <text
          x={w.x}
          y={w.y - 8}
          dy="0.35em"
          textAnchor="middle"
          fontSize={12}
          className={tekstGlowny}
        >
          {w.tekst[0]}
        </text>
        <text
          x={w.x}
          y={w.y + 9}
          dy="0.35em"
          textAnchor="middle"
          fontSize={11}
          className={cn(
            "font-semibold",
            stan === "biezacy" ? "fill-signal-foreground" : "fill-signal-ink"
          )}
        >
          {warunek.podstawienia[0]}
        </text>
      </>
    ) : (
      <text
        x={w.x}
        y={w.y}
        dy="0.35em"
        textAnchor="middle"
        fontSize={12}
        className={tekstGlowny}
      >
        {w.tekst[0]}
      </text>
    )
  } else if (
    w.typ === "wejscie" ||
    w.typ === "wyjscie" ||
    (w.typ === "instrukcja" && w.tekst.length > 1)
  ) {
    tresc = (
      <>
        <text
          x={w.x}
          y={w.y - 8}
          dy="0.35em"
          textAnchor="middle"
          fontSize={10}
          className={tekstPomocniczy}
        >
          {w.tekst[0]}
        </text>
        <text
          x={w.x}
          y={w.y + 7}
          dy="0.35em"
          textAnchor="middle"
          fontSize={12}
          className={cn("font-medium whitespace-pre", tekstGlowny)}
        >
          {w.tekst[1]}
        </text>
      </>
    )
  } else if (w.typ === "instrukcja") {
    tresc = (
      <text
        x={w.x}
        y={w.y}
        dy="0.35em"
        textAnchor="middle"
        fontSize={12}
        className={cn("font-medium", tekstGlowny)}
      >
        {w.tekst[0]}
      </text>
    )
  } else {
    tresc = (
      <text
        x={w.x}
        y={w.y}
        dy="0.35em"
        textAnchor="middle"
        fontSize={12}
        className={cn("font-semibold tracking-wider", tekstGlowny)}
      >
        {w.tekst[0]}
      </text>
    )
  }

  return (
    <g>
      <path
        d={ksztalt(w)}
        strokeWidth={stan === "zwykly" || stan === "martwy" ? 1.25 : 2}
        strokeDasharray={stan === "martwy" ? "5 4" : undefined}
        className={cn(
          "motion-safe:transition-[fill,stroke] motion-safe:duration-200",
          stan === "zwykly" && "fill-card stroke-muted-foreground",
          stan === "odwiedzony" && "fill-signal-soft stroke-signal",
          stan === "biezacy" && "fill-signal stroke-signal",
          stan === "martwy" && "fill-card stroke-destructive"
        )}
      />
      {tresc}
      {stan === "martwy" ? (
        <text
          x={w.x}
          y={w.y + w.h / 2 + 13}
          textAnchor="middle"
          fontSize={10.5}
          strokeWidth={4}
          strokeLinejoin="round"
          className="fill-destructive stroke-card font-medium [paint-order:stroke]"
        >
          nieosiągalny
        </text>
      ) : null}
    </g>
  )
}

function Legenda({ zInstrukcja = false }: { zInstrukcja?: boolean }) {
  const elementy = [
    {
      d: "M5,1 L19,1 A6,6 0 0 1 19,13 L5,13 A6,6 0 0 1 5,1 Z",
      tekst: "start / stop",
    },
    { d: "M5,1 L24,1 L19,13 L0,13 Z", tekst: "wczytaj / wypisz" },
    ...(zInstrukcja
      ? [{ d: "M1,1 L23,1 L23,13 L1,13 Z", tekst: "instrukcja" }]
      : []),
    { d: "M12,0 L24,7 L12,14 L0,7 Z", tekst: "warunek" },
  ]
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-muted-foreground">
      {elementy.map((e) => (
        <li key={e.tekst} className="flex items-center gap-1.5">
          <svg viewBox="-1 -1 26 16" className="h-3.5 w-6" aria-hidden>
            <path d={e.d} className="fill-card stroke-muted-foreground" />
          </svg>
          {e.tekst}
        </li>
      ))}
      <li className="flex items-center gap-1.5">
        <span className="font-mono font-semibold text-foreground">T</span> tak
        (prawda)
        <span className="font-mono font-semibold text-foreground">N</span> nie
        (fałsz)
      </li>
    </ul>
  )
}

/* ---------- kod ---------- */

function PanelKodu({
  schemat: s,
  kroki,
  biezacy,
  calaSciezka,
  martwe,
  zmienne,
  zmienione,
  pokazZmienne = false,
  uwaga,
  className,
}: {
  schemat: Schemat
  kroki: Krok[]
  biezacy: string | null
  calaSciezka: boolean
  /** Bloki, do których program nie dochodzi dla żadnego wejścia. */
  martwe: Set<string>
  /** Bieżące wartości zmiennych (pętle). */
  zmienne?: Zmienne
  /** Zmienne, które zmieniły się w bieżącym kroku. */
  zmienione?: Set<string>
  pokazZmienne?: boolean
  /** Krótka uwaga pod kodem. */
  uwaga?: string
  className?: string
}) {
  // Część linii, którą wykonuje bieżący blok (np. `i++` w nagłówku for).
  const fragment = s.wezly.find((w) => w.id === biezacy)?.fragment
  const odwiedzone = new Set(kroki.map((k) => k.wezel))
  const wykonane = new Set<number>()
  const pominiete = new Set<number>()
  const teraz = new Set<number>()
  const nieosiagalne = new Set<number>()
  for (const w of s.wezly) {
    for (const l of w.linie) {
      if (odwiedzone.has(w.id)) wykonane.add(l)
      if (w.id === biezacy) teraz.add(l)
      if (martwe.has(w.id)) nieosiagalne.add(l)
    }
  }
  if (calaSciezka)
    for (const w of s.wezly)
      for (const l of w.linie) if (!wykonane.has(l)) pominiete.add(l)

  return (
    <div className={cn("flex min-w-0 flex-col gap-2", className)}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <LabLabel>Kod · wnętrze funkcji main</LabLabel>
        <p className="flex items-center gap-3 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <span className="size-2.5 border-l-2 border-signal bg-signal-soft" />
            wykonane
          </span>
          {calaSciezka ? (
            <span className="flex items-center gap-1.5">
              <span className="size-2.5 bg-muted" />
              pominięte
            </span>
          ) : null}
          {nieosiagalne.size ? (
            <span className="flex items-center gap-1.5">
              <span className="size-2.5 border-l-2 border-destructive bg-destructive/10" />
              nieosiągalne
            </span>
          ) : null}
        </p>
      </div>
      <ol
        aria-label="Kod programu"
        className="border bg-muted/30 py-2 font-mono text-xs/5"
      >
        {s.kod.map((tekst, i) => {
          const stan = teraz.has(i)
            ? "teraz"
            : wykonane.has(i)
              ? "wykonana"
              : nieosiagalne.has(i)
                ? "nieosiagalna"
                : pominiete.has(i)
                  ? "pominieta"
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
                stan === "wykonana" && "border-signal bg-signal-soft",
                stan === "pominieta" && "text-muted-foreground/60",
                stan === "nieosiagalna" &&
                  "border-destructive bg-destructive/10 text-destructive"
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
                style={{
                  paddingLeft: `${wciecie + 4}ch`,
                  textIndent: "-4ch",
                }}
              >
                {stan === "teraz" && fragment && tekst.includes(fragment) ? (
                  <ZFragmentem tekst={tekst.trimStart()} fragment={fragment} />
                ) : (
                  tekst.trimStart() || " "
                )}
                {stan === "nieosiagalna" ? (
                  <span className="sr-only"> (nieosiągalna)</span>
                ) : stan === "pominieta" ? (
                  <span className="sr-only"> (pominięta)</span>
                ) : stan === "wykonana" || stan === "teraz" ? (
                  <span className="sr-only"> (wykonana)</span>
                ) : null}
              </code>
            </li>
          )
        })}
      </ol>
      {pokazZmienne ? (
        <OdczytZmiennych zmienne={zmienne} zmienione={zmienione} />
      ) : null}
      {uwaga ? (
        <p className="border-l-2 border-amber pl-3 text-sm/relaxed">
          <ZKodem tekst={uwaga} />
        </p>
      ) : null}
    </div>
  )
}

/** Linia kodu z wyróżnionym fragmentem (bieżąca część nagłówka for). */
function ZFragmentem({ tekst, fragment }: { tekst: string; fragment: string }) {
  const i = tekst.indexOf(fragment)
  return (
    <>
      {tekst.slice(0, i)}
      <mark className="bg-signal-foreground font-semibold text-signal-ink">
        {fragment}
      </mark>
      {tekst.slice(i + fragment.length)}
    </>
  )
}

/** Mały odczyt „Zmienne” pod kodem pętli. */
function OdczytZmiennych({
  zmienne,
  zmienione,
}: {
  zmienne?: Zmienne
  zmienione?: Set<string>
}) {
  const wpisy = Object.entries(zmienne ?? {})
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border px-3 py-1.5">
      <LabLabel>Zmienne</LabLabel>
      {wpisy.length ? (
        <ul className="flex flex-wrap gap-x-3 gap-y-1 font-mono text-xs tabular-nums">
          {wpisy.map(([n, v]) => {
            const nowa = zmienione?.has(n)
            return (
              <li
                key={n}
                className={cn(
                  "px-1 motion-safe:transition-colors motion-safe:duration-200",
                  nowa && "bg-signal-soft font-semibold text-signal-ink"
                )}
              >
                {n} = {v ?? "?"}
                {v === null ? (
                  <span className="sr-only"> (bez wartości)</span>
                ) : null}
              </li>
            )
          })}
        </ul>
      ) : (
        <span className="text-xs text-muted-foreground">jeszcze brak</span>
      )}
    </div>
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

/* ---------- ekran i warunki ---------- */

function Ekran({ kroki }: { kroki: Krok[] }) {
  const kawalki = kroki.flatMap((k) => k.wyjscie ?? [])
  return (
    <div className="flex flex-col gap-2">
      <LabLabel>Ekran</LabLabel>
      <div
        role="log"
        aria-live="polite"
        aria-label="Ekran programu"
        className="min-h-20 bg-konsola px-3 py-2 font-mono text-[0.8125rem]/6 break-words whitespace-pre-wrap text-konsola-tekst"
      >
        {kawalki.length ? (
          kawalki.map((k, i) => (
            <span
              key={i}
              className={k.rodzaj === "wejscie" ? "text-konsola-wejscie" : ""}
            >
              {k.tekst}
            </span>
          ))
        ) : (
          <span className="text-xs text-konsola-info">
            Na ekranie jeszcze nic nie ma.
          </span>
        )}
      </div>
    </div>
  )
}

function ListaWarunkow({
  kroki,
  notatka,
}: {
  kroki: Krok[]
  notatka?: string
}) {
  const warunki = kroki.filter((k) => k.warunek)
  return (
    <div className="flex flex-col gap-2">
      <LabLabel>Sprawdzone warunki</LabLabel>
      {warunki.length ? (
        <ol className="flex flex-col gap-px border bg-border">
          {warunki.map((k, i) => {
            const w = k.warunek!
            return (
              <li
                key={i}
                className="flex flex-wrap items-center gap-x-2 gap-y-1 bg-card px-3 py-2 font-mono text-xs"
              >
                <code>{w.kod}</code>
                {w.podstawienia.map((pd, j) => (
                  <React.Fragment key={j}>
                    <span className="text-muted-foreground" aria-hidden>
                      →
                    </span>
                    <code>{pd}</code>
                  </React.Fragment>
                ))}
                <span className="text-muted-foreground" aria-hidden>
                  →
                </span>
                <span
                  className={cn(
                    "inline-flex items-center gap-1 px-1.5 py-0.5 font-semibold",
                    w.wynik
                      ? "bg-signal-soft text-signal-ink"
                      : "bg-muted text-muted-foreground"
                  )}
                >
                  {w.wynik ? (
                    <CheckIcon className="size-3" aria-hidden />
                  ) : (
                    <XIcon className="size-3" aria-hidden />
                  )}
                  {w.wynik ? "prawda · T" : "fałsz · N"}
                </span>
              </li>
            )
          })}
        </ol>
      ) : (
        <p className="border px-3 py-2 text-sm text-muted-foreground">
          Na razie żaden warunek nie jest sprawdzony.
        </p>
      )}
      {notatka ? (
        <p className="text-sm/relaxed text-muted-foreground">
          <ZKodem tekst={notatka} />
        </p>
      ) : null}
    </div>
  )
}

/** Podsumowanie pętli: każde sprawdzenie warunku i liczba obrotów. */
function PanelPetli({
  warunek,
  kroki,
  notatka,
}: {
  /** Id rombu z warunkiem pętli. */
  warunek: string
  kroki: Krok[]
  notatka?: string
}) {
  const sprawdzenia = kroki.filter((k) => k.wezel === warunek && k.warunek)
  const tak = sprawdzenia.filter((k) => k.warunek!.wynik).length
  const nie = sprawdzenia.length - tak
  // Obrót liczy się dopiero, gdy program wejdzie do ciała pętli.
  const obroty = Math.max(
    0,
    ...kroki.filter((k) => k.wezel !== warunek).map((k) => k.obrot ?? 0)
  )
  // Twarde spacje: „3 × T” i „4 razy” nie rozpadają się między linie.
  const razy = (n: number) => `${n}\u00a0${odmiana(n, ["raz", "razy", "razy"])}`
  const liczniki = [
    tak ? `${tak}\u00a0×\u00a0T` : "",
    nie ? `${nie}\u00a0×\u00a0N` : "",
  ]
    .filter(Boolean)
    .join(", ")
  const kod = sprawdzenia[0]?.warunek?.kod

  return (
    <div className="flex flex-col gap-2">
      <LabLabel>Warunek pętli</LabLabel>
      <div className="flex flex-col gap-2.5 border px-3 py-2.5">
        {sprawdzenia.length ? (
          <>
            <p className="text-sm/relaxed">
              Warunek <ZKodem tekst={`\`${kod}\``} /> sprawdzony{" "}
              {razy(sprawdzenia.length)}: {liczniki}.
              <br />
              Ciało pętli wykonane {razy(obroty)}.
            </p>
            <ol
              aria-label="Kolejne sprawdzenia warunku"
              className="flex flex-wrap gap-1"
            >
              {sprawdzenia.map((k, i) => {
                const w = k.warunek!
                return (
                  <li
                    key={i}
                    className={cn(
                      "inline-flex items-center gap-1.5 px-1.5 py-0.5 font-mono text-xs tabular-nums",
                      w.wynik
                        ? "bg-signal-soft text-signal-ink"
                        : "bg-muted text-muted-foreground"
                    )}
                  >
                    {w.podstawienia[0]}
                    <span className="font-semibold">
                      {w.wynik ? "T" : "N"}
                      <span className="sr-only">
                        {w.wynik ? " (prawda)" : " (fałsz)"}
                      </span>
                    </span>
                  </li>
                )
              })}
            </ol>
          </>
        ) : (
          <p className="text-sm text-muted-foreground">
            Program jeszcze nie sprawdza warunku.
          </p>
        )}
      </div>
      {notatka ? (
        <p className="text-sm/relaxed text-muted-foreground">
          <ZKodem tekst={notatka} />
        </p>
      ) : null}
    </div>
  )
}

/* ---------- testy wszystkich przypadków ---------- */

function TabelaTestow({
  id,
  p,
  schemat: s,
  wartosci,
  onPokaz,
}: {
  id: string
  p: ProgramSchematu
  schemat: Schemat
  wartosci: Wartosci
  onPokaz: (we: Wartosci) => void
}) {
  const testy = p.testy!
  const nazwy = p.zmienne.map((z) => z.nazwa)
  const wyniki = testy.przypadki.map((we) => {
    const przebieg = s.uruchom(we)
    const wynik = wynikProgramu(przebieg, s).trim()
    const blok = [...przebieg.kroki]
      .reverse()
      .map((k) => s.wezly.find((w) => w.id === k.wezel))
      .find((w) => w?.typ === "wyjscie")
    return { we, wynik, ok: wynik === testy.oczekiwane(we), blok }
  })
  const dobre = wyniki.filter((w) => w.ok).length
  const bloki = s.wezly.filter((w) => w.typ === "wyjscie")
  const pokryte = new Set(wyniki.map((w) => w.blok?.id))
  const niepokryte = bloki.filter((b) => !pokryte.has(b.id))
  const zle = wyniki.filter((w) => !w.ok)
  const tekstWe = (we: Wartosci) => nazwy.map((n) => we[n]).join(" ")

  return (
    <section
      id={id}
      className="flex flex-col gap-3"
      aria-label={testy.przycisk}
    >
      <LabLabel>Wszystkie ułożenia</LabLabel>
      <div className="border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{nazwy.join(" ")}</TableHead>
              <TableHead>ekran</TableHead>
              <TableHead className="hidden sm:table-cell">blok</TableHead>
              <TableHead>wynik</TableHead>
              <TableHead>
                <span className="sr-only">Pokaż na schemacie</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {wyniki.map((w) => {
              const wybrany = nazwy.every((n) => w.we[n] === wartosci[n])
              return (
                <TableRow
                  key={tekstWe(w.we)}
                  className={cn(
                    !w.ok && "bg-destructive/5",
                    wybrany && "bg-muted"
                  )}
                >
                  <TableCell className="font-mono tabular-nums">
                    {tekstWe(w.we)}
                  </TableCell>
                  <TableCell
                    className={cn(
                      "font-mono tabular-nums",
                      !w.ok && "font-semibold text-destructive"
                    )}
                  >
                    {w.wynik}
                  </TableCell>
                  <TableCell className="hidden font-mono text-muted-foreground sm:table-cell">
                    {w.blok?.tekst[1]}
                  </TableCell>
                  <TableCell>
                    {w.ok ? (
                      <span className="inline-flex items-center gap-1 text-signal-ink">
                        <CheckIcon className="size-3.5" aria-hidden />
                        dobrze
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 font-semibold text-destructive">
                        <XIcon className="size-3.5" aria-hidden />
                        źle
                      </span>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="xs"
                      onClick={() => onPokaz(w.we)}
                      aria-pressed={wybrany}
                      aria-label={`Pokaż na schemacie: ${tekstWe(w.we)}`}
                    >
                      Pokaż
                    </Button>
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </div>
      <div aria-live="polite" className="flex flex-col gap-2 text-sm/relaxed">
        <p className="font-medium">
          {zle.length === 0
            ? `${dobre} z ${wyniki.length} ułożeń daje dobry wynik. Każde ułożenie trafia do innego bloku wypisującego.`
            : `${dobre} z ${wyniki.length} ułożeń daje dobry wynik. Źle: ${zle.map((w) => tekstWe(w.we)).join(", ")}.`}
        </p>
        {niepokryte.length ? (
          <p className="text-muted-foreground">
            Żaden przypadek nie dociera do bloku{" "}
            {niepokryte.map((b) => (
              <code key={b.id} className="font-mono text-foreground">
                {b.tekst[1]}
              </code>
            ))}
            .
          </p>
        ) : null}
        <p className="border-l-2 border-signal pl-3">{testy.komunikat}</p>
      </div>
    </section>
  )
}
