import { fireEvent, render, screen, within } from "@testing-library/react"

import { LITERACY, POPULATION } from "@/components/docs/demos/data-map"
import { DISTRICTS, PROVINCES } from "@/registry/nepali/lib/nepali-address"
import {
  findMapPlace,
  getMapGroup,
  getMapLimits,
  readMapValues,
} from "@/registry/nepali/lib/nepali-data-map"
import { NepaliDataMap } from "@/registry/nepali/ui/nepali-data-map"

describe("the functions", () => {
  it("find a place by id and by name, in any spelling of the census", () => {
    for (const [level, places] of [["district", DISTRICTS], ["province", PROVINCES]] as const)
      for (const { id, name } of places)
        for (const key of [id, String(id), name.en, name.en.toUpperCase(), name.ne]) expect([key, findMapPlace(key, level)]).toEqual([key, id])
    expect(["TERHATHUM", "DHANUSA", "CHITAWAN", "TANAHU", "KAPILBASTU", "RUKUM (EAST)", "RUKUM (WEST)", "NAWALPARASI (BARDAGHAT SUSTA EAST)", "NAWALPARASI (BARDAGHAT SUSTA WEST)"].map((name) => DISTRICTS.find(({ id }) => id === findMapPlace(name))?.name.en)).toEqual(
      ["Tehrathum", "Dhanusha", "Chitwan", "Tanahun", "Kapilvastu", "Rukum East", "Rukum West", "Nawalparasi East", "Nawalparasi West"]
    )
    expect(findMapPlace("PROVINCE - 1", "province")).toBe(1)
    expect(findMapPlace("SUDURPASCHIM", "province")).toBe(7)
    expect(findMapPlace("कोशी प्रदेश", "province")).toBe(1)
    expect(findMapPlace("काठमाडौं")).toBe(27)
    for (const wrong of ["Pokhara", "Butwal", "", "78", "constructor"]) expect(findMapPlace(wrong)).toBeUndefined()
    expect(findMapPlace(8, "province")).toBeUndefined()
  })

  it("take only numbers for values", () => {
    const { byId, unknown } = readMapValues({ Kaski: 0, Ilam: null, Jhapa: undefined, Morang: NaN, Palpa: Infinity, Butwal: 3 }, "district")
    expect([...byId]).toEqual([[38, 0]])
    expect(unknown).toEqual(["Butwal"])
  })

  it("find limits that every shade has a value for", () => {
    const cases = [
      [[3, 8, 12, 20, 45, 90], [8, 12, 20, 45]],
      [[0, 0, 0, 0, 0, 0, 0, 0, 1, 2], [1, 2]], // mostly zeros
      [[5, 5, 5], []],
      [[], []],
      [[-3, -1, 2], [-1, 2]],
      [[0.2, 0.4, 0.5, 0.7, 0.9], [0.4, 0.5, 0.7, 0.9]],
    ]
    for (const [values, limits] of cases) {
      expect(getMapLimits(values)).toEqual(limits)
      const used = new Set(values.map((value) => getMapGroup(value, limits)))
      expect(used.size).toBe(values.length && limits.length + 1)
    }
    expect([9, 10, 49, 50].map((value) => getMapGroup(value, [10, 50]))).toEqual([0, 1, 1, 2])
  })
})

it("has the numbers of the census in its examples", () => {
  expect(new Set(Object.keys(LITERACY).map((name) => findMapPlace(name))).size).toBe(77)
  expect(readMapValues(LITERACY, "district").unknown).toEqual([])
  expect(Object.keys(POPULATION).map((name) => findMapPlace(name, "province"))).toEqual([1, 2, 3, 4, 5, 6, 7])
  expect(Object.values(POPULATION).reduce((a, b) => a + b)).toBe(29164578)
})

const ORDERS = { Koshi: 24, Madhesh: 8, Bagmati: 123456, Lumbini: 0 }
const rows = () => screen.getAllByRole("row").slice(1).map((row) => [...row.children].map((cell) => cell.textContent))
const legend = (container: HTMLElement) => [...container.querySelectorAll("li")].map((item) => item.textContent)
const shape = (container: HTMLElement, id: number) => container.querySelector(`path[data-place="${id}"]`) as SVGPathElement

describe("NepaliDataMap", () => {
  it("has a table with the highest first and places without a value last", () => {
    const { container } = render(<NepaliDataMap level="province" caption="Orders" values={ORDERS} steps={[100, 10, 10]} />)
    expect(screen.getByRole("table", { name: "Orders" })).toBeInTheDocument()
    expect(rows()).toEqual([
      ["Bagmati", "1,23,456"],
      ["Koshi", "24"],
      ["Madhesh", "8"],
      ["Lumbini", "0"],
      ["Gandaki", "No data"],
      ["Karnali", "No data"],
      ["Sudurpashchim", "No data"],
    ])
    expect(legend(container)).toEqual(["Below 10", "10 to below 100", "100 or more", "No data"])
  })

  it("speaks Nepali", () => {
    const { container } = render(<NepaliDataMap level="province" locale="ne" caption="अर्डर" values={ORDERS} steps={[10, 100]} />)
    expect(container.firstChild).toHaveAttribute("lang", "ne")
    expect(rows()[0]).toEqual(["बागमती", "१,२३,४५६"])
    expect(rows()[6]).toEqual(["सुदूरपश्चिम", "तथ्याङ्क छैन"])
    expect(legend(container)).toEqual(["१० भन्दा कम", "१० देखि १०० भन्दा कम", "१०० वा बढी", "तथ्याङ्क छैन"])
  })

  it("draws every district, with or without values", () => {
    const { container, rerender } = render(<NepaliDataMap caption="Rate" values={{}} />)
    expect(container.querySelectorAll("path[data-place]")).toHaveLength(77)
    expect(legend(container)).toEqual(["No data"])
    rerender(<NepaliDataMap caption="Rate" values={LITERACY} formatValue={(value) => `${value}%`} />)
    expect(rows()[0]).toEqual(["Kathmandu", "89.2%"])
    expect(legend(container)).toHaveLength(5)
    rerender(<NepaliDataMap caption="Rate" values={Object.fromEntries(DISTRICTS.map(({ id }) => [id, 4]))} />)
    expect(legend(container)).toEqual(["4"])
  })

  it("writes what is chosen on the map or in the table", () => {
    const { container } = render(<NepaliDataMap level="province" caption="Orders" values={ORDERS} />)
    fireEvent.click(shape(container, 3))
    expect(screen.getByRole("status")).toHaveTextContent("Bagmati: 1,23,456")
    expect(container.querySelector("path.stroke-foreground")).toHaveAttribute("d", shape(container, 3).getAttribute("d"))
    fireEvent.click(screen.getByRole("rowheader", { name: "Karnali" }))
    expect(screen.getByRole("status")).toHaveTextContent("Karnali: No data")
  })

  it("goes through the places with the keys", () => {
    render(<NepaliDataMap level="province" caption="Orders" values={ORDERS} />)
    const box = screen.getByRole("region", { name: "Orders" })
    const press = (key: string) => fireEvent.keyDown(box, { key })
    const status = screen.getByRole("status")
    expect(status).toBeEmptyDOMElement()
    press("ArrowDown")
    expect(status).toHaveTextContent("Bagmati")
    press("ArrowUp")
    expect(status).toHaveTextContent("Bagmati")
    press("ArrowDown")
    expect(status).toHaveTextContent("Koshi: 24")
    press("End")
    press("ArrowDown")
    expect(status).toHaveTextContent("Sudurpashchim: No data")
    press("Home")
    expect(status).toHaveTextContent("Bagmati")
    expect(press("a")).toBe(true) // not prevented
  })

  it("warns once about what is no place", () => {
    const warn = jest.spyOn(console, "warn").mockImplementation(() => {})
    const { rerender } = render(<NepaliDataMap caption="Sales" values={{ Kaski: 1, Pokhara: 2, Butwal: 3 }} />)
    rerender(<NepaliDataMap caption="Sales" values={{ Kaski: 5, Pokhara: 2, Butwal: 3 }} />)
    expect(warn.mock.calls).toEqual([["NepaliDataMap: there is no district called Pokhara, Butwal"]])
    warn.mockRestore()
  })

  it("keeps the stripes of two maps apart", () => {
    const { container } = render(
      <>
        <NepaliDataMap level="province" caption="A" values={{}} />
        <NepaliDataMap level="province" caption="B" values={{}} />
      </>
    )
    const [a, b] = [...container.querySelectorAll("pattern")]
    expect(a.id).not.toBe(b.id)
    expect(within(container).getAllByRole("region")).toHaveLength(2)
  })
})
