"use client"

import * as React from "react"
import {
  ArrowCounterClockwiseIcon,
  CheckCircleIcon,
  CircleDashedIcon,
  InfoIcon,
  MagicWandIcon,
  TextAaIcon,
  WarningIcon,
  XCircleIcon,
} from "@phosphor-icons/react"

import {
  sprawdz,
  type Ocena,
} from "@/components/interaktywne/sprawdz-nazwe-dane"
import { Lab, LabLabel } from "@/components/kurs/lab"
import { Button } from "@/components/ui/button"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

const PRZYKLADY = [
  "zycie",
  "2gracz",
  "gracz2",
  "_tajne",
  "moc-ataku",
  "punkty zycia",
  "int",
  "Int",
  "życie",
  "maKlucz",
  "zloto_gracza",
  "main",
]

const IKONA = {
  ok: CheckCircleIcon,
  uwaga: WarningIcon,
  blad: XCircleIcon,
  info: InfoIcon,
}

const KOLOR: Record<Ocena | "info", string> = {
  ok: "text-signal-ink",
  uwaga: "text-amber-ink",
  blad: "text-destructive",
  info: "text-muted-foreground",
}

const OPIS_OCENY: Record<Ocena, string> = {
  ok: "spełniona",
  uwaga: "uwaga",
  blad: "niespełniona",
}

const WERDYKT: Record<Ocena, { tytul: string; opis: string; klasa: string }> = {
  ok: {
    tytul: "Poprawna nazwa",
    opis: "C++ ją przyjmie.",
    klasa: "border-signal bg-signal-soft text-signal-ink",
  },
  uwaga: {
    tytul: "Poprawna, ale lepiej ją zmienić",
    opis: "Program się skompiluje, ale ta nazwa może sprawić kłopot.",
    klasa: "border-amber bg-amber-soft text-amber-ink",
  },
  blad: {
    tytul: "Niepoprawna nazwa",
    opis: "Program się nie skompiluje.",
    klasa: "border-destructive bg-destructive/10 text-destructive",
  },
}

/** Tekst z fragmentami kodu w `backtickach`. */
function ZKodem({ tekst }: { tekst: string }) {
  const czesci = tekst.split(/`([^`]+)`/)
  return (
    <>
      {czesci.map((c, i) =>
        i % 2 ? (
          <code
            key={i}
            className="bg-muted px-1 font-mono text-[0.8125rem] whitespace-nowrap"
          >
            {c}
          </code>
        ) : (
          <React.Fragment key={i}>{c}</React.Fragment>
        )
      )}
    </>
  )
}

/**
 * Sprawdzanie nazwy zmiennej (identyfikatora) na żywo: werdykt, reguły
 * z ✓/✗, słowa kluczowe, polskie litery, nazwy zarezerwowane i zajęte,
 * wielkość liter oraz propozycja poprawnej nazwy w stylu camelCase.
 *
 * @example <SprawdzNazwe wartosc="2gracz" />
 */
export function SprawdzNazwe({
  wartosc = "zycie",
}: {
  /** Nazwa wpisana na start. */
  wartosc?: string
}) {
  const [tekst, setTekst] = React.useState(wartosc)
  const idPole = React.useId()
  const idOpis = React.useId()
  const idPrzyklady = React.useId()

  const s = sprawdz(tekst)
  const pusta = s.nazwa === ""
  const werdykt = WERDYKT[s.werdykt]

  return (
    <Lab
      tytul="Sprawdź nazwę"
      opis="Wpisz nazwę zmiennej. Od razu zobaczysz, czy C++ ją przyjmie i dlaczego."
      akcje={
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() => setTekst(wartosc)}
          aria-label="Przywróć nazwę początkową"
        >
          <ArrowCounterClockwiseIcon />
        </Button>
      }
    >
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-3">
          <Field data-invalid={(!pusta && s.werdykt === "blad") || undefined}>
            <FieldLabel htmlFor={idPole}>Nazwa zmiennej</FieldLabel>
            <Input
              id={idPole}
              value={tekst}
              onChange={(e) => setTekst(e.target.value)}
              autoComplete="off"
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck={false}
              maxLength={40}
              aria-invalid={(!pusta && s.werdykt === "blad") || undefined}
              aria-describedby={idOpis}
              className="h-10 font-mono text-base md:h-9 md:text-sm"
            />
            <FieldDescription id={idOpis}>
              Nazwa to identyfikator: tak nazywamy zmienne i funkcje.
            </FieldDescription>
          </Field>
          <div className="flex flex-col gap-2">
            <LabLabel id={idPrzyklady}>Przykłady</LabLabel>
            <div
              role="group"
              aria-labelledby={idPrzyklady}
              className="flex flex-wrap gap-1.5"
            >
              {PRZYKLADY.map((p) => (
                <Button
                  key={p}
                  variant="outline"
                  size="sm"
                  aria-pressed={tekst === p}
                  onClick={() => setTekst(p)}
                  className="h-10 whitespace-pre aria-pressed:border-foreground/40 aria-pressed:bg-muted md:h-8"
                >
                  {p}
                </Button>
              ))}
            </div>
          </div>
        </div>

        {/* Podgląd: znak po znaku i w kodzie */}
        <div className="flex flex-col gap-2">
          <LabLabel>Znak po znaku</LabLabel>
          {pusta ? (
            <p className="border border-dashed p-3 text-sm text-muted-foreground">
              Wpisz nazwę, np. zloto.
            </p>
          ) : (
            <div className="flex flex-col gap-3">
              <ol aria-hidden className="flex flex-wrap gap-1">
                {s.znaki.map((z, i) => (
                  <li
                    key={i}
                    className={cn(
                      "flex h-10 min-w-8 items-center justify-center border px-1.5 font-mono text-lg",
                      z.zly
                        ? "border-destructive bg-destructive/10 text-destructive"
                        : z.rodzaj === "polska" ||
                            z.rodzaj === "unicode" ||
                            z.rodzaj === "dolar"
                          ? "border-amber bg-amber-soft text-amber-ink"
                          : "bg-card"
                    )}
                  >
                    {z.z === " " ? "␣" : z.z}
                  </li>
                ))}
              </ol>
              <pre className="overflow-x-auto border bg-muted/30 px-3 py-2 font-mono text-[0.8125rem]/6">
                <code>
                  <span className="text-chart-3">int</span>{" "}
                  <span
                    className={cn(
                      s.werdykt === "blad" &&
                        "underline decoration-destructive decoration-wavy underline-offset-4"
                    )}
                  >
                    {s.nazwa}
                  </span>{" "}
                  = 100;
                </code>
              </pre>
            </div>
          )}
        </div>

        {/* Werdykt */}
        <div aria-live="polite" aria-atomic>
          {pusta ? null : (
            <div
              className={cn(
                "flex items-start gap-3 border px-3 py-2.5",
                werdykt.klasa
              )}
            >
              {React.createElement(IKONA[s.werdykt], {
                weight: "fill",
                "aria-hidden": true,
                className: "mt-0.5 size-5 shrink-0",
              })}
              <p className="flex flex-col gap-0.5">
                <span className="font-semibold">{werdykt.tytul}</span>
                <span className="text-sm text-foreground">{werdykt.opis}</span>
              </p>
            </div>
          )}
        </div>

        {/* Reguły */}
        <div className="flex flex-col gap-2">
          <LabLabel>Reguły</LabLabel>
          <ul className="flex flex-col border">
            {s.reguly.map((r) => {
              const Ikona = pusta ? CircleDashedIcon : IKONA[r.ocena]
              return (
                <li
                  key={r.tekst}
                  className="flex gap-2.5 border-b px-3 py-2.5 last:border-b-0"
                >
                  <Ikona
                    weight={pusta ? "regular" : "fill"}
                    aria-hidden
                    className={cn(
                      "mt-0.5 size-4.5 shrink-0",
                      pusta ? "text-muted-foreground" : KOLOR[r.ocena]
                    )}
                  />
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <p className="text-sm font-medium">
                      {r.tekst}
                      {pusta ? null : (
                        <span className="sr-only">: {OPIS_OCENY[r.ocena]}</span>
                      )}
                    </p>
                    {r.szczegol && !pusta ? (
                      <p className="text-sm/relaxed text-muted-foreground">
                        {r.szczegol}
                      </p>
                    ) : null}
                  </div>
                </li>
              )
            })}
          </ul>
        </div>

        {/* Dodatkowe uwagi */}
        {s.uwagi.length ? (
          <div className="flex flex-col gap-2">
            <LabLabel>Warto wiedzieć</LabLabel>
            <ul className="flex flex-col gap-2">
              {s.uwagi.map((u) => {
                const Ikona = IKONA[u.ocena]
                return (
                  <li key={u.tekst} className="flex gap-2 text-sm/relaxed">
                    <Ikona
                      weight="fill"
                      aria-hidden
                      className={cn("mt-1 size-4 shrink-0", KOLOR[u.ocena])}
                    />
                    <span className="min-w-0">
                      <ZKodem tekst={u.tekst} />
                    </span>
                  </li>
                )
              })}
            </ul>
          </div>
        ) : null}

        {/* Wielkość liter */}
        {s.wielkosc ? (
          <div className="flex flex-col gap-2 border-l-2 border-chart-3 bg-muted/50 px-3 py-2.5">
            <p className="flex items-center gap-2 text-sm font-medium">
              <TextAaIcon aria-hidden className="size-4 text-chart-3" />
              Wielkość liter ma znaczenie
            </p>
            <p className="text-sm/relaxed">
              Dla C++ to {s.wielkosc.length === 3 ? "trzy" : "dwa"} różne słowa:
            </p>
            <ul className="flex flex-wrap gap-1.5">
              {s.wielkosc.map((w) => (
                <li
                  key={w.slowo}
                  className="flex items-baseline gap-1.5 border bg-card px-2 py-1"
                >
                  <span className="font-mono text-sm">{w.slowo}</span>
                  {w.kluczowe ? (
                    <span className="text-xs text-muted-foreground">
                      słowo kluczowe
                    </span>
                  ) : null}
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        {/* Propozycja */}
        {s.propozycja ? (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <span className="text-sm">Spróbuj tak:</span>
            <Button
              variant="outline"
              onClick={() => setTekst(s.propozycja as string)}
              aria-label={`Wpisz propozycję: ${s.propozycja}`}
            >
              <MagicWandIcon data-icon="inline-start" />
              {s.propozycja}
            </Button>
          </div>
        ) : null}

        <p className="border-t pt-4 text-xs/relaxed text-muted-foreground">
          <span className="font-medium text-foreground">Styl w kursie:</span>{" "}
          nazwy zmiennych piszemy camelCase, jak na wykładzie:{" "}
          <code className="font-mono">zlotoGracza</code>,{" "}
          <code className="font-mono">maKlucz</code>. Używamy polskich słów, ale
          bez polskich liter. Nazwa mówi, co jest w środku:{" "}
          <code className="font-mono">zloto</code>, a nie{" "}
          <code className="font-mono">x</code>.
        </p>
      </div>
    </Lab>
  )
}
