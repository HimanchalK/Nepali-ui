import { fireEvent, render, screen } from "@testing-library/react"

import { NavLinks } from "@/components/site/nav-links"

let path = "/docs/sources"
jest.mock("next/navigation", () => ({ usePathname: () => path }))
jest.mock("next/link", () => ({
  __esModule: true,
  default: ({ onNavigate, ...props }: React.ComponentProps<"a"> & { onNavigate: () => void }) => (
    <a
      {...props}
      onClick={(event) => {
        event.preventDefault()
        onNavigate()
      }}
    />
  ),
}))

const lit = () =>
  screen
    .getAllByRole("link")
    .filter((link) => link.dataset.lit)
    .map((link) => link.textContent)

test("the mark moves on the click, and follows the address after that", () => {
  const { rerender } = render(<NavLinks />)
  expect(lit()).toEqual(["Docs"])
  fireEvent.click(screen.getByRole("link", { name: "Components" }))
  expect(lit()).toEqual(["Components"])
  path = "/docs/components"
  rerender(<NavLinks />)
  expect(lit()).toEqual(["Components"])
  // Back in the browser
  path = "/docs/sources"
  rerender(<NavLinks />)
  expect(lit()).toEqual(["Docs"])
  path = "/"
  rerender(<NavLinks />)
  expect(lit()).toEqual([])
})
