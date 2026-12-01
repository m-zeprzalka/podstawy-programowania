"use client"

import * as React from "react"
import {
  ArrowCounterClockwiseIcon,
  ArrowRightIcon,
  EyeSlashIcon,
  PlayIcon,
  WarningIcon,
} from "@phosphor-icons/react"

import { Lab, LabLabel } from "@/components/kurs/lab"
import { Button } from "@/components/ui/button"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { cn } from "@/lib/utils"

import {
  KOLEJNOSC_ZASIEGU,
  kodCombo,
  MAKS_WYWOLAN,
  NAZWA_RODZAJU,
  PROGRAMY_ZASIEGU,
  widocznosc,
  wyjscieCombo,
  type Deklaracja,
  type ObszarZasiegu,
  type ProgramZasiegu,
  type ProgramZasieguId,
  type RodzajZasiegu,
  type Uzycie,
  type Widocznosc,
} from "./zasieg-dane"

/** Kolory pudełek zasięgów (tło, obramowanie, próbka w legendzie). */
const KOLOR: Record<RodzajZasiegu, { pudelko: string; probka: string }> = {
  globalny: {
    pudelko: "",
    probka: "border-2 border-dashed border-muted-foreground/50",
  },
  funkcja: {
    pudelko: "border-signal/70 bg-signal-soft",
    probka: "border-2 border-signal/70 bg-signal-soft",
  },
  blok: {
    pudelko: "border-amber bg-amber-soft",
    probka: "border-2 border-amber bg-amber-soft",
  },
}

/** Podkreślenie nazwy w kodzie w kolorze zasięgu, z którego pochodzi. */
const PODKRESLENIE: Record<RodzajZasiegu, string> = {
  globalny: "decoration-foreground",
  funkcja: "decoration-signal",
  blok: "decoration-amber",
}

/**
 * Zasięg zmiennych: kod z zaznaczonymi zasięgami (globalny, funkcja,
 * blok for). Kliknięcie linii pokazuje, które zmienne ta linia widzi,
 * która wygrywa przy tej samej nazwie i czego stąd nie widać. Druga część
 * porównuje zwykłą zmienną lokalną ze zmienną static.
 *
 * @example <Zasieg />
 * @example <Zasieg program="bledy" czesc="zasieg" />
 * @example <Zasieg czesc="static" />
 */
export function Zasieg({
  program = "wyprawa",
  czesc = "wszystko",
  tytul,
}: {
  /** Program na start: "wyprawa" lub "bledy" (dwa błędy zasięgu). */
  program?: ProgramZasieguId
  /** Która część: zasięg w kodzie, porównanie static lub obie. */
  czesc?: "wszystko" | "zasieg" | "static"
  tytul?: string
}) {
  const zZasiegiem = czesc !== "static"
  const zStatic = czesc !== "zasieg"

  return (
    <Lab
      tytul={
        tytul ??
        (zZasiegiem ? "Zasięg zmiennych" : "static: zmienna z pamięcią")
      }
      opis={
        zZasiegiem
          ? "Kolorowe pudełka to zasięgi: cały plik, funkcja i blok for. Kliknij linię kodu (lub przejdź strzałkami), żeby zobaczyć, które zmienne ta linia widzi."
          : "Dwie wersje funkcji combo różnią się jednym słowem: static. Wywołaj je kilka razy i porównaj, co wypisują."
      }
      stopka={
        zZasiegiem
          ? "Zasięg zmiennej kończy się na klamrze }, która zamyka jej blok. Przy tej samej nazwie wygrywa zmienna z bliższego zasięgu."
          : "Zmienna static powstaje raz i żyje do końca programu, ale widać ją tylko w jej funkcji."
      }
    >
      <div className="flex flex-col gap-8">
        {zZasiegiem ? <CzescZasieg program={program} /> : null}
        {zZasiegiem && zStatic ? <hr className="border-dashed" /> : null}
        {zStatic ? <CzescStatic naglowek={zZasiegiem} /> : null}
      </div>
    </Lab>
  )
}

/* ---------- część 1: zasięg ---------- */

function CzescZasieg({ program }: { program: ProgramZasieguId }) {
  const [id, setId] = React.useState<ProgramZasieguId>(
    program in PROGRAMY_ZASIEGU ? program : "wyprawa"
  )
  const p = PROGRAMY_ZASIEGU[id]
  const [wybrana, setWybrana] = React.useState(p.start)
  const programId = React.useId()

  const w = React.useMemo(() => widocznosc(p, wybrana), [p, wybrana])
  // Linie z nazwami, których nie widać (błędy kompilacji).
  const bledne = React.useMemo(
    () =>
      new Map(
        p.kod.map((_, nr) => [
          nr,
          widocznosc(p, nr).uzycia.filter((u) => !u.deklaracja),
        ])
      ),
    [p]
  )

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div className="flex flex-col gap-2">
          <LabLabel id={programId}>Program</LabLabel>
          <ToggleGroup
            aria-labelledby={programId}
            variant="outline"
            value={[id]}
            onValueChange={(v) => {
              const nowy = v[0] as ProgramZasieguId | undefined
              if (!nowy) return
              setId(nowy)
              setWybrana(PROGRAMY_ZASIEGU[nowy].start)
            }}
            className="grid w-full grid-cols-2 sm:flex sm:w-fit"
          >
            {KOLEJNOSC_ZASIEGU.map((pid) => (
              <ToggleGroupItem
                key={pid}
                value={pid}
                className="w-full px-3 sm:w-auto"
              >
                {PROGRAMY_ZASIEGU[pid].nazwa}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>
        <Legenda />
      </div>
      <p className="text-sm/relaxed text-muted-foreground">{p.cel}</p>

      <div className="grid gap-5 md:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
        <KodZasiegu
          p={p}
          wybrana={wybrana}
          bledne={bledne}
          uzycia={w.uzycia}
          onWybierz={setWybrana}
          panel={
            <PanelLinii
              p={p}
              nr={wybrana}
              w={w}
              className="mx-1.5 my-1.5 md:hidden"
            />
          }
        />
        <div className="hidden min-w-0 md:block">
          <div className="sticky top-[calc(var(--header-height)+1rem)] flex flex-col gap-2">
            <LabLabel>Co widzi ta linia</LabLabel>
            <PanelLinii p={p} nr={wybrana} w={w} />
          </div>
        </div>
      </div>

      {p.globalne ? (
        <p className="border-l-2 border-amber pl-3 text-sm/relaxed">
          Zmienne globalne lepiej omijać: każda funkcja może je zmienić, więc
          trudno znaleźć tę, która zepsuła wartość. Stałe globalne, jak{" "}
          <code className="bg-muted px-1 font-mono text-[0.9em]">
            MAKS_ZYCIE
          </code>
          , są w porządku, bo nikt ich nie zmieni.
        </p>
      ) : null}

      <Konsola p={p} />
    </div>
  )
}

function Legenda() {
  const pozycje: [RodzajZasiegu, string][] = [
    ["globalny", "cały plik"],
    ["funkcja", "funkcja"],
    ["blok", "blok for"],
  ]
  return (
    <ul
      aria-label="Legenda zasięgów"
      className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground"
    >
      {pozycje.map(([r, t]) => (
        <li key={r} className="flex items-center gap-1.5">
          <span className={cn("size-3", KOLOR[r].probka)} aria-hidden />
          {t}
        </li>
      ))}
    </ul>
  )
}

/** Kod z pudełkami zasięgów; linie to przyciski (strzałki w górę i w dół). */
function KodZasiegu({
  p,
  wybrana,
  bledne,
  uzycia,
  onWybierz,
  panel,
}: {
  p: ProgramZasiegu
  wybrana: number
  bledne: Map<number, Uzycie[]>
  uzycia: Uzycie[]
  onWybierz: (nr: number) => void
  /** Panel wstawiany pod wybraną linią (na wąskim ekranie). */
  panel: React.ReactNode
}) {
  const refs = React.useRef<(HTMLButtonElement | null)[]>([])
  const wybieralne = p.kod.flatMap((t, nr) => (t.trim() ? [nr] : []))

  const przejdz = (nr: number) => {
    onWybierz(nr)
    refs.current[nr]?.focus()
  }

  const onKeyDown = (e: React.KeyboardEvent) => {
    const i = wybieralne.indexOf(wybrana)
    const cel: Record<string, number | undefined> = {
      ArrowUp: wybieralne[Math.max(0, i - 1)],
      ArrowDown: wybieralne[Math.min(wybieralne.length - 1, i + 1)],
      Home: wybieralne[0],
      End: wybieralne[wybieralne.length - 1],
    }
    if (e.key in cel && cel[e.key] !== undefined) {
      e.preventDefault()
      przejdz(cel[e.key] as number)
    }
  }

  const rodzajZasiegu = (d: Deklaracja) =>
    p.zasiegi.find((z) => z.id === d.zasieg)?.rodzaj ?? "globalny"

  return (
    <div className="flex min-w-0 flex-col gap-2">
      <LabLabel>Kod · kliknij linię</LabLabel>
      <div
        role="group"
        aria-label="Kod programu. Strzałki w górę i w dół zmieniają linię."
        onKeyDown={onKeyDown}
        className="border-2 border-dashed border-muted-foreground/40 py-2 font-mono text-xs/6"
      >
        {p.kod.map((tekst, nr) => {
          const pusta = !tekst.trim()
          const wciecie = tekst.length - tekst.trimStart().length
          const pudelka = p.zasiegi.filter(
            (z) => z.rodzaj !== "globalny" && z.od <= nr && nr <= z.do
          )
          const aktywna = nr === wybrana
          const bledy = bledne.get(nr) ?? []
          const tresc = (
            <>
              {pudelka.map((z) => (
                <Pudelko key={z.id} z={z} nr={nr} />
              ))}
              {aktywna ? (
                <span
                  className="absolute inset-0 bg-foreground/10"
                  aria-hidden
                />
              ) : null}
              <span
                className={cn(
                  "relative w-8 shrink-0 pr-2.5 text-right tabular-nums select-none",
                  aktywna
                    ? "font-semibold text-foreground"
                    : "text-muted-foreground",
                  bledy.length > 0 && "font-semibold text-destructive"
                )}
                aria-hidden
              >
                {nr + 1}
              </span>
              <code
                className="relative min-w-0 flex-1 pr-3 break-words whitespace-pre-wrap"
                style={{
                  paddingLeft: `${wciecie + 4}ch`,
                  textIndent: "-4ch",
                }}
              >
                <ZUzyciami
                  tekst={tekst}
                  wciecie={wciecie}
                  uzycia={aktywna ? uzycia : bledy}
                  kolor={(d) => PODKRESLENIE[rodzajZasiegu(d)]}
                />
                {bledy.length ? (
                  <span className="sr-only"> (błąd kompilacji)</span>
                ) : null}
              </code>
            </>
          )

          return (
            <React.Fragment key={nr}>
              {pusta ? (
                <div className="relative flex" aria-hidden>
                  {tresc}
                </div>
              ) : (
                <button
                  ref={(el) => {
                    refs.current[nr] = el
                  }}
                  type="button"
                  tabIndex={aktywna ? 0 : -1}
                  aria-pressed={aktywna}
                  aria-label={`Linia ${nr + 1}: ${tekst.trim()}`}
                  onClick={() => onWybierz(nr)}
                  className="relative flex w-full cursor-pointer text-left outline-none hover:bg-foreground/5 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
                >
                  {aktywna ? (
                    <span
                      className="absolute inset-y-0 left-0 w-0.5 bg-foreground"
                      aria-hidden
                    />
                  ) : null}
                  {tresc}
                </button>
              )}
              {aktywna ? panel : null}
            </React.Fragment>
          )
        })}
      </div>
    </div>
  )
}

/** Kawałek pudełka zasięgu w jednej linii (górna/dolna krawędź na końcach). */
function Pudelko({ z, nr }: { z: ObszarZasiegu; nr: number }) {
  return (
    <span
      aria-hidden
      className={cn(
        "absolute inset-y-0 border-x-2",
        KOLOR[z.rodzaj].pudelko,
        nr === z.od && "border-t-2",
        nr === z.do && "border-b-2"
      )}
      style={{
        left: `calc(2rem + ${z.wciecie}ch - 0.375rem)`,
        right: `${z.poziom * 0.375}rem`,
      }}
    />
  )
}

/** Linia kodu z podkreślonymi nazwami zmiennych (błędne: falką). */
function ZUzyciami({
  tekst,
  wciecie,
  uzycia,
  kolor,
}: {
  tekst: string
  wciecie: number
  uzycia: Uzycie[]
  kolor: (d: Deklaracja) => string
}) {
  const tresc = tekst.trimStart()
  if (!tresc) return " "
  const kawalki: React.ReactNode[] = []
  let poz = 0
  for (const u of uzycia) {
    const od = u.od - wciecie
    const doZn = u.do - wciecie
    kawalki.push(tresc.slice(poz, od))
    kawalki.push(
      <span
        key={od}
        className={cn(
          "underline decoration-2 underline-offset-[3px]",
          u.deklaracja
            ? kolor(u.deklaracja)
            : "decoration-destructive decoration-wavy"
        )}
      >
        {tresc.slice(od, doZn)}
      </span>
    )
    poz = doZn
  }
  kawalki.push(tresc.slice(poz))
  return <>{kawalki}</>
}

/** Co widzi wybrana linia: użyte nazwy, zmienne w zasięgach, czego nie widać. */
function PanelLinii({
  p,
  nr,
  w,
  className,
}: {
  p: ProgramZasiegu
  nr: number
  w: Widocznosc
  className?: string
}) {
  const najglebszy = w.zasiegi[w.zasiegi.length - 1]
  const uwaga = p.uwagi[nr]
  // Każda nazwa raz (np. punkty użyte dwa razy w jednej linii).
  const uzycia = w.uzycia.filter(
    (u, i) => w.uzycia.findIndex((v) => v.nazwa === u.nazwa) === i
  )
  const blad = (nazwa: string) =>
    p.bledyKompilacji.find(
      (b) => b.linia === nr && b.komunikat.includes(`'${nazwa}'`)
    )?.komunikat

  return (
    <div
      aria-live="polite"
      className={cn(
        "flex flex-col gap-3 border-2 border-foreground/70 bg-card p-3 font-sans text-sm/relaxed",
        className
      )}
    >
      <p className="flex flex-wrap items-baseline justify-between gap-x-3 font-mono text-[0.6875rem] text-muted-foreground">
        <span>linia {nr + 1}</span>
        <span>{najglebszy.nazwa}</span>
      </p>

      {uzycia.length ? (
        <ul className="flex flex-col gap-2">
          {uzycia.map((u) => (
            <li key={u.nazwa}>
              <OpisUzycia
                u={u}
                powod={
                  w.niewidoczne.find((n) => n.deklaracja.nazwa === u.nazwa)
                    ?.powod
                }
                komunikat={blad(u.nazwa)}
                miejsce={
                  u.deklaracja
                    ? p.zasiegi.find((z) => z.id === u.deklaracja?.zasieg)
                    : undefined
                }
              />
            </li>
          ))}
        </ul>
      ) : null}

      <div className="flex flex-col gap-2">
        {w.zasiegi.map((z) => {
          const tu = w.widoczne.filter((v) => v.deklaracja.zasieg === z.id)
          return (
            <div key={z.id} className="flex flex-col gap-1">
              <p className="flex items-center gap-1.5 font-mono text-[0.6875rem] font-medium tracking-widest text-muted-foreground uppercase">
                <span
                  className={cn("size-2.5", KOLOR[z.rodzaj].probka)}
                  aria-hidden
                />
                {z.rodzaj === "globalny" ? (
                  "Globalne"
                ) : (
                  <>
                    {z.rodzaj === "funkcja" ? "Lokalne:" : "Blok:"}
                    <span className="tracking-normal normal-case">
                      {z.nazwa.replace(/^(funkcja|blok) /, "")}
                    </span>
                  </>
                )}
              </p>
              {tu.length ? (
                <ul className="flex flex-col">
                  {tu.map(({ deklaracja: d, zaslonieta }) => (
                    <li
                      key={`${d.nazwa}-${d.linia}`}
                      className="flex flex-wrap items-baseline gap-x-2 border-b border-dashed py-0.5 last:border-b-0"
                    >
                      <code
                        className={cn(
                          "font-mono font-semibold",
                          zaslonieta &&
                            "text-muted-foreground line-through decoration-1"
                        )}
                      >
                        {d.nazwa}
                      </code>
                      <span className="text-xs text-muted-foreground">
                        {NAZWA_RODZAJU[d.rodzaj]} · linia {d.linia + 1}
                      </span>
                      {zaslonieta ? (
                        <span className="flex items-center gap-1 text-xs font-medium text-amber-ink">
                          <EyeSlashIcon className="size-3.5" aria-hidden />
                          zasłonięta
                        </span>
                      ) : null}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-muted-foreground">Brak zmiennych.</p>
              )}
            </div>
          )
        })}
      </div>

      {w.niewidoczne.length ? (
        <div className="flex flex-col gap-1">
          <p className="font-mono text-[0.6875rem] font-medium tracking-widest text-muted-foreground uppercase">
            Stąd nie widać
          </p>
          <ul className="flex flex-col text-xs/relaxed text-muted-foreground">
            {w.niewidoczne.map(({ deklaracja: d, powod }) => (
              <li key={`${d.nazwa}-${d.linia}`}>
                <code className="font-mono text-foreground/80">{d.nazwa}</code>{" "}
                ({NAZWA_RODZAJU[d.rodzaj]}): {powod}
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {uwaga ? (
        <p className="border-l-2 border-amber pl-3 text-sm/relaxed">
          <ZKodem tekst={uwaga} />
        </p>
      ) : null}
    </div>
  )
}

/** Jedna nazwa użyta w linii: skąd pochodzi, co zasłania lub czemu jej nie ma. */
function OpisUzycia({
  u,
  powod,
  komunikat,
  miejsce,
}: {
  u: Uzycie
  powod?: string
  komunikat?: string
  miejsce?: ObszarZasiegu
}) {
  const d = u.deklaracja
  if (!d) {
    return (
      <div className="flex flex-col gap-1 border border-destructive bg-destructive/10 px-2.5 py-2">
        <p className="flex items-start gap-1.5 font-medium text-destructive">
          <WarningIcon
            weight="fill"
            className="mt-1 size-3.5 shrink-0"
            aria-hidden
          />
          <span>
            <code className="font-mono">{u.nazwa}</code> tu nie istnieje
            {powod ? `: ${powod}` : ""}. Program się nie skompiluje.
          </span>
        </p>
        {komunikat ? (
          <p className="font-mono text-xs break-words text-muted-foreground">
            g++: {komunikat}
          </p>
        ) : null}
      </div>
    )
  }
  return (
    <div
      className={cn(
        "flex flex-col gap-1",
        u.zaslania && "border border-amber bg-amber-soft px-2.5 py-2"
      )}
    >
      <p>
        <code className="font-mono font-semibold">{u.nazwa}</code>{" "}
        <ArrowRightIcon
          className="inline size-3.5 align-[-0.15em] text-muted-foreground"
          aria-hidden
        />{" "}
        {u.tworzy ? "powstaje tu: " : ""}
        {NAZWA_RODZAJU[d.rodzaj]}
        {miejsce && miejsce.rodzaj !== "globalny"
          ? ` ${miejsce.miejscownik}`
          : ""}
        {u.tworzy ? "" : `, linia ${d.linia + 1}`}
      </p>
      {u.zaslania ? (
        <p className="text-sm/relaxed">
          Są dwie zmienne {u.nazwa}. Wygrywa bliższa, więc{" "}
          {NAZWA_RODZAJU[u.zaslania.rodzaj]} z linii {u.zaslania.linia + 1} jest
          tu zasłonięta.
        </p>
      ) : null}
    </div>
  )
}

function Konsola({ p }: { p: ProgramZasiegu }) {
  return (
    <div className="flex flex-col gap-2">
      <LabLabel>{p.wyjscie === null ? "Kompilator g++" : "Ekran"}</LabLabel>
      <div
        role="log"
        aria-label={
          p.wyjscie === null ? "Błędy kompilacji" : "Wyjście programu"
        }
        className="bg-konsola px-3 py-2 font-mono text-[0.8125rem]/6 break-words whitespace-pre-wrap text-konsola-tekst"
      >
        {p.wyjscie ??
          p.bledyKompilacji.map((b) => (
            <span key={b.linia} className="block text-konsola-blad">
              linia {b.linia + 1}: {b.komunikat}
            </span>
          ))}
      </div>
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

/* ---------- część 2: static ---------- */

function CzescStatic({ naglowek }: { naglowek: boolean }) {
  const [ile, setIle] = React.useState(0)
  const naglowekId = React.useId()
  const koniec = ile >= MAKS_WYWOLAN

  return (
    <section
      aria-labelledby={naglowek ? naglowekId : undefined}
      className="flex flex-col gap-4"
    >
      {naglowek ? (
        <div className="flex flex-col gap-1">
          <LabLabel id={naglowekId}>static: zmienna z pamięcią</LabLabel>
          <p className="text-sm/relaxed text-muted-foreground">
            Dwie wersje funkcji combo różnią się jednym słowem. Wywołaj je kilka
            razy i porównaj ekrany.
          </p>
        </div>
      ) : null}

      <div className="flex flex-wrap items-center gap-2">
        <Button onClick={() => setIle((i) => i + 1)} disabled={koniec}>
          <PlayIcon data-icon="inline-start" weight="fill" />
          Wywołaj combo()
        </Button>
        <Button variant="ghost" onClick={() => setIle(0)} disabled={ile === 0}>
          <ArrowCounterClockwiseIcon data-icon="inline-start" />
          Od nowa
        </Button>
        <span className="font-mono text-xs text-muted-foreground tabular-nums">
          wywołania: {ile} z {MAKS_WYWOLAN}
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <KodCombo statyczna={false} />
        <KodCombo statyczna />
      </div>
      {/* Wyniki zawsze obok siebie, żeby łatwo porównać. */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        <WynikCombo statyczna={false} ile={ile} />
        <WynikCombo statyczna ile={ile} />
      </div>

      <p aria-live="polite" className="sr-only">
        {ile
          ? `Wywołanie ${ile}. Bez static: Combo x1. Ze static: Combo x${ile}.`
          : ""}
      </p>
      {koniec ? (
        <p className="border-l-2 border-signal pl-3 text-sm/relaxed">
          Bez static licznik za każdym razem startuje od 0, więc zawsze wypisuje
          1. Ze static pamięta poprzednią wartość.
        </p>
      ) : null}
    </section>
  )
}

function KodCombo({ statyczna }: { statyczna: boolean }) {
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <p className="flex items-baseline justify-between gap-2">
        <span className="text-sm font-semibold">
          {statyczna ? "Ze static" : "Bez static"}
        </span>
        <span className="font-mono text-[0.6875rem] text-muted-foreground">
          {statyczna ? "pamięta" : "zapomina"}
        </span>
      </p>
      <ol
        aria-label={`Kod combo ${statyczna ? "ze static" : "bez static"}`}
        className="border bg-muted/30 py-2 font-mono text-xs/6"
      >
        {kodCombo(statyczna).map((t, nr) => {
          const wciecie = t.length - t.trimStart().length
          const tresc = t.trimStart()
          return (
            <li key={nr} className="flex pr-3">
              <code
                className="min-w-0 flex-1 break-words whitespace-pre-wrap"
                style={{
                  paddingLeft: `calc(${wciecie + 4}ch + 0.75rem)`,
                  textIndent: "-4ch",
                }}
              >
                {tresc.startsWith("static ") ? (
                  <>
                    <mark className="bg-amber px-0.5 font-semibold text-foreground dark:text-background">
                      static
                    </mark>
                    {tresc.slice("static".length)}
                  </>
                ) : (
                  tresc
                )}
              </code>
            </li>
          )
        })}
      </ol>
    </div>
  )
}

/** Co zostaje w pamięci po wywołaniach i co jest na ekranie. */
function WynikCombo({ statyczna, ile }: { statyczna: boolean; ile: number }) {
  const wyjscie = wyjscieCombo(statyczna, ile)
  const nazwa = statyczna ? "ze static" : "bez static"
  const pamieta = statyczna && ile > 0

  return (
    <div className="flex min-w-0 flex-col gap-2">
      <LabLabel>Ekran {nazwa}</LabLabel>
      <div className="flex items-center gap-2 border px-2 py-1.5">
        <span
          className={cn(
            "flex h-8 min-w-9 shrink-0 items-center justify-center border-2 px-1 font-mono text-sm font-semibold tabular-nums",
            pamieta
              ? "border-amber bg-amber-soft text-amber-ink"
              : "border-dashed border-muted-foreground/40 text-muted-foreground"
          )}
          aria-hidden
        >
          {pamieta ? ile : "—"}
        </span>
        <p className="min-w-0 text-xs/snug">
          <span className="font-mono">licznikCombo</span>{" "}
          {!ile
            ? "jeszcze nie istnieje"
            : statyczna
              ? `= ${ile} zostaje w pamięci`
              : "znika po każdym wywołaniu"}
        </p>
      </div>
      <div
        role="log"
        aria-label={`Ekran ${nazwa}`}
        className="min-h-[calc(5*1.5rem+1rem)] bg-konsola px-3 py-2 font-mono text-[0.8125rem]/6 whitespace-pre-wrap text-konsola-tekst"
      >
        {wyjscie.length ? (
          wyjscie.map((l, i) => (
            <span
              key={i}
              className={cn(
                "block",
                i === wyjscie.length - 1 &&
                  "motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-left-2"
              )}
            >
              {l}
            </span>
          ))
        ) : (
          <span className="text-xs text-konsola-info">Jeszcze pusto.</span>
        )}
      </div>
    </div>
  )
}
