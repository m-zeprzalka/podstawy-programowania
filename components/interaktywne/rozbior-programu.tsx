"use client"

import * as React from "react"
import {
  ArrowCounterClockwiseIcon,
  CaretLeftIcon,
  CaretRightIcon,
  ChalkboardTeacherIcon,
  ClockIcon,
  CursorClickIcon,
  InfoIcon,
  TargetIcon,
  WarningIcon,
  type Icon,
} from "@phosphor-icons/react"

import { Lab, LabLabel } from "@/components/kurs/lab"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

import {
  elementy,
  kolejnosc,
  programy,
  type Element,
  type ElementId,
  type ProgramId,
} from "./rozbior-programu-dane"

const PYTANIA: {
  klucz: keyof Pick<Element, "coTo" | "poCo" | "kiedy" | "coJesli">
  pytanie: string
  ikona: Icon
}[] = [
  { klucz: "coTo", pytanie: "Co to jest?", ikona: InfoIcon },
  { klucz: "poCo", pytanie: "Po co?", ikona: TargetIcon },
  { klucz: "kiedy", pytanie: "Kiedy się tego używa?", ikona: ClockIcon },
  {
    klucz: "coJesli",
    pytanie: "Co się stanie, jeśli to usuniesz albo pomylisz?",
    ikona: WarningIcon,
  },
]

/**
 * Rozbiór programu: kliknij dowolny element kodu (albo idź po kolei
 * przyciskiem „Dalej”) i zobacz cztery odpowiedzi: co to jest, po co,
 * kiedy się tego używa i co się stanie, jeśli to usuniesz albo pomylisz.
 *
 * @example <RozbiorProgramu program="kreator" />
 */
export function RozbiorProgramu({
  program = "witaj",
}: {
  /** "witaj" (ekran tytułowy) albo "kreator" (kreator postaci z cin). */
  program?: ProgramId
}) {
  const p = programy[program] ?? programy.witaj
  const lista = React.useMemo(() => kolejnosc(p), [p])
  const [aktywny, setAktywny] = React.useState<ElementId | null>(null)
  const kodId = React.useId()
  const panelId = React.useId()

  const nr = aktywny ? lista.indexOf(aktywny) : -1
  const el = aktywny ? elementy[aktywny] : null
  const dodatek = aktywny ? p.dodatki?.[aktywny] : undefined

  const idz = (n: number) => {
    if (n < 0) return setAktywny(null)
    setAktywny(lista[Math.min(n, lista.length - 1)])
  }

  return (
    <Lab
      tytul={p.tytul}
      opis="Kliknij dowolny podkreślony element kodu albo idź po kolei przyciskiem „Dalej”. Każdy element dostaje cztery odpowiedzi."
      akcje={
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() => setAktywny(null)}
          aria-label="Od nowa"
        >
          <ArrowCounterClockwiseIcon />
        </Button>
      }
      stopka="Zasada kursu: każdy nowy element tłumaczymy czterema odpowiedziami. Co to jest, po co, kiedy się tego używa i co się stanie, jeśli go usuniesz albo pomylisz."
    >
      <div className="flex flex-col gap-4">
        {/* Sterowanie */}
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            onClick={() => idz(nr - 1)}
            disabled={nr < 0}
          >
            <CaretLeftIcon data-icon="inline-start" />
            Wstecz
          </Button>
          <p className="min-w-0 flex-1 text-center font-mono text-xs text-muted-foreground tabular-nums">
            {nr >= 0
              ? `element ${nr + 1} z ${lista.length}`
              : `${lista.length} elementów`}
          </p>
          <Button onClick={() => idz(nr + 1)} disabled={nr >= lista.length - 1}>
            Dalej
            <CaretRightIcon data-icon="inline-end" />
          </Button>
        </div>

        {/* Kod z klikalnymi elementami */}
        <figure className="flex min-w-0 flex-col border">
          <figcaption
            id={kodId}
            className="flex items-center gap-2 border-b bg-muted/60 px-3 py-1.5 font-mono text-xs"
          >
            {p.plik}
            <span className="ml-auto flex items-center gap-1 font-sans text-muted-foreground">
              <CursorClickIcon className="size-3.5" aria-hidden />
              klikalne są podkreślone fragmenty
            </span>
          </figcaption>
          <ol
            aria-labelledby={kodId}
            className="overflow-x-auto bg-muted/20 py-2 font-mono text-[0.8125rem]/7"
          >
            {p.linie.map((linia, i) => (
              <li key={i} className="flex min-w-max pr-4">
                <span
                  className="w-9 shrink-0 pr-3 text-right text-muted-foreground tabular-nums select-none"
                  aria-hidden
                >
                  {i + 1}
                </span>
                <code className="whitespace-pre">
                  {linia.length === 0
                    ? " "
                    : linia.map((seg, j) => {
                        if (!seg.id) return <span key={j}>{seg.tekst}</span>
                        const id = seg.id
                        const wlaczony = id === aktywny
                        const opisEl = elementy[id]
                        return (
                          <button
                            key={j}
                            type="button"
                            onClick={() => setAktywny(id)}
                            aria-pressed={wlaczony}
                            aria-controls={panelId}
                            className={cn(
                              "relative cursor-pointer underline decoration-foreground/35 decoration-dotted underline-offset-4 outline-none after:absolute after:-inset-x-0.5 after:-inset-y-1 after:content-[''] hover:bg-muted hover:decoration-foreground focus-visible:ring-2 focus-visible:ring-ring motion-safe:transition-colors",
                              wlaczony &&
                                "bg-signal text-signal-foreground no-underline hover:bg-signal"
                            )}
                          >
                            {seg.tekst}
                            {opisEl.kod !== seg.tekst ? (
                              <span className="sr-only"> ({opisEl.nazwa})</span>
                            ) : null}
                          </button>
                        )
                      })}
                </code>
              </li>
            ))}
          </ol>
        </figure>

        {/* Wyjaśnienie */}
        <section
          id={panelId}
          aria-live="polite"
          aria-label="Wyjaśnienie elementu"
          className="flex flex-col gap-3"
        >
          {el ? (
            <>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                <code className="bg-signal px-1.5 py-0.5 font-mono text-sm font-semibold text-signal-foreground">
                  {el.kod}
                </code>
                <span className="text-sm font-semibold">{el.nazwa}</span>
                {el.termin ? (
                  <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <ChalkboardTeacherIcon
                      className="size-3.5 shrink-0"
                      aria-hidden
                    />
                    na wykładzie:
                    <span className="font-medium text-foreground">
                      „{el.termin}”
                    </span>
                  </span>
                ) : null}
              </div>
              <dl className="grid gap-px border bg-border sm:grid-cols-2">
                {PYTANIA.map((q) => (
                  <div
                    key={q.klucz}
                    className="flex flex-col gap-1.5 bg-card p-3"
                  >
                    <dt
                      className={cn(
                        "flex items-center gap-1.5 text-xs font-semibold",
                        q.klucz === "coJesli" && "text-amber-ink"
                      )}
                    >
                      <q.ikona
                        className="size-3.5 shrink-0"
                        weight="bold"
                        aria-hidden
                      />
                      {q.pytanie}
                    </dt>
                    <dd className="text-sm/relaxed">
                      <ZKodem tekst={el[q.klucz]} />
                    </dd>
                  </div>
                ))}
              </dl>
              {el.naWykladzie ? (
                <p className="flex items-start gap-2 border-l-2 border-chart-3 bg-muted/40 px-3 py-2 text-sm/relaxed">
                  <ChalkboardTeacherIcon
                    className="mt-0.5 size-4 shrink-0 text-chart-3"
                    aria-hidden
                  />
                  <span>
                    <span className="font-medium">Na wykładzie: </span>
                    <ZKodem tekst={el.naWykladzie} />
                  </span>
                </p>
              ) : null}
              {dodatek ? (
                <p className="border-l-2 border-signal bg-signal-soft px-3 py-2 text-sm/relaxed">
                  <span className="font-medium">W tym programie: </span>
                  <ZKodem tekst={dodatek} />
                </p>
              ) : null}
            </>
          ) : (
            <div className="flex flex-col gap-1.5 border border-dashed px-3 py-4 text-sm/relaxed text-muted-foreground">
              <LabLabel>Wyjaśnienie</LabLabel>
              <p>
                Wybierz element kodu, np. średnik albo strzałki {"<<"}. Tu
                pojawią się cztery odpowiedzi: co to jest, po co, kiedy się tego
                używa i co się stanie, jeśli to usuniesz albo pomylisz.
              </p>
            </div>
          )}
        </section>
      </div>
    </Lab>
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
