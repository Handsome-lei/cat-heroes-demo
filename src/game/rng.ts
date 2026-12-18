/**
 * Deterministic 32-bit PRNG (mulberry32).
 *
 * The battle stores the last internal state as a plain number so it can be
 * cloned, reset and serialized without carrying a live RNG object around.
 */
export class SeededRng {
  private state: number

  constructor(seed: number, savedState?: number) {
    this.state = (savedState ?? seed) >>> 0
  }

  /** Returns a float in [0, 1). */
  next(): number {
    this.state = (this.state + 0x6d2b79f5) >>> 0
    let t = this.state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }

  /** The value to store in BattleState.rngState after using this RNG. */
  getState(): number {
    return this.state
  }
}

/** In-place Fisher-Yates shuffle using the shared seeded RNG. */
export function shuffle<T>(items: T[], rng: SeededRng): void {
  for (let i = items.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng.next() * (i + 1))
    const current = items[i]
    items[i] = items[j]
    items[j] = current
  }
}
