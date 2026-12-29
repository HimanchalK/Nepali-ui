import { render, screen } from "@testing-library/react"

import { NepaliFiscalYearPicker } from "@/registry/nepali/ui/nepali-fiscal-year-picker"

it("tells the chosen year besides its label", () => {
  render(
    <>
      <label htmlFor="year">Report for</label>
      <NepaliFiscalYearPicker id="year" defaultValue={{ from: new Date(2026, 6, 17), to: new Date(2027, 6, 16) }} />
    </>
  )
  expect(screen.getByRole("button", { name: "Report for" })).toHaveAccessibleDescription("FY 2083/84")
})
