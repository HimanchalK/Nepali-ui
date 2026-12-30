"use client"

import * as React from "react"
import { cn } from "cn"

import { Button } from "@/components/ui/button"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupTextarea,
} from "@/components/ui/input-group"
import {
  convertPreeti,
  looksLikePreeti,
} from "@/registry/nepali/lib/nepali-preeti-detect"
import { useFormReset } from "@/registry/nepali/lib/use-form-reset"

export interface NepaliPreetiInputProps
  extends Omit<
    React.ComponentProps<"textarea">,
    "value" | "defaultValue" | "onChange"
  > {
  /** Controls the text. */
  value?: string | null
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** Language of the buttons and messages: English or Nepali. */
  locale?: "en" | "ne"
}

const TEXT = {
  en: {
    button: "Preeti to Unicode",
    offer: "This looks like Preeti. In Unicode it reads:",
    preview: "Preview in Unicode",
    convert: "Convert",
    keep: "Keep as it is",
    done: "Converted to Unicode.",
    undo: "Undo",
    select: "Select the text in Preeti first.",
    unicode: "The selected text is already in Unicode.",
    long: "Once converted, the text is too long for this field.",
  },
  ne: {
    button: "प्रीतिबाट युनिकोड",
    offer: "यो प्रीतिमा लेखिएको जस्तो छ। युनिकोडमा यस्तो हुन्छ:",
    preview: "युनिकोडमा कस्तो देखिन्छ",
    convert: "बदल्नुहोस्",
    keep: "यस्तै राख्नुहोस्",
    done: "युनिकोडमा बदलियो।",
    undo: "पहिलेजस्तै बनाउनुहोस्",
    select: "पहिले प्रीतिमा लेखिएको अंश छान्नुहोस्।",
    unicode: "छानिएको अंश युनिकोडमै छ।",
    long: "बदलेपछि यो अंश यहाँ अटाउँदैन।",
  },
}

/** A piece of the text that can be converted, or that was. */
interface Piece {
  /** What is in the field now, and what would take its place. */
  text: string
  other: string
  isConverted: boolean
  /** Where it is, counted from the start and from the end of the field. */
  start: number
  fromEnd: number
}

/**
 * The piece in a text that was edited before or after it. Null once the piece
 * itself is different.
 */
function follow(piece: Piece | null, text: string): Piece | null {
  if (!piece) return null
  const { length } = piece.text
  const start = [piece.start, text.length - piece.fromEnd - length].find(
    (start) => start >= 0 && text.startsWith(piece.text, start)
  )
  if (start === undefined) return null
  return { ...piece, start, fromEnd: text.length - start - length }
}

/**
 * Replaces part of the text as if it were typed, so that Ctrl+Z still works and
 * React hears about it.
 */
function replaceText(
  field: HTMLTextAreaElement,
  start: number,
  end: number,
  text: string
) {
  field.focus()
  field.setSelectionRange(start, end)
  // Deprecated, but nothing else keeps the undo history.
  if (document.execCommand?.("insertText", false, text)) return
  field.setRangeText(text, start, end, "end")
  field.dispatchEvent(new Event("input", { bubbles: true }))
  // React writes the value again, which moves the caret to the end.
  const caret = start + text.length
  queueMicrotask(() => field.setSelectionRange(caret, caret))
}

/** Keeps the focus, the selection and a phone's keyboard where they are. */
const keepFocus = (event: React.MouseEvent) => event.preventDefault()

/**
 * Text area for people who still have text in the old Preeti font. Pasted text
 * that looks like Preeti can be turned into Unicode, after a look at the result.
 * Nothing is converted by itself.
 */
export function NepaliPreetiInput(props: NepaliPreetiInputProps) {
  const {
    ref,
    value,
    defaultValue = "",
    onValueChange,
    locale = "en",
    className,
    disabled,
    readOnly,
    onPaste,
    ...fieldProps
  } = props
  const fieldRef = React.useRef<HTMLTextAreaElement>(null)
  React.useImperativeHandle(ref, () => fieldRef.current!)
  /** Where the caret was before a paste. */
  const pastedAt = React.useRef(0)
  const [internal, setInternal] = React.useState(defaultValue)
  const text = ("value" in props ? value : internal) ?? ""
  const [stored, setPiece] = React.useState<Piece | null>(null)
  const [problem, setProblem] = React.useState<
    "select" | "unicode" | "long" | null
  >(null)
  const isLocked = disabled || readOnly
  const piece = isLocked ? null : follow(stored, text)
  const labels = TEXT[locale]
  useFormReset(fieldRef, () => {
    setInternal(defaultValue)
    setPiece(null)
    setProblem(null)
  })

  function handleChange(event: React.ChangeEvent<HTMLTextAreaElement>) {
    const field = event.currentTarget
    const { inputType } = event.nativeEvent as InputEvent
    const start = pastedAt.current
    const pasted =
      inputType === "insertFromPaste"
        ? field.value.slice(start, field.selectionEnd)
        : ""
    setInternal(field.value)
    onValueChange?.(field.value)
    setProblem(null)
    setPiece(
      looksLikePreeti(pasted)
        ? {
            text: pasted,
            other: convertPreeti(pasted, { keepEnglish: true }),
            isConverted: false,
            start,
            fromEnd: field.value.length - start - pasted.length,
          }
        : follow(stored, field.value)
    )
  }

  /** Swaps a piece for its other form, unless that doesn't fit. */
  function swap({ text: from, other, start, fromEnd, isConverted }: Piece) {
    const field = fieldRef.current!
    const { maxLength = -1 } = fieldProps
    if (maxLength >= 0 && start + other.length + fromEnd > maxLength) {
      setProblem("long")
      return
    }
    replaceText(field, start, start + from.length, other)
    setPiece(
      isConverted
        ? null
        : { text: other, other: from, isConverted: true, start, fromEnd }
    )
  }

  function convertSelection() {
    const field = fieldRef.current!
    // Without a selection it is all of the text, as selecting is hard on a phone.
    const isAll = !text.slice(field.selectionStart, field.selectionEnd).trim()
    const [start, end] = isAll
      ? [0, text.length]
      : [field.selectionStart, field.selectionEnd]
    const selected = text.slice(start, end)
    const isUnicode = /[\u0900-\u097f]/.test(selected)
    if (!selected.trim() || (isAll && isUnicode)) return setProblem("select")
    if (isUnicode) return setProblem("unicode")
    setProblem(null)
    // Lines of English stay, unless there is nothing else.
    const careful = convertPreeti(selected, { keepEnglish: isAll })
    swap({
      text: selected,
      other: careful === selected ? convertPreeti(selected) : careful,
      isConverted: false,
      start,
      fromEnd: text.length - end,
    })
  }

  const message = problem ?? (piece && (piece.isConverted ? "done" : "offer"))
  const action = "pointer-coarse:h-11"
  return (
    <div data-slot="nepali-preeti-input" className="w-full min-w-0">
      <InputGroup className={className}>
        <InputGroupTextarea
          lang="ne"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          {...fieldProps}
          ref={fieldRef}
          disabled={disabled}
          readOnly={readOnly}
          value={text}
          onPaste={(event) => {
            onPaste?.(event)
            pastedAt.current = event.currentTarget.selectionStart
          }}
          onChange={handleChange}
        />
        <InputGroupAddon align="block-end">
          <InputGroupButton
            lang={locale}
            disabled={isLocked}
            onMouseDown={keepFocus}
            onClick={convertSelection}
            className={cn(action, "ml-auto")}
          >
            {labels.button}
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
      <div
        data-slot="nepali-preeti-offer"
        lang={locale}
        className={cn(
          "text-sm",
          message && "mt-2",
          piece &&
            "flex animate-in flex-wrap items-center gap-2 rounded-md border bg-card p-3 text-card-foreground duration-150 ease-out fade-in-0 motion-reduce:animate-none"
        )}
      >
        {/* Always there, as a new one would not be read out. */}
        <p role="status" className="min-w-0 flex-1 basis-40 text-muted-foreground">
          {message && !isLocked && labels[message]}
        </p>
        {piece && !piece.isConverted && (
          <div
            role="group"
            aria-label={labels.preview}
            lang="ne"
            // Reached with the Tab key, to scroll it.
            tabIndex={0}
            className="max-h-40 w-full overflow-y-auto rounded-sm text-base leading-relaxed break-words whitespace-pre-wrap outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
          >
            {piece.other}
          </div>
        )}
        {piece && (
          <Button
            type="button"
            size="sm"
            variant={piece.isConverted ? "outline" : "default"}
            onMouseDown={keepFocus}
            onClick={() => swap(piece)}
            className={action}
          >
            {piece.isConverted ? labels.undo : labels.convert}
          </Button>
        )}
        {piece && !piece.isConverted && (
          <Button
            type="button"
            size="sm"
            variant="ghost"
            onMouseDown={keepFocus}
            onClick={() => {
              setPiece(null)
              setProblem(null)
              fieldRef.current?.focus()
            }}
            className={action}
          >
            {labels.keep}
          </Button>
        )}
      </div>
    </div>
  )
}
