import * as React from "react"
import { hydrateRoot } from "react-dom/client"
import { NepaliDateField, type NuiDateField } from "./react"

export function App() {
  const [day, setDay] = React.useState("2026-04-14")
  const [refused] = React.useState("2026-04-14")
  const [bs, setBs] = React.useState("2083/1/1")
  const [ticks, tick] = React.useReducer((n: number) => n + 1, 0)
  const [log, setLog] = React.useState<string[]>([])
  const ref = React.useRef<NuiDateField>(null)
  return (
    <form id="form" onSubmit={(e) => { e.preventDefault(); (window as unknown as { sent: unknown }).sent = Object.fromEntries(new FormData(e.currentTarget)) }}>
      <label htmlFor="a">Born</label>
      <NepaliDateField id="a" ref={ref} name="a" value={day} required className="wide" style={{ margin: 3 }}
        onValueChange={(v) => { setDay(v); setLog((l) => [...l, v]) }} onBlur={() => setLog((l) => [...l, "blur"])} />
      <NepaliDateField id="b" name="b" value={refused} onValueChange={() => {}} />
      <NepaliDateField id="c" name="c" defaultValue="2083-01-05" valueCalendar="bs" min="2083-01-01" max="2083-02-01" locale="ne" />
      <NepaliDateField id="d" name="d" value={bs} valueCalendar="bs" onValueChange={setBs} disabled={ticks === 1} required={false} />
      <output id="day">{day}</output><output id="log" style={{ position: "fixed", bottom: 0 }}>{log.join(",")}</output>
      <button type="button" id="tick" onClick={tick}>{ticks}</button>
      <button type="button" id="other" onClick={() => setDay("2026-05-01")}>other</button>
      <button type="button" id="focus" onClick={() => ref.current!.focus()}>focus</button>
      <button id="send">Send</button><button type="reset" id="reset">Reset</button>
    </form>
  )
}
if (typeof document !== "undefined") hydrateRoot(document.getElementById("root")!, <React.StrictMode><App /></React.StrictMode>, { onRecoverableError: (e) => console.error("hydration", e) })
