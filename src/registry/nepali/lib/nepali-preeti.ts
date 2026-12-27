// The keys of the Preeti font. Checked against preeti2unicode and
// nepali-keyboard-layouts (both MIT), and against the font.

const VIRAMA = "्"

/** What Preeti draws for each character. "l", "m" and "{" are handled below. */
const KEYS: Record<string, string> = {
  a: "ब", b: "द", c: "अ", d: "म", e: "भ", f: "ा", g: "न", h: "ज", i: "ष्",
  j: "व", k: "प", n: "ल", o: "य", p: "उ", q: "त्र", r: "च", s: "क", t: "त",
  u: "ग", v: "ख", w: "ध", x: "ह", y: "थ", z: "श",
  A: "ब्", B: "द्य", C: "ऋ", D: "म्", E: "भ्", F: "ँ", G: "न्", H: "ज्", I: "क्ष्",
  J: "व्", K: "प्", L: "ी", M: "ः", N: "ल्", O: "इ", P: "ए", Q: "त्त", R: "च्",
  S: "क्", T: "त्", U: "ग्", V: "ख्", W: "ध्", X: "ह्", Y: "थ्", Z: "श्",
  0: "ण्", 1: "ज्ञ", 2: "द्द", 3: "घ", 4: "द्ध", 5: "छ", 6: "ट", 7: "ठ", 8: "ड", 9: "ढ",
  ")": "०", "!": "१", "@": "२", "#": "३", $: "४",
  "%": "५", "^": "६", "&": "७", "*": "८", "(": "९",
  "[": "ृ", "]": "े", "}": "ै", "\\": VIRAMA, "|": "्र", ";": "स", ":": "स्",
  "'": "ु", '"': "ू", ".": "।", "/": "र", "<": "?", ">": "श्र", "?": "रु",
  "=": ".", "+": "ं", "-": "(", _: ")", "`": "ञ", "~": "ञ्",
  // Those without a key of their own, typed with Alt and a number.
  "¡": "ज्ञ्", "¢": "द्घ", "£": "घ्", "¤": "झ्", "¥": "र्\u200d", "§": "ट्ट",
  "©": "र", "ª": "ङ", "«": "्र", "°": "ङ्ढ", "±": "+", "´": "झ", "¶": "ठ्ठ", "¿": "रू",
  "Å": "हृ", "Æ": "”", "Ë": "ङ्ग", "Ì": "न्न", "Í": "ङ्क", "Î": "ङ्ख", "Ö": "=",
  "Ø": "्य", "Ù": ";", "Ú": "’", "Û": "!", "Ü": "%", "Ý": "ट्ठ", "ß": "द्म", "å": "द्व",
  "æ": "“", "ç": "ॐ", "÷": "/", "ˆ": "फ्", "˜": "ऽ", "‘": "ॅ", "„": "ध्र", "•": "ड्ड",
  "…": "‘", "‰": "झ्", "‹": "ङ्घ", "›": "द्र", "–": "-", "Þ": "़",
}

/** Letters that are drawn as another letter and the hook of "m". */
const HOOKED: Record<string, string> = {
  प: "फ", भ: "झ", उ: "ऊ", त्र: "क्र", त्त: "क्त",
}

/** Letters in Preeti that are drawn with the loop of "{", as ई is. */
const REPH = "\ue000"
const SHORT_I = "\ue001"
const HOOK = "\ue002"

const LETTER = "[क-ह]़?"
/** Letters joined to one: स्त्र. May hold a joiner, as गर्‍यो does. */
const CLUSTER = `(?:${LETTER}${VIRAMA}[\\u200c\\u200d]?)*${LETTER}`
const SIGN = "[ा-ौ]"

const HOOK_BEFORE = new RegExp(
  `(त्र|त्त|प|भ|उ)(्र)?((?:${SIGN}|[ँंः])*)${HOOK}`,
  "g"
)
const I_BEFORE = new RegExp(`${SHORT_I}([ँं]?)(${CLUSTER})`, "g")
const REPH_AFTER = new RegExp(
  `(${CLUSTER})((?:${SIGN}|[ँंः])*)${REPH}`,
  "g"
)

/**
 * Turns text typed in the Preeti font into Unicode: "g]kfn" is नेपाल. Only for
 * text that is in Preeti as a whole, as English in between becomes nonsense.
 */
export function preetiToUnicode(text: string): string {
  return (
    [...text]
      .map((key) =>
        key === "l"
          ? SHORT_I
          : key === "m"
            ? HOOK
            : key === "{"
              ? REPH
              : (KEYS[key] ?? key)
      )
      .join("")
      // Half a letter and the bar of "f" make a whole one: "0f" is ण. The
      // short i may have been typed between them.
      .replace(new RegExp(`${VIRAMA}ा`, "g"), "")
      .replace(
        HOOK_BEFORE,
        (_, letter, ra = "", signs) => HOOKED[letter] + ra + signs
      )
      .replaceAll(HOOK, "")
      .replaceAll(`इ${REPH}`, "ई")
      // Drawn before its letters, but written after them: "lg" is नि.
      .replace(I_BEFORE, "$2ि$1")
      .replaceAll(SHORT_I, "ि")
      // Drawn after the letters that it is spoken before: "ug{" is गर्न.
      .replace(REPH_AFTER, `र${VIRAMA}$1$2`)
      .replaceAll(REPH, `र${VIRAMA}`)
      // In any order in Preeti, where it looks the same.
      .replace(/([ँंः]+)([ा-ौ]+)/g, "$2$1")
      .replace(/([ुूृ])([ािीेैोौ]+)/g, "$2$1")
      .replace(/([ा-ौँंः])\1+/g, "$1")
      .replace(/ेा|ाे/g, "ो")
      .replace(/ैा|ाै/g, "ौ")
      .replace(/ाॅ|ॅा/g, "ॉ")
      .replace(/अॉ/g, "ऑ")
      .replace(/अो/g, "ओ")
      .replace(/अौ/g, "औ")
      .replace(/अा/g, "आ")
      .replace(/एे/g, "ऐ")
      // A colon, if it isn't after a letter.
      .replace(/(^|[^\u0900-\u097f])ः/g, "$1:")
      .normalize("NFC")
  )
}

/** The keys of each letter, for the other way around. */
const TYPED = new Map<string, string>([
  // Where two keys draw the same, the first is the one that people type.
  ...Object.entries(KEYS)
    .map(([key, letter]): [string, string] => [letter, key])
    .reverse(),
  ["आ", "cf"], ["ई", "O{"], ["ऊ", "pm"], ["ऐ", "P]"], ["ऑ", "cf‘"],
  ["ओ", "cf]"], ["औ", "cf}"], ["ि", "l"], ["ो", "f]"], ["ौ", "f}"],
  ["ॉ", "f‘"], ["क्र", "qm"], ["क्त", "Qm"], ["क्ष", "If"], ["ण", "0f"],
  ["ष", "if"], ["फ", "km"], ["झ", "em"], ["झ्", "‰"], ["॥", ".."],
  [":", "M"], ["–", "—"], ["…", "==="], ["\u200c", ""], ["\u200d", ""],
])

/** Letters that have a key together, the longest first. */
const JOINED = [...TYPED.keys()]
  .filter((letters) => /^[क-ह]्./.test(letters))
  .sort((a, b) => b.length - a.length)

/** Joined letters that stay so before another: द्ध्य, but half a त twice in त्त्य. */
const STAYS_JOINED = /^(?:[टठडढद]|क्ष|ज्ञ|र्\u200d)|र$/

/** Keys of letters without a bar at the end, that others are joined to. */
const ROUND = /[5-9ª§¶Ý•°24ß¢›]Þ?$/

/** The keys of letters joined to one. */
function typeCluster(cluster: string) {
  let keys = ""
  for (let i = 0; i < cluster.length; ) {
    const rest = cluster.slice(i)
    const joined = JOINED.find(
      (letters) =>
        rest.startsWith(letters) &&
        (rest[letters.length] !== VIRAMA || STAYS_JOINED.test(letters))
    )
    if (joined) {
      keys += TYPED.get(joined)
      i += joined.length
    } else if (rest.startsWith("्र")) {
      // Before the hook of फ: "k|m".
      if (keys.endsWith("m")) keys = `${keys.slice(0, -1)}|m`
      else keys += /[5-9§¶Ý•°]Þ?$/.test(keys) ? "«" : "|"
      i += 2
    } else if (rest.startsWith("्य") && ROUND.test(keys)) {
      keys += "Ø"
      i += 2
    } else {
      // Half a letter, unless र is drawn on it or its virama is to be seen.
      const half = /^[क-ह]्(?![र\u200c])/.exec(rest)?.[0]
      const letter = half && TYPED.has(half) ? half : rest[0]
      keys += TYPED.get(letter) ?? letter
      i += letter.length
    }
  }
  return keys
}

const SYLLABLE = new RegExp(
  `(र${VIRAMA}(?=[क-ह]))?(${CLUSTER})(${SIGN}*)`,
  "g"
)

function typeSyllable(cluster: string, signs: string, hasReph: boolean) {
  let keys = typeCluster(cluster)
  let after = signs.replaceAll("ि", "")
  const isShortI = after !== signs

  // रु, रू and हृ have a key of their own.
  const own = TYPED.get(cluster.slice(-1) + after[0])
  if (own && /[/x]$/.test(keys)) {
    keys = keys.slice(0, -1) + own
    after = after.slice(1)
  }
  // Below the letter, and so before its hook: "k'm" is फु.
  if (keys.endsWith("m") && /^[ुूृ]/.test(after)) {
    keys = `${keys.slice(0, -1)}${TYPED.get(after[0])}m`
    after = after.slice(1)
  }
  return (
    (isShortI ? "l" : "") +
    keys +
    [...after].map((sign) => TYPED.get(sign) ?? sign).join("") +
    (hasReph ? "{" : "")
  )
}

/** Straight quotes become curly and numbers Nepali, as Preeti has no others. */
function prepare(text: string) {
  return text
    .replace(/(^|[\s([{“‘])"/g, "$1“")
    .replace(/(^|[\s([{“‘])'/g, "$1‘")
    .replaceAll('"', "”")
    .replaceAll("'", "’")
    .replace(/[0-9]/g, (digit) => "०१२३४५६७८९"[Number(digit)])
}

/**
 * Turns Unicode into the keys of the Preeti font: नेपाल is "g]kfn". Show the
 * result in that font. English words are left as they are, for another font.
 */
export function unicodeToPreeti(text: string): string {
  return text
    .split(/([!-~]*[A-Za-z][!-~]*)/)
    .map((part, i) => {
      if (i % 2) return part
      const nepali = prepare(part).replace(/[\u0900-\u097f]+/g, (letters) =>
        letters.normalize("NFD")
      )
      let keys = ""
      let end = 0
      const typeOthers = (others: string) =>
        [...others].map((other) => TYPED.get(other) ?? other).join("")
      for (const match of nepali.matchAll(SYLLABLE)) {
        const [all, reph, cluster, signs] = match
        keys += typeOthers(nepali.slice(end, match.index))
        keys += typeSyllable(cluster, signs, Boolean(reph))
        end = match.index + all.length
      }
      return keys + typeOthers(nepali.slice(end))
    })
    .join("")
}
