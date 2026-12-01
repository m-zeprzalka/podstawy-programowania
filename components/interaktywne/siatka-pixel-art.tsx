"use client"

import * as React from "react"
import {
  ArrowClockwiseIcon,
  ArrowCounterClockwiseIcon,
  ArrowRightIcon,
  DropIcon,
  EraserIcon,
  FlipHorizontalIcon,
  FlipVerticalIcon,
  HeartIcon,
  SwapIcon,
  SwordIcon,
  WarningIcon,
  type Icon,
} from "@phosphor-icons/react"

import { Lab, LabLabel } from "@/components/kurs/lab"
import { Button } from "@/components/ui/button"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { cn } from "@/lib/utils"

import { PoleLiczby } from "./pole-liczby"
import {
  kodProgramu,
  kodPrzeksztalcenia,
  linia,
  NAZWY,
  obrazekZPresetu,
  PIERWSZA_LINIA_TABLICY,
  pozycjaWKodzie,
  PRESETY,
  przeksztalc,
  PRZEKSZTALCENIA,
  przygotujRozmiar,
  ROZMIAR,
  WARTOSCI,
  wypisz,
  ZNAKI,
  zmienRozmiar,
  type Obrazek,
  type Paleta,
  type PresetId,
  type PrzeksztalcenieId,
  type Wartosc,
} from "./siatka-pixel-art-dane"

/** Kolor każdej wartości. Zmienia się tylko wypełnienie (2). */
const KOLORY: Record<Paleta, Record<Wartosc, string>> = {
  niebieska: {
    0: "bg-muted",
    1: "bg-konsola dark:bg-foreground/85",
    2: "bg-chart-3",
    3: "bg-amber",
  },
  czerwona: {
    0: "bg-muted",
    1: "bg-konsola dark:bg-foreground/85",
    2: "bg-chart-4",
    3: "bg-amber",
  },
  zielona: {
    0: "bg-muted",
    1: "bg-konsola dark:bg-foreground/85",
    2: "bg-signal",
    3: "bg-amber",
  },
}

const IKONY_PRESETOW: Record<string, Icon> = {
  miecz: SwordIcon,
  serce: HeartIcon,
  slime: DropIcon,
}

const IKONY_PRZEKSZTALCEN: Record<PrzeksztalcenieId, Icon> = {
  poziomo: FlipHorizontalIcon,
  pionowo: FlipVerticalIcon,
  transpozycja: SwapIcon,
  obrot: ArrowClockwiseIcon,
}

type Komorka = readonly [number, number]

/**
 * Pixel art jako tablica 2D: każda kratka to liczba od 0 do 3, a każda
 * liczba ma kolor. Malowanie zmienia liczby w kodzie C++ obok. Najechanie
 * na kratkę pokazuje jej adres obrazek[w][k]. Przekształcenia (odbicia,
 * transpozycja, obrót) pokazują pętle, które je wykonują, a ekran pokazuje
 * obrazek wypisany znakami przez podwójną pętlę for.
 *
 * @example <SiatkaPixelArt preset="serce" />
 * @example <SiatkaPixelArt preset="pusty" wiersze={6} kolumny={8} />
 */
export function SiatkaPixelArt({
  wiersze,
  kolumny,
  preset = "miecz",
  tytul = "Pixel art: obrazek z liczb",
}: {
  /** Liczba wierszy, od 4 do 10 (domyślnie 8). */
  wiersze?: number
  /** Liczba kolumn, od 4 do 10 (domyślnie 8). */
  kolumny?: number
  /** Obrazek na start: "miecz", "serce", "slime" albo "pusty". */
  preset?: PresetId
  tytul?: string
}) {
  const [start] = React.useState(() => {
    const w = przygotujRozmiar(wiersze)
    const k = przygotujRozmiar(kolumny)
    const p = PRESETY.find((x) => x.id === preset)
    return {
      obrazek: obrazekZPresetu(p?.id ?? "pusty", w, k),
      paleta: p?.paleta ?? ("niebieska" as Paleta),
    }
  })
  const [obrazek, setObrazek] = React.useState<Obrazek>(start.obrazek)
  const [paleta, setPaleta] = React.useState<Paleta>(start.paleta)
  const [pedzel, setPedzel] = React.useState<Wartosc>(1)
  const [fokus, setFokus] = React.useState<Komorka>([0, 0])
  const [wybrana, setWybrana] = React.useState<Komorka | null>(null)
  const [podglad, setPodglad] = React.useState<Komorka | null>(null)
  const [ostatnie, setOstatnie] = React.useState<PrzeksztalcenieId | null>(null)
  const komorkiRef = React.useRef<(HTMLButtonElement | null)[]>([])
  const siatkaRef = React.useRef<HTMLDivElement>(null)
  /** Ostatnio pomalowana kratka podczas przeciągania; null = nie malujemy. */
  const malowanie = React.useRef<Komorka | null>(null)
  const pedzelId = React.useId()
  const obrazkiId = React.useId()
  const przeksztalceniaId = React.useId()

  const W = obrazek.length
  const K = obrazek[0].length
  const kwadrat = W === K
  const kolory = KOLORY[paleta]
  const pokazana = podglad ?? wybrana
  const [fw, fk] = [Math.min(fokus[0], W - 1), Math.min(fokus[1], K - 1)]

  const maluj = (komorki: Komorka[], v: Wartosc = pedzel) =>
    setObrazek((o) => {
      if (komorki.every(([w, k]) => o[w][k] === v)) return o
      const n = o.map((r) => [...r])
      for (const [w, k] of komorki) n[w][k] = v
      return n
    })

  const komorkaZ = (e: React.PointerEvent): Komorka | null => {
    const el = siatkaRef.current
    if (!el) return null
    const r = el.getBoundingClientRect()
    const k = Math.floor(((e.clientX - r.left) / r.width) * K)
    const w = Math.floor(((e.clientY - r.top) / r.height) * W)
    return w >= 0 && w < W && k >= 0 && k < K ? [w, k] : null
  }

  const przejdz = (w: number, k: number) => {
    const cel: Komorka = [
      Math.max(0, Math.min(W - 1, w)),
      Math.max(0, Math.min(K - 1, k)),
    ]
    setFokus(cel)
    setWybrana(cel)
    setPodglad(null)
    komorkiRef.current[cel[0] * K + cel[1]]?.focus()
  }

  const onKeyDown = (e: React.KeyboardEvent) => {
    const ruchy: Record<string, Komorka> = {
      ArrowUp: [fw - 1, fk],
      ArrowDown: [fw + 1, fk],
      ArrowLeft: [fw, fk - 1],
      ArrowRight: [fw, fk + 1],
      Home: [fw, 0],
      End: [fw, K - 1],
      PageUp: [0, fk],
      PageDown: [W - 1, fk],
    }
    if (e.key in ruchy) {
      e.preventDefault()
      przejdz(...ruchy[e.key])
    } else if (["0", "1", "2", "3"].includes(e.key)) {
      // Cyfra od razu wpisuje liczbę do kratki i zmienia pędzel.
      e.preventDefault()
      const v = Number(e.key) as Wartosc
      setPedzel(v)
      maluj([[fw, fk]], v)
    }
  }

  const wczytaj = (id: PresetId) => {
    setObrazek(obrazekZPresetu(id, W, K))
    const p = PRESETY.find((x) => x.id === id)
    if (p) setPaleta(p.paleta)
    setOstatnie(null)
  }

  const zmienWymiar = (w: number, k: number) => {
    setObrazek((o) => zmienRozmiar(o, w, k))
    setFokus(([a, b]) => [Math.min(a, w - 1), Math.min(b, k - 1)])
    setWybrana(null)
    setPodglad(null)
    if (w !== k)
      setOstatnie((o) => (o === "transpozycja" || o === "obrot" ? null : o))
  }

  const reset = () => {
    setObrazek(start.obrazek)
    setPaleta(start.paleta)
    setPedzel(1)
    setOstatnie(null)
    setWybrana(null)
  }

  const kod = React.useMemo(() => kodProgramu(obrazek), [obrazek])
  const opisPrzeksztalcenia = PRZEKSZTALCENIA.find((p) => p.id === ostatnie)

  return (
    <Lab
      tytul={tytul}
      opis="Obrazek to tablica liczb: każda kratka to jedna liczba, a każda liczba ma swój kolor. Wybierz pędzel i maluj, klikając lub przeciągając. Kod obok zmienia się razem z obrazkiem."
      akcje={
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={reset}
          aria-label="Przywróć obrazek startowy"
        >
          <ArrowCounterClockwiseIcon />
        </Button>
      }
      stopka="obrazek[w][k]: najpierw numer wiersza (w dół), potem numer kolumny (w prawo). Oba liczymy od 0."
    >
      <div className="flex flex-col gap-5">
        {/* Pędzel = legenda kolorów */}
        <div className="flex flex-col gap-2">
          <LabLabel id={pedzelId}>Pędzel · liczba → kolor</LabLabel>
          <ToggleGroup
            aria-labelledby={pedzelId}
            variant="outline"
            spacing={0}
            value={[String(pedzel)]}
            onValueChange={(v) => {
              if (v[0]) setPedzel(Number(v[0]) as Wartosc)
            }}
            className="grid w-full grid-cols-2 sm:grid-cols-4"
          >
            {WARTOSCI.map((v) => (
              <ToggleGroupItem
                key={v}
                value={String(v)}
                aria-label={`Pędzel ${v}: ${NAZWY[v]}`}
                className="w-full justify-start gap-2 px-2.5"
              >
                <span
                  aria-hidden
                  className={cn(
                    "size-4 shrink-0 border border-current/40",
                    kolory[v]
                  )}
                />
                <span className="font-semibold tabular-nums">{v}</span>
                <span className="truncate text-xs font-normal opacity-80">
                  {NAZWY[v]}
                </span>
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>

        {/* Gotowe obrazki */}
        <div className="flex flex-col gap-2">
          <LabLabel id={obrazkiId}>Gotowe obrazki</LabLabel>
          <div
            role="group"
            aria-labelledby={obrazkiId}
            className="flex flex-wrap gap-2"
          >
            {PRESETY.map((p) => {
              const Ikona = IKONY_PRESETOW[p.id]
              return (
                <Button
                  key={p.id}
                  variant="outline"
                  onClick={() => wczytaj(p.id)}
                >
                  <Ikona data-icon="inline-start" />
                  {p.nazwa}
                </Button>
              )
            })}
            <Button variant="ghost" onClick={() => wczytaj("pusty")}>
              <EraserIcon data-icon="inline-start" />
              Wyczyść
            </Button>
          </div>
        </div>

        <div className="@container">
          <div className="grid items-start gap-5 @xl:grid-cols-[minmax(0,16.5rem)_minmax(0,1fr)] @xl:gap-4">
            <div className="flex min-w-0 flex-col gap-4">
              {/* Siatka */}
              <div className="flex flex-col gap-2">
                <LabLabel>
                  Tablica obrazek ·{" "}
                  <span className="normal-case">
                    {W} × {K}
                  </span>
                </LabLabel>
                <div className="grid w-full max-w-[18rem] grid-cols-[1.25rem_minmax(0,1fr)] gap-1 font-mono text-[0.625rem] text-muted-foreground tabular-nums">
                  <span aria-hidden className="text-center">
                    w\k
                  </span>
                  <div
                    aria-hidden
                    className="grid gap-px"
                    style={{
                      gridTemplateColumns: `repeat(${K}, minmax(0, 1fr))`,
                    }}
                  >
                    {Array.from({ length: K }, (_, k) => (
                      <span
                        key={k}
                        className={cn(
                          "text-center",
                          pokazana?.[1] === k && "font-semibold text-signal-ink"
                        )}
                      >
                        {k}
                      </span>
                    ))}
                  </div>
                  <div
                    aria-hidden
                    className="grid gap-px py-px"
                    style={{ gridTemplateRows: `repeat(${W}, minmax(0, 1fr))` }}
                  >
                    {Array.from({ length: W }, (_, w) => (
                      <span
                        key={w}
                        className={cn(
                          "flex items-center justify-center",
                          pokazana?.[0] === w && "font-semibold text-signal-ink"
                        )}
                      >
                        {w}
                      </span>
                    ))}
                  </div>
                  <div
                    ref={siatkaRef}
                    role="group"
                    aria-label={`Siatka ${W} na ${K}. Strzałki przechodzą między kratkami, Enter maluje wybranym pędzlem, cyfry od 0 do 3 wpisują liczbę.`}
                    onKeyDown={onKeyDown}
                    onPointerDown={(e) => {
                      if (e.button !== 0) return
                      const c = komorkaZ(e)
                      if (!c) return
                      e.currentTarget.setPointerCapture(e.pointerId)
                      malowanie.current = c
                      setFokus(c)
                      setWybrana(c)
                      maluj([c])
                    }}
                    onPointerMove={(e) => {
                      const c = komorkaZ(e)
                      const od = malowanie.current
                      if (od && c && (od[0] !== c[0] || od[1] !== c[1])) {
                        maluj(linia(od[0], od[1], c[0], c[1]))
                        malowanie.current = c
                        setWybrana(c)
                      }
                      if (e.pointerType === "mouse") setPodglad(c)
                    }}
                    onPointerUp={() => (malowanie.current = null)}
                    onPointerCancel={() => (malowanie.current = null)}
                    onPointerLeave={() => setPodglad(null)}
                    className="grid touch-none gap-px border bg-border select-none"
                    style={{
                      gridTemplateColumns: `repeat(${K}, minmax(0, 1fr))`,
                    }}
                  >
                    {obrazek.map((r, w) =>
                      r.map((v, k) => {
                        const aktywna =
                          pokazana?.[0] === w && pokazana?.[1] === k
                        const krzyz =
                          !aktywna &&
                          (pokazana?.[0] === w || pokazana?.[1] === k)
                        return (
                          <button
                            key={`${w}-${k}`}
                            ref={(el) => {
                              komorkiRef.current[w * K + k] = el
                            }}
                            type="button"
                            tabIndex={w === fw && k === fk ? 0 : -1}
                            aria-label={`obrazek[${w}][${k}] = ${v}, ${NAZWY[v]}`}
                            onClick={() => maluj([[w, k]])}
                            onFocus={() => {
                              setFokus([w, k])
                              setWybrana([w, k])
                            }}
                            className={cn(
                              "relative aspect-square min-w-0 outline-none motion-safe:transition-colors motion-safe:duration-100",
                              "focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-card",
                              kolory[v],
                              krzyz &&
                                "after:pointer-events-none after:absolute after:inset-0 after:bg-signal/25",
                              aktywna &&
                                "z-10 outline-2 outline-offset-0 outline-foreground"
                            )}
                          />
                        )
                      })
                    )}
                  </div>
                </div>
              </div>

              <Adres komorka={pokazana} obrazek={obrazek} kolory={kolory} />

              {/* Ekran */}
              <div className="flex flex-col gap-2">
                <LabLabel>Ekran · co wypisze program</LabLabel>
                <pre
                  aria-label="Obrazek wypisany znakami"
                  className="w-fit max-w-full overflow-x-auto bg-konsola px-3 py-2 font-mono text-sm/5 tracking-[0.3em] text-konsola-tekst"
                >
                  {wypisz(obrazek)}
                </pre>
                <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs/relaxed text-muted-foreground">
                  {WARTOSCI.map((v) => (
                    <span key={v} className="font-mono whitespace-nowrap">
                      {v} →{" "}
                      <code className="bg-muted px-1 text-foreground">
                        {ZNAKI[v]}
                      </code>
                    </span>
                  ))}
                  <span>Liczba z tablicy to indeks w tablicy ZNAKI.</span>
                </p>
              </div>
            </div>

            <KodProgramu kod={kod} komorka={pokazana} wiersze={W} />
          </div>
        </div>

        {/* Przekształcenia */}
        <div className="flex flex-col gap-3">
          <LabLabel id={przeksztalceniaId}>Przekształcenia</LabLabel>
          <div
            role="group"
            aria-labelledby={przeksztalceniaId}
            className="grid gap-2 sm:grid-cols-2"
          >
            {PRZEKSZTALCENIA.map((p) => {
              const Ikona = IKONY_PRZEKSZTALCEN[p.id]
              const zablokowane = p.kwadrat && !kwadrat
              return (
                <Button
                  key={p.id}
                  variant={ostatnie === p.id ? "secondary" : "outline"}
                  disabled={zablokowane}
                  aria-label={
                    p.id === "transpozycja"
                      ? "Transponuj: zamień wiersze z kolumnami"
                      : undefined
                  }
                  onClick={() => {
                    setObrazek((o) => przeksztalc(p.id, o))
                    setOstatnie(p.id)
                  }}
                  className="justify-start"
                >
                  <Ikona data-icon="inline-start" />
                  {p.nazwa}
                </Button>
              )
            })}
          </div>
          {!kwadrat ? (
            <p className="flex gap-2 text-xs/relaxed text-muted-foreground">
              <WarningIcon
                className="mt-0.5 size-3.5 shrink-0 text-amber-ink"
                aria-hidden
              />
              <span>
                Transpozycja i obrót działają tylko na kwadracie. Z obrazka {W}{" "}
                × {K} powstałby obrazek {K} × {W}, a tablica obrazek ma stały
                rozmiar WIERSZE × KOLUMNY.
              </span>
            </p>
          ) : null}
          <div aria-live="polite" className="flex flex-col gap-2">
            {opisPrzeksztalcenia ? (
              <>
                <p className="border-l-2 border-signal pl-3 text-sm/relaxed">
                  <span className="font-medium">
                    {opisPrzeksztalcenia.nazwa}.
                  </span>{" "}
                  {opisPrzeksztalcenia.opis}
                </p>
                <KodPrzeksztalcenia
                  kod={kodPrzeksztalcenia(opisPrzeksztalcenia.id)}
                  wzor={opisPrzeksztalcenia.wzor}
                />
              </>
            ) : (
              <p className="border border-dashed px-3 py-2 text-sm text-muted-foreground">
                Kliknij przekształcenie, żeby zobaczyć pętle, które je wykonują.
              </p>
            )}
          </div>
        </div>

        {/* Rozmiar */}
        <div className="flex flex-col gap-3">
          <LabLabel>Rozmiar tablicy</LabLabel>
          <div className="grid gap-4 sm:grid-cols-2">
            <PoleLiczby
              zmienna={{
                nazwa: "WIERSZE",
                etykieta: "Wiersze",
                ...ROZMIAR,
              }}
              wartosc={W}
              onZmiana={(w) => zmienWymiar(w, K)}
            />
            <PoleLiczby
              zmienna={{
                nazwa: "KOLUMNY",
                etykieta: "Kolumny",
                ...ROZMIAR,
              }}
              wartosc={K}
              onZmiana={(k) => zmienWymiar(W, k)}
            />
          </div>
        </div>
      </div>
    </Lab>
  )
}

/* ---------- adres kratki ---------- */

function Adres({
  komorka,
  obrazek,
  kolory,
}: {
  komorka: Komorka | null
  obrazek: Obrazek
  kolory: Record<Wartosc, string>
}) {
  if (!komorka) {
    return (
      <p className="flex min-h-16 items-center border border-dashed px-3 py-2 text-sm text-muted-foreground">
        Najedź na kratkę lub przejdź do niej klawiszem Tab, żeby zobaczyć jej
        adres w tablicy.
      </p>
    )
  }
  const [w, k] = komorka
  const v = obrazek[w]?.[k] ?? 0
  return (
    <div className="flex min-h-16 flex-col justify-center gap-1 border bg-muted/30 px-3 py-2">
      <p className="flex flex-wrap items-center gap-x-2 font-mono text-lg font-semibold">
        <code>
          obrazek[{w}][{k}]
        </code>
        <ArrowRightIcon className="size-4 text-muted-foreground" aria-hidden />
        <span className="text-signal-ink tabular-nums">{v}</span>
        <span
          aria-hidden
          className={cn("size-4 border border-foreground/15", kolory[v])}
        />
      </p>
      <p className="text-sm text-muted-foreground">
        Wiersz {w}, kolumna {k}: {NAZWY[v]}.
      </p>
    </div>
  )
}

/* ---------- kod ---------- */

/** Pełny program; liczba z kratki pod kursorem jest podświetlona. */
function KodProgramu({
  kod,
  komorka,
  wiersze,
  className,
}: {
  kod: string[]
  komorka: Komorka | null
  wiersze: number
  className?: string
}) {
  const cel = komorka ? pozycjaWKodzie(komorka[0], komorka[1]) : null
  const kolumna = komorka ? pozycjaWKodzie(0, komorka[1]).znak : null
  return (
    <div className={cn("flex min-w-0 flex-col gap-2", className)}>
      <LabLabel>Kod C++</LabLabel>
      <ol
        aria-label="Kod programu"
        className="border bg-muted/30 py-2 font-mono text-xs/5"
      >
        {kod.map((tekst, nr) => {
          const wierszTablicy =
            nr >= PIERWSZA_LINIA_TABLICY &&
            nr < PIERWSZA_LINIA_TABLICY + wiersze
          const biezacy = cel?.linia === nr
          const wciecie = tekst.length - tekst.trimStart().length
          const tresc = tekst.trimStart()
          const komentarz = tresc.startsWith("//")
          return (
            <li
              key={nr}
              className={cn(
                "flex border-l-2 border-transparent pr-3",
                biezacy && "border-signal bg-signal-soft"
              )}
            >
              <span
                className="w-8 shrink-0 pr-2.5 text-right text-muted-foreground tabular-nums select-none"
                aria-hidden
              >
                {nr + 1}
              </span>
              <code
                className={cn(
                  "min-w-0 flex-1 break-words whitespace-pre-wrap",
                  komentarz && "text-muted-foreground"
                )}
                style={{ paddingLeft: `${wciecie + 4}ch`, textIndent: "-4ch" }}
              >
                {wierszTablicy && kolumna !== null ? (
                  <WierszTablicy
                    tresc={tresc}
                    // pozycje liczb liczymy od początku linii (z wcięciem)
                    przesuniecie={wciecie}
                    kolumna={kolumna}
                    cel={biezacy ? cel!.znak : null}
                  />
                ) : (
                  tresc || " "
                )}
              </code>
            </li>
          )
        })}
      </ol>
    </div>
  )
}

/** Wiersz inicjalizatora tablicy z wyróżnioną kolumną i liczbą. */
function WierszTablicy({
  tresc,
  przesuniecie,
  kolumna,
  cel,
}: {
  tresc: string
  przesuniecie: number
  kolumna: number
  cel: number | null
}) {
  const k = kolumna - przesuniecie
  const przed = tresc.slice(0, k)
  const liczba = tresc.slice(k, k + 1)
  const po = tresc.slice(k + 1)
  return (
    <>
      {przed}
      {cel !== null ? (
        <mark className="-mx-0.5 bg-signal px-0.5 font-semibold text-signal-foreground">
          {liczba}
        </mark>
      ) : (
        <span className="font-semibold text-signal-ink">{liczba}</span>
      )}
      {po}
    </>
  )
}

/** Fragment kodu przekształcenia; linia ze wzorem jest podświetlona. */
function KodPrzeksztalcenia({ kod, wzor }: { kod: string[]; wzor: string }) {
  return (
    <ol
      aria-label="Kod przekształcenia"
      className="border bg-muted/30 py-2 font-mono text-xs/5"
    >
      {kod.map((tekst, nr) => {
        const wciecie = tekst.length - tekst.trimStart().length
        const tresc = tekst.trimStart()
        const glowna = tresc === wzor
        return (
          <li
            key={nr}
            className={cn(
              "flex border-l-2 border-transparent pr-3",
              glowna && "border-signal bg-signal-soft font-medium"
            )}
          >
            <code
              className={cn(
                "min-w-0 flex-1 break-words whitespace-pre-wrap",
                tresc.startsWith("//") && "text-muted-foreground"
              )}
              style={{
                paddingLeft: `${wciecie + 4 + 1.5}ch`,
                textIndent: "-4ch",
              }}
            >
              {tresc || " "}
            </code>
          </li>
        )
      })}
    </ol>
  )
}
