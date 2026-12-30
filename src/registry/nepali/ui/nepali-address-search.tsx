"use client"

import * as React from "react"
import { cn } from "cn"
import { SearchIcon } from "lucide-react"

import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
import {
  formatShortAddress,
  formatWard,
  type NepaliAddress,
  type NepaliLocale,
} from "@/registry/nepali/lib/nepali-address"
import { searchAddress } from "@/registry/nepali/lib/nepali-address-search"
import { useFormReset } from "@/registry/nepali/lib/use-form-reset"

const TEXT = {
  en: {
    label: "Search for a place",
    placeholder: {
      ward: "e.g. Birtamod 5",
      municipality: "e.g. Birtamod",
      district: "e.g. Jhapa",
    },
    empty: "No place found. Try another spelling, or choose below.",
    count: (n: number) => `${n} ${n === 1 ? "place" : "places"} found`,
  },
  ne: {
    label: "ठाउँ खोज्नुहोस्",
    placeholder: {
      ward: "जस्तै बिर्तामोड ५",
      municipality: "जस्तै बिर्तामोड",
      district: "जस्तै झापा",
    },
    empty: "ठाउँ भेटिएन। अर्को हिज्जे प्रयास गर्नुहोस्, वा तल छान्नुहोस्।",
    count: (n: number) => `${formatWard(n, "ne")} ठाउँ भेटियो`,
  },
}

/**
 * Text field that finds a local level by name and gives its whole address. It
 * shows the place that is chosen, "Pokhara-6", until another one is typed.
 */
export function NepaliAddressSearch({
  value,
  onSelect,
  smallest = "ward",
  locale = "en",
  disabled,
  className,
}: {
  /** The address that is chosen, here or in other fields. */
  value?: NepaliAddress | null
  /** Called with the place that was found, and with {} when it is taken out. */
  onSelect: (address: NepaliAddress) => void
  smallest?: "district" | "municipality" | "ward"
  locale?: NepaliLocale
  disabled?: boolean
  className?: string
}) {
  const id = React.useId()
  const text = TEXT[locale]
  const { district, municipality, ward } = value ?? {}
  const chosen = formatShortAddress(
    smallest === "district"
      ? { district }
      : { municipality, ward: smallest === "ward" ? ward : undefined },
    locale
  )

  // Text as typed, for as long as the address stays the one it was typed over.
  const place = [value?.province, district, municipality, ward].join()
  const [draft, setDraft] = React.useState<{ text: string; place: string }>()
  const typed = draft?.place === place ? draft.text : undefined
  const query = typed ?? ""
  const [open, setOpen] = React.useState(false)
  const [active, setActive] = React.useState(0)
  const matches = React.useMemo(
    () => searchAddress(query, { smallest }),
    [query, smallest]
  )
  const asked = open && query.trim() !== ""
  const listed = asked && matches.length > 0

  const inputRef = React.useRef<HTMLInputElement>(null)
  useFormReset(inputRef, () => {
    setDraft(undefined)
    setOpen(false)
  })
  /** Whether the press now going on is the one that enters the field. */
  const entering = React.useRef(false)

  /** Half a name does not replace the chosen place, but an empty field does. */
  function finishTyping() {
    setOpen(false)
    if (typed === undefined || (!chosen && typed.trim())) return
    setDraft(undefined)
    if (chosen && !typed.trim()) onSelect({})
  }

  function choose(index: number) {
    setDraft(undefined)
    setOpen(false)
    onSelect(matches[index].address)
  }

  function handleKeyDown(event: React.KeyboardEvent) {
    // Enter and the arrows belong to an input method while it is composing.
    if (event.nativeEvent.isComposing) return
    if (event.key === "Enter") {
      // The form may be submitted, which does not wait for a blur.
      if (!query.trim()) return finishTyping()
      // Never submits a form half way through a search.
      event.preventDefault()
      if (listed) choose(active)
      else setOpen(true)
    } else if (event.key === "Escape" && asked) {
      // Close the list, and not a dialog around it.
      event.preventDefault()
      event.stopPropagation()
      setOpen(false)
    } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      if (matches.length === 0) return
      event.preventDefault()
      const step = event.key === "ArrowDown" ? 1 : -1
      if (open) setActive((active + step + matches.length) % matches.length)
      setOpen(true)
    }
  }

  return (
    <div
      data-slot="address-search"
      lang={locale}
      className={cn("relative", className)}
    >
      <InputGroup>
        <InputGroupAddon>
          <SearchIcon aria-hidden />
        </InputGroupAddon>
        <InputGroupInput
          ref={inputRef}
          role="combobox"
          aria-label={text.label}
          aria-autocomplete="list"
          aria-expanded={listed}
          aria-controls={listed ? `${id}-list` : undefined}
          aria-activedescendant={listed ? `${id}-${active}` : undefined}
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="search"
          placeholder={text.placeholder[smallest]}
          disabled={disabled}
          value={typed ?? chosen}
          onChange={(event) => {
            setDraft({ text: event.target.value, place })
            setActive(0)
            setOpen(true)
          }}
          onKeyDown={handleKeyDown}
          onBlur={finishTyping}
          // Selects the chosen place, so that typing replaces it.
          onMouseDown={(event) => {
            entering.current = document.activeElement !== event.currentTarget
          }}
          onClick={(event) => {
            if (entering.current && typed === undefined)
              event.currentTarget.select()
            entering.current = false
          }}
        />
      </InputGroup>
      <p role="status" className="sr-only">
        {listed && text.count(matches.length)}
      </p>
      {asked && (
        <div className="absolute inset-x-0 top-full z-50 mt-1 max-h-72 overflow-y-auto rounded-md border bg-popover p-1 text-sm text-popover-foreground shadow-md">
          {listed ? (
            <ul id={`${id}-list`} role="listbox" aria-label={text.label}>
              {matches.map(({ address, name, within }, index) => (
                <li
                  key={address.municipality ?? address.district}
                  ref={
                    index === active
                      ? (item) => item?.scrollIntoView?.({ block: "nearest" })
                      : undefined
                  }
                  id={`${id}-${index}`}
                  role="option"
                  aria-selected={index === active}
                  // Keep the focus in the field.
                  onMouseDown={(event) => event.preventDefault()}
                  onMouseMove={() => setActive(index)}
                  onClick={() => choose(index)}
                  className="flex cursor-default flex-col rounded-sm px-2 py-1.5 aria-selected:bg-accent aria-selected:text-accent-foreground"
                >
                  <span className="font-medium">
                    {name[locale]}
                    {address.ward && `-${formatWard(address.ward, locale)}`}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {within[locale]}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p role="status" className="px-2 py-1.5 text-muted-foreground">
              {text.empty}
            </p>
          )}
        </div>
      )}
    </div>
  )
}
