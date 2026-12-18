import { describe, expect, it } from 'vitest'
import { SeededRng, shuffle } from '../src/game/rng'

describe('fixed-seed RNG', () => {
  it('repeats the same sequence for the same seed', () => {
    const a = new SeededRng(20261215)
    const b = new SeededRng(20261215)

    const aValues = Array.from({ length: 12 }, () => a.next())
    const bValues = Array.from({ length: 12 }, () => b.next())

    expect(aValues).toEqual(bValues)
  })

  it('keeps every value in [0, 1)', () => {
    const rng = new SeededRng(42)

    for (let i = 0; i < 10_000; i += 1) {
      const value = rng.next()
      expect(value).toBeGreaterThanOrEqual(0)
      expect(value).toBeLessThan(1)
    }
  })

  it('can resume from a saved state', () => {
    const original = new SeededRng(7)
    original.next()
    const saved = original.getState()

    const resumed = new SeededRng(999, saved)

    expect(Array.from({ length: 5 }, () => original.next())).toEqual(
      Array.from({ length: 5 }, () => resumed.next()),
    )
  })

  it('shuffles deterministically without losing items', () => {
    const input = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']
    const first = [...input]
    const second = [...input]

    shuffle(first, new SeededRng(123))
    shuffle(second, new SeededRng(123))

    expect(first).toEqual(second)
    expect([...first].sort()).toEqual([...input].sort())
  })
})
