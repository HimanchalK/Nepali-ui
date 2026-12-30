import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react"

import { SelfFillingForm } from "@/components/home/self-filling-form"
import { Search } from "@/components/site/search"
import { InstallCommand } from "@/components/site/install-command"
import { DocsSidebar } from "@/components/docs/docs-sidebar"
import { ExampleTabs } from "@/components/docs/example-tabs"
import { Fold } from "@/components/docs/fold"
import { TagCode } from "@/components/docs/tag-code"
import { SetupPicker, SetupTabs } from "@/components/site/setup"
import { SidebarProvider } from "@/components/ui/sidebar"
import { setSetup } from "@/lib/setup"
import { SETUP_KEY, SETUP_SCRIPT } from "@/lib/setup-script"
import { setLanguage } from "@/lib/language"

const push = jest.fn()
let path = "/"
jest.mock("next/navigation", () => ({
  useRouter: () => ({ push }),
  usePathname: () => path,
}))

let reduced = false
beforeAll(() => {
  window.matchMedia = ((query: string) => ({
    matches: reduced && query.includes("reduce"),
    addEventListener() {},
    removeEventListener() {},
  })) as never
  Element.prototype.scrollIntoView = () => {}
  Element.prototype.scrollTo = () => {}
})
beforeEach(() => {
  reduced = false
  push.mockClear()
})

describe("search", () => {
  const open = async () => {
    render(<Search />)
    fireEvent.keyDown(document.body, { key: "k", ctrlKey: true })
    const field = await screen.findByRole("combobox")
    await act(async () => {}) // the search itself is loaded on demand
    return field
  }
  const chosen = () =>
    screen.getAllByRole("option").find((o) => o.getAttribute("aria-selected") === "true")!

  test("opens with Ctrl K, and the arrows and Enter open a page", async () => {
    const field = await open()
    fireEvent.change(field, { target: { value: "ठेगाना" } })
    expect(chosen()).toHaveTextContent("Address Picker")
    fireEvent.keyDown(field, { key: "ArrowDown" })
    expect(chosen()).toHaveTextContent("Map Picker")
    expect(field).toHaveAttribute("aria-activedescendant", chosen().id)
    fireEvent.keyDown(field, { key: "Enter" })
    expect(push).toHaveBeenCalledWith("/docs/components/map-picker")
    expect(screen.queryByRole("dialog")).toBeNull()
  })

  test("Enter does nothing while a word is being composed", async () => {
    const field = await open()
    fireEvent.keyDown(field, { key: "Enter", isComposing: true })
    expect(push).not.toHaveBeenCalled()
  })

  test("says so when nothing is found", async () => {
    const field = await open()
    fireEvent.change(field, { target: { value: "zzqx" } })
    const dialog = within(screen.getByRole("dialog"))
    expect(dialog.getByText("Nothing matches “zzqx”.")).toBeVisible()
    expect(dialog.getByRole("status")).toHaveTextContent("0 results")
    expect(field).toHaveAttribute("aria-expanded", "false")
  })
})

describe("the form on the home page", () => {
  /** Tells the form whether it can be seen. */
  let see: (isIntersecting: boolean) => void
  // The form loads its calendar and receipt on demand, which fake timers do not wait for.
  beforeAll(
    () =>
      Promise.all([
        import("@/components/home/form-calendar"),
        import("@/components/home/form-receipt"),
      ]),
    30000
  )
  beforeEach(() => {
    document.documentElement.dataset.language = "ne"
    jest.useFakeTimers()
    window.IntersectionObserver = class {
      constructor(callback: (entries: object[]) => void) {
        see = (isIntersecting) => callback([{ isIntersecting }])
      }
      observe() {}
      disconnect() {}
    } as never
  })
  afterEach(() => {
    cleanup()
    jest.useRealTimers()
    delete document.documentElement.dataset.language
  })
  const wait = (ms: number) =>
    act(async () => {
      await jest.advanceTimersByTimeAsync(ms)
    })
  const name = () => screen.getByLabelText("पूरा नाम") as HTMLInputElement
  const button = (label: string) => screen.queryByRole("button", { name: label })
  const receipt = () => document.querySelector("[data-slot=nepali-receipt]")
  const show = async () => {
    render(<SelfFillingForm />)
    await wait(100) // the calendar is loaded on demand
    act(() => see(true))
  }

  test("is filled in through its own fields, and sent", async () => {
    await show()
    expect(name()).toHaveValue("Sita Shrestha")
    await wait(1800)
    expect(name().value.length).toBeLessThan(6)
    expect(button("Stop")).toBeVisible()
    await wait(20000)
    expect(name()).toHaveValue("Sita Shrestha")
    expect(screen.getByLabelText("नेपालीमा")).toHaveValue("सीता श्रेष्ठ")
    expect(document.querySelectorAll("[data-selected] button")).toHaveLength(1)
    expect(screen.getByLabelText("पालिका")).toHaveDisplayValue(
      "पोखरा महानगरपालिका"
    )
    expect(screen.getByLabelText("वडा")).toHaveDisplayValue("६")
    expect(screen.getByLabelText("ठाउँ खोज्नुहोस्")).toHaveValue("पोखरा-६")
    expect(screen.getByLabelText("हुलाक कोड")).toHaveValue("४०५०४")
    expect(screen.getByLabelText("बचत रकम")).toHaveValue("१,५०,०००")
    expect(button("Play Again")).toBeVisible()
    // What was entered comes back on paper, and the form is behind it.
    expect(receipt()).toHaveTextContent("सीता श्रेष्ठ")
    expect(receipt()).toHaveTextContent("पोखरा-६, कास्की")
    expect(receipt()).toHaveTextContent("रु. १,५०,०००")
    expect(receipt()).toHaveTextContent("एक लाख पचास हजार रुपैयाँ मात्र")
    expect(name().closest("[inert]")).not.toBeNull()
    fireEvent.click(button("Try It Yourself")!)
    await wait(20)
    expect(receipt()).toBeNull()
    expect(name()).toHaveValue("Sita Shrestha")
    expect(name()).toHaveFocus()
  }, 30000) // every key is typed, which a busy computer takes its time for

  test("is in English when that is chosen", async () => {
    delete document.documentElement.dataset.language
    await show()
    expect(screen.getByLabelText("Full name")).toHaveValue("Sita Shrestha")
    expect(screen.getByLabelText("Ward")).toHaveDisplayValue("6")
    expect(screen.getByLabelText("Savings")).toHaveValue("1,50,000")
    act(() => setLanguage("ne"))
    await wait(0)
    expect(screen.getByLabelText("बचत रकम")).toHaveValue("१,५०,०००")
  })

  test("waits until it can be seen", async () => {
    render(<SelfFillingForm />)
    await wait(5000)
    expect(button("Stop")).toBeNull()
  })

  test("gives way to whoever touches it, filled in and with no list open", async () => {
    await show()
    await wait(6500) // in the middle of the address
    expect(name().closest("[inert]")).not.toBeNull()
    fireEvent.pointerDown(name())
    await wait(0)
    expect(name().closest("[inert]")).toBeNull()
    expect(screen.getByLabelText("वडा")).toHaveDisplayValue("६")
    expect(screen.getByLabelText("ठाउँ खोज्नुहोस्")).toHaveValue("पोखरा-६")
    expect(screen.queryByRole("listbox")).toBeNull()
    fireEvent.change(name(), { target: { value: "Ram" } })
    await wait(20000)
    expect(name()).toHaveValue("Ram")
  })

  test("gives the form back when it is stopped while the receipt prints", async () => {
    await show()
    for (let i = 0; i < 200 && !receipt(); i++) await wait(100)
    expect(receipt()).not.toBeNull()
    fireEvent.click(button("Stop")!)
    await wait(0)
    expect(receipt()).toBeNull()
    expect(name().closest("[inert]")).toBeNull()
    expect(name()).toHaveValue("Sita Shrestha")
  }, 30000)

  test("finds the place of a postal code, and says what is missing", async () => {
    delete document.documentElement.dataset.language
    render(<SelfFillingForm />)
    await wait(100)
    const code = screen.getByLabelText("Postal code")
    fireEvent.change(code, { target: { value: "30608" } })
    fireEvent.blur(code)
    expect(screen.getByLabelText("Search for a place")).toHaveValue("Kathmandu")
    fireEvent.change(screen.getByLabelText("Savings"), { target: { value: "" } })
    fireEvent.click(button("Send")!)
    expect(screen.getByRole("alert")).toHaveTextContent("Still missing: Ward, Savings")
    expect(screen.getByLabelText("Ward")).toHaveFocus()
    expect(button("Sent")).toBeNull()
    fireEvent.change(screen.getByLabelText("Ward"), { target: { value: "3" } })
    expect(screen.getByRole("alert")).toHaveTextContent(/^Still missing: Savings$/)
    fireEvent.change(screen.getByLabelText("Savings"), { target: { value: "500" } })
    fireEvent.click(button("Send")!)
    expect(screen.getByRole("alert")).toBeEmptyDOMElement()
    await wait(100) // the receipt is loaded on demand
    expect(receipt()).toHaveTextContent("Kathmandu-3, Kathmandu")
    expect(receipt()).toHaveTextContent("Five hundred rupees only")
    expect(button("Back to the Form")).toHaveFocus()
    // Another film starts from the form again.
    fireEvent.click(button("Play Again")!)
    await wait(1000)
    expect(receipt()).toBeNull()
  })

  test("is left alone if it is used before it starts", async () => {
    await show()
    fireEvent.focus(name())
    await wait(5000)
    expect(button("Stop")).toBeNull()
  })

  test("only plays when asked with reduced motion", async () => {
    reduced = true
    render(<SelfFillingForm />)
    await wait(5000)
    expect(name()).toHaveValue("Sita Shrestha")
    fireEvent.click(button("Play Again")!)
    await wait(1000)
    expect(button("Stop")).toBeVisible()
    expect(name()).not.toHaveValue("Sita Shrestha")
  })
})

describe("the setup", () => {
  afterEach(() => {
    cleanup()
    localStorage.clear()
    delete document.documentElement.dataset.setup
  })

  test("is the same everywhere, and kept for the next visit", async () => {
    render(
      <>
        <SetupPicker />
        <SetupTabs />
      </>
    )
    const all = (name: string) => screen.getAllByRole("radio", { name })
    for (const name of ["React", "Laravel", "Vue", "HTML"])
      for (const radio of all(name)) expect(radio).not.toBeChecked()
    await act(async () => {
      fireEvent.click(all("Laravel")[1])
    })
    for (const radio of all("Laravel")) expect(radio).toBeChecked()
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "I don’t use it" }))
    })
    for (const radio of all("React")) expect(radio).toBeChecked()
    start("/docs/components/receipt")
    expect(chosen()).toBe("plain")
  })

  test("on a guide, opens the other guide in its place", async () => {
    path = "/docs/vue"
    render(<SetupPicker />)
    await act(async () => {
      fireEvent.click(screen.getByRole("radio", { name: "Laravel" }))
    })
    expect(push).toHaveBeenCalledWith("/docs/laravel")
    path = "/"
  })

  const chosen = () => document.documentElement.dataset.setup
  /** Opens an address, as the script in the page does. */
  const start = (address: string) => {
    delete document.documentElement.dataset.setup
    history.replaceState(null, "", address)
    new Function(SETUP_SCRIPT)()
  }

  test("comes from a shared link for the visit, without replacing what was chosen", () => {
    start("/docs/components/receipt?for=vue")
    expect(chosen()).toBe("vue")
    expect(localStorage.getItem(SETUP_KEY)).toBe("vue") // nothing was chosen before
    start("/docs/components/receipt?for=laravel")
    expect(chosen()).toBe("laravel")
    start("/docs/html")
    expect(chosen()).toBe("html")
    start("/docs")
    expect(chosen()).toBe("vue")
  })

  test("is nothing for a new visitor or a wrong name, and HTML for the old “tag”", () => {
    start("/docs/components/receipt?for=toString")
    expect(chosen()).toBeUndefined()
    localStorage.setItem(SETUP_KEY, "tag")
    start("/docs")
    expect(chosen()).toBe("html")
  })

  test("is in the address of a component, and of nothing else", () => {
    start("/docs/components/receipt?x=1#props")
    setSetup("vue")
    expect(location.search + location.hash).toBe("?x=1&for=vue#props")
    start("/docs/sources")
    setSetup("html")
    expect(location.search).toBe("")
  })

  test("the main example has the code of every setup, and asks a new visitor", () => {
    render(
      <TagCode code="the tag">
        <ExampleTabs fixed={false} code="the component">
          Live
        </ExampleTabs>
      </TagCode>
    )
    expect(screen.getByText("the component")).toHaveAttribute("data-for", "react")
    expect(screen.getByText(/Choose what you build with/)).toHaveAttribute("data-for", "none")
    expect(screen.queryByRole("tab")).toBeNull()
  })
})

describe("a folded part of a page", () => {
  afterEach(() => history.replaceState(null, "", "/"))
  const isOpen = () => document.querySelector("details")!.open

  test("opens when a link leads to it", () => {
    render(<Fold id="keys" title="Keys">Arrows</Fold>)
    expect(isOpen()).toBe(false)
    history.replaceState(null, "", "#other")
    fireEvent(window, new HashChangeEvent("hashchange"))
    expect(isOpen()).toBe(false)
    history.replaceState(null, "", "#keys")
    fireEvent(window, new HashChangeEvent("hashchange"))
    expect(isOpen()).toBe(true)
  })

  test("is open at once on a page that is opened there", () => {
    history.replaceState(null, "", "#keys")
    render(<Fold id="keys" title="Keys">Arrows</Fold>)
    expect(isOpen()).toBe(true)
  })
})

describe("the menu of the docs", () => {
  const menu = () =>
    render(
      <SidebarProvider>
        <DocsSidebar />
      </SidebarProvider>
    )
  const open = () =>
    screen.getAllByRole("button", { expanded: true }).map((button) => button.textContent)

  test("has four groups, and only opens that of the page", () => {
    path = "/docs/components/receipt"
    menu()
    expect(screen.getAllByRole("button", { name: /^(Dates|People|Money|Forms)/ })).toHaveLength(4)
    expect(open()).toEqual(["Money and Lists"])
    expect(screen.getByRole("link", { name: "Receipt" })).toHaveAttribute("aria-current", "page")
    expect(screen.queryByRole("link", { name: "Date Picker" })).toBeNull()
    fireEvent.click(screen.getByRole("button", { name: "Dates and Calendars" }))
    expect(screen.getByRole("link", { name: "Date Picker" })).toBeVisible()
  })

  test("marks where a page without a link of its own belongs", () => {
    path = "/docs/laravel"
    menu()
    expect(open()).toEqual(["Dates and Calendars"])
    expect(screen.getByRole("link", { name: "Get Started" })).toHaveAttribute("aria-current", "true")
  })

  test("leaves out for others what is only for React, but not the page being read", () => {
    path = "/docs/components/tithi"
    menu()
    const only = (name: string) =>
      screen.getByRole("link", { name }).closest("[data-for]")?.getAttribute("data-for")
    expect(only("Holidays")).toBe("react none")
    expect(only("Tithi")).toBeUndefined()
    expect(only("Date Picker")).toBeUndefined()
  })
})

describe("the install command", () => {
  test("uses the same package manager everywhere, and remembers it", () => {
    const { unmount } = render(
      <>
        <InstallCommand item="nepali-date" />
        <InstallCommand item="nepali-slug" />
      </>
    )
    fireEvent.click(screen.getAllByRole("button", { name: "pnpm" })[0])
    expect(screen.getAllByText(/^pnpm dlx shadcn/)).toHaveLength(2)
    unmount()
    render(<InstallCommand item="nepali-date" />)
    expect(screen.getByText(/^pnpm dlx shadcn/)).toBeVisible()
    render(<InstallCommand />)
    expect(screen.getByText("pnpm add @himanchal/nepali-ui")).toBeVisible()
    localStorage.clear()
  })
})
