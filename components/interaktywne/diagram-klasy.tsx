"use client"

import * as React from "react"
import {
  ArrowCounterClockwiseIcon,
  CheckCircleIcon,
  WarningIcon,
} from "@phosphor-icons/react"

import { Lab, LabLabel } from "@/components/kurs/lab"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { cn } from "@/lib/utils"

import {
  STAN_POCZATKOWY,
  ZLA_WARTOSC,
  elementyUml,
  opisOceny,
  wynikDiagramu,
  type Proba,
  type StanDiagramu,
} from "./diagram-klasy-dane"
import { KodCpp, ProstokatKlasy } from "./fabryka-obiektow"
import {
  KLASY,
  nazwaGet,
  nazwaSet,
  type KlasaId,
} from "./fabryka-obiektow-dane"

/**
 * Diagram klasy: rysunek klasy (nazwa / pola / metody, + public, - private)
 * obok kodu C++ z sekcjami public i private. Kliknięcie znaku przenosi
 * element między sekcjami, najechanie podświetla go po obu stronach.
 * „Dodaj get i set” dopisuje getter i setter z walidacją, a krótki main
 * pokazuje, co się kompiluje, a co nie.
 *
 * @example <DiagramKlasy klasa="Kolko" />
 */
export function DiagramKlasy({
  klasa = "Bohater",
}: {
  /** "Bohater" (get i set dla zycie) lub "Kolko" (get i set dla wielkosc). */
  klasa?: KlasaId
}) {
  const def = KLASY[klasa] ?? KLASY.Bohater
  const [stan, setStan] = React.useState<StanDiagramu>(STAN_POCZATKOWY)
  const [aktywny, setAktywny] = React.useState<string | null>(null)
  const [ruszony, setRuszony] = React.useState<{
    ids: string[]
    n: number
  } | null>(null)
  const [komunikat, setKomunikat] = React.useState("")
  const getSetId = React.useId()
  const getSetOpisId = React.useId()
  const probaId = React.useId()

  const w = React.useMemo(
    () => wynikDiagramu(def.nazwa, stan),
    [def.nazwa, stan]
  )
  const uml = elementyUml(def, stan)
  const pole = def.getSet
  const get = nazwaGet(pole)
  const set = nazwaSet(pole)
  const zm = def.zmienna

  const mignij = (ids: string[]) =>
    setRuszony((r) => ({ ids, n: (r?.n ?? 0) + 1 }))

  const przelacz = (id: string) => {
    const byl = stan.prywatne.includes(id)
    setStan((s) => ({
      ...s,
      prywatne: byl ? s.prywatne.filter((x) => x !== id) : [...s.prywatne, id],
    }))
    mignij([id])
    setKomunikat(`${id} przechodzi do sekcji ${byl ? "public" : "private"}.`)
  }

  const przelaczGetSet = (wlacz: boolean) => {
    setStan((s) => ({ ...s, getSet: wlacz }))
    if (wlacz) mignij([get, set])
    setKomunikat(
      wlacz
        ? `Dopisane metody ${get}() i ${set}() w sekcji public.`
        : `Usunięte metody ${get}() i ${set}().`
    )
  }

  const odNowa = () => {
    setStan(STAN_POCZATKOWY)
    setRuszony(null)
    setAktywny(null)
    setKomunikat("Klasa wróciła do stanu początkowego.")
  }

  // Indeks linijki main → falka pod błędną nazwą.
  const falki = Object.fromEntries(
    w.bledy.map((b) => [b.linia - w.startMain, b.zakres])
  ) as Record<number, [number, number]>
  const bledneLinie = new Set(w.bledy.map((b) => b.linia - w.startMain))

  return (
    <Lab
      tytul={`Diagram klasy: ${def.nazwa}`}
      opis="Rysunek klasy i kod C++ opisują to samo. Znak + to public, a - to private. Kliknij znak przy polu lub metodzie i zobacz, co zmienia się w kodzie."
      akcje={
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={odNowa}
          aria-label="Przywróć klasę do stanu początkowego"
        >
          <ArrowCounterClockwiseIcon />
        </Button>
      }
      stopka="Prywatne pole widzą tylko metody tej klasy. main zmienia je przez publiczną metodę, np. setter."
    >
      <p className="sr-only" aria-live="polite">
        {komunikat}
      </p>
      <div className="@container flex flex-col gap-6">
        {/* Rysunek klasy i kod klasy */}
        <div className="grid items-start gap-5 @xl:grid-cols-[minmax(0,15rem)_minmax(0,1fr)]">
          <div className="flex min-w-0 flex-col gap-3 @xl:sticky @xl:top-[calc(var(--header-height)+1rem)]">
            <LabLabel>Rysunek klasy</LabLabel>
            <ProstokatKlasy
              nazwa={def.nazwa}
              pola={uml.pola}
              metody={uml.metody}
              aktywny={aktywny}
              onAktywny={setAktywny}
              onPrzelacz={przelacz}
              ruszony={ruszony}
            />
            <p className="flex flex-wrap gap-x-3 font-mono text-xs text-muted-foreground">
              <span>
                <span className="font-bold text-signal-ink">+</span> public
              </span>
              <span>
                <span className="font-bold text-amber-ink">-</span> private
              </span>
            </p>
            <p className="text-xs/relaxed text-muted-foreground">
              Konstruktor oraz get i set zostają publiczne: main ich używa.
            </p>

            <div className="flex items-start gap-3 border px-3 py-2.5">
              <Switch
                id={getSetId}
                checked={stan.getSet}
                onCheckedChange={przelaczGetSet}
                aria-describedby={getSetOpisId}
                className="mt-0.5"
              />
              <div className="flex min-w-0 flex-col gap-0.5">
                <label htmlFor={getSetId} className="text-sm font-medium">
                  Dodaj get i set dla{" "}
                  <code className="font-mono text-xs">{pole}</code>
                </label>
                <p
                  id={getSetOpisId}
                  className="text-xs/relaxed text-muted-foreground"
                >
                  <code className="font-mono">{get}()</code> oddaje wartość.{" "}
                  <code className="font-mono">{set}()</code> ją zmienia, ale nie
                  schodzi poniżej 0.
                </p>
              </div>
            </div>
          </div>

          <div className="flex min-w-0 flex-col gap-2">
            <LabLabel>Kod klasy</LabLabel>
            <KodCpp
              linie={w.klasa}
              etykieta={`Kod klasy ${def.nazwa}`}
              stan={(l) => (aktywny && l.czlon === aktywny ? "zwiazana" : null)}
              onCzlon={setAktywny}
              ruszony={ruszony}
            />
          </div>
        </div>

        {/* Próba w main */}
        <div className="flex flex-col gap-2">
          <LabLabel id={probaId}>
            Próba w main: ustaw <span className="normal-case">{pole}</span> na{" "}
            {ZLA_WARTOSC}
          </LabLabel>
          <ToggleGroup
            aria-labelledby={probaId}
            variant="outline"
            value={[stan.proba]}
            onValueChange={(v) => {
              if (v[0]) setStan((s) => ({ ...s, proba: v[0] as Proba }))
            }}
            className="grid w-full grid-cols-1 @md:flex @md:w-fit"
          >
            <ToggleGroupItem value="wprost" className="justify-start px-3">
              {zm}.{pole} = {ZLA_WARTOSC};
            </ToggleGroupItem>
            <ToggleGroupItem value="setter" className="justify-start px-3">
              {zm}.{set}({ZLA_WARTOSC});
            </ToggleGroupItem>
          </ToggleGroup>
        </div>

        <div className="grid items-start gap-5 @xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div className="flex min-w-0 flex-col gap-2">
            <LabLabel>Funkcja main</LabLabel>
            <KodCpp
              linie={w.main}
              start={w.startMain}
              etykieta="Kod funkcji main"
              falki={falki}
              stan={(l, i) =>
                bledneLinie.has(i)
                  ? "blad"
                  : aktywny && l.czlon === aktywny
                    ? "zwiazana"
                    : null
              }
              onCzlon={setAktywny}
            />
          </div>

          <div className="flex min-w-0 flex-col gap-2">
            <LabLabel>Kompilacja i ekran</LabLabel>
            <div
              aria-label="Wynik kompilacji i ekran programu"
              className="flex min-h-16 flex-col gap-1 bg-konsola px-3 py-2 font-mono text-xs/5 break-words whitespace-pre-wrap text-konsola-tekst"
            >
              {w.wyjscie ? (
                <>
                  {w.wyjscie.map((l) => (
                    <span key={l}>{l}</span>
                  ))}
                  <span className="text-konsola-info">[koniec programu]</span>
                </>
              ) : (
                <>
                  {w.bledy.map((b) => (
                    <span key={b.linia} className="text-konsola-blad">
                      main.cpp:{b.linia}:{b.kolumna}: error: {b.komunikat}
                    </span>
                  ))}
                  <span className="text-konsola-info">
                    Program się nie skompilował, więc nic nie wypisze.
                  </span>
                </>
              )}
            </div>

            {w.bledy.length ? (
              <ul className="flex flex-col gap-1.5 text-sm/relaxed">
                {w.bledy.map((b) => (
                  <li key={b.linia} className="flex items-start gap-2">
                    <WarningIcon
                      weight="fill"
                      className="mt-1 size-4 shrink-0 text-destructive"
                      aria-hidden
                    />
                    <span>
                      <span className="font-mono text-xs text-muted-foreground">
                        linia {b.linia}:{" "}
                      </span>
                      {b.poPolsku}
                    </span>
                  </li>
                ))}
              </ul>
            ) : w.ocena ? (
              <p
                className={cn(
                  "flex items-start gap-2 border px-3 py-2 text-sm/relaxed",
                  w.ocena === "zle"
                    ? "border-amber/60 bg-amber-soft"
                    : "border-signal/60 bg-signal-soft"
                )}
              >
                {w.ocena === "zle" ? (
                  <WarningIcon
                    weight="fill"
                    className="mt-1 size-4 shrink-0 text-amber-ink"
                    aria-hidden
                  />
                ) : (
                  <CheckCircleIcon
                    weight="fill"
                    className="mt-1 size-4 shrink-0 text-signal-ink"
                    aria-hidden
                  />
                )}
                {opisOceny(def.nazwa, w.ocena)}
              </p>
            ) : null}

            <p
              aria-live="polite"
              className="border-l-2 border-signal pl-3 text-sm/relaxed"
            >
              <span className="font-medium">Co dalej? </span>
              {w.podpowiedz}
            </p>
          </div>
        </div>
      </div>
    </Lab>
  )
}
