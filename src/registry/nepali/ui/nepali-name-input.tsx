"use client"

import * as React from "react"
import { cn } from "cn"

import { Input } from "@/components/ui/input"
import {
  createWordList,
  followText,
  suggestWords,
} from "@/registry/nepali/lib/nepali-text"
import { useFormReset } from "@/registry/nepali/lib/use-form-reset"
import { NepaliTextInput } from "@/registry/nepali/ui/nepali-text-input"

/** One name in both scripts. */
export interface NepaliName {
  en: string
  ne: string
}

export interface NepaliNameInputProps {
  /** Controls both fields. */
  value?: NepaliName | null
  defaultValue?: NepaliName
  onValueChange?: (value: NepaliName) => void
  /** Name in a form, which receives the two as `name-en` and `name-ne`. */
  name?: string
  /** Labels of the two fields. */
  labels?: { en: string; ne: string }
  /** Example names, shown while the fields are empty. */
  placeholders?: { en?: string; ne?: string }
  /**
   * More names to know, written in Nepali. Keep the array the same between
   * renders.
   */
  words?: readonly string[]
  /** Browser autofill of the English field. Pass "off" for someone else's name. */
  autoComplete?: string
  required?: boolean
  disabled?: boolean
  /** Language of the labels and hints: English or Nepali. */
  locale?: "en" | "ne"
  id?: string
  className?: string
  "aria-label"?: string
  "aria-labelledby"?: string
  "aria-describedby"?: string
  "aria-invalid"?: boolean
}

const TEXT = {
  en: {
    group: "Name",
    labels: { en: "Name in English", ne: "Name in Nepali" },
    choices: "Nepali spellings",
  },
  ne: {
    group: "नाम",
    labels: { en: "नाम (अङ्ग्रेजीमा)", ne: "नाम (नेपालीमा)" },
    choices: "नेपाली हिज्जे",
  },
}

const EMPTY: NepaliName = { en: "", ne: "" }

const split = (text: string) => text.split(/\s+/).filter(Boolean)

/** One stretch of typing in the English name, in one place. */
interface Edit {
  /** The names before it. */
  from: NepaliName
  /** The names after its latest letter. */
  last: NepaliName
  /** How many letters before and after the place are as they were. */
  start: number
  rest: number
}

/**
 * Goes on with an edit, or starts one. The caret stands after what was typed,
 * which tells the two words of "Ram Ram" apart. Reading from the start of the
 * edit keeps a word that was only for a moment part of another, as when "Sita "
 * is typed before it.
 */
function followEdit(
  edit: Edit | null,
  pair: NepaliName,
  en: string,
  caret: number,
  words?: ReturnType<typeof createWordList>
): Edit {
  let rest = pair.en.endsWith(en.slice(caret)) ? en.length - caret : 0
  const most = Math.min(pair.en.length, en.length) - rest
  let start = 0
  while (start < most && pair.en[start] === en[start]) start++

  let from = pair
  if (
    edit &&
    edit.last.en === pair.en &&
    edit.last.ne === pair.ne &&
    start <= pair.en.length - edit.rest &&
    pair.en.length - rest >= edit.start &&
    // Names that didn't match may do so again, but not in the middle of a word:
    // it would be written over one that has been there.
    (split(edit.from.en).length === split(edit.from.ne).length ||
      /\S$/.test(pair.en.slice(0, start)))
  ) {
    from = edit.from
    start = Math.min(start, edit.start)
    rest = Math.min(rest, edit.rest)
  }

  // Whole words after the place stay as they are.
  const cut = (text: string, at: number) => text.slice(0, text.length - at)
  let after = rest
  while (
    after > 0 &&
    /\S/.test(en[en.length - after]) &&
    (/\S$/.test(cut(from.en, after)) || /\S$/.test(cut(en, after)))
  )
    after--
  const nepali = split(from.ne)
  const count = split(en.slice(en.length - after)).length
  const ne =
    nepali.length !== split(from.en).length
      ? followText(from.ne, from.en, en, { words })
      : [
          followText(
            nepali.slice(0, nepali.length - count).join(" "),
            cut(from.en, after),
            cut(en, after),
            { words }
          ),
          ...nepali.slice(nepali.length - count),
        ]
          .filter(Boolean)
          .join(" ")
  return { from, last: { en, ne }, start, rest }
}

/**
 * A name in English and in Nepali, as on a national ID. Type "Sita Shrestha" and
 * सीता श्रेष्ठ is written beside it. The arrow keys choose another spelling of the
 * word being typed, and words corrected in the Nepali field stay corrected.
 */
export function NepaliNameInput(props: NepaliNameInputProps) {
  const {
    value,
    defaultValue = EMPTY,
    onValueChange,
    name,
    locale = "en",
    labels = TEXT[locale].labels,
    placeholders,
    words,
    autoComplete = "name",
    required,
    disabled,
    id,
    className,
    "aria-label": ariaLabel,
    "aria-labelledby": ariaLabelledby,
    "aria-describedby": ariaDescribedby,
    "aria-invalid": ariaInvalid,
  } = props
  const fieldId = React.useId()
  const listId = `${fieldId}-list`
  const inputRef = React.useRef<HTMLInputElement>(null)
  const [internal, setInternal] = React.useState(defaultValue)
  const pair = ("value" in props ? value : internal) ?? EMPTY
  /** Which word of the English name is being typed, or -1. */
  const [typing, setTyping] = React.useState(-1)
  const edit = React.useRef<Edit | null>(null)
  useFormReset(inputRef, () => {
    setInternal(defaultValue)
    setTyping(-1)
  })

  const wordList = React.useMemo(
    () => (words ? createWordList(words) : undefined),
    [words]
  )

  // Only while the names match word for word is it clear which word to change.
  const english = split(pair.en)
  const nepali = split(pair.ne)
  const word = english.length === nepali.length ? english[typing] : undefined
  const choices =
    word && /^[A-Za-z~\\]+$/.test(word)
      ? suggestWords(word.toLowerCase(), { words: wordList })
      : []
  const listed = choices.length > 1
  const active = choices.indexOf(nepali[typing])

  function change(next: NepaliName) {
    setInternal(next)
    onValueChange?.(next)
  }

  function choose(choice: string) {
    change({
      en: pair.en,
      ne: nepali.map((word, i) => (i === typing ? choice : word)).join(" "),
    })
  }

  function handleKeyDown(event: React.KeyboardEvent) {
    if (!listed || event.nativeEvent.isComposing) return
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault()
      const step = event.key === "ArrowDown" ? 1 : -1
      const from = active < 0 && step < 0 ? 0 : active
      choose(choices[(from + step + choices.length) % choices.length])
    } else if (event.key === "Escape") {
      // Close the list, and not a dialog around it.
      event.preventDefault()
      event.stopPropagation()
      setTyping(-1)
    }
  }

  const label = "text-sm leading-none font-medium"
  return (
    <div
      id={id}
      lang={locale}
      role="group"
      aria-label={
        ariaLabelledby ? undefined : (ariaLabel ?? TEXT[locale].group)
      }
      aria-labelledby={ariaLabelledby}
      aria-describedby={ariaDescribedby}
      data-slot="nepali-name-input"
      className={cn("grid w-full gap-4 sm:grid-cols-2", className)}
    >
      <div className="flex min-w-0 flex-col gap-2">
        <label htmlFor={`${fieldId}-en`} className={label}>
          {labels.en}
        </label>
        <Input
          ref={inputRef}
          id={`${fieldId}-en`}
          name={name && `${name}-en`}
          lang="en"
          autoComplete={autoComplete}
          autoCapitalize="words"
          autoCorrect="off"
          spellCheck={false}
          placeholder={placeholders?.en}
          required={required}
          disabled={disabled}
          aria-invalid={ariaInvalid}
          aria-autocomplete="list"
          aria-controls={listed ? listId : undefined}
          aria-activedescendant={
            listed && active >= 0 ? `${listId}-${active}` : undefined
          }
          value={pair.en}
          onChange={(event) => {
            const { value: en, selectionStart } = event.currentTarget
            const caret = selectionStart ?? en.length
            edit.current = followEdit(edit.current, pair, en, caret, wordList)
            change(edit.current.last)
            const before = en.slice(0, caret)
            setTyping(/\S$/.test(before) ? split(before).length - 1 : -1)
          }}
          onKeyDown={handleKeyDown}
          onBlur={() => setTyping(-1)}
        />
      </div>
      <div className="flex min-w-0 flex-col gap-2">
        <label htmlFor={`${fieldId}-ne`} className={label}>
          {labels.ne}
        </label>
        <div className="relative">
          <NepaliTextInput
            id={`${fieldId}-ne`}
            name={name && `${name}-ne`}
            locale={locale}
            words={words}
            placeholder={placeholders?.ne}
            required={required}
            disabled={disabled}
            aria-invalid={ariaInvalid}
            value={pair.ne}
            onValueChange={(ne) => change({ en: pair.en, ne })}
          />
          {listed && (
            <ul
              id={listId}
              role="listbox"
              aria-label={TEXT[locale].choices}
              lang="ne"
              className="absolute top-full left-0 z-50 mt-1 flex max-w-full flex-wrap gap-0.5 rounded-md border bg-popover p-1 text-popover-foreground shadow-md"
            >
              {choices.map((choice, i) => (
                <li
                  key={choice}
                  id={`${listId}-${i}`}
                  role="option"
                  aria-selected={i === active}
                  // Keep the focus, and a phone's keyboard, where it is.
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => choose(choice)}
                  className="flex min-h-9 cursor-default items-center rounded-sm px-2.5 hover:bg-accent/60 aria-selected:bg-accent aria-selected:font-medium aria-selected:text-accent-foreground"
                >
                  {choice}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}
