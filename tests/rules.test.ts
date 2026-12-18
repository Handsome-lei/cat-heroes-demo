import { describe, expect, it } from 'vitest'
import {
  createHeroes,
  forecastHeroDamage,
  getElementMultiplier,
  getIntentKindForRound,
  getIntentSpecForRound,
  pickTarget,
  resolveDamage,
} from '../src/game/rules'

describe('元素克制', () => {
  it('computes fire -> wind -> water -> fire', () => {
    expect(getElementMultiplier('fire', 'wind')).toBe(1.5)
    expect(getElementMultiplier('wind', 'water')).toBe(1.5)
    expect(getElementMultiplier('water', 'fire')).toBe(1.5)
  })

  it('computes reverse matchups at 0.75', () => {
    expect(getElementMultiplier('wind', 'fire')).toBe(0.75)
    expect(getElementMultiplier('water', 'wind')).toBe(0.75)
    expect(getElementMultiplier('fire', 'water')).toBe(0.75)
  })

  it('keeps same element, physical and nature neutral', () => {
    expect(getElementMultiplier('wind', 'wind')).toBe(1)
    expect(getElementMultiplier('physical', 'wind')).toBe(1)
    expect(getElementMultiplier('nature', 'wind')).toBe(1)
  })
})

describe('伤害公式', () => {
  it('applies element before rounding and adds flat bonuses afterwards', () => {
    const result = resolveDamage({
      baseDamage: 18,
      attackElement: 'fire',
      defenderElement: 'wind',
      randomFactor: 1,
      comboBonus: 5,
      blackCatBonus: 0,
      conditionalBonus: 0,
    })

    expect(result).toMatchObject({
      multiplier: 1.5,
      roundedBase: 27,
      flatBonus: 5,
      finalDamage: 32,
    })
  })

  it('rounds the multiplied base using Math.round', () => {
    const result = resolveDamage({
      baseDamage: 6,
      attackElement: 'water',
      defenderElement: 'wind',
      randomFactor: 1,
      comboBonus: 0,
      blackCatBonus: 0,
      conditionalBonus: 0,
    })

    expect(result.roundedBase).toBe(5)
    expect(result.finalDamage).toBe(5)
  })

  it('adds combo, black-cat and Cat God bonuses as flat values', () => {
    const result = resolveDamage({
      baseDamage: 30,
      attackElement: 'fire',
      defenderElement: 'wind',
      randomFactor: 1,
      comboBonus: 5,
      blackCatBonus: 3,
      conditionalBonus: 10,
    })

    expect(result.finalDamage).toBe(63)
  })
})

describe('Boss 意图循环', () => {
  it('cycles attack 32 -> charge -> heavy 72 -> attack', () => {
    expect(getIntentKindForRound(1)).toBe('attack')
    expect(getIntentKindForRound(2)).toBe('charge')
    expect(getIntentKindForRound(3)).toBe('heavy')
    expect(getIntentKindForRound(4)).toBe('attack')

    expect(getIntentSpecForRound(1).damage).toBe(32)
    expect(getIntentSpecForRound(2).damage).toBe(0)
    expect(getIntentSpecForRound(3).damage).toBe(72)
  })
})

describe('目标与承伤预览', () => {
  it('picks the highest and lowest current HP, using order for ties', () => {
    const heroes = createHeroes()
    heroes[0].hp = 50
    heroes[1].hp = 40
    heroes[2].hp = 40

    expect(pickTarget(heroes, 'highest')?.id).toBe('orange')
    expect(pickTarget(heroes, 'lowest')?.id).toBe('black')
  })

  it('skips dead heroes', () => {
    const heroes = createHeroes()
    heroes[0].hp = 0
    heroes[1].hp = 30
    heroes[2].hp = 10

    expect(pickTarget(heroes, 'highest')?.id).toBe('black')
    expect(pickTarget(heroes, 'lowest')?.id).toBe('white')
  })

  it('reduces the orange cat first hit by 2 before shield and HP', () => {
    const heroes = createHeroes()
    heroes[0].shield = 30
    const forecast = forecastHeroDamage(heroes[0], 45)

    expect(forecast).toMatchObject({
      incomingAfterPassive: 43,
      shieldAbsorbed: 30,
      hpLoss: 13,
      tankPassiveApplied: true,
    })
  })

  it('does not apply the tank passive twice in one round', () => {
    const heroes = createHeroes()
    heroes[0].shield = 30
    heroes[0].firstDamageTakenThisRound = true

    const forecast = forecastHeroDamage(heroes[0], 45)

    expect(forecast.tankPassiveApplied).toBe(false)
    expect(forecast.shieldAbsorbed).toBe(30)
    expect(forecast.hpLoss).toBe(15)
  })
})
