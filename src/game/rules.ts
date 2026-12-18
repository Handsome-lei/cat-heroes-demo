import type {
  BossIntentKind,
  BossState,
  Element,
  HeroId,
  HeroState,
} from './types'

export const DEFAULT_SEED = 20261215
export const MAX_ROUNDS = 10
export const STARTING_HAND = 5
export const DRAW_PER_TURN = 2
export const MAX_HAND_SIZE = 8
export const MAX_ENERGY = 3
export const SHIELD_CAP = 30
export const BOSS_MAX_HP = 260

export const HERO_ORDER: readonly HeroId[] = ['orange', 'black', 'white']

export const ELEMENT_LABELS: Record<Element, string> = {
  physical: '物理',
  fire: '火',
  wind: '风',
  water: '水',
  nature: '自然',
}

const STRONG_AGAINST: Partial<Record<Element, Element>> = {
  fire: 'wind',
  wind: 'water',
  water: 'fire',
}

export function getElementMultiplier(attacker: Element, defender: Element): number {
  if (STRONG_AGAINST[attacker] === defender) {
    return 1.5
  }
  if (STRONG_AGAINST[defender] === attacker) {
    return 0.75
  }
  return 1
}

export interface HeroTemplate {
  id: HeroId
  name: string
  role: string
  maxHp: number
  passive: string
}

export const HERO_TEMPLATES: readonly HeroTemplate[] = [
  {
    id: 'orange',
    name: '橘猫战士',
    role: '坦克 / 护盾',
    maxHp: 80,
    passive: '每回合首次受伤 -2',
  },
  {
    id: 'black',
    name: '黑猫刺客',
    role: '单体输出',
    maxHp: 60,
    passive: 'Boss 低于 50% 时，伤害牌 +3',
  },
  {
    id: 'white',
    name: '白猫祭司',
    role: '治疗 / 辅助',
    maxHp: 60,
    passive: '存活时治疗 +2',
  },
]

export function createHeroes(): HeroState[] {
  return HERO_TEMPLATES.map((template) => ({
    id: template.id,
    name: template.name,
    role: template.role,
    maxHp: template.maxHp,
    hp: template.maxHp,
    shield: 0,
    burn: null,
    firstDamageTakenThisRound: false,
    passive: template.passive,
  }))
}

export function createBoss(): BossState {
  return {
    id: 'boss',
    name: '机械鼠王',
    element: 'wind',
    maxHp: BOSS_MAX_HP,
    hp: BOSS_MAX_HP,
    burn: null,
  }
}

export function isAlive(hero: HeroState): boolean {
  return hero.hp > 0
}

export type TargetMode = 'highest' | 'lowest'

export function pickTarget(heroes: HeroState[], mode: TargetMode): HeroState | null {
  let chosen: HeroState | null = null

  for (const hero of heroes) {
    if (!isAlive(hero)) {
      continue
    }

    if (!chosen) {
      chosen = hero
      continue
    }

    if (mode === 'highest' ? hero.hp > chosen.hp : hero.hp < chosen.hp) {
      chosen = hero
    }
  }

  return chosen
}

export interface IntentSpec {
  kind: BossIntentKind
  label: string
  damage: number
  targetMode: TargetMode | null
}

const INTENT_SEQUENCE: readonly BossIntentKind[] = ['attack', 'charge', 'heavy']

/**
 * Boss damage is kept in one object so balance passes can vary it without
 * touching the targeting or scheduling rules.
 */
export const BOSS_INTENT_DAMAGE = {
  normal: 32,
  heavy: 72,
}

/**
 * v0.4 mechanic: only during the boss's charge round, after a damage card
 * resolves, the boss counters the living cat with the lowest HP for this much
 * damage. Set to 0 to disable.
 */
export const BOSS_COUNTER_DAMAGE = {
  damage: 14,
}

/** v0.6: the boss's heavy attack weakens the party's damage cards by 25%. */
export const WEAKENED_DAMAGE_MULTIPLIER = 0.75

const INTENT_SPECS: Record<
  BossIntentKind,
  Omit<IntentSpec, 'kind' | 'damage'>
> = {
  attack: {
    label: '普攻',
    targetMode: 'highest',
  },
  charge: {
    label: '蓄力',
    targetMode: null,
  },
  heavy: {
    // The cycle always places the heavy attack directly after charging.
    label: '重击',
    targetMode: 'lowest',
  },
}

export function getIntentKindForRound(round: number): BossIntentKind {
  const index = (((round - 1) % INTENT_SEQUENCE.length) + INTENT_SEQUENCE.length) %
    INTENT_SEQUENCE.length
  return INTENT_SEQUENCE[index]
}

export function getIntentSpecForRound(round: number): IntentSpec {
  const kind = getIntentKindForRound(round)
  const damage =
    kind === 'attack'
      ? BOSS_INTENT_DAMAGE.normal
      : kind === 'heavy'
        ? BOSS_INTENT_DAMAGE.heavy
        : 0

  return { kind, ...INTENT_SPECS[kind], damage }
}

export interface DamageInput {
  baseDamage: number
  attackElement: Element
  defenderElement: Element
  randomFactor: number
  comboBonus: number
  blackCatBonus: number
  conditionalBonus: number
}

export interface DamageResult {
  multiplier: number
  roundedBase: number
  flatBonus: number
  finalDamage: number
}

/**
 * Final damage for a damage card:
 * max(0, round(base * elementMultiplier * randomFactor) + flat bonuses)
 */
export function resolveDamage(input: DamageInput): DamageResult {
  const multiplier = getElementMultiplier(input.attackElement, input.defenderElement)
  const roundedBase = Math.round(input.baseDamage * multiplier * input.randomFactor)
  const flatBonus =
    Math.max(0, input.comboBonus) +
    Math.max(0, input.blackCatBonus) +
    Math.max(0, input.conditionalBonus)

  return {
    multiplier,
    roundedBase,
    flatBonus,
    finalDamage: Math.max(0, roundedBase + flatBonus),
  }
}

export interface HeroDamageForecast {
  incomingAfterPassive: number
  shieldAbsorbed: number
  hpLoss: number
  tankPassiveApplied: boolean
}

/**
 * Pure preview of one incoming hit against a hero. The real operation lives
 * in engine.ts, but both use the same order: passive, shield, then HP.
 */
export function forecastHeroDamage(
  hero: HeroState,
  rawDamage: number,
): HeroDamageForecast {
  if (hero.hp <= 0) {
    return {
      incomingAfterPassive: 0,
      shieldAbsorbed: 0,
      hpLoss: 0,
      tankPassiveApplied: false,
    }
  }

  let incomingAfterPassive = rawDamage
  const tankPassiveApplied =
    hero.id === 'orange' && !hero.firstDamageTakenThisRound && rawDamage > 0

  if (tankPassiveApplied) {
    incomingAfterPassive = Math.max(0, rawDamage - 2)
  }

  const shieldAbsorbed = Math.min(hero.shield, incomingAfterPassive)
  const hpLoss = Math.min(
    hero.hp,
    Math.max(0, incomingAfterPassive - shieldAbsorbed),
  )

  return {
    incomingAfterPassive,
    shieldAbsorbed,
    hpLoss,
    tankPassiveApplied,
  }
}
