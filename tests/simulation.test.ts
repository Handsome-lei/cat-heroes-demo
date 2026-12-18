import { describe, expect, it } from 'vitest'
import {
  ATTACK_ANYTIME_BOT,
  ATTACK_ONLY_BOT,
  BALANCED_BOT,
  SHIELD_SAVER_BOT,
  buildSeedRange,
  runSimulation,
  simulateGame,
} from '../src/game/simulate'

describe('simulation harness', () => {
  it('is deterministic for a fixed seed', () => {
    expect(simulateGame(7, BALANCED_BOT)).toEqual(simulateGame(7, BALANCED_BOT))
  })

  it('aggregates a 20-game seed range and tracks the most-used cards', () => {
    const summary = runSimulation(buildSeedRange(1, 20), BALANCED_BOT)

    expect(summary.games).toBe(20)
    expect(summary.wins + summary.losses).toBe(20)
    expect(summary.topCards).toHaveLength(3)
    expect(summary.winRate).toBeGreaterThanOrEqual(0)
    expect(summary.winRate).toBeLessThanOrEqual(1)
    expect(Object.values(summary.cardPlays).reduce((total, count) => total + count, 0)).toBeGreaterThan(0)
    expect(summary.averageRounds).toBeGreaterThanOrEqual(1)
  })

  it('records per-seed results', () => {
    const summary = runSimulation(buildSeedRange(10, 3), BALANCED_BOT)

    expect(summary.results.map((result) => result.seed)).toEqual([10, 11, 12])
    expect(summary.results.every((result) => result.rounds >= 1)).toBe(true)
  })

  it('keeps the attack-only benchmarks free of shield and heal plays', () => {
    for (const bot of [ATTACK_ONLY_BOT, ATTACK_ANYTIME_BOT]) {
      const summary = runSimulation(buildSeedRange(1, 20), bot)

      expect(summary.cardPlays.tailGuard).toBe(0)
      expect(summary.cardPlays.waterVeil).toBe(0)
      expect(summary.cardPlays.heal).toBe(0)
    }
  })

  it('runs a shield-saving policy separately from balanced and attack-only policies', () => {
    const summary = runSimulation(buildSeedRange(1, 20), SHIELD_SAVER_BOT)

    expect(summary.games).toBe(20)
    expect(summary.cardPlays.tailGuard + summary.cardPlays.waterVeil).toBeGreaterThan(0)
    expect(summary.winRate).toBeGreaterThanOrEqual(0)
    expect(summary.winRate).toBeLessThanOrEqual(1)
  })
})
