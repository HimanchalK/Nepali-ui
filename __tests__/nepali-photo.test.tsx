import { Activity, useState } from "react"
import { act, fireEvent, render, screen } from "@testing-library/react"

import {
  MAX_PHOTO_PIXELS,
  PHOTO_START,
  clampPhotoView,
  explainPhotoError,
  fitPhoto,
  formatPhotoKB,
  formatPhotoLimits,
  formatPhotoPixels,
  getPhotoArea,
  getPhotoLimits,
  limitPhotoSize,
  movePhoto,
  toPhotoName,
  zoomPhoto,
} from "@/registry/nepali/lib/nepali-photo"
import {
  NepaliPhotoInput,
  type NepaliPhotoInputProps,
} from "@/registry/nepali/ui/nepali-photo-input"

const WIDE = { width: 1600, height: 1200 }
const TALL = { width: 600, height: 2400 }
const FRAME = { width: 300, height: 400 }

describe("the frame", () => {
  it("shows as much of the photo as fits, from its middle", () => {
    expect(getPhotoArea(WIDE, FRAME, PHOTO_START)).toEqual({ x: 350, y: 0, width: 900, height: 1200 })
    expect(getPhotoArea(TALL, FRAME, PHOTO_START)).toEqual({ x: 0, y: expect.closeTo(800), width: 600, height: 800 })
    expect(getPhotoArea(FRAME, FRAME, PHOTO_START)).toEqual({ x: 0, y: 0, ...FRAME })
  })

  it("never leaves the photo, and keeps its own shape", () => {
    for (const photo of [WIDE, TALL, FRAME, { width: 3, height: 5000 }])
      for (const x of [-1, 0, 0.3, 1, 9])
        for (const y of [-1, 0.7, 2])
          for (const zoom of [0, 1, 1.7, 4, 50]) {
            const area = getPhotoArea(photo, FRAME, { x, y, zoom })
            expect(area.x).toBeGreaterThanOrEqual(-1e-6)
            expect(area.y).toBeGreaterThanOrEqual(-1e-6)
            expect(area.x + area.width).toBeLessThanOrEqual(photo.width + 1e-6)
            expect(area.y + area.height).toBeLessThanOrEqual(photo.height + 1e-6)
            expect(area.width / area.height).toBeCloseTo(0.75, 6)
          }
  })

  it("moves the photo with the finger, up to its edge", () => {
    const moved = movePhoto(WIDE, FRAME, PHOTO_START, 0.1, 0.1)
    // A tenth of the 900 pixels in the frame, and no room up or down.
    expect(getPhotoArea(WIDE, FRAME, moved)).toMatchObject({ x: expect.closeTo(260), y: 0 })
    expect(getPhotoArea(WIDE, FRAME, movePhoto(WIDE, FRAME, moved, 5, 0)).x).toBeCloseTo(0)
    expect(getPhotoArea(WIDE, FRAME, movePhoto(WIDE, FRAME, moved, -5, 0)).x).toBeCloseTo(700)
  })

  it("zooms around a point, which stays where it is", () => {
    const point = { x: 0.25, y: 0.75 }
    const at = (view: typeof PHOTO_START) => {
      const area = getPhotoArea(WIDE, FRAME, view)
      return [area.x + point.x * area.width, area.y + point.y * area.height]
    }
    const start = { x: 0.5, y: 0.5, zoom: 1.5 }
    const [x, y] = at(zoomPhoto(WIDE, FRAME, start, 3, point))
    expect(x).toBeCloseTo(at(start)[0])
    expect(y).toBeCloseTo(at(start)[1])
    expect(zoomPhoto(WIDE, FRAME, start, 99).zoom).toBe(4)
    expect(zoomPhoto(WIDE, FRAME, { x: 0.9, y: 0.9, zoom: 4 }, 0)).toEqual(clampPhotoView(WIDE, FRAME, { x: 1, y: 1, zoom: 1 }))
  })
})

test("a large photo is made smaller in the same shape, and a small one is not", () => {
  const { width, height } = limitPhotoSize({ width: 12000, height: 9000 })
  expect(width * height).toBeLessThanOrEqual(MAX_PHOTO_PIXELS)
  expect(width / height).toBeCloseTo(4 / 3, 2)
  expect(limitPhotoSize(WIDE)).toEqual(WIDE)
  expect(limitPhotoSize({ width: 1, height: 90_000_000 }).width).toBe(1)
})

describe("the limits", () => {
  /** Files of so many KB at quality 100, and less below it. */
  const photoOf = (kb: number) =>
    jest.fn(async (quality: number) => ({ size: Math.round(kb * 1024 * (quality / 100) ** 3) }))

  it("suit forms that count 1,000 bytes and those that count 1,024", () => {
    expect(getPhotoLimits({ minKB: 20, maxKB: 50 })).toEqual({ min: 20480, max: 50000 })
    expect(getPhotoLimits({ minKB: 50, maxKB: 50 })).toEqual({ min: 51200, max: 51200 })
    expect(getPhotoLimits({})).toEqual({ min: 0, max: Infinity })
  })

  it("keep a good quality if it fits", async () => {
    const encode = photoOf(50)
    expect(await fitPhoto(encode, { minKB: 20, maxKB: 50 })).toMatchObject({ quality: 92, problem: null })
    expect(encode).toHaveBeenCalledTimes(1)
  })

  it.each([70, 80, 100, 200, 400, 700])("take the best quality that is small enough, from %s KB", async (kb) => {
    const encode = photoOf(kb)
    const { file, quality, problem } = await fitPhoto(encode, { maxKB: 50 })
    expect(problem).toBeNull()
    expect(file.size).toBeLessThanOrEqual(50000)
    expect((await photoOf(kb)(quality + 1)).size).toBeGreaterThan(50000)
    expect(encode.mock.calls.length).toBeLessThanOrEqual(8)
  })

  it.each([20.1, 21, 23, 25])("take the lowest quality that is large enough, from %s KB", async (kb) => {
    const { file, quality, problem } = await fitPhoto(photoOf(kb), { minKB: 20, maxKB: 50 })
    expect(problem).toBeNull()
    expect(file.size).toBeGreaterThanOrEqual(20480)
    expect((await photoOf(kb)(quality - 1)).size).toBeLessThan(20480)
  })

  it("are not met by force", async () => {
    expect(await fitPhoto(photoOf(5000), { maxKB: 50 })).toMatchObject({ quality: 40, problem: "too-large" })
    expect(await fitPhoto(photoOf(10), { minKB: 20 })).toMatchObject({ quality: 100, problem: "too-small" })
    // No step of the quality falls between two limits this close.
    const narrow = await fitPhoto(photoOf(100), { minKB: 50, maxKB: 50 })
    expect(narrow.problem).not.toBeNull()
  })
})

test("a file that does not open is explained", () => {
  const bytes = (text: string) => Uint8Array.from(text, (char) => char.charCodeAt(0))
  const heic = { reason: "unsupported", kind: "HEIC" }
  expect(explainPhotoError(bytes("\0\0\0\x18ftypheic"))).toEqual(heic)
  expect(explainPhotoError(bytes("\0\0\0\x18ftypmif1"), "image/jpeg")).toEqual(heic)
  expect(explainPhotoError(bytes(""), "image/heic")).toEqual(heic)
  expect(explainPhotoError(bytes("\0\0\0\x18ftypavif"))).toEqual({ reason: "unsupported", kind: "AVIF" })
  expect(explainPhotoError(bytes("II*\0"), "image/tiff")).toEqual({ reason: "unsupported", kind: null })
  expect(explainPhotoError(bytes("\xff\xd8\xff\xe0"))).toEqual({ reason: "broken" })
  expect(explainPhotoError(bytes("nonsense"), "image/png")).toEqual({ reason: "broken" })
  expect(explainPhotoError(bytes("%PDF-1.7"), "application/pdf")).toEqual({ reason: "not-a-photo" })
})

test("words", () => {
  expect(formatPhotoKB(39117)).toBe("38.2 KB")
  expect(formatPhotoKB(39117, "ne")).toBe("३८.२ केबी")
  expect(formatPhotoPixels(FRAME, "ne")).toBe("३०० × ४०० पिक्सेल")
  expect(formatPhotoLimits({ minKB: 20, maxKB: 50 })).toBe("20 to 50 KB")
  expect(formatPhotoLimits({ maxKB: 50 }, "ne")).toBe("बढीमा ५० केबी")
  expect(formatPhotoLimits({ minKB: 5 })).toBe("at least 5 KB")
  expect(formatPhotoLimits({})).toBe("")
  expect(toPhotoName("me.at.home.HEIC")).toBe("me.at.home.jpg")
  expect(toPhotoName(".png")).toBe("photo.jpg")
})

describe("NepaliPhotoInput", () => {
  /** Bytes of the file at each quality. */
  let sizeOf: (quality: number) => number
  const drawImage = jest.fn()
  const revoke = jest.fn()
  const saved: [object, string, PropertyDescriptor | undefined][] = []

  /** Puts a stand-in on an object, until the end. */
  function stand(target: object, key: string, descriptor: PropertyDescriptor) {
    saved.push([target, key, Object.getOwnPropertyDescriptor(target, key)])
    Object.defineProperty(target, key, { configurable: true, ...descriptor })
  }

  // jsdom has no canvas, opens no images, and lets nobody fill a file field.
  beforeAll(() => {
    const canvas = HTMLCanvasElement.prototype
    stand(canvas, "getContext", { value: () => ({ drawImage, fillRect() {} }) })
    stand(canvas, "toBlob", {
      value(done: (blob: Blob) => void, type: string, quality: number) {
        done(new Blob([new Uint8Array(sizeOf(Math.round(quality * 100)))], { type }))
      },
    })
    stand(canvas, "setPointerCapture", { value() {} })
    stand(canvas, "getBoundingClientRect", { value: () => ({ left: 0, top: 0, width: 300, height: 400 }) })
    stand(URL, "createObjectURL", { writable: true, value: (file: File) => file.name })
    stand(URL, "revokeObjectURL", { writable: true, value: revoke })
    stand(globalThis, "Image", {
      writable: true,
      value: class {
        naturalWidth = 1600
        naturalHeight = 1200
        onload() {}
        onerror() {}
        set src(url: string) {
          setTimeout(() => (/\.(jpg|png)$/.test(url) ? this.onload() : this.onerror()))
        }
      },
    })
    stand(globalThis, "DataTransfer", {
      writable: true,
      value: class {
        files: File[] = []
        items = { add: (file: File) => this.files.push(file) }
      },
    })
    if (!Blob.prototype.arrayBuffer)
      stand(Blob.prototype, "arrayBuffer", {
        value(this: Blob) {
          return new Promise((resolve) => {
            const reader = new FileReader()
            reader.onload = () => resolve(reader.result)
            reader.readAsArrayBuffer(this)
          })
        },
      })
    const field = HTMLInputElement.prototype
    const { get, set } = Object.getOwnPropertyDescriptor(field, "value")!
    const filled = new WeakMap<object, File[]>()
    stand(field, "files", {
      get(this: HTMLInputElement) {
        return this.type === "file" ? (filled.get(this) ?? []) : null
      },
      set(this: HTMLInputElement, files: File[]) {
        filled.set(this, files)
      },
    })
    stand(field, "value", {
      get,
      set(this: HTMLInputElement, value: string) {
        if (this.type === "file") filled.delete(this)
        set!.call(this, value)
      },
    })
  })
  afterAll(() => {
    for (const [target, key, old] of saved.reverse())
      if (old) Object.defineProperty(target, key, old)
      else delete (target as Record<string, unknown>)[key]
  })
  beforeEach(() => {
    sizeOf = (quality) => quality * 400
    drawImage.mockClear()
    revoke.mockClear()
    jest.useFakeTimers()
  })
  afterEach(() => jest.useRealTimers())

  const settle = async () => {
    for (let i = 0; i < 4; i++)
      await act(async () => {
        await jest.advanceTimersByTimeAsync(200)
      })
  }
  const field = () => document.querySelector<HTMLInputElement>("input[type=file]")!
  const inField = () => Array.from(field().files!).map((file) => file.name)
  const choose = async (name: string, content = "", type = "") => {
    const input = field()
    input.files = [new File([content], name, { type })] as never
    fireEvent.change(input)
    await settle()
  }
  const frame = () => screen.getByRole("application")
  const button = (label: string) => screen.getByRole("button", { name: label })
  /** Left edge of what is in the frame, in pixels of the photo. */
  const left = () => drawImage.mock.lastCall![1]
  const setup = (props: Partial<NepaliPhotoInputProps> = {}) => {
    const onValueChange = jest.fn()
    const view = render(
      <NepaliPhotoInput {...FRAME} minKB={20} maxKB={50} name="photo" aria-label="Photo" onValueChange={onValueChange} {...props} />
    )
    return { onValueChange, ...view }
  }

  test("turns a chosen photo into a JPEG for the form and the parent", async () => {
    const { onValueChange } = setup()
    expect(screen.getByText("Needed: 300 × 400 pixels, 20 to 50 KB")).toBeVisible()
    await choose("me.png")
    expect(onValueChange).toHaveBeenCalledTimes(1)
    const [file] = onValueChange.mock.lastCall
    expect(file).toMatchObject({ name: "me.jpg", type: "image/jpeg", size: 36800 })
    expect(field().files![0]).toBe(file)
    expect(screen.getByRole("status")).toHaveTextContent("300 × 400 pixels, 35.9 KB")
    expect(revoke).toHaveBeenCalledWith("me.png")
    expect(left()).toBe(350)
    expect(field()).toBeValid()
  })

  test("is moved with the keyboard, the buttons and a finger", async () => {
    setup()
    await choose("me.jpg")
    fireEvent.keyDown(frame(), { key: "ArrowRight" })
    expect(left()).toBeCloseTo(332)
    fireEvent.click(button("Move the photo left"))
    expect(left()).toBeCloseTo(368)
    expect(button("Move the photo up")).toHaveAttribute("aria-disabled", "true")
    // In jsdom a pointer event has no place, so it is given one.
    const point = (type: string, x: number, id = 1) => {
      const event = new MouseEvent(type, { bubbles: true, clientX: x, clientY: 0 })
      Object.defineProperty(event, "pointerId", { value: id })
      fireEvent(frame(), event)
    }
    point("pointerdown", 0)
    point("pointermove", 30)
    expect(left()).toBeCloseTo(278)
    point("pointerup", 30)
    point("pointermove", 90)
    expect(left()).toBeCloseTo(278)
    // Two fingers that move apart to twice the way, around the middle.
    point("pointerdown", 100, 1)
    point("pointerdown", 200, 2)
    point("pointermove", 50, 1)
    point("pointermove", 250, 2)
    expect(screen.getByRole("slider")).toHaveValue("2")
  })

  test("is zoomed with the keyboard, the buttons and the slider", async () => {
    setup({ locale: "ne" })
    await choose("me.jpg")
    const slider = screen.getByRole("slider", { name: "फोटोको आकार" })
    expect(button("सानो पार्नुहोस्")).toHaveAttribute("aria-disabled", "true")
    fireEvent.click(button("ठूलो पार्नुहोस्"))
    expect(slider).toHaveValue("1.15")
    expect(slider).toHaveAttribute("aria-valuetext", "११५%")
    fireEvent.keyDown(frame(), { key: "-" })
    expect(slider).toHaveValue("1")
    fireEvent.change(slider, { target: { value: "4" } })
    expect(button("ठूलो पार्नुहोस्")).toHaveAttribute("aria-disabled", "true")
    await settle()
    expect(screen.getByRole("status")).toHaveTextContent("३०० × ४०० पिक्सेल, ३५.९ केबी")
  })

  test("only the resting photo is saved", async () => {
    const { onValueChange } = setup()
    await choose("me.jpg")
    for (let i = 0; i < 5; i++) fireEvent.keyDown(frame(), { key: "ArrowLeft" })
    expect(onValueChange).toHaveBeenCalledTimes(1)
    await settle()
    expect(onValueChange).toHaveBeenCalledTimes(2)
    expect(field().files![0]).toBe(onValueChange.mock.lastCall[0])
  })

  test("gives no file if a limit can not be met, and says so", async () => {
    sizeOf = () => 60000
    const { onValueChange, rerender } = setup()
    await choose("me.jpg")
    expect(screen.getByRole("alert")).toHaveTextContent("This photo comes to 60 KB, and at most 50 KB is allowed.")
    expect(onValueChange).not.toHaveBeenCalled()
    expect(inField()).toEqual([])
    expect(field()).toBeInvalid()
    sizeOf = () => 5000
    rerender(<NepaliPhotoInput {...FRAME} minKB={20} maxKB={51} aria-label="Photo" />)
    await settle()
    expect(screen.getByRole("alert")).toHaveTextContent("This photo comes to only 4 KB, and at least 20 KB is needed.")
    await choose("scan.pdf", "%PDF-1.7", "application/pdf")
    expect(screen.getByRole("alert")).toHaveTextContent(/^This file is not a photo. Choose a JPEG or PNG.$/)
  })

  test.each([
    ["scan.pdf", "%PDF-1.7", "application/pdf", "This file is not a photo."],
    ["me.heic", "\0\0\0\x18ftypheic", "", "This browser can not open HEIC photos."],
    ["me.broken", "nonsense", "image/jpeg", "This photo can not be opened."],
  ])("explains %s, and keeps the photo from before", async (name, content, type, message) => {
    const { onValueChange } = setup()
    await choose("me.jpg")
    await choose(name, content, type)
    expect(screen.getByRole("alert")).toHaveTextContent(message)
    expect(inField()).toEqual(["me.jpg"])
    expect(onValueChange).toHaveBeenCalledTimes(1)
    expect(revoke).toHaveBeenCalledTimes(2)
    await choose("other.jpg")
    expect(screen.getByRole("alert")).toBeEmptyDOMElement()
    expect(inField()).toEqual(["other.jpg"])
  })

  describe("while a photo is opening", () => {
    const start = (name: string) => {
      const input = field()
      input.files = [new File([""], name)] as never
      fireEvent.change(input)
    }

    test("holds the form until it is ready, the first and the next", async () => {
      setup()
      expect(field()).toBeValid()
      start("me.jpg")
      expect(field().validationMessage).toBe("Opening the photo…")
      await act(async () => void (await jest.advanceTimersByTimeAsync(1)))
      expect(field().validationMessage).toBe("Preparing the photo…")
      await settle()
      expect(field()).toBeValid()
      start("two.jpg")
      expect(inField()).toEqual(["me.jpg"])
      expect(field()).toBeInvalid()
      start("three.jpg")
      await settle()
      expect(field()).toBeValid()
      expect(inField()).toEqual(["three.jpg"])
    })

    test("lets go when it fails, is removed, or the form is reset", async () => {
      const { container } = render(<form><NepaliPhotoInput {...FRAME} locale="ne" name="photo" /></form>)
      start("me.broken")
      expect(field().validationMessage).toBe("फोटो खुल्दै छ…")
      await settle()
      expect(field()).toBeValid()
      start("me.jpg")
      container.querySelector("form")!.reset()
      act(() => void jest.advanceTimersByTime(0))
      await settle()
      expect(field()).toBeValid()
      await choose("me.jpg")
      start("two.jpg")
      expect(field()).toBeInvalid()
      fireEvent.click(button("हटाउनुहोस्"))
      expect(field()).toBeValid()
      await settle()
      expect(field()).toBeValid()
      expect(inField()).toEqual([])
      expect(container.querySelector("[data-slot=photo-input]")).toHaveAttribute("lang", "ne")
    })

    test("lets go when React hides it and shows it again", async () => {
      const tree = (mode: "visible" | "hidden") => (
        <Activity mode={mode}><NepaliPhotoInput {...FRAME} name="photo" /></Activity>
      )
      const { rerender } = render(tree("visible"))
      start("me.jpg")
      rerender(tree("hidden"))
      await settle()
      rerender(tree("visible"))
      await settle()
      expect(field()).toBeValid()
    })

    test("does nothing more once it is gone", async () => {
      const { unmount, onValueChange } = setup()
      start("me.jpg")
      unmount()
      await settle()
      expect(onValueChange).not.toHaveBeenCalled()
    })
  })

  test("can not be used in a disabled fieldset, until it is enabled", async () => {
    const tree = (disabled: boolean) => (
      <fieldset disabled={disabled}><NepaliPhotoInput {...FRAME} name="photo" /></fieldset>
    )
    const { rerender } = render(tree(false))
    await choose("me.jpg")
    fireEvent.click(button("Zoom in"))
    rerender(tree(true))
    const before = left()
    const tryAll = async () => {
      fireEvent.keyDown(frame(), { key: "ArrowLeft" })
      fireEvent.keyDown(frame(), { key: "+" })
      for (const [type, clientX] of [["pointerdown", 0], ["pointermove", 30], ["pointerup", 30]] as const) {
        const event = new MouseEvent(type, { bubbles: true, clientX, clientY: 0 })
        Object.defineProperty(event, "pointerId", { value: 1 })
        fireEvent(frame(), event)
      }
      const wheel = new WheelEvent("wheel", { ctrlKey: true, deltaY: -50, cancelable: true })
      act(() => void frame().dispatchEvent(wheel))
      // Not `fireEvent`, which also reaches a disabled button.
      act(() => button("Zoom in").click())
      fireEvent.drop(document.querySelector("[data-slot=photo-input-frame]")!, {
        dataTransfer: { types: ["Files"], files: [new File([""], "dropped.png")] },
      })
      await settle()
    }
    await tryAll()
    expect(left()).toBe(before)
    expect(screen.getByRole("slider")).toHaveValue("1.15")
    rerender(tree(false))
    expect(inField()).toEqual(["me.jpg"])
    await tryAll()
    expect(inField()).toEqual(["dropped.jpg"])
  })

  test("takes a dropped photo", async () => {
    setup()
    fireEvent.drop(document.querySelector("[data-slot=photo-input-frame]")!, {
      dataTransfer: { types: ["Files"], files: [new File([""], "dropped.png")] },
    })
    await settle()
    expect(inField()).toEqual(["dropped.jpg"])
  })

  test("is removed, and goes back with the form", async () => {
    const onValueChange = jest.fn()
    render(
      <form>
        <NepaliPhotoInput {...FRAME} required name="photo" aria-label="Photo" onValueChange={onValueChange} />
      </form>
    )
    expect(field()).toBeRequired()
    await choose("me.jpg")
    fireEvent.click(button("Remove"))
    expect(onValueChange.mock.lastCall).toEqual([undefined])
    expect(inField()).toEqual([])
    expect(field()).toHaveFocus()
    expect(screen.queryByRole("application")).toBeNull()
    await choose("me.jpg")
    document.querySelector("form")!.reset()
    await settle()
    expect(onValueChange.mock.lastCall).toEqual([undefined])
    expect(screen.queryByRole("application")).toBeNull()
  })

  test("starts with a photo, and goes back to it", async () => {
    const { onValueChange } = setup({ defaultValue: new File([""], "first.png") })
    await settle()
    expect(inField()).toEqual(["first.jpg"])
    expect(onValueChange).toHaveBeenCalledTimes(1)
  })

  test("is controlled with a file, and does not open its own result again", async () => {
    let set: (file?: File) => void
    const seen: (string | undefined)[] = []
    function Parent() {
      const [photo, setPhoto] = useState<File | undefined>(() => new File([""], "one.png"))
      set = setPhoto
      return (
        <NepaliPhotoInput
          {...FRAME}
          aria-label="Photo"
          value={photo}
          onValueChange={(file) => {
            seen.push(file?.name)
            setPhoto(file)
          }}
        />
      )
    }
    render(<Parent />)
    await settle()
    await settle()
    expect(seen).toEqual(["one.jpg"])
    expect(revoke).toHaveBeenCalledTimes(1)
    act(() => set(new File([""], "two.png")))
    await settle()
    expect(seen).toEqual(["one.jpg", "two.jpg"])
    act(() => set(undefined))
    await settle()
    expect(screen.queryByRole("application")).toBeNull()
    expect(inField()).toEqual([])
    expect(seen).toHaveLength(2)
  })

  test("can not be used while disabled", async () => {
    setup({ disabled: true, defaultValue: new File([""], "me.png") })
    await settle()
    expect(field()).toBeDisabled()
    const before = left()
    fireEvent.keyDown(frame(), { key: "ArrowLeft" })
    expect(left()).toBe(before)
    for (const each of screen.getAllByRole("button")) expect(each).toBeDisabled()
  })
})
