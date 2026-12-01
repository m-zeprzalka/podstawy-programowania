#!/usr/bin/env node
/**
 * Sprawdza wszystkie programy C++ z lekcji (npm run sprawdz-cpp).
 *
 * Szuka w plikach MDX klocków <Program>, <Cwiczenie>, <Przewidz>, <ZnajdzBlad>,
 * kompiluje wskazane pliki .cpp systemowym g++ i sprawdza, czy:
 * - <Program>: kompiluje się bez ostrzeżeń,
 * - <Przewidz>: program wypisuje dokładnie `wynik`,
 * - <Cwiczenie>: rozwiązanie przechodzi wszystkie testy i spełnia wymagania,
 *   a kod startowy ich NIE przechodzi (inaczej ćwiczenie nie ma sensu),
 * - <ZnajdzBlad>: kod z błędem nie przechodzi testów, a rozwiązanie przechodzi.
 *
 * Porównanie wyjścia używa tych samych funkcji co strona (lib/cpp/sprawdzanie.ts).
 */
import { execFileSync, spawnSync } from "node:child_process"
import { existsSync, mkdtempSync, readdirSync, readFileSync, statSync } from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"

import {
  normalizuj,
  sprawdzWymagania,
  testZaliczony,
} from "../lib/cpp/sprawdzanie.ts"

const KORZEN = path.resolve(import.meta.dirname, "..")
const TRESC = path.join(KORZEN, "content/kurs")
const KATALOG = mkdtempSync(path.join(tmpdir(), "sprawdz-cpp-"))
const filtr = process.argv[2] ?? ""

/* ---------- Szukanie klocków w MDX ---------- */

function plikiMdx(dir) {
  return readdirSync(dir).flatMap((n) => {
    const p = path.join(dir, n)
    if (statSync(p).isDirectory()) return plikiMdx(p)
    return p.endsWith(".mdx") ? [p] : []
  })
}

/** Czyta atrybuty JSX od pozycji `i` do końca znacznika otwierającego. */
function atrybuty(tekst, i) {
  const wynik = {}
  const pomin = () => {
    while (/\s/.test(tekst[i])) i++
  }
  for (;;) {
    pomin()
    if (tekst.startsWith("/>", i)) return { wynik, koniec: i + 2, samozamykajacy: true }
    if (tekst[i] === ">") return { wynik, koniec: i + 1, samozamykajacy: false }
    const nazwa = tekst.slice(i).match(/^[A-Za-z_][\w-]*/)?.[0]
    if (!nazwa) throw new Error(`Nie umiem przeczytać atrybutu przy: ${tekst.slice(i, i + 40)}`)
    i += nazwa.length
    pomin()
    if (tekst[i] !== "=") {
      wynik[nazwa] = true
      continue
    }
    i++
    pomin()
    if (tekst[i] === '"' || tekst[i] === "'") {
      const q = tekst[i]
      const j = tekst.indexOf(q, i + 1)
      wynik[nazwa] = tekst.slice(i + 1, j)
      i = j + 1
    } else if (tekst[i] === "{") {
      // Wyrażenie JS w klamrach: liczymy klamry, pomijając napisy.
      let glebokosc = 0
      const start = i
      let napis = null
      for (; i < tekst.length; i++) {
        const c = tekst[i]
        if (napis) {
          if (c === "\\") i++
          else if (c === napis) napis = null
          continue
        }
        if (c === '"' || c === "'" || c === "`") napis = c
        else if (c === "{") glebokosc++
        else if (c === "}" && --glebokosc === 0) break
      }
      const wyrazenie = tekst.slice(start + 1, i)
      wynik[nazwa] = new Function(`return (${wyrazenie})`)()
      i++
    }
  }
}

function klocki() {
  const lista = []
  for (const plik of plikiMdx(TRESC)) {
    const tekst = readFileSync(plik, "utf8")
    const re = /<(Program|Cwiczenie|Przewidz|ZnajdzBlad)\b/g
    let m
    while ((m = re.exec(tekst))) {
      const { wynik } = atrybuty(tekst, m.index + m[0].length)
      const linia = tekst.slice(0, m.index).split("\n").length
      lista.push({ rodzaj: m[1], props: wynik, gdzie: `${path.relative(KORZEN, plik)}:${linia}` })
    }
  }
  return lista
}

/* ---------- Kompilacja i uruchamianie ---------- */

function sciezkaCpp(plik, przyrostek = "") {
  const [lekcja, ...reszta] = plik.split("/")
  return path.join(TRESC, lekcja, "programy", `${reszta.join("/")}${przyrostek}.cpp`)
}

const pamiec = new Map()
function kompiluj(zrodlo) {
  if (pamiec.has(zrodlo)) return pamiec.get(zrodlo)
  const wyjscie = path.join(KATALOG, `p${pamiec.size}`)
  const r = spawnSync("g++", ["-std=c++17", "-Wall", "-O0", zrodlo, "-o", wyjscie], {
    encoding: "utf8",
  })
  const wynik = { ok: r.status === 0, plik: wyjscie, komunikaty: r.stderr.trim() }
  pamiec.set(zrodlo, wynik)
  return wynik
}

function uruchom(binarka, wejscie = "") {
  const r = spawnSync(binarka, [], { input: wejscie, encoding: "utf8", timeout: 5000 })
  return {
    wyjscie: r.stdout ?? "",
    ok: r.status === 0 && !r.signal,
    opis: r.signal ? `sygnał ${r.signal}` : `kod ${r.status}`,
  }
}

function testy(zrodlo, props) {
  const k = kompiluj(zrodlo)
  if (!k.ok) return { kompiluje: false, komunikaty: k.komunikaty, wyniki: [] }
  const wyniki = (props.testy ?? []).map((t) => {
    const r = uruchom(k.plik, t.wejscie ?? "")
    return { test: t, r, ok: r.ok && testZaliczony(t, r.wyjscie) }
  })
  return { kompiluje: true, komunikaty: k.komunikaty, wyniki }
}

/* ---------- Sprawdzanie ---------- */

let bledy = 0
let ostrzezenia = 0
const blad = (gdzie, tekst) => {
  bledy++
  console.log(`  ✗ ${gdzie}: ${tekst}`)
}
const uwaga = (gdzie, tekst) => {
  ostrzezenia++
  console.log(`  ! ${gdzie}: ${tekst}`)
}

try {
  execFileSync("g++", ["--version"], { stdio: "ignore" })
} catch {
  console.error("Brak g++. Zainstaluj kompilator (np. build-essential).")
  process.exit(2)
}

const wszystkie = klocki().filter((k) => k.gdzie.includes(filtr) || k.props.plik?.includes(filtr))
const ile = wszystkie.length
console.log(`Sprawdzam programy: ${ile}…`)

for (const { rodzaj, props, gdzie } of wszystkie) {
  const zrodlo = sciezkaCpp(props.plik)
  const nazwa = `${rodzaj} ${props.plik} (${gdzie})`
  if (!existsSync(zrodlo)) {
    blad(nazwa, `brak pliku ${path.relative(KORZEN, zrodlo)}`)
    continue
  }
  const kod = readFileSync(zrodlo, "utf8")

  if (rodzaj === "Program" || rodzaj === "Przewidz") {
    const k = kompiluj(zrodlo)
    if (!k.ok) {
      blad(nazwa, `nie kompiluje się:\n${k.komunikaty}`)
      continue
    }
    if (k.komunikaty) uwaga(nazwa, `ostrzeżenia kompilatora:\n${k.komunikaty}`)
    if (rodzaj === "Przewidz") {
      const r = uruchom(k.plik, props.wejscie ?? "")
      if (normalizuj(r.wyjscie) !== normalizuj(props.wynik ?? "")) {
        blad(nazwa, `wynik się nie zgadza.\n    oczekiwano: ${JSON.stringify(props.wynik)}\n    program:    ${JSON.stringify(r.wyjscie)}`)
      }
    }
    continue
  }

  // Cwiczenie i ZnajdzBlad
  if (!props.testy?.length) blad(nazwa, "brak testów")
  const rozw = sciezkaCpp(props.plik, ".rozwiazanie")
  if (!existsSync(rozw)) {
    blad(nazwa, "brak pliku z rozwiązaniem (.rozwiazanie.cpp)")
  } else {
    const t = testy(rozw, props)
    if (!t.kompiluje) blad(nazwa, `rozwiązanie się nie kompiluje:\n${t.komunikaty}`)
    else {
      if (t.komunikaty) uwaga(nazwa, `ostrzeżenia w rozwiązaniu:\n${t.komunikaty}`)
      for (const w of t.wyniki.filter((x) => !x.ok)) {
        blad(
          nazwa,
          `rozwiązanie nie przechodzi testu ${JSON.stringify(w.test.opis ?? w.test.wejscie ?? "")} (${w.r.opis}).\n    oczekiwano: ${JSON.stringify(w.test.oczekiwane)}\n    wypisało:   ${JSON.stringify(w.r.wyjscie)}`
        )
      }
      const braki = sprawdzWymagania(readFileSync(rozw, "utf8"), props.wymagania)
      if (braki.length) blad(nazwa, `rozwiązanie nie spełnia wymagań: ${braki.join("; ")}`)
    }
  }
  const start = testy(zrodlo, props)
  const startZalicza =
    start.kompiluje &&
    start.wyniki.every((w) => w.ok) &&
    sprawdzWymagania(kod, props.wymagania).length === 0
  if (startZalicza) blad(nazwa, "kod startowy już przechodzi wszystkie testy")
  if (rodzaj === "ZnajdzBlad") {
    const linie = kod.replace(/\n$/, "").split("\n").length
    const zle = Array.isArray(props.zlaLinia) ? props.zlaLinia : [props.zlaLinia]
    if (zle.some((n) => n < 1 || n > linie)) blad(nazwa, `zlaLinia poza kodem (linii: ${linie})`)
    const tekst = kod.split("\n")
    const puste = zle.filter((n) => tekst[n - 1]?.trim() === "")
    if (puste.length) blad(nazwa, `zlaLinia wskazuje pustą linię: ${puste.join(", ")}`)
    if (process.env.LINIE) {
      console.log(`  · ${props.plik}: ${zle.map((n) => `${n}: ${tekst[n - 1]?.trim()}`).join(" | ")}`)
    }
  }
}

console.log(
  bledy
    ? `\nBłędy: ${bledy}, ostrzeżenia: ${ostrzezenia}.`
    : `\nWszystko w porządku (ostrzeżenia: ${ostrzezenia}).`
)
process.exit(bledy ? 1 : 0)
