"use client"

import * as React from "react"
import { ArrowCounterClockwiseIcon, PlusIcon } from "@phosphor-icons/react"

import { Lab, LabLabel } from "@/components/kurs/lab"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { cn } from "@/lib/utils"

import { elementyUml, type ElementUml } from "./diagram-klasy-dane"
import {
  KLASY,
  KOLORY,
  MAKS_DLUGOSC_TEKSTU,
  MAKS_OBIEKTOW,
  MAKS_WYWOLAN,
  liniaTworzenia,
  literal,
  poprawnyTekst,
  przebieg,
  sprawdzWartosci,
  type Akcja,
  type DefinicjaKlasy,
  type KlasaId,
  type Kolor,
  type LiniaKodu,
  type Pole,
  type StanObiektu,
  type Wartosci,
  type Zmiana,
} from "./fabryka-obiektow-dane"
import { PoleLiczby } from "./pole-liczby"

/** Kolory kółek: tokeny wykresów, więc działają w obu motywach. */
const KOLOR: Record<
  Kolor,
  { fill: string; stroke: string; tlo: string; ramka: string }
> = {
  czerwony: {
    fill: "fill-chart-4",
    stroke: "stroke-chart-4",
    tlo: "bg-chart-4",
    ramka: "border-chart-4",
  },
  zielony: {
    fill: "fill-chart-1",
    stroke: "stroke-chart-1",
    tlo: "bg-chart-1",
    ramka: "border-chart-1",
  },
  niebieski: {
    fill: "fill-chart-3",
    stroke: "stroke-chart-3",
    tlo: "bg-chart-3",
    ramka: "border-chart-3",
  },
  złoty: {
    fill: "fill-chart-2",
    stroke: "stroke-chart-2",
    tlo: "bg-chart-2",
    ramka: "border-chart-2",
  },
  szary: {
    fill: "fill-chart-5",
    stroke: "stroke-chart-5",
    tlo: "bg-chart-5",
    ramka: "border-chart-5",
  },
}

const kolor = (v: string | number) => KOLOR[v as Kolor] ?? KOLOR.szary

/** Rysunek kółka: 128 × 128 px, 1 jednostka = 1 piksel. */
const PLOTNO = 128
const OBRYS = 4

/**
 * Fabryka obiektów: klasa to przepis (foremka), a obiekty to konkretne
 * egzemplarze z własnymi wartościami pól. Formularz tworzy obiekt
 * konstruktorem, przyciski na karcie wywołują metody tylko tego obiektu.
 * Pod spodem ekran programu i pełny kod C++, który robi to samo.
 *
 * @example <FabrykaObiektow klasa="Kolko" />
 */
export function FabrykaObiektow({
  klasa = "Bohater",
}: {
  /** "Bohater" (imie, zycie, atak) lub "Kolko" (kolor, wielkosc, kolorObwodki). */
  klasa?: KlasaId
}) {
  const def = KLASY[klasa] ?? KLASY.Bohater
  const [akcje, setAkcje] = React.useState<Akcja[]>([])
  const [formularz, setFormularz] = React.useState<Wartosci>(def.przyklady[0])
  const [komunikat, setKomunikat] = React.useState("")
  const formularzId = React.useId()
  const kartyRef = React.useRef<(HTMLElement | null)[]>([])
  const doFokusu = React.useRef<number | null>(null)
  const ekranRef = React.useRef<HTMLDivElement>(null)

  const p = React.useMemo(() => przebieg(def.nazwa, akcje), [def.nazwa, akcje])
  const ostatnia = akcje.length - 1
  const liczba = p.obiekty.length
  const pelno = liczba >= MAKS_OBIEKTOW
  const limit = p.wywolania >= MAKS_WYWOLAN
  const gotowe = sprawdzWartosci(def, formularz)
  const nastepna = `${def.zmienna}${liczba + 1}`

  // Dla każdego obiektu: numer jego ostatniej akcji.
  const ostatnieObiektu = React.useMemo(() => {
    const wynik: number[] = []
    let utworzone = 0
    akcje.forEach((a, nr) => {
      wynik[a.typ === "utworz" ? utworzone++ : a.obiekt] = nr
    })
    return wynik
  }, [akcje])

  const ostatniaAkcja = akcje[ostatnia]
  const czlonOstatniej = !ostatniaAkcja
    ? null
    : ostatniaAkcja.typ === "utworz"
      ? def.nazwa
      : ostatniaAkcja.metoda
  const obiektOstatniej = !ostatniaAkcja
    ? null
    : ostatniaAkcja.typ === "utworz"
      ? liczba - 1
      : ostatniaAkcja.obiekt

  // Ostatni obiekt wyłącza przycisk „Utwórz”, więc fokus idzie do karty.
  React.useEffect(() => {
    if (doFokusu.current === null) return
    kartyRef.current[doFokusu.current]?.focus()
    doFokusu.current = null
  })

  // Ekran przewija się do najnowszej linijki.
  React.useEffect(() => {
    const el = ekranRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [p.wyjscie.length])

  const utworz = () => {
    if (!gotowe || pelno) return
    setAkcje((a) => [...a, { typ: "utworz", wartosci: gotowe }])
    setFormularz(def.przyklady[(liczba + 1) % def.przyklady.length])
    setKomunikat(`Utworzono obiekt ${nastepna}.`)
    if (liczba + 1 >= MAKS_OBIEKTOW) doFokusu.current = liczba
  }

  const wywolaj = (obiekt: number, metoda: string, argument: number | null) => {
    if (limit) return
    const nowe: Akcja[] = [
      ...akcje,
      { typ: "wywolaj", obiekt, metoda, argument },
    ]
    setAkcje(nowe)
    const wynik = przebieg(def.nazwa, nowe)
    const zmiany = wynik.zmiany[nowe.length - 1]
    const ekran = wynik.wyjscie[wynik.wyjscie.length - 1]?.tekst ?? ""
    setKomunikat(
      `${p.obiekty[obiekt].zmienna}.${metoda}(${argument ?? ""}). ${
        zmiany.length ? opisZmian(zmiany) + ". " : ""
      }Ekran: ${ekran}`
    )
  }

  const odNowa = () => {
    setAkcje([])
    setFormularz(def.przyklady[0])
    setKomunikat("Wszystkie obiekty usunięte.")
  }

  const metodaZmieniajaca = def.metody.find((m) => m.argumenty.length)
  const przyklad = metodaZmieniajaca
    ? `${def.zmienna}1.${metodaZmieniajaca.nazwa}(${metodaZmieniajaca.argumenty[0]})`
    : ""

  return (
    <Lab
      tytul={`Fabryka obiektów: ${def.nazwa}`}
      opis="Klasa to przepis, obiekt to konkretny egzemplarz. Każdy obiekt ma własne wartości pól. Utwórz kilka obiektów i wywołaj ich metody."
      akcje={
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={odNowa}
          aria-label="Usuń obiekty i zacznij od nowa"
        >
          <ArrowCounterClockwiseIcon />
        </Button>
      }
      stopka={`Metoda zmienia pola tylko obiektu, na którym ją wywołujemy: ${przyklad} nie rusza ${def.zmienna}2.`}
    >
      <p className="sr-only" aria-live="polite">
        {komunikat}
      </p>
      <div className="@container flex flex-col gap-6">
        {/* Klasa i formularz */}
        <div className="grid items-start gap-5 @xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div className="flex min-w-0 flex-col gap-2">
            <LabLabel>Klasa · przepis</LabLabel>
            <ProstokatKlasy
              nazwa={def.nazwa}
              {...elementyUml(def, { prywatne: [], getSet: false })}
              aktywny={czlonOstatniej}
              przerywana
            />
            <p className="text-xs/relaxed text-muted-foreground">
              Rysunek klasy: nazwa, pola i metody. Sama klasa nic nie robi.
              Dopiero obiekt ma konkretne wartości.
            </p>
          </div>

          <form
            aria-labelledby={formularzId}
            onSubmit={(e) => {
              e.preventDefault()
              utworz()
            }}
            className="flex min-w-0 flex-col gap-4"
          >
            <LabLabel id={formularzId}>
              Nowy obiekt · <span className="normal-case">{nastepna}</span>
            </LabLabel>
            {def.pola.map((pole) => (
              <PoleFormularza
                key={pole.nazwa}
                def={def}
                pole={pole}
                wartosc={formularz[pole.nazwa]}
                onZmiana={(v) =>
                  setFormularz((f) => ({ ...f, [pole.nazwa]: v }))
                }
              />
            ))}
            <div className="flex flex-col gap-2">
              <code className="border bg-muted/30 px-3 py-2 font-mono text-xs/5 break-words">
                {liniaTworzenia(def, nastepna, gotowe ?? formularz)}
              </code>
              <Button
                type="submit"
                disabled={!gotowe || pelno}
                className="w-full @xl:w-fit"
              >
                <PlusIcon data-icon="inline-start" />
                Utwórz obiekt
              </Button>
              {pelno ? (
                <p className="text-xs/relaxed text-muted-foreground">
                  To już {MAKS_OBIEKTOW} obiekty. Kliknij „Od nowa” na górze,
                  żeby zacząć jeszcze raz.
                </p>
              ) : null}
            </div>
          </form>
        </div>

        {/* Obiekty */}
        <div className="flex flex-col gap-2">
          <LabLabel>
            Obiekty · {liczba} z {MAKS_OBIEKTOW}
          </LabLabel>
          {limit ? (
            <p className="text-xs/relaxed text-muted-foreground">
              main ma już {MAKS_WYWOLAN} wywołań. Kliknij „Od nowa” na górze,
              żeby zacząć jeszcze raz.
            </p>
          ) : null}
          {liczba ? (
            <div className="grid gap-3 @lg:grid-cols-2">
              {p.obiekty.map((o, i) => {
                const nr = ostatnieObiektu[i]
                const a = akcje[nr]
                return (
                  <KartaObiektu
                    key={o.zmienna}
                    ref={(el) => {
                      kartyRef.current[i] = el
                    }}
                    def={def}
                    obiekt={o}
                    aktywna={obiektOstatniej === i}
                    akcja={a}
                    nrAkcji={nr}
                    zmiany={p.zmiany[nr]}
                    zablokowane={limit}
                    onWywolaj={(m, arg) => wywolaj(i, m, arg)}
                  />
                )
              })}
            </div>
          ) : (
            <p className="border border-dashed px-3 py-6 text-center text-sm/relaxed text-muted-foreground">
              Na razie nie ma żadnego obiektu. Wypełnij pola i kliknij „Utwórz
              obiekt”.
            </p>
          )}
        </div>

        {/* Ekran */}
        <div className="flex flex-col gap-2">
          <LabLabel>Ekran</LabLabel>
          <div
            ref={ekranRef}
            role="log"
            aria-live="off"
            aria-label="Wyjście programu"
            tabIndex={0}
            className="max-h-60 min-h-16 overflow-y-auto bg-konsola px-3 py-2 font-mono text-[0.8125rem]/6 break-words whitespace-pre-wrap text-konsola-tekst outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {p.wyjscie.length ? (
              p.wyjscie.map((l, i) => (
                <div
                  key={i}
                  className={cn(l.akcja === ostatnia && "text-konsola-wejscie")}
                >
                  {l.tekst}
                </div>
              ))
            ) : (
              <span className="text-xs text-konsola-info">
                Program jeszcze nic nie wypisał. Wywołaj metodę na obiekcie.
              </span>
            )}
          </div>
        </div>

        {/* Kod */}
        <div className="flex flex-col gap-2">
          <LabLabel>Kod C++ · cały program</LabLabel>
          <KodCpp
            linie={p.kod}
            etykieta="Kod programu"
            stan={(l) =>
              l.akcja !== undefined
                ? l.akcja === ostatnia
                  ? "teraz"
                  : null
                : czlonOstatniej && l.czlon === czlonOstatniej
                  ? "zwiazana"
                  : null
            }
          />
          <p className="text-xs/relaxed text-muted-foreground">
            Każde kliknięcie dopisuje linijkę w main. Podświetlony jest kod,
            który właśnie się wykonał.
          </p>
        </div>
      </div>
    </Lab>
  )
}

/* ---------- formularz ---------- */

function PoleFormularza({
  def,
  pole,
  wartosc,
  onZmiana,
}: {
  def: DefinicjaKlasy
  pole: Pole
  wartosc: string | number
  onZmiana: (v: string | number) => void
}) {
  const id = React.useId()
  const bladId = React.useId()

  if (pole.typ === "int") {
    return (
      <PoleLiczby
        zmienna={{
          nazwa: pole.nazwa,
          etykieta: pole.etykieta,
          min: pole.min ?? 0,
          max: pole.max ?? 100,
        }}
        wartosc={Number(wartosc)}
        onZmiana={onZmiana}
      />
    )
  }

  if (def.nazwa === "Kolko") {
    return (
      <WyborKoloru
        pole={pole}
        wartosc={String(wartosc)}
        onZmiana={onZmiana}
        obwodka={pole.nazwa === "kolorObwodki"}
      />
    )
  }

  const bledny = !poprawnyTekst(String(wartosc))
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <label
        htmlFor={id}
        className="flex flex-wrap items-baseline gap-x-2 text-sm font-medium"
      >
        {pole.etykieta}
        <code className="font-mono text-xs font-normal text-muted-foreground">
          {pole.nazwa}
        </code>
      </label>
      <Input
        id={id}
        value={String(wartosc)}
        maxLength={MAKS_DLUGOSC_TEKSTU}
        autoComplete="off"
        spellCheck={false}
        aria-invalid={bledny || undefined}
        aria-describedby={bledny ? bladId : undefined}
        onChange={(e) => onZmiana(e.target.value)}
        className="h-10 font-mono text-base md:h-9 md:text-sm"
      />
      {bledny ? (
        <p id={bladId} className="text-xs/relaxed text-destructive">
          Wpisz od 1 do {MAKS_DLUGOSC_TEKSTU} liter lub cyfr.
        </p>
      ) : null}
    </div>
  )
}

function WyborKoloru({
  pole,
  wartosc,
  onZmiana,
  obwodka,
}: {
  pole: Pole
  wartosc: string
  onZmiana: (v: string) => void
  obwodka: boolean
}) {
  const id = React.useId()
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <p
        id={id}
        className="flex flex-wrap items-baseline gap-x-2 text-sm font-medium"
      >
        {pole.etykieta}
        <code className="font-mono text-xs font-normal text-muted-foreground">
          {pole.nazwa} = &quot;{wartosc}&quot;
        </code>
      </p>
      <ToggleGroup
        aria-labelledby={id}
        variant="outline"
        spacing={1}
        value={[wartosc]}
        onValueChange={(v) => {
          if (v[0]) onZmiana(v[0])
        }}
        className="flex-wrap"
      >
        {KOLORY.map((k) => (
          <ToggleGroupItem
            key={k}
            value={k}
            aria-label={k}
            title={k}
            className="size-10 p-0 md:size-9"
          >
            <span
              aria-hidden
              className={cn(
                "size-5",
                obwodka ? cn("border-[3px]", KOLOR[k].ramka) : KOLOR[k].tlo
              )}
            />
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </div>
  )
}

/* ---------- karta obiektu ---------- */

function opisZmian(zmiany: Zmiana[]) {
  return zmiany
    .map(
      (z) => `${z.pole}: ${z.przed} → ${z.po}${z.uwaga ? ` (${z.uwaga})` : ""}`
    )
    .join(", ")
}

function KartaObiektu({
  ref,
  def,
  obiekt: o,
  aktywna,
  akcja,
  nrAkcji,
  zmiany,
  zablokowane,
  onWywolaj,
}: {
  ref: React.Ref<HTMLElement>
  def: DefinicjaKlasy
  obiekt: StanObiektu
  aktywna: boolean
  /** Ostatnia akcja na tym obiekcie. */
  akcja: Akcja
  nrAkcji: number
  zmiany: Zmiana[]
  zablokowane: boolean
  onWywolaj: (metoda: string, argument: number | null) => void
}) {
  const zmienionePola = new Set(zmiany.map((z) => z.pole))
  const notka =
    akcja.typ === "utworz"
      ? "Nowy obiekt. Konstruktor wpisał wartości pól."
      : zmiany.length
        ? opisZmian(zmiany)
        : `${akcja.metoda}() tylko wypisuje tekst. Pola bez zmian.`
  const oberwal =
    aktywna && akcja.typ === "wywolaj" && zmiany.some((z) => z.pole === "zycie")

  return (
    <article
      ref={ref}
      tabIndex={-1}
      aria-label={`Obiekt ${o.zmienna}`}
      className={cn(
        "flex min-w-0 flex-col border bg-card outline-none focus-visible:ring-2 focus-visible:ring-ring motion-safe:animate-in motion-safe:duration-300 motion-safe:zoom-in-95 motion-safe:fade-in",
        aktywna && "border-signal"
      )}
    >
      <header className="flex items-baseline gap-2 border-b bg-muted/40 px-3 py-2 font-mono text-sm">
        <span className="text-muted-foreground">{def.nazwa}</span>
        <span className="font-semibold">{o.zmienna}</span>
      </header>

      <div className="flex gap-3 p-3">
        {def.nazwa === "Kolko" ? (
          <RysunekKolka w={o.wartosci} />
        ) : (
          <PortretBohatera w={o.wartosci} start={o.start} oberwal={oberwal} />
        )}
        <dl className="flex min-w-0 flex-1 flex-col gap-1.5">
          {def.pola.map((pole) => {
            const zmienione = aktywna && zmienionePola.has(pole.nazwa)
            return (
              <div key={pole.nazwa} className="flex min-w-0 flex-col">
                <dt className="font-mono text-[0.6875rem] text-muted-foreground">
                  {pole.nazwa}
                </dt>
                <dd
                  className={cn(
                    "font-mono text-sm break-words tabular-nums",
                    zmienione && "font-semibold text-signal-ink"
                  )}
                >
                  <span
                    key={zmienione ? nrAkcji : "stale"}
                    className={cn(
                      "inline-block",
                      zmienione &&
                        "motion-safe:animate-in motion-safe:duration-300 motion-safe:fade-in motion-safe:slide-in-from-top-1"
                    )}
                  >
                    {literal(pole, o.wartosci[pole.nazwa])}
                  </span>
                </dd>
              </div>
            )
          })}
        </dl>
      </div>

      <div className="mt-auto flex flex-col gap-2 border-t p-2">
        <div className="flex flex-wrap gap-1.5">
          {def.metody.flatMap((m) =>
            (m.argumenty.length ? m.argumenty : [null]).map((arg) => (
              <Button
                key={`${m.nazwa}-${arg}`}
                variant="outline"
                size="sm"
                disabled={zablokowane}
                onClick={() => onWywolaj(m.nazwa, arg)}
                aria-label={`Wywołaj ${o.zmienna}.${m.nazwa}(${arg ?? ""})`}
              >
                {m.nazwa}({arg ?? ""})
              </Button>
            ))
          )}
        </div>
        <p
          className={cn(
            "px-1 text-xs/relaxed",
            aktywna ? "text-foreground" : "text-muted-foreground"
          )}
        >
          {notka}
        </p>
      </div>
    </article>
  )
}

function RysunekKolka({ w }: { w: Wartosci }) {
  const r = Number(w.wielkosc)
  const zaDuze = 2 * r + OBRYS > PLOTNO
  return (
    <figure className="flex shrink-0 flex-col items-center gap-1">
      <svg
        viewBox={`0 0 ${PLOTNO} ${PLOTNO}`}
        width={PLOTNO}
        height={PLOTNO}
        role="img"
        aria-label={`Kółko: kolor ${w.kolor}, wielkość ${r}, obwódka ${w.kolorObwodki}`}
        className="size-32 border bg-grid"
      >
        <circle
          cx={PLOTNO / 2}
          cy={PLOTNO / 2}
          r={Math.max(0, r)}
          strokeWidth={r > 0 ? OBRYS : 0}
          className={cn(
            kolor(w.kolor).fill,
            kolor(w.kolorObwodki).stroke,
            "motion-safe:transition-[r] motion-safe:duration-300 motion-safe:ease-out"
          )}
        />
      </svg>
      <figcaption className="font-mono text-[0.625rem] text-muted-foreground">
        {r <= 0
          ? "wielkość 0: znikło"
          : zaDuze
            ? "nie mieści się"
            : `promień ${r} px`}
      </figcaption>
    </figure>
  )
}

function PortretBohatera({
  w,
  start,
  oberwal,
}: {
  w: Wartosci
  start: Wartosci
  oberwal: boolean
}) {
  const zycie = Number(w.zycie)
  const proc = Math.max(0, Math.min(100, (zycie / Number(start.zycie)) * 100))
  return (
    <figure className="flex w-20 shrink-0 flex-col gap-1.5" aria-hidden>
      <div
        className={cn(
          "flex aspect-square items-center justify-center border bg-muted/50 font-mono text-3xl font-semibold motion-safe:transition-colors",
          oberwal && "border-destructive bg-destructive/10 text-destructive",
          zycie === 0 && "opacity-40"
        )}
      >
        {Array.from(String(w.imie))[0]?.toUpperCase()}
      </div>
      <div className="h-1.5 w-full bg-muted">
        <div
          className={cn(
            "h-full motion-safe:transition-[width] motion-safe:duration-300",
            proc < 30 ? "bg-destructive" : "bg-signal"
          )}
          style={{ width: `${proc}%` }}
        />
      </div>
      <figcaption className="font-mono text-[0.625rem] text-muted-foreground">
        życie
      </figcaption>
    </figure>
  )
}

/* ---------- wspólne: rysunek klasy i kod ---------- */

/**
 * Rysunek klasy (UML w stylu prowadzącej): nazwa, pola, metody;
 * + to public, - to private. Z `onPrzelacz` znaki są przyciskami.
 */
export function ProstokatKlasy({
  nazwa,
  pola,
  metody,
  aktywny = null,
  onAktywny,
  onPrzelacz,
  przerywana = false,
  ruszony = null,
  className,
}: {
  nazwa: string
  pola: ElementUml[]
  metody: ElementUml[]
  /** Element podświetlony (najechany lub właśnie użyty). */
  aktywny?: string | null
  onAktywny?: (id: string | null) => void
  onPrzelacz?: (id: string) => void
  /** Przerywana ramka: klasa jako foremka. */
  przerywana?: boolean
  /** Elementy właśnie przełączone (krótkie mignięcie). */
  ruszony?: { ids: string[]; n: number } | null
  className?: string
}) {
  const ramka = cn("border-foreground/60", przerywana && "border-dashed")

  const wiersz = (e: ElementUml) => {
    const znak = e.prywatny ? "-" : "+"
    const nazwaEl = e.rodzaj === "pole" ? e.id : `${e.id}()`
    const kolorZnaku = e.prywatny ? "text-amber-ink" : "text-signal-ink"
    return (
      <li
        key={e.id}
        onPointerEnter={(ev) => {
          if (ev.pointerType === "mouse") onAktywny?.(e.id)
        }}
        onPointerLeave={() => onAktywny?.(null)}
        className={cn(
          "flex items-start gap-1.5 px-2 py-0.5 motion-safe:transition-colors",
          aktywny === e.id && "bg-signal-soft"
        )}
      >
        {onPrzelacz && e.przelaczalny ? (
          <button
            type="button"
            onClick={() => onPrzelacz(e.id)}
            onFocus={() => onAktywny?.(e.id)}
            onBlur={() => onAktywny?.(null)}
            aria-label={`${nazwaEl}: ${e.prywatny ? "private" : "public"}. Kliknij, żeby zmienić na ${e.prywatny ? "public" : "private"}.`}
            className={cn(
              "relative flex size-6 shrink-0 items-center justify-center border text-sm font-bold outline-none after:absolute after:-inset-1 hover:border-foreground focus-visible:ring-2 focus-visible:ring-ring",
              e.prywatny
                ? "border-amber/70 bg-amber-soft text-amber-ink"
                : "border-signal/70 bg-signal-soft text-signal-ink"
            )}
          >
            {znak}
          </button>
        ) : (
          <span
            className={cn(
              "flex h-6 w-6 shrink-0 items-center justify-center text-sm font-bold",
              kolorZnaku
            )}
          >
            <span aria-hidden>{znak}</span>
            <span className="sr-only">{e.prywatny ? "private" : "public"}</span>
          </span>
        )}
        <span
          key={ruszony?.ids.includes(e.id) ? ruszony.n : undefined}
          className={cn(
            "min-w-0 py-1 leading-4 break-words",
            e.prywatny && "text-muted-foreground",
            ruszony?.ids.includes(e.id) &&
              "motion-safe:animate-in motion-safe:duration-300 motion-safe:fade-in"
          )}
        >
          {e.tekst}
        </span>
      </li>
    )
  }

  return (
    <div
      role="group"
      aria-label={`Rysunek klasy ${nazwa}`}
      className={cn("border-2 bg-card font-mono text-xs", ramka, className)}
    >
      <p
        className={cn(
          "border-b-2 px-3 py-2 text-center text-sm font-semibold",
          ramka
        )}
      >
        {nazwa}
      </p>
      <ul aria-label="Pola" className={cn("border-b-2 py-1.5", ramka)}>
        {pola.map(wiersz)}
      </ul>
      <ul aria-label="Metody" className="py-1.5">
        {metody.map(wiersz)}
      </ul>
    </div>
  )
}

export type StanLinii = "teraz" | "zwiazana" | "blad" | null

/** Kod C++ z numerami linijek, podświetleniem i falką pod błędem. */
export function KodCpp({
  linie,
  start = 1,
  stan,
  falki,
  onCzlon,
  ruszony = null,
  etykieta,
  className,
}: {
  linie: LiniaKodu[]
  /** Numer pierwszej linijki. */
  start?: number
  stan?: (l: LiniaKodu, i: number) => StanLinii
  /** Fragmenty do podkreślenia falką: indeks linijki → znaki od–do. */
  falki?: Record<number, [number, number]>
  /** Najechanie na linijkę elementu klasy. */
  onCzlon?: (czlon: string | null) => void
  /** Elementy właśnie przeniesione (krótkie mignięcie). */
  ruszony?: { ids: string[]; n: number } | null
  etykieta: string
  className?: string
}) {
  return (
    <ol
      aria-label={etykieta}
      onPointerLeave={() => onCzlon?.(null)}
      className={cn("border bg-muted/30 py-2 font-mono text-xs/5", className)}
    >
      {linie.map((l, i) => {
        const s = stan?.(l, i) ?? null
        const wciecie = l.tekst.length - l.tekst.trimStart().length
        const tresc = l.tekst.trimStart()
        const komentarz = tresc.startsWith("//")
        const animuj = !!ruszony && !!l.czlon && ruszony.ids.includes(l.czlon)
        const falka = falki?.[i]
        return (
          <li
            key={animuj ? `${i}-${ruszony.n}` : i}
            aria-current={s === "teraz" ? "step" : undefined}
            onPointerEnter={(e) => {
              if (e.pointerType === "mouse") onCzlon?.(l.czlon ?? null)
            }}
            className={cn(
              "flex border-l-2 border-transparent pr-3",
              s === "teraz" &&
                "border-signal bg-signal font-medium text-signal-foreground",
              s === "zwiazana" && "border-signal bg-signal-soft",
              s === "blad" && "border-destructive bg-destructive/10",
              animuj &&
                "motion-safe:animate-in motion-safe:duration-500 motion-safe:fade-in motion-safe:slide-in-from-left-2"
            )}
          >
            <span
              className={cn(
                "w-8 shrink-0 pr-2.5 text-right tabular-nums select-none",
                s === "teraz"
                  ? "text-signal-foreground/80"
                  : "text-muted-foreground"
              )}
              aria-hidden
            >
              {start + i}
            </span>
            {/* Długie linie zawijają się z wcięciem wiszącym. */}
            <code
              className={cn(
                "min-w-0 flex-1 break-words whitespace-pre-wrap",
                komentarz && "text-muted-foreground",
                l.sekcja === "public" && "font-semibold text-signal-ink",
                l.sekcja === "private" && "font-semibold text-amber-ink"
              )}
              style={{ paddingLeft: `${wciecie + 4}ch`, textIndent: "-4ch" }}
            >
              {falka ? (
                <>
                  {tresc.slice(0, falka[0] - wciecie)}
                  <span className="underline decoration-destructive decoration-wavy underline-offset-4">
                    {tresc.slice(falka[0] - wciecie, falka[1] - wciecie)}
                  </span>
                  {tresc.slice(falka[1] - wciecie)}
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
