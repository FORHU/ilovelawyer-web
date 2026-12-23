import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { startGlide } from "../design/glide"

const PHONE = 1000 // where the phone section starts
type Input = Record<string, unknown> & { prevented?: boolean }

/** Just enough of a page for the glide: a scroll position, a clock, and the listeners it adds. */
function page({ stacked = false } = {}) {
  let now = 1000
  const timers: (() => void)[] = []
  const frames: ((now: number) => void)[] = []
  const handlers: Record<string, ((e: Input) => void)[]> = {}
  const stops: (() => void)[] = []
  const html = { style: { scrollBehavior: "" }, scrollHeight: 5000 }
  const at = { y: 0 }
  vi.stubGlobal("innerWidth", stacked ? 390 : 1366)
  vi.stubGlobal("innerHeight", 800)
  vi.stubGlobal("performance", { now: () => now })
  vi.stubGlobal("matchMedia", (query: string) => ({ matches: stacked && query.includes("max-width") }))
  vi.stubGlobal("scrollTo", (_: number, y: number) => void (at.y = y))
  Object.defineProperty(globalThis, "scrollY", { configurable: true, get: () => at.y })
  vi.stubGlobal("window", {})
  vi.stubGlobal("document", {
    documentElement: html,
    querySelector: () => null,
    getElementById: () => ({ getBoundingClientRect: () => ({ top: PHONE - at.y }) }),
  })
  const shared = { head: 0, stepTo: null as null | ((y: number) => void) }
  startGlide({
    shared,
    raf: (fn: (now: number) => void) => frames.push(fn),
    every: (fn: () => void) => timers.push(fn),
    onStop: (fn: () => void) => stops.push(fn),
    on: (_: unknown, type: string, fn: (e: Input) => void) => (handlers[type] ??= []).push(fn),
  } as never)
  const send = (type: string, init: Input) => {
    const event: Input = { target: {}, cancelable: true, ...init, preventDefault: () => (event.prevented = true) }
    handlers[type]?.forEach((fn) => fn(event))
    return !!event.prevented
  }
  return {
    at, html, shared, send,
    wheel: (deltaY: number) => send("wheel", { deltaX: 0, deltaY }),
    key: (key: string, more = {}) => send("keydown", { key, ...more }),
    swipe: (from: number, to: number) => {
      send("touchstart", { touches: [{ clientX: 0, clientY: from }] })
      const held = send("touchmove", { touches: [{ clientX: 0, clientY: to }] })
      send("touchend", { touches: [] })
      return held
    },
    run: (ms: number) => {
      for (const end = now + ms; now < end; ) {
        now += 16
        timers.forEach((fn) => fn())
        frames.splice(0).forEach((fn) => fn(now))
      }
    },
  }
}

describe("the hero glide", () => {
  beforeEach(() => vi.unstubAllGlobals())
  afterEach(() => {
    vi.unstubAllGlobals()
    Reflect.deleteProperty(globalThis, "scrollY")
  })

  it("takes one scroll from the hero to the phone, and back", () => {
    const p = page()
    expect(p.wheel(100)).toBe(true)
    p.run(2000)
    expect([p.at.y, p.html.style.scrollBehavior]).toEqual([PHONE, ""])
    p.wheel(-100)
    p.run(2000)
    expect(p.at.y).toBe(0)
  })

  it("turns round at once when the visitor scrolls the other way", () => {
    for (const turn of [(p: ReturnType<typeof page>) => p.wheel(-100), (p: ReturnType<typeof page>) => p.key("ArrowUp"), (p: ReturnType<typeof page>) => p.key(" ", { shiftKey: true }), (p: ReturnType<typeof page>) => p.swipe(100, 200)]) {
      const p = page()
      p.wheel(100)
      p.run(500)
      const before = p.at.y
      expect(before).toBeGreaterThan(50)
      expect(turn(p)).toBe(true)
      p.run(48)
      expect(p.at.y).toBeLessThan(before)
      p.run(1500)
      expect([p.at.y, p.html.style.scrollBehavior]).toEqual([0, ""])
    }
  })

  it("isn't turned round by a flick bouncing back", () => {
    const p = page()
    p.wheel(100)
    p.run(300)
    for (const d of [-5, -4, 20, -8, 3]) p.wheel(d)
    p.run(2000)
    expect(p.at.y).toBe(PHONE)

    const slow = page()
    slow.wheel(100)
    for (let i = 0; i < 4; i++) {
      slow.run(200)
      slow.wheel(-5)
    }
    slow.run(2000)
    expect(slow.at.y).toBe(PHONE)

    const finger = page()
    finger.wheel(100)
    finger.run(300)
    finger.send("touchstart", { touches: [{ clientX: 0, clientY: 100 }] })
    for (const y of [105, 108, 110]) finger.send("touchmove", { touches: [{ clientX: 0, clientY: y }] })
    finger.run(2000)
    expect(finger.at.y).toBe(PHONE)
  })

  it("lets a scroll the other way stop a link's glide, and End go on to the end", () => {
    const p = page()
    p.shared.stepTo!(3000)
    p.run(300)
    expect(p.wheel(-100)).toBe(false)
    const y = p.at.y
    p.run(500)
    expect([p.at.y, p.html.style.scrollBehavior]).toEqual([y, ""])

    // In the hero, the rest of the same scroll goes on to the top.
    const r = page()
    r.shared.stepTo!(3000)
    r.run(300)
    r.wheel(-100)
    expect(r.at.y).toBeLessThan(PHONE)
    r.run(32)
    r.wheel(-100)
    r.run(2000)
    expect(r.at.y).toBe(0)

    const q = page()
    q.wheel(100)
    q.run(300)
    expect(q.key("End")).toBe(false)
    const at = q.at.y
    q.run(500)
    expect(q.at.y).toBe(at)
  })

  it("holds the phone until the headline is in", () => {
    const p = page()
    p.at.y = PHONE
    expect([p.wheel(100), p.key("PageDown"), p.key("PageUp")]).toEqual([true, true, false])
    p.shared.head = 1
    p.run(200)
    expect(p.wheel(100)).toBe(true)
    p.run(200)
    expect(p.wheel(100)).toBe(false)
  })

  it("leaves scrolling on a phone to the browser, and a touch stops a link's glide", () => {
    const p = page({ stacked: true })
    expect([p.swipe(400, 200), p.wheel(100), p.key("ArrowDown")]).toEqual([false, false, false])
    p.run(500)
    expect(p.at.y).toBe(0)
    p.at.y = PHONE
    expect([p.swipe(400, 200), p.swipe(200, 400)]).toEqual([false, false])
    p.at.y = 0
    p.shared.stepTo!(3000)
    p.run(500)
    const y = p.at.y
    expect(y).toBeGreaterThan(0)
    p.send("touchstart", { touches: [{ clientX: 0, clientY: 400 }] })
    p.run(500)
    expect([p.at.y, p.html.style.scrollBehavior]).toEqual([y, ""])
  })
})
