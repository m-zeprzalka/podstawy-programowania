"use client"

import * as React from "react"
import { MinusIcon, PlusIcon } from "@phosphor-icons/react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Slider } from "@/components/ui/slider"
import { cn } from "@/lib/utils"

/** Opis pola: nazwa zmiennej w kodzie, etykieta i dozwolony zakres. */
export type OpisPolaLiczby = {
  nazwa: string
  etykieta: string
  min: number
  max: number
  podpowiedz?: string
}

/**
 * Pole liczby całkowitej z przyciskami − i +. Przy szerokim zakresie
 * (ponad 20 wartości) pod spodem pojawia się suwak.
 *
 * @example <PoleLiczby zmienna={{ nazwa: "x", etykieta: "Iks", min: 0, max: 9 }} wartosc={3} onZmiana={setX} />
 */
export function PoleLiczby({
  zmienna: z,
  wartosc,
  onZmiana,
}: {
  zmienna: OpisPolaLiczby
  wartosc: number
  onZmiana: (v: number) => void
}) {
  const id = React.useId()
  const etykietaId = React.useId()
  const podpowiedzId = React.useId()
  const [szkic, setSzkic] = React.useState<string | null>(null)
  const zSuwakiem = z.max - z.min > 20

  const poprawna = (t: string) => {
    const n = Number(t)
    return t.trim() !== "" && Number.isInteger(n) && n >= z.min && n <= z.max
  }
  const zmien = (n: number) => onZmiana(Math.min(z.max, Math.max(z.min, n)))
  const bledny = szkic !== null && !poprawna(szkic)

  return (
    <div className="flex min-w-0 flex-col gap-2">
      <label
        id={etykietaId}
        htmlFor={id}
        className="flex flex-wrap items-baseline gap-x-2 text-sm font-medium"
      >
        {z.etykieta}
        <code className="font-mono text-xs font-normal text-muted-foreground">
          {z.nazwa}
        </code>
      </label>
      <div className="flex">
        <Button
          variant="outline"
          size="icon"
          onClick={() => zmien(wartosc - 1)}
          disabled={wartosc <= z.min}
          aria-label={`Zmniejsz ${z.nazwa} o 1`}
        >
          <MinusIcon />
        </Button>
        <Input
          id={id}
          type="number"
          inputMode="numeric"
          min={z.min}
          max={z.max}
          step={1}
          value={szkic ?? String(wartosc)}
          aria-invalid={bledny || undefined}
          aria-describedby={z.podpowiedz || bledny ? podpowiedzId : undefined}
          onChange={(e) => {
            const t = e.target.value
            setSzkic(t)
            if (poprawna(t)) onZmiana(Number(t))
          }}
          onBlur={() => setSzkic(null)}
          className="h-10 w-20 border-x-0 text-center font-mono text-sm tabular-nums md:h-9 md:text-sm"
        />
        <Button
          variant="outline"
          size="icon"
          onClick={() => zmien(wartosc + 1)}
          disabled={wartosc >= z.max}
          aria-label={`Zwiększ ${z.nazwa} o 1`}
        >
          <PlusIcon />
        </Button>
      </div>
      {zSuwakiem ? (
        <Slider
          aria-labelledby={etykietaId}
          min={z.min}
          max={z.max}
          step={1}
          value={[wartosc]}
          onValueChange={(v) => {
            setSzkic(null)
            onZmiana(Array.isArray(v) ? v[0] : (v as number))
          }}
          className="py-2"
        />
      ) : null}
      {z.podpowiedz || bledny ? (
        <p
          id={podpowiedzId}
          className={cn(
            "text-xs/relaxed text-muted-foreground",
            bledny && "text-destructive"
          )}
        >
          {bledny
            ? `Wpisz liczbę całkowitą od ${z.min} do ${z.max}.`
            : z.podpowiedz}
        </p>
      ) : null}
    </div>
  )
}
