import { promises as fs } from "node:fs"
import path from "node:path"

/**
 * Programy C++ do lekcji leżą w zwykłych plikach obok treści:
 * `content/kurs/<lekcja>/programy/<nazwa>.cpp`.
 * W MDX wskazujemy je skrótem `plik="<lekcja>/<nazwa>"`.
 * Rozwiązanie ćwiczenia: `<nazwa>.rozwiazanie.cpp` w tym samym folderze.
 */
function sciezka(plik: string, przyrostek = "") {
  const [lekcja, ...reszta] = plik.split("/")
  if (!lekcja || reszta.length === 0) {
    throw new Error(
      `Zły adres programu „${plik}”. Oczekiwano „lekcja-N/nazwa”.`
    )
  }
  return path.join(
    process.cwd(),
    "content/kurs",
    lekcja,
    "programy",
    `${reszta.join("/")}${przyrostek}.cpp`
  )
}

/** Kod programu bez końcowej pustej linii (błąd, gdy pliku nie ma). */
export async function wczytajProgram(plik: string) {
  const tekst = await fs.readFile(sciezka(plik), "utf8")
  return tekst.replace(/\s+$/, "") + "\n"
}

/** Rozwiązanie ćwiczenia albo null, gdy go nie ma. */
export async function wczytajRozwiazanie(plik: string) {
  try {
    const tekst = await fs.readFile(sciezka(plik, ".rozwiazanie"), "utf8")
    return tekst.replace(/\s+$/, "") + "\n"
  } catch {
    return null
  }
}

/** „lekcja-2/karta-postaci” → „karta-postaci.cpp”. */
export function nazwaPliku(plik: string) {
  return `${plik.split("/").pop()}.cpp`
}
