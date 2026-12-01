/** Wiadomości między głównym wątkiem a wątkami kompilatora i programu. */

export type DoKompilatora =
  { typ: "start" } | { typ: "kompiluj"; id: number; kod: string }

export type OdKompilatora =
  | { typ: "postep"; gotowe: number; razem: number }
  | { typ: "gotowy" }
  | { typ: "blad-ladowania"; komunikat: string }
  | {
      typ: "wynik"
      id: number
      ok: boolean
      /** Skompilowany program (plik .wasm), gdy `ok`. */
      wasm?: Uint8Array
      /** Komunikaty kompilatora (błędy i ostrzeżenia) w oryginale. */
      komunikaty: string
      czas: number
    }

export type DoProgramu = {
  typ: "uruchom"
  modul: WebAssembly.Module
  /** Wszystko, co do tej pory wpisano na klawiaturze. */
  wejscie: string
  /** true: po wyczerpaniu wejścia program dostaje koniec pliku (testy). */
  koniecWejscia: boolean
  /** Stały czas w ms od 1970, który program widzi przez time(). */
  zegar: number
  ziarno: number
  /** Maksymalna liczba bajtów wyjścia. */
  limitWyjscia: number
}

export type RodzajBledu =
  "dzielenie" | "pamiec" | "stos" | "przerwany" | "wyjscie" | "inny"

export type OdProgramu =
  | { typ: "wyjscie"; strumien: 1 | 2; tekst: string }
  | { typ: "czeka" }
  | { typ: "koniec"; kod: number }
  | { typ: "blad"; rodzaj: RodzajBledu; komunikat: string }
