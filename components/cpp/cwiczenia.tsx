"use client"

import * as React from "react"
import {
  CaretDownIcon,
  CheckCircleIcon,
  CompassIcon,
  CursorClickIcon,
  EyeIcon,
  LightbulbIcon,
  LockSimpleIcon,
  SealCheckIcon,
  XCircleIcon,
} from "@phosphor-icons/react"

import { Button } from "@/components/ui/button"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import { Textarea } from "@/components/ui/textarea"
import { useStoredJSON } from "@/hooks/use-stored-state"
import type { Test, Wymagania } from "@/lib/cpp/sprawdzanie"
import { normalizuj } from "@/lib/cpp/sprawdzanie"
import { cn } from "@/lib/utils"

import { EdytorCpp } from "./edytor-cpp"
import { EdytorKodu } from "./edytor-kodu"

/* ---------- Postęp: zaliczone ćwiczenia ---------- */

const KLUCZ_ZALICZONYCH = "kurs:cwiczenia"

export function useZaliczone() {
  const [lista, setLista] = useStoredJSON<string[]>(KLUCZ_ZALICZONYCH, [])
  const zbior = React.useMemo(() => new Set(lista), [lista])
  const zalicz = React.useCallback(
    (id: string) => setLista((l) => (l.includes(id) ? l : [...l, id])),
    [setLista]
  )
  return { zaliczone: zbior, zalicz }
}

/* ---------- Wspólna rama ćwiczenia ---------- */

export type TypCwiczenia =
  "przewidz" | "znajdz-blad" | "uzupelnij" | "napisz" | "przerob"

const ETYKIETY: Record<TypCwiczenia, string> = {
  przewidz: "Przewidź",
  "znajdz-blad": "Znajdź błąd",
  uzupelnij: "Uzupełnij",
  napisz: "Napisz",
  przerob: "Przerób na grę",
}

function Poziom({ poziom }: { poziom: number }) {
  return (
    <span
      className="flex items-center gap-0.5"
      title={`Poziom trudności: ${poziom} z 3`}
      aria-label={`Poziom trudności: ${poziom} z 3`}
    >
      {[1, 2, 3].map((p) => (
        <span
          key={p}
          className={cn(
            "size-1.5",
            p <= poziom ? "bg-foreground" : "bg-foreground/20"
          )}
        />
      ))}
    </span>
  )
}

function Rama({
  id,
  typ,
  poziom,
  tytul,
  children,
}: {
  id: string
  typ: TypCwiczenia
  poziom?: number
  tytul?: string
  children: React.ReactNode
}) {
  const { zaliczone } = useZaliczone()
  const zaliczone_ = zaliczone.has(id)
  return (
    <section
      aria-label={`Ćwiczenie: ${tytul ?? ETYKIETY[typ]}`}
      className={cn(
        "not-prose my-8 border-2",
        zaliczone_ ? "border-signal/60" : "border-foreground/80"
      )}
    >
      <header className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b px-4 py-2.5 md:px-5">
        <span className="font-mono text-[0.6875rem] font-semibold tracking-widest uppercase">
          Ćwiczenie · {ETYKIETY[typ]}
        </span>
        {poziom ? <Poziom poziom={poziom} /> : null}
        {tytul ? <span className="font-medium">{tytul}</span> : null}
        {zaliczone_ ? (
          <span className="ml-auto flex items-center gap-1 font-mono text-[0.6875rem] font-semibold tracking-wide text-signal-ink uppercase">
            <SealCheckIcon className="size-4" weight="fill" />
            zaliczone
          </span>
        ) : null}
      </header>
      <div className="flex flex-col gap-4 px-4 py-4 md:px-5">{children}</div>
    </section>
  )
}

/** Treść zadania z MDX (akapity, listy, kod). */
function Tresc({ children }: { children: React.ReactNode }) {
  return (
    <div className="prose-kurs text-[0.9375rem]/relaxed md:text-base/relaxed [&>*:first-child]:mt-0 [&>*:last-child]:mb-0">
      {children}
    </div>
  )
}

/* ---------- Rozwijane części zadania ---------- */

function Rozwijana({
  ikona: Ikona,
  etykieta,
  children,
  zablokowana,
  powodBlokady,
  className,
}: {
  ikona: React.ComponentType<{ className?: string; weight?: "duotone" }>
  etykieta: string
  children: React.ReactNode
  zablokowana?: boolean
  powodBlokady?: string
  className?: string
}) {
  return (
    <Collapsible
      className={cn("group/r border bg-card", className)}
      disabled={zablokowana}
    >
      <CollapsibleTrigger
        className="flex min-h-11 w-full items-center gap-2.5 px-3.5 py-2 text-left text-sm font-medium transition-colors enabled:hover:bg-muted/60 disabled:cursor-not-allowed disabled:text-muted-foreground"
        title={zablokowana ? powodBlokady : undefined}
      >
        {zablokowana ? (
          <LockSimpleIcon className="size-4 shrink-0 text-muted-foreground" />
        ) : (
          <Ikona
            className="size-4 shrink-0 text-muted-foreground"
            weight="duotone"
          />
        )}
        <span className="flex-1">
          {etykieta}
          {zablokowana && powodBlokady ? (
            <span className="ml-2 text-xs font-normal">{powodBlokady}</span>
          ) : null}
        </span>
        <CaretDownIcon className="size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-data-[open]/r:rotate-180" />
      </CollapsibleTrigger>
      <CollapsibleContent className="h-(--collapsible-panel-height) overflow-hidden transition-[height] duration-200 ease-out data-ending-style:h-0 data-starting-style:h-0">
        <div className="border-t px-3.5 py-3 text-[0.9375rem]/relaxed [&>*+*]:mt-2.5">
          {children}
        </div>
      </CollapsibleContent>
    </Collapsible>
  )
}

/** „Jak o tym myśleć”: plan rozwiązania w punktach, bez kodu. */
export function JakMyslec({ children }: { children: React.ReactNode }) {
  return (
    <Rozwijana
      ikona={CompassIcon}
      etykieta="Jak o tym myśleć"
      className="not-prose"
    >
      <Tresc>{children}</Tresc>
    </Rozwijana>
  )
}

/** Podpowiedź (zwinięta, żeby nie zdradzać za wcześnie). */
export function Podpowiedz({
  children,
  tytul = "Podpowiedź",
}: {
  children: React.ReactNode
  tytul?: string
}) {
  return (
    <Rozwijana ikona={LightbulbIcon} etykieta={tytul} className="not-prose">
      <Tresc>{children}</Tresc>
    </Rozwijana>
  )
}

function Rozwiazanie({
  kod,
  dlaczego,
  odblokowane,
}: {
  kod: string | null
  dlaczego?: React.ReactNode
  odblokowane: boolean
}) {
  if (!kod && !dlaczego) return null
  return (
    <Rozwijana
      ikona={EyeIcon}
      etykieta={
        kod ? "Rozwiązanie i „dlaczego to działa”" : "Dlaczego to działa"
      }
      zablokowana={!odblokowane}
      powodBlokady="odblokuje się po pierwszym sprawdzeniu"
    >
      {kod ? (
        <div className="-mx-3.5 border-y">
          <EdytorKodu
            kod={kod}
            tylkoDoOdczytu
            etykieta="Przykładowe rozwiązanie"
          />
        </div>
      ) : null}
      {dlaczego ? <Tresc>{dlaczego}</Tresc> : null}
    </Rozwijana>
  )
}

/* ---------- Ćwiczenie z edytorem i testami ---------- */

export function CwiczenieKlient({
  id,
  typ,
  poziom,
  tytul,
  kod,
  nazwaPliku,
  rozwiazanie,
  testy,
  wymagania,
  dlaczego,
  children,
}: {
  id: string
  typ: TypCwiczenia
  poziom?: number
  tytul?: string
  kod: string
  nazwaPliku: string
  rozwiazanie: string | null
  testy: Test[]
  wymagania?: Wymagania
  dlaczego?: React.ReactNode
  children?: React.ReactNode
}) {
  const { zalicz, zaliczone } = useZaliczone()
  const [proba, setProba] = React.useState(false)
  return (
    <Rama id={id} typ={typ} poziom={poziom} tytul={tytul}>
      {children ? <Tresc>{children}</Tresc> : null}
      <EdytorCpp
        id={id}
        kod={kod}
        nazwaPliku={nazwaPliku}
        testy={testy}
        wymagania={wymagania}
        className="my-0"
        onSprawdzono={(ok) => {
          setProba(true)
          if (ok) zalicz(id)
        }}
      />
      <Rozwiazanie
        kod={rozwiazanie}
        dlaczego={dlaczego}
        odblokowane={proba || zaliczone.has(id)}
      />
    </Rama>
  )
}

/* ---------- Przewidź: co wypisze program? ---------- */

export function PrzewidzKlient({
  id,
  kod,
  nazwaPliku,
  wynik,
  wejscie,
  poziom,
  tytul,
  dlaczego,
  children,
}: {
  id: string
  kod: string
  nazwaPliku: string
  /** Prawdziwe wyjście programu (sprawdzone skryptem). */
  wynik: string
  wejscie?: string
  poziom?: number
  tytul?: string
  dlaczego?: React.ReactNode
  children?: React.ReactNode
}) {
  const { zalicz } = useZaliczone()
  const [odpowiedz, setOdpowiedz] = React.useState("")
  const [sprawdzone, setSprawdzone] = React.useState(false)
  const poleId = React.useId()

  const oczekiwane = normalizuj(wynik).split("\n")
  const podane = normalizuj(odpowiedz).split("\n")
  const ile = Math.max(oczekiwane.length, podane.length)
  const zgodne = Array.from(
    { length: ile },
    (_, i) => (podane[i] ?? "") === (oczekiwane[i] ?? "")
  )
  const ok = zgodne.every(Boolean)

  const sprawdz = () => {
    setSprawdzone(true)
    if (ok) zalicz(id)
  }

  return (
    <Rama id={id} typ="przewidz" poziom={poziom} tytul={tytul}>
      {children ? <Tresc>{children}</Tresc> : null}
      <div className="border">
        <p className="flex h-9 items-center gap-2 border-b bg-muted/60 px-3 font-mono text-xs text-muted-foreground">
          <span className="size-1.5 bg-chart-3" aria-hidden />
          {nazwaPliku}
          {wejscie ? (
            <span className="ml-auto truncate">
              dane z klawiatury: {wejscie.trim().replace(/\n/g, " ⏎ ")}
            </span>
          ) : null}
        </p>
        <EdytorKodu
          kod={kod}
          tylkoDoOdczytu
          etykieta={`Kod programu ${nazwaPliku}`}
        />
      </div>
      <div className="flex flex-col gap-2">
        <label htmlFor={poleId} className="text-sm font-medium">
          Co pojawi się na ekranie? Wpisz dokładnie, linia pod linią.
        </label>
        <Textarea
          id={poleId}
          value={odpowiedz}
          onChange={(e) => {
            setOdpowiedz(e.target.value)
            setSprawdzone(false)
          }}
          rows={Math.min(8, Math.max(2, oczekiwane.length))}
          spellCheck={false}
          autoCapitalize="off"
          autoComplete="off"
          className="font-mono text-sm"
          placeholder="Twoje przewidywanie…"
        />
        <Button
          className="w-fit"
          onClick={sprawdz}
          disabled={odpowiedz.trim() === ""}
        >
          <CheckCircleIcon data-icon="inline-start" weight="fill" />
          Sprawdź przewidywanie
        </Button>
      </div>
      {sprawdzone ? (
        <div className="flex flex-col gap-3" aria-live="polite">
          <p
            className={cn(
              "flex items-center gap-2 text-sm font-semibold",
              ok ? "text-signal-ink" : "text-destructive"
            )}
          >
            {ok ? (
              <SealCheckIcon className="size-5" weight="fill" />
            ) : (
              <XCircleIcon className="size-5" weight="fill" />
            )}
            {ok
              ? "Dokładnie tak! Program wypisze właśnie to."
              : "Nie wszystko się zgadza. Porównaj linia po linii."}
          </p>
          <table className="w-full border text-left font-mono text-xs">
            <thead className="bg-muted/60 text-muted-foreground">
              <tr>
                <th className="w-8 px-2 py-1.5 font-normal">#</th>
                <th className="px-2 py-1.5 font-normal">twoje przewidywanie</th>
                <th className="px-2 py-1.5 font-normal">program wypisze</th>
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: ile }, (_, i) => (
                <tr
                  key={i}
                  className={cn("border-t", !zgodne[i] && "bg-destructive/5")}
                >
                  <td className="px-2 py-1.5 text-muted-foreground">
                    {zgodne[i] ? (
                      <CheckCircleIcon
                        className="size-3.5 text-signal-ink"
                        weight="fill"
                      />
                    ) : (
                      <XCircleIcon
                        className="size-3.5 text-destructive"
                        weight="fill"
                      />
                    )}
                  </td>
                  <td className="px-2 py-1.5 break-all whitespace-pre-wrap">
                    {podane[i] ?? (
                      <span className="text-muted-foreground italic">
                        (brak)
                      </span>
                    )}
                  </td>
                  <td className="px-2 py-1.5 break-all whitespace-pre-wrap">
                    {oczekiwane[i] ?? (
                      <span className="text-muted-foreground italic">
                        (brak)
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {dlaczego ? (
            <div className="border-l-2 border-signal bg-signal-soft px-4 py-3">
              <p className="mb-1 font-mono text-[0.6875rem] font-semibold tracking-widest text-signal-ink uppercase">
                Dlaczego tak?
              </p>
              <Tresc>{dlaczego}</Tresc>
            </div>
          ) : null}
          <Rozwijana
            ikona={EyeIcon}
            etykieta="Uruchom ten program i sprawdź sam"
          >
            <div className="-mx-3.5 -my-3">
              <EdytorCpp
                id={`${id}-uruchom`}
                kod={kod}
                nazwaPliku={nazwaPliku}
                className="my-0 border-0"
                podpowiedzKonsoli={
                  wejscie
                    ? `Kliknij „Uruchom”, a gdy program zapyta, wpisz: ${wejscie.trim().replace(/\n/g, ", ")}`
                    : undefined
                }
              />
            </div>
          </Rozwijana>
        </div>
      ) : null}
    </Rama>
  )
}

/* ---------- Znajdź błąd ---------- */

export function ZnajdzBladKlient({
  id,
  kod,
  nazwaPliku,
  zlaLinia,
  wyjasnienie,
  rozwiazanie,
  testy,
  wymagania,
  poziom,
  tytul,
  dlaczego,
  children,
}: {
  id: string
  kod: string
  nazwaPliku: string
  /** Numer linii z błędem (od 1) albo kilka numerów. */
  zlaLinia: number | number[]
  /** Krótkie wyjaśnienie po trafieniu w linię. */
  wyjasnienie: string
  rozwiazanie: string | null
  testy: Test[]
  wymagania?: Wymagania
  poziom?: number
  tytul?: string
  dlaczego?: React.ReactNode
  children?: React.ReactNode
}) {
  const { zalicz, zaliczone } = useZaliczone()
  const dobre = Array.isArray(zlaLinia) ? zlaLinia : [zlaLinia]
  const [klikniete, setKlikniete] = React.useState<number[]>([])
  const [znaleziona, setZnaleziona] = React.useState(false)
  const [proba, setProba] = React.useState(false)
  const linie = kod.replace(/\n$/, "").split("\n")
  const pudla = klikniete.filter((n) => !dobre.includes(n)).length

  const kliknij = (n: number) => {
    if (znaleziona) return
    setKlikniete((k) => (k.includes(n) ? k : [...k, n]))
    if (dobre.includes(n)) setZnaleziona(true)
  }

  return (
    <Rama id={id} typ="znajdz-blad" poziom={poziom} tytul={tytul}>
      {children ? <Tresc>{children}</Tresc> : null}

      <div className="flex flex-col gap-2">
        <p className="flex items-center gap-2 text-sm font-medium">
          <CursorClickIcon className="size-4 text-muted-foreground" />
          Krok 1: kliknij linię, w której jest błąd.
        </p>
        <ol className="overflow-x-auto border bg-card py-2 font-mono text-[0.8125rem]/6">
          {linie.map((tekst, i) => {
            const n = i + 1
            const trafiona = znaleziona && dobre.includes(n)
            const pudlo = klikniete.includes(n) && !dobre.includes(n)
            return (
              <li key={n}>
                <button
                  type="button"
                  onClick={() => kliknij(n)}
                  disabled={znaleziona}
                  aria-label={`Linia ${n}: ${tekst.trim() || "pusta"}`}
                  className={cn(
                    "flex w-full min-w-max border-l-2 border-transparent pr-4 text-left transition-colors",
                    !znaleziona && "hover:bg-muted/70",
                    trafiona && "border-signal bg-signal-soft",
                    pudlo &&
                      "border-destructive/60 bg-destructive/5 line-through decoration-destructive/40"
                  )}
                >
                  <span className="w-10 shrink-0 pr-3 text-right text-muted-foreground tabular-nums select-none">
                    {n}
                  </span>
                  <span className="whitespace-pre">{tekst || " "}</span>
                </button>
              </li>
            )
          })}
        </ol>
        <div aria-live="polite" className="text-sm">
          {znaleziona ? (
            <p className="border-l-2 border-signal bg-signal-soft px-3 py-2">
              <span className="font-semibold text-signal-ink">Trafione! </span>
              {wyjasnienie}
            </p>
          ) : pudla > 0 ? (
            <p className="text-muted-foreground">
              {pudla === 1
                ? "Ta linia jest w porządku. Szukaj dalej."
                : pudla === 2
                  ? "Też dobrze. Przeczytaj kod linia po linii, jak kompilator: znak po znaku."
                  : "Wskazówka: kompilator często zgłasza błąd linię niżej niż prawdziwa przyczyna. Sprawdź końce linii i pary nawiasów."}
            </p>
          ) : null}
        </div>
      </div>

      {znaleziona ? (
        <div className="flex flex-col gap-2">
          <p className="text-sm font-medium">
            Krok 2: popraw kod w edytorze i kliknij „Sprawdź”.
          </p>
          <EdytorCpp
            id={id}
            kod={kod}
            nazwaPliku={nazwaPliku}
            testy={testy}
            wymagania={wymagania}
            className="my-0"
            onSprawdzono={(ok) => {
              setProba(true)
              if (ok) zalicz(id)
            }}
          />
        </div>
      ) : (
        <Button
          variant="ghost"
          size="sm"
          className="w-fit text-muted-foreground"
          onClick={() => {
            setZnaleziona(true)
            setKlikniete((k) => [...k, dobre[0]])
          }}
        >
          Pokaż, gdzie jest błąd
        </Button>
      )}

      <Rozwiazanie
        kod={rozwiazanie}
        dlaczego={dlaczego}
        odblokowane={proba || zaliczone.has(id)}
      />
    </Rama>
  )
}
