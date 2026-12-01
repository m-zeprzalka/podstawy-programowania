"use client"

import * as React from "react"
import { ArrowCounterClockwiseIcon } from "@phosphor-icons/react"

import { Lab, LabLabel } from "@/components/kurs/lab"
import { Button } from "@/components/ui/button"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { Switch } from "@/components/ui/switch"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { odmiana } from "@/lib/format"
import { cn } from "@/lib/utils"

import { PoleLiczby } from "./pole-liczby"
import {
  DOMYSLNE,
  formatujDouble,
  kodProgramu,
  PRECYZJA,
  SZEROKOSC,
  tekstPola,
  WIERSZE,
  wyjscie,
  WZOR_MANIPULATORA,
  type Pole,
  type Ustawienia,
  type Wypelnienie,
  type Wyrownanie,
} from "./tabela-wynikow-dane"

type Obszar = "przed" | Pole["kolumna"]

const CYFRY: [string, string, string] = ["cyfra", "cyfry", "cyfr"]

/**
 * Plac zabaw z <iomanip>: tabela najlepszych wyników. setw dla każdej
 * kolumny, left / right, fixed, setprecision i setfill. Podgląd konsoli
 * wypisuje dokładnie to, co program obok (z widocznymi spacjami).
 *
 * @example <TabelaWynikow />
 */
export function TabelaWynikow({
  tytul = "Tabela wyników: formatowanie z iomanip",
}: {
  tytul?: string
}) {
  const [u, setU] = React.useState<Ustawienia>(DOMYSLNE)
  const [spacje, setSpacje] = React.useState(true)
  const [aktywny, setAktywny] = React.useState<Obszar | null>(null)
  const id = React.useId()

  const zmien = <K extends keyof Ustawienia>(klucz: K, v: Ustawienia[K]) =>
    setU((s) => ({ ...s, [klucz]: v }))

  const wiersze = wyjscie(u)
  const kod = kodProgramu(u)

  /** Podświetlenie kolumny w konsoli i linijki w kodzie przy wskazaniu. */
  const wskaz = (obszar: Obszar) => ({
    onPointerEnter: () => setAktywny(obszar),
    onPointerLeave: () => setAktywny(null),
    onFocusCapture: () => setAktywny(obszar),
    onBlurCapture: () => setAktywny(null),
  })

  return (
    <Lab
      tytul={tytul}
      opis="Ustaw szerokość kolumn, wyrównanie i liczbę cyfr. Konsola pokazuje dokładnie to, co wypisze program poniżej."
      akcje={
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() => setU(DOMYSLNE)}
          aria-label="Przywróć ustawienia startowe"
        >
          <ArrowCounterClockwiseIcon />
        </Button>
      }
      stopka="setw działa tylko na najbliższy element. left, right, fixed, setprecision i setfill zostają na stałe, aż zmienisz je znowu."
    >
      <div className="flex flex-col gap-6">
        {/* Przed pętlą */}
        <fieldset
          className="flex min-w-0 flex-col gap-4 border-t pt-2 sm:border sm:p-3 md:p-4"
          {...wskaz("przed")}
        >
          <legend className="px-1">
            <LabLabel>Przed pętlą · zostaje na stałe</LabLabel>
          </legend>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            <Field orientation="horizontal" className="items-start">
              <Switch
                id={`${id}-fixed`}
                checked={u.fixed}
                onCheckedChange={(c) => zmien("fixed", c)}
                className="mt-1"
              />
              <div className="flex flex-col gap-1">
                <FieldLabel
                  htmlFor={`${id}-fixed`}
                  className="font-mono text-sm"
                >
                  fixed
                </FieldLabel>
                <FieldDescription className="text-xs/relaxed">
                  {u.fixed ? "cyfry po kropce" : "cyfry znaczące"}
                </FieldDescription>
              </div>
            </Field>
            <div className="order-last col-span-2 sm:order-none sm:col-span-1">
              <PoleLiczby
                zmienna={{
                  nazwa: "setprecision",
                  etykieta: "Precyzja",
                  ...PRECYZJA,
                }}
                wartosc={u.precyzja}
                onZmiana={(v) => zmien("precyzja", v)}
              />
            </div>
            <WyborWypelnienia
              wartosc={u.wypelnienie}
              onZmiana={(v) => zmien("wypelnienie", v)}
            />
          </div>
        </fieldset>

        {/* W pętli: kolumny */}
        <div className="grid gap-5 sm:grid-cols-3 sm:gap-3">
          <Kolumna
            tytul="gracze[i]"
            opis="string"
            szerokosc={u.szerGracz}
            onSzerokosc={(v) => zmien("szerGracz", v)}
            wyrownanie={u.wyrGracz}
            onWyrownanie={(v) => zmien("wyrGracz", v)}
            {...wskaz("gracz")}
          />
          <Kolumna
            tytul="punkty[i]"
            opis="int"
            szerokosc={u.szerPunkty}
            onSzerokosc={(v) => zmien("szerPunkty", v)}
            wyrownanie={u.wyrPunkty}
            onWyrownanie={(v) => zmien("wyrPunkty", v)}
            {...wskaz("punkty")}
          />
          <Kolumna
            tytul="celnosc[i]"
            opis="double"
            szerokosc={u.szerCelnosc}
            onSzerokosc={(v) => zmien("szerCelnosc", v)}
            wyrownanieZostaje={u.wyrPunkty}
            {...wskaz("celnosc")}
          />
        </div>

        {/* Konsola */}
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
            <LabLabel>Ekran</LabLabel>
            <Field orientation="horizontal" className="w-fit">
              <Switch
                id={`${id}-spacje`}
                checked={spacje}
                onCheckedChange={(c) => setSpacje(c)}
              />
              <FieldLabel htmlFor={`${id}-spacje`} className="min-h-10 text-sm">
                Pokaż spacje
              </FieldLabel>
            </Field>
          </div>
          <Konsola wiersze={wiersze} spacje={spacje} aktywny={aktywny} />
          <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <span
                className="inline-block h-3 w-4 bg-signal/25 ring-1 ring-signal/50"
                aria-hidden
              />
              wypełnienie z setw
            </span>
            {spacje ? (
              <span className="flex items-center gap-1.5">
                <span className="font-mono text-sm" aria-hidden>
                  ·
                </span>
                spacja
              </span>
            ) : null}
            <span>Liczby nad tabelą to numery kolumn.</span>
          </p>
        </div>

        <Uwagi u={u} wiersze={wiersze} />

        <div className="flex min-w-0 flex-col gap-2">
          <LabLabel>Program</LabLabel>
          <KodProgramu kod={kod} aktywny={aktywny} />
        </div>
      </div>
    </Lab>
  )
}

/* ---------- ustawienia ---------- */

function WyborWypelnienia({
  wartosc,
  onZmiana,
}: {
  wartosc: Wypelnienie
  onZmiana: (v: Wypelnienie) => void
}) {
  const id = React.useId()
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <p
        id={id}
        className="flex flex-wrap items-baseline gap-x-2 text-sm font-medium"
      >
        Wypełnienie
        <code className="font-mono text-xs font-normal text-muted-foreground">
          setfill
        </code>
      </p>
      <ToggleGroup
        aria-labelledby={id}
        variant="outline"
        spacing={0}
        value={[wartosc]}
        onValueChange={(v) => {
          if (v[0]) onZmiana(v[0] as Wypelnienie)
        }}
      >
        <ToggleGroupItem value=" " aria-label="spacja" className="px-3">
          &apos; &apos;
        </ToggleGroupItem>
        <ToggleGroupItem value="." aria-label="kropka" className="px-3">
          &apos;.&apos;
        </ToggleGroupItem>
      </ToggleGroup>
    </div>
  )
}

function Kolumna({
  tytul,
  opis,
  szerokosc,
  onSzerokosc,
  wyrownanie,
  onWyrownanie,
  wyrownanieZostaje,
  ...zdarzenia
}: {
  tytul: string
  opis: string
  szerokosc: number
  onSzerokosc: (v: number) => void
  wyrownanie?: Wyrownanie
  onWyrownanie?: (v: Wyrownanie) => void
  /** Kolumna bez własnego left/right: działa ustawienie z poprzedniej. */
  wyrownanieZostaje?: Wyrownanie
} & Pick<
  React.ComponentProps<"fieldset">,
  "onPointerEnter" | "onPointerLeave" | "onFocusCapture" | "onBlurCapture"
>) {
  const id = React.useId()
  return (
    <fieldset
      className="flex min-w-0 flex-col gap-3 border-t pt-2 sm:border sm:p-3"
      {...zdarzenia}
    >
      <legend className="px-1">
        <LabLabel className="normal-case">
          {tytul} · {opis}
        </LabLabel>
      </legend>
      <div className="flex flex-wrap items-end gap-x-3 gap-y-3 sm:flex-col sm:items-stretch">
        <PoleLiczby
          zmienna={{ nazwa: "setw", etykieta: "Szerokość", ...SZEROKOSC }}
          wartosc={szerokosc}
          onZmiana={onSzerokosc}
        />
        {wyrownanie && onWyrownanie ? (
          <div className="flex flex-col gap-2">
            <p id={id} className="text-sm font-medium">
              Wyrównanie
            </p>
            <ToggleGroup
              aria-labelledby={id}
              variant="outline"
              spacing={0}
              value={[wyrownanie]}
              onValueChange={(v) => {
                if (v[0]) onWyrownanie(v[0] as Wyrownanie)
              }}
            >
              <ToggleGroupItem value="left" className="px-2.5">
                left
              </ToggleGroupItem>
              <ToggleGroupItem value="right" className="px-2.5">
                right
              </ToggleGroupItem>
            </ToggleGroup>
          </div>
        ) : (
          <p className="text-xs/relaxed text-muted-foreground">
            Bez własnego left i right. Działa{" "}
            <code className="font-mono text-foreground">
              {wyrownanieZostaje}
            </code>{" "}
            z kolumny punktów, bo wyrównanie zostaje na stałe.
          </p>
        )}
      </div>
    </fieldset>
  )
}

/* ---------- konsola ---------- */

function Konsola({
  wiersze,
  spacje,
  aktywny,
}: {
  wiersze: Pole[][]
  spacje: boolean
  aktywny: Obszar | null
}) {
  const szerokosc = Math.max(
    ...wiersze.map((w) => w.map(tekstPola).join("").length)
  )
  const pokaz = (t: string) => (spacje ? t.replace(/ /g, "·") : t)
  const tekst = wiersze.map((w) => w.map(tekstPola).join("")).join("\n")

  return (
    <div className="overflow-x-auto bg-konsola text-konsola-tekst">
      <pre className="w-max min-w-full px-3 py-2 font-mono text-[0.8125rem]/6">
        <span className="sr-only">Wyjście programu: {tekst}</span>
        {/* linijka z numerami kolumn */}
        <span aria-hidden className="block select-none">
          {Array.from({ length: szerokosc }, (_, k) => {
            const nr = k + 1
            const dziesiatka = nr % 10 === 0
            return (
              <span
                key={k}
                className={
                  dziesiatka ? "text-konsola-info" : "text-konsola-info/40"
                }
              >
                {dziesiatka ? (nr / 10) % 10 : nr % 10}
              </span>
            )
          })}
        </span>
        {wiersze.map((w, r) => (
          <span key={r} aria-hidden className="block">
            {w.map((p) => {
              const dopelnienie = p.dopelnienie ? (
                <span
                  className={cn(
                    "bg-signal/25",
                    p.dopelnienie.startsWith(" ") && spacje
                      ? "text-konsola-info/70"
                      : ""
                  )}
                >
                  {pokaz(p.dopelnienie)}
                </span>
              ) : null
              return (
                <span
                  key={p.kolumna}
                  className={cn(
                    aktywny === p.kolumna &&
                      "outline-1 -outline-offset-1 outline-konsola-wejscie"
                  )}
                >
                  {p.strona === "lewa" ? dopelnienie : null}
                  <span>{p.tekst}</span>
                  {p.strona === "prawa" ? dopelnienie : null}
                </span>
              )
            })}
          </span>
        ))}
      </pre>
    </div>
  )
}

/* ---------- uwagi ---------- */

const NAZWY: Record<Pole["kolumna"], string> = {
  gracz: "gracze[i]",
  punkty: "punkty[i]",
  celnosc: "celnosc[i]",
}

function Uwagi({ u, wiersze }: { u: Ustawienia; wiersze: Pole[][] }) {
  const szer: Record<Pole["kolumna"], number> = {
    gracz: u.szerGracz,
    punkty: u.szerPunkty,
    celnosc: u.szerCelnosc,
  }
  const uwagi: React.ReactNode[] = []

  // Za długi tekst: setw niczego nie ucina.
  const zaDlugi = wiersze
    .flat()
    .find((p) => szer[p.kolumna] > 0 && p.tekst.length > szer[p.kolumna])
  if (zaDlugi) {
    uwagi.push(
      <>
        „{zaDlugi.tekst}” ma{" "}
        {odmiana(zaDlugi.tekst.length, ["znak", "znaki", "znaków"])}, a{" "}
        <C>setw({szer[zaDlugi.kolumna]})</C> daje{" "}
        {odmiana(szer[zaDlugi.kolumna], ["miejsce", "miejsca", "miejsc"])}. setw
        niczego nie ucina, więc tekst wychodzi poza kolumnę.
      </>
    )
  }

  // Sklejone kolumny: brak choćby jednego znaku przerwy.
  for (const w of wiersze) {
    const para = w.findIndex((p, k) => {
      const nast = w[k + 1]
      if (!nast) return false
      const przerwa =
        (p.strona === "prawa" ? p.dopelnienie.length : 0) +
        (nast.strona === "lewa" ? nast.dopelnienie.length : 0)
      return przerwa === 0
    })
    if (para >= 0) {
      uwagi.push(
        <>
          Kolumny <C>{NAZWY[w[para].kolumna]}</C> i{" "}
          <C>{NAZWY[w[para + 1].kolumna]}</C> się sklejają: „{w[para].tekst}
          {w[para + 1].tekst}”. Zwiększ setw lub zmień wyrównanie.
        </>
      )
      break
    }
  }

  // Precyzja.
  const x = WIERSZE[0].celnosc
  const p = u.precyzja
  if (u.fixed) {
    uwagi.push(
      <>
        <C>fixed</C> + <C>setprecision({p})</C>: zawsze {odmiana(p, CYFRY)} po
        kropce. {WIERSZE[0].literal} → {formatujDouble(x, p, true)}.
      </>
    )
  } else {
    uwagi.push(
      <>
        Bez <C>fixed</C> <C>setprecision({p})</C> liczy cyfry znaczące w całej
        liczbie{p === 0 ? " (0 działa jak 1)" : ""}: {WIERSZE[0].literal} →{" "}
        {formatujDouble(x, p, false)}. Zera na końcu znikają.
      </>
    )
    const naukowa = WIERSZE.find((w) =>
      formatujDouble(w.celnosc, p, false).includes("e")
    )
    if (naukowa) {
      const t = formatujDouble(naukowa.celnosc, p, false)
      const potega = Number(t.split("e")[1])
      uwagi.push(
        <>
          {naukowa.literal} ma{" "}
          {odmiana(naukowa.literal.split(".")[0].length, CYFRY)} przed kropką, a
          precyzja pozwala tylko na {p || 1}. Dlatego C++ pisze <C>{t}</C>,
          czyli zapis naukowy: e{t.split("e")[1]} znaczy „razy 10 do potęgi{" "}
          {potega}”.
        </>
      )
    }
  }

  return (
    <ul aria-live="polite" className="flex flex-col gap-2 text-sm/relaxed">
      {uwagi.map((t, k) => (
        <li key={k} className="border-l-2 border-signal pl-3">
          {t}
        </li>
      ))}
    </ul>
  )
}

function C({ children }: { children: React.ReactNode }) {
  return (
    <code className="bg-muted px-1 py-0.5 font-mono text-[0.8125rem]">
      {children}
    </code>
  )
}

/* ---------- kod ---------- */

/** Która linijka kodu odpowiada wskazanemu obszarowi ustawień. */
function linieObszaru(kod: string[], obszar: Obszar | null): number[] {
  if (!obszar) return []
  const szukane: Record<Obszar, string[]> = {
    przed: ["setprecision(", "setfill("],
    gracz: ["<< gracze[i]"],
    punkty: ["<< punkty[i]"],
    celnosc: ["<< celnosc[i]"],
  }
  return kod.flatMap((l, nr) =>
    szukane[obszar].some((s) => l.includes(s)) ? [nr] : []
  )
}

function KodProgramu({
  kod,
  aktywny,
}: {
  kod: string[]
  aktywny: Obszar | null
}) {
  const wyroznione = linieObszaru(kod, aktywny)
  return (
    <ol
      aria-label="Kod programu"
      className="border bg-muted/30 py-2 font-mono text-xs/6"
    >
      {kod.map((tekst, nr) => {
        const wciecie = tekst.length - tekst.trimStart().length
        const tresc = tekst.trimStart()
        // Manipulatory wyróżnione kolorem.
        const czesci: React.ReactNode[] = []
        let od = 0
        for (const m of tresc.matchAll(WZOR_MANIPULATORA)) {
          const start = m.index ?? 0
          czesci.push(tresc.slice(od, start))
          czesci.push(
            <span key={start} className="font-semibold text-signal-ink">
              {m[0]}
            </span>
          )
          od = start + m[0].length
        }
        czesci.push(tresc.slice(od))
        return (
          <li
            key={nr}
            className={cn(
              "flex border-l-2 border-transparent pr-3 motion-safe:transition-colors",
              wyroznione.includes(nr) && "border-signal bg-signal-soft"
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
              {tresc ? czesci : " "}
            </code>
          </li>
        )
      })}
    </ol>
  )
}
