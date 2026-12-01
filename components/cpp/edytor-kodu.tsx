"use client"

import * as React from "react"
import {
  defaultKeymap,
  history,
  historyKeymap,
  indentWithTab,
} from "@codemirror/commands"
import { cpp } from "@codemirror/lang-cpp"
import {
  bracketMatching,
  HighlightStyle,
  indentOnInput,
  indentUnit,
  syntaxHighlighting,
} from "@codemirror/language"
import { setDiagnostics, type Diagnostic } from "@codemirror/lint"
import { lintGutter } from "@codemirror/lint"
import { Compartment, EditorState, type Extension } from "@codemirror/state"
import {
  drawSelection,
  EditorView,
  highlightActiveLine,
  highlightActiveLineGutter,
  keymap,
  lineNumbers,
} from "@codemirror/view"
import { tags as t } from "@lezer/highlight"

import type { Diagnoza } from "@/lib/cpp/diagnostyka"
import { cn } from "@/lib/utils"

/* Kolory składni z tokenów strony, więc działają w jasnym i ciemnym motywie. */
const podswietlanie = HighlightStyle.define([
  {
    tag: [t.keyword, t.controlKeyword, t.modifier, t.operatorKeyword],
    color: "var(--amber-ink)",
    fontWeight: "500",
  },
  { tag: [t.typeName, t.standard(t.typeName)], color: "var(--chart-3)" },
  {
    tag: [t.string, t.character, t.special(t.string)],
    color: "var(--signal-ink)",
  },
  { tag: [t.number, t.bool, t.null], color: "var(--chart-4)" },
  {
    tag: [t.comment, t.lineComment, t.blockComment],
    color: "var(--muted-foreground)",
    fontStyle: "italic",
  },
  {
    tag: [t.processingInstruction, t.meta],
    color: "var(--chart-3)",
    fontWeight: "500",
  },
  {
    tag: [t.function(t.variableName), t.function(t.propertyName)],
    color: "var(--foreground)",
    fontWeight: "500",
  },
  { tag: [t.namespace], color: "var(--chart-3)" },
  { tag: [t.escape], color: "var(--amber-ink)" },
])

const motyw = EditorView.theme({
  "&": {
    fontSize: "0.8125rem",
    backgroundColor: "var(--card)",
    color: "var(--foreground)",
  },
  "&.cm-focused": { outline: "none" },
  ".cm-scroller": {
    fontFamily: "var(--font-mono)",
    lineHeight: "1.6",
  },
  ".cm-content": { padding: "0.75rem 0", caretColor: "var(--foreground)" },
  ".cm-line": { padding: "0 1rem 0 0.5rem" },
  ".cm-gutters": {
    backgroundColor: "color-mix(in oklch, var(--muted) 50%, transparent)",
    color: "var(--muted-foreground)",
    border: "none",
    borderRight: "1px solid var(--border)",
  },
  ".cm-lineNumbers .cm-gutterElement": {
    padding: "0 0.5rem 0 0.75rem",
    minWidth: "2.25rem",
  },
  ".cm-activeLine": {
    backgroundColor: "color-mix(in oklch, var(--muted) 45%, transparent)",
  },
  ".cm-activeLineGutter": {
    backgroundColor: "transparent",
    color: "var(--foreground)",
  },
  "&.cm-focused .cm-selectionBackground, .cm-selectionBackground, ::selection":
    {
      backgroundColor:
        "color-mix(in oklch, var(--signal) 28%, transparent) !important",
    },
  ".cm-cursor": {
    borderLeftColor: "var(--foreground)",
    borderLeftWidth: "2px",
  },
  "&.cm-focused .cm-matchingBracket": {
    backgroundColor: "color-mix(in oklch, var(--signal) 22%, transparent)",
    outline: "1px solid color-mix(in oklch, var(--signal) 60%, transparent)",
  },
  ".cm-lintRange-error": {
    backgroundImage: "none",
    textDecoration: "underline wavy var(--destructive)",
    textUnderlineOffset: "3px",
  },
  ".cm-lintRange-warning": {
    backgroundImage: "none",
    textDecoration: "underline wavy var(--amber)",
    textUnderlineOffset: "3px",
  },
  ".cm-gutter-lint": { width: "1rem" },
  ".cm-lint-marker": { width: "0.8em", height: "0.8em" },
  ".cm-tooltip": {
    backgroundColor: "var(--popover)",
    color: "var(--popover-foreground)",
    border: "1px solid var(--border)",
    fontFamily: "var(--font-sans)",
    fontSize: "0.8125rem",
    maxWidth: "28rem",
  },
  ".cm-diagnostic": { padding: "0.375rem 0.625rem" },
  ".cm-diagnostic-error": { borderLeft: "3px solid var(--destructive)" },
  ".cm-diagnostic-warning": { borderLeft: "3px solid var(--amber)" },
})

export type EdytorKoduRef = {
  ustawKod: (kod: string) => void
  pokazLinie: (linia: number) => void
}

/** Zamienia diagnozy kompilatora na podkreślenia w edytorze. */
function naDiagnostyki(state: EditorState, diagnozy: Diagnoza[]): Diagnostic[] {
  const wynik: Diagnostic[] = []
  for (const d of diagnozy) {
    if (d.linia < 1 || d.linia > state.doc.lines) continue
    const linia = state.doc.line(d.linia)
    const od = Math.min(linia.from + Math.max(0, d.kolumna - 1), linia.to)
    // Podkreślamy od miejsca błędu do końca słowa (albo jeden znak).
    const reszta = state.sliceDoc(od, linia.to)
    const slowo = reszta.match(/^\w+/)?.[0].length ?? 1
    wynik.push({
      from: od,
      to: Math.min(linia.to, od + slowo),
      severity: d.rodzaj === "blad" ? "error" : "warning",
      message: d.podpowiedz ?? d.komunikat,
    })
  }
  return wynik
}

/**
 * Edytor kodu C++ (CodeMirror 6): numery linii, podświetlanie składni,
 * Tab wcina, Ctrl+Enter uruchamia program.
 */
export const EdytorKodu = React.forwardRef<
  EdytorKoduRef,
  {
    kod: string
    onZmiana?: (kod: string) => void
    onUruchom?: () => void
    tylkoDoOdczytu?: boolean
    diagnozy?: Diagnoza[]
    etykieta?: string
    className?: string
  }
>(function EdytorKodu(
  {
    kod,
    onZmiana,
    onUruchom,
    tylkoDoOdczytu = false,
    diagnozy,
    etykieta,
    className,
  },
  ref
) {
  const kontener = React.useRef<HTMLDivElement>(null)
  const widok = React.useRef<EditorView | null>(null)
  const odczyt = React.useRef(new Compartment())
  // Najnowsze funkcje zwrotne bez przebudowy edytora.
  const zwrotne = React.useRef({ onZmiana, onUruchom })
  React.useEffect(() => {
    zwrotne.current = { onZmiana, onUruchom }
  })

  // Edytor tworzymy raz; późniejsze zmiany `kod` z zewnątrz idą przez ref.ustawKod.
  const poczatkowy = React.useRef(kod)
  React.useEffect(() => {
    if (!kontener.current) return
    const rozszerzenia: Extension[] = [
      lineNumbers(),
      highlightActiveLineGutter(),
      history(),
      drawSelection(),
      indentOnInput(),
      bracketMatching(),
      highlightActiveLine(),
      indentUnit.of("    "),
      EditorState.tabSize.of(4),
      cpp(),
      syntaxHighlighting(podswietlanie),
      lintGutter(),
      motyw,
      keymap.of([
        {
          key: "Mod-Enter",
          run: () => {
            zwrotne.current.onUruchom?.()
            return true
          },
        },
        indentWithTab,
        ...defaultKeymap,
        ...historyKeymap,
      ]),
      EditorView.updateListener.of((u) => {
        if (u.docChanged) zwrotne.current.onZmiana?.(u.state.doc.toString())
      }),
      EditorView.contentAttributes.of({
        "aria-label": etykieta ?? "Kod programu w C++",
        spellcheck: "false",
        autocorrect: "off",
        autocapitalize: "off",
      }),
      odczyt.current.of([
        EditorState.readOnly.of(tylkoDoOdczytu),
        EditorView.editable.of(!tylkoDoOdczytu),
      ]),
    ]
    const v = new EditorView({
      parent: kontener.current,
      state: EditorState.create({
        doc: poczatkowy.current,
        extensions: rozszerzenia,
      }),
    })
    widok.current = v
    return () => {
      v.destroy()
      widok.current = null
    }
    // Etykieta jest stała dla danego edytora.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  React.useEffect(() => {
    widok.current?.dispatch({
      effects: odczyt.current.reconfigure([
        EditorState.readOnly.of(tylkoDoOdczytu),
        EditorView.editable.of(!tylkoDoOdczytu),
      ]),
    })
  }, [tylkoDoOdczytu])

  React.useEffect(() => {
    const v = widok.current
    if (!v) return
    v.dispatch(setDiagnostics(v.state, naDiagnostyki(v.state, diagnozy ?? [])))
  }, [diagnozy])

  React.useImperativeHandle(ref, () => ({
    ustawKod(nowy) {
      const v = widok.current
      if (!v) return
      v.dispatch({ changes: { from: 0, to: v.state.doc.length, insert: nowy } })
    },
    pokazLinie(n) {
      const v = widok.current
      if (!v || n < 1 || n > v.state.doc.lines) return
      const linia = v.state.doc.line(n)
      v.dispatch({
        selection: { anchor: linia.from, head: linia.to },
        effects: EditorView.scrollIntoView(linia.from, { y: "center" }),
      })
      v.focus()
    },
  }))

  return <div ref={kontener} className={cn("min-w-0", className)} />
})
