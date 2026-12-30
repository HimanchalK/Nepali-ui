import { act, fireEvent, render, screen } from "@testing-library/react"
import * as React from "react"

import { NepaliStepForm, NepaliSteps } from "@/registry/nepali/ui/nepali-form-steps"

const at = () => screen.getAllByRole("listitem").findIndex((item) => item.getAttribute("aria-current") === "step")
const next = () => fireEvent.click(screen.getByRole("button", { name: /Next|Submit/ }))

function setup(props: Partial<React.ComponentProps<typeof NepaliStepForm>> = {}) {
  const submit = jest.fn((event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    return Object.fromEntries(new FormData(event.currentTarget))
  })
  const view = render(
    <NepaliStepForm onSubmit={submit} {...props} steps={[
      { label: "Student", content: <input aria-label="Name" name="name" required /> },
      { label: "Parent", content: <input aria-label="Father" name="father" /> },
      { label: "School", content: <input aria-label="Class" name="class" required defaultValue="5" /> },
    ]} />
  )
  return { ...view, submit, field: (name: string) => screen.getByLabelText(name) as HTMLInputElement }
}

describe("NepaliStepForm", () => {
  it("stops at a field that is not filled in", () => {
    const { field } = setup()
    const report = jest.spyOn(field("Name"), "reportValidity")
    next()
    expect(at()).toBe(0)
    expect(report).toHaveBeenCalled()
  })
  it("goes on, focuses the step, and sends everything at the end", () => {
    const { field, submit } = setup()
    fireEvent.change(field("Name"), { target: { value: "Sita" } })
    next()
    expect(at()).toBe(1)
    expect(screen.getByRole("region", { name: "Step 2 of 3: Parent" })).toHaveFocus()
    expect(field("Name")).not.toBeVisible()
    next()
    expect(submit).not.toHaveBeenCalled()
    next()
    expect(submit).toHaveBeenCalledTimes(1)
    expect(submit.mock.results[0].value).toEqual({ name: "Sita", father: "", class: "5" })
  })
  it("takes a double click as one press, also without required fields", () => {
    const submit = jest.fn((event: React.FormEvent) => event.preventDefault())
    render(<NepaliStepForm onSubmit={submit} steps={["One", "Two", "Three"].map((label) => ({ label, content: "…" }))} />)
    const click = (name: string, detail: number) => fireEvent.click(screen.getByRole("button", { name }), { detail })
    const double = (name: string, after: string) => {
      click(name, 1)
      click(after, 2)
      click(after, 3)
    }
    double("Next", "Next")
    expect(at()).toBe(1)
    double("Next", "Submit")
    expect(at()).toBe(2)
    expect(submit).not.toHaveBeenCalled()
    double("Back", "Back")
    expect(at()).toBe(1)
    // The keyboard counts no clicks, so two quick presses are two steps.
    click("Next", 0)
    click("Submit", 0)
    expect(submit).toHaveBeenCalledTimes(1)
    click("Submit", 1)
    expect(submit).toHaveBeenCalledTimes(2)
  })
  it("goes back with nothing lost, and forward again", () => {
    const { field } = setup()
    fireEvent.change(field("Name"), { target: { value: "Sita" } })
    next()
    next()
    fireEvent.click(screen.getByRole("button", { name: /^Student/ }))
    expect(at()).toBe(0)
    expect(field("Name")).toHaveValue("Sita")
    expect(screen.queryByRole("button", { name: "Back" })).toBeNull()
    next()
    fireEvent.click(screen.getByRole("button", { name: "Back" }))
    expect(at()).toBe(0)
  })
  it("returns to an earlier step that is no longer right", () => {
    const { field, submit } = setup()
    fireEvent.change(field("Name"), { target: { value: "Sita" } })
    next()
    next()
    fireEvent.change(field("Name"), { target: { value: "" } })
    next()
    expect(at()).toBe(0)
    expect(submit).not.toHaveBeenCalled()
  })
  it("starts over when it is reset, and waits while it is sent", () => {
    const { field, submit, container, rerender } = setup()
    fireEvent.change(field("Name"), { target: { value: "Sita" } })
    next()
    act(() => container.querySelector("form")!.reset())
    expect(at()).toBe(0)
    rerender(<NepaliStepForm isPending onSubmit={submit} steps={[{ label: "One", content: "…" }]} />)
    next()
    expect(submit).not.toHaveBeenCalled()
  })
})

it("NepaliSteps counts in Nepali", () => {
  const { container } = render(<NepaliSteps locale="ne" current={1} steps={[{ label: "विद्यार्थी" }, { label: "अभिभावक" }, { label: "विद्यालय" }]} />)
  const items = screen.getAllByRole("listitem")
  expect(items[0]).toHaveTextContent("विद्यार्थी, पूरा भयो")
  expect(items[1]).toHaveTextContent("२अभिभावक")
  expect(screen.queryByRole("button")).toBeNull()
  expect(container.firstChild).toHaveAttribute("lang", "ne")
})
