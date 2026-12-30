/**
 * Undoes a keystroke that a field refuses: the old text comes back, with the
 * same part of it selected as before, so that the next key still replaces it.
 * Returns whether that part was the whole text.
 */
export function putBack(input: HTMLInputElement, old: string): boolean {
  const typed = input.value
  const caret = input.selectionStart ?? typed.length
  // Only what was selected is gone: what stands before and after it is the same.
  const end = Math.max(0, old.length - (typed.length - caret))
  let start = 0
  while (start < Math.min(caret, end) && typed[start] === old[start]) start++
  input.value = old
  input.setSelectionRange(start, end)
  return start === 0 && end === old.length
}

/**
 * Whether text came in at once, and not key by key. Keyboards of phones paste as
 * if it were typed, but more than one character at a time.
 */
export const isPaste = ({ inputType = "", data }: Partial<InputEvent>) =>
  /^insertFrom(Paste|Drop)|^insertReplacementText$/.test(inputType) ||
  (inputType === "insertText" && (data?.length ?? 0) > 1)
