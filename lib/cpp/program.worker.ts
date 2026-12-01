/**
 * Wątek, w którym działa skompilowany program studenta (WebAssembly + WASI).
 *
 * Interaktywne `cin` bez SharedArrayBuffer: gdy program chce czytać, a podane
 * dane się skończyły, przerywamy go i zgłaszamy „czekam na dane”. Po wpisaniu
 * linii silnik uruchamia program od nowa z dłuższym wejściem i pokazuje tylko
 * nowy fragment wyjścia. Program jest deterministyczny (stały zegar i ziarno
 * losowania w obrębie jednej sesji), więc kolejne przebiegi wypisują to samo.
 */

import type { DoProgramu, OdProgramu } from "./protokol"

type Kontekst = {
  postMessage(wiadomosc: OdProgramu): void
  onmessage: ((e: MessageEvent<DoProgramu>) => void) | null
}
const ctx = self as unknown as Kontekst

class KoniecProgramu extends Error {
  constructor(readonly kod: number) {
    super(`exit ${kod}`)
  }
}
class BrakDanych extends Error {}
class ZaDuzoWyjscia extends Error {}

// Kody błędów WASI (errno).
const ESUCCESS = 0
const EBADF = 8
const EINVAL = 28
const ENOSYS = 52
const ESPIPE = 70
const ENOTCAPABLE = 76

/** Wszystkie prawa poza seek (bit 2) i tell (bit 5): libc uzna stdin/stdout za terminal. */
const PRAWA_TERMINALA = BigInt("0xffffffffffffffdb")

/** Prosty, powtarzalny generator liczb (mulberry32). */
function generator(ziarno: number) {
  let a = ziarno >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function uruchom(z: Extract<DoProgramu, { typ: "uruchom" }>) {
  const wejscie = new TextEncoder().encode(z.wejscie)
  let pozycja = 0
  let pamiec: WebAssembly.Memory | null = null
  let wypisane = 0
  const losuj = generator(z.ziarno)
  let tik = BigInt(0)

  // Wyjście zbieramy w paczki, żeby nie zasypać głównego wątku wiadomościami.
  const dekodery = { 1: new TextDecoder(), 2: new TextDecoder() }
  const bufor: Record<1 | 2, string> = { 1: "", 2: "" }
  let ostatniaWysylka = performance.now()
  const wyslij = () => {
    for (const s of [1, 2] as const) {
      if (bufor[s]) {
        ctx.postMessage({ typ: "wyjscie", strumien: s, tekst: bufor[s] })
        bufor[s] = ""
      }
    }
    ostatniaWysylka = performance.now()
  }

  const widok = () => new DataView(pamiec!.buffer)
  const bajty = () => new Uint8Array(pamiec!.buffer)

  const wasi: Record<string, (...a: never[]) => number> = {
    args_sizes_get(argc: number, rozmiar: number) {
      widok().setUint32(argc, 1, true)
      widok().setUint32(rozmiar, 8, true)
      return ESUCCESS
    },
    args_get(argv: number, bufor: number) {
      widok().setUint32(argv, bufor, true)
      bajty().set(new TextEncoder().encode("program\0"), bufor)
      return ESUCCESS
    },
    environ_sizes_get(ile: number, rozmiar: number) {
      widok().setUint32(ile, 0, true)
      widok().setUint32(rozmiar, 0, true)
      return ESUCCESS
    },
    environ_get() {
      return ESUCCESS
    },
    clock_res_get(_id: number, wynik: number) {
      widok().setBigUint64(wynik, BigInt(1000), true)
      return ESUCCESS
    },
    clock_time_get(id: number, _precyzja: bigint, wynik: number) {
      // Zegar stały w obrębie sesji: time(NULL) daje za każdym razem to samo.
      tik += BigInt(1000)
      const ns =
        id === 0
          ? BigInt(z.zegar) * BigInt(1_000_000) + tik
          : BigInt(1_000_000_000) + tik
      widok().setBigUint64(wynik, ns, true)
      return ESUCCESS
    },
    random_get(adres: number, dlugosc: number) {
      const b = bajty()
      for (let i = 0; i < dlugosc; i++) b[adres + i] = Math.floor(losuj() * 256)
      return ESUCCESS
    },
    fd_write(fd: number, iovs: number, ileIovs: number, zapisano: number) {
      if (fd !== 1 && fd !== 2) return EBADF
      const v = widok()
      const b = bajty()
      let razem = 0
      for (let i = 0; i < ileIovs; i++) {
        const adres = v.getUint32(iovs + i * 8, true)
        const dlugosc = v.getUint32(iovs + i * 8 + 4, true)
        bufor[fd] += dekodery[fd].decode(b.subarray(adres, adres + dlugosc), {
          stream: true,
        })
        razem += dlugosc
      }
      v.setUint32(zapisano, razem, true)
      wypisane += razem
      if (wypisane > z.limitWyjscia) {
        wyslij()
        throw new ZaDuzoWyjscia()
      }
      if (
        bufor[1].length + bufor[2].length > 2048 ||
        performance.now() - ostatniaWysylka > 40
      ) {
        wyslij()
      }
      return ESUCCESS
    },
    fd_read(fd: number, iovs: number, ileIovs: number, przeczytano: number) {
      if (fd !== 0) return EBADF
      const v = widok()
      const b = bajty()
      if (pozycja >= wejscie.length) {
        if (z.koniecWejscia) {
          v.setUint32(przeczytano, 0, true)
          return ESUCCESS
        }
        wyslij()
        throw new BrakDanych()
      }
      let razem = 0
      for (let i = 0; i < ileIovs && pozycja < wejscie.length; i++) {
        const adres = v.getUint32(iovs + i * 8, true)
        const dlugosc = v.getUint32(iovs + i * 8 + 4, true)
        const kawalek = wejscie.subarray(
          pozycja,
          Math.min(wejscie.length, pozycja + dlugosc)
        )
        b.set(kawalek, adres)
        pozycja += kawalek.length
        razem += kawalek.length
      }
      v.setUint32(przeczytano, razem, true)
      return ESUCCESS
    },
    fd_fdstat_get(fd: number, wynik: number) {
      if (fd > 2) return EBADF
      const v = widok()
      v.setUint8(wynik, 2) // urządzenie znakowe
      v.setUint16(wynik + 2, 0, true)
      v.setBigUint64(wynik + 8, PRAWA_TERMINALA, true)
      v.setBigUint64(wynik + 16, PRAWA_TERMINALA, true)
      return ESUCCESS
    },
    fd_fdstat_set_flags() {
      return ESUCCESS
    },
    fd_filestat_get(fd: number, wynik: number) {
      if (fd > 2) return EBADF
      const b = bajty()
      b.fill(0, wynik, wynik + 64)
      widok().setUint8(wynik + 16, 2)
      return ESUCCESS
    },
    fd_prestat_get() {
      return EBADF
    },
    fd_prestat_dir_name() {
      return EBADF
    },
    fd_close() {
      return ESUCCESS
    },
    fd_sync() {
      return ESUCCESS
    },
    fd_seek() {
      return ESPIPE
    },
    fd_tell() {
      return ESPIPE
    },
    path_open() {
      return ENOTCAPABLE
    },
    path_filestat_get() {
      return ENOTCAPABLE
    },
    poll_oneoff() {
      return ENOSYS
    },
    sched_yield() {
      return ESUCCESS
    },
    proc_raise() {
      return ENOSYS
    },
    proc_exit(kod: number) {
      throw new KoniecProgramu(kod)
    },
  }

  // Funkcje WASI, których program potrzebuje, a których tu nie ma, zwracają ENOSYS.
  const importy: Record<string, Record<string, unknown>> = {}
  for (const imp of WebAssembly.Module.imports(z.modul)) {
    if (imp.kind !== "function") continue
    importy[imp.module] ??= {}
    importy[imp.module][imp.name] =
      imp.module === "wasi_snapshot_preview1" && imp.name in wasi
        ? wasi[imp.name]
        : () => (imp.module === "wasi_snapshot_preview1" ? ENOSYS : EINVAL)
  }

  let instancja: WebAssembly.Instance
  try {
    instancja = new WebAssembly.Instance(
      z.modul,
      importy as WebAssembly.Imports
    )
  } catch (e) {
    ctx.postMessage({ typ: "blad", rodzaj: "inny", komunikat: String(e) })
    return
  }
  pamiec = instancja.exports.memory as WebAssembly.Memory
  const start = instancja.exports._start as () => void

  try {
    start()
    wyslij()
    ctx.postMessage({ typ: "koniec", kod: 0 })
  } catch (e) {
    wyslij()
    if (e instanceof KoniecProgramu) {
      ctx.postMessage({ typ: "koniec", kod: e.kod })
    } else if (e instanceof BrakDanych) {
      ctx.postMessage({ typ: "czeka" })
    } else if (e instanceof ZaDuzoWyjscia) {
      ctx.postMessage({ typ: "blad", rodzaj: "wyjscie", komunikat: "" })
    } else if (e instanceof RangeError) {
      // Przepełnienie stosu JS (np. nieskończona rekurencja).
      ctx.postMessage({ typ: "blad", rodzaj: "stos", komunikat: e.message })
    } else if (e instanceof WebAssembly.RuntimeError) {
      const m = e.message
      const rodzaj = /divide by zero|division by zero/i.test(m)
        ? "dzielenie"
        : /out of bounds/i.test(m)
          ? "pamiec"
          : /unreachable/i.test(m)
            ? "przerwany"
            : /call stack|stack overflow/i.test(m)
              ? "stos"
              : "inny"
      ctx.postMessage({ typ: "blad", rodzaj, komunikat: m })
    } else {
      ctx.postMessage({ typ: "blad", rodzaj: "inny", komunikat: String(e) })
    }
  }
}

ctx.onmessage = (e) => {
  if (e.data.typ === "uruchom") uruchom(e.data)
}
