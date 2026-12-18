import {
  CARD_DEFINITIONS,
  getCardDefinition,
} from './cards'
import { createBattle, endTurn, getCardPlayability, playCard } from './engine'
import {
  forecastHeroDamage,
  getIntentSpecForRound,
  MAX_ROUNDS,
  pickTarget,
} from './rules'
import type {
  BattleState,
  CardId,
  HeroId,
} from './types'

export interface BotWeights {
  damage: number
  health: number
  /** Value of shield that survives the boss intent and carries to the next turn. */
  shield: number
  burn: number
  deathPenalty: number
}

export interface BotConfig {
  name: string
  weights: BotWeights
  holdCatGodUntilBurn: boolean
  finalRoundOnlyDamage: boolean
}

export const BALANCED_BOT: BotConfig = {
  name: 'balanced',
  weights: {
    damage: 1,
    health: 1,
    shield: 0,
    burn: 0.75,
    deathPenalty: 35,
  },
  holdCatGodUntilBurn: true,
  finalRoundOnlyDamage: true,
}

export const AGGRESSIVE_BOT: BotConfig = {
  name: 'aggressive',
  weights: {
    damage: 1.2,
    health: 0.7,
    shield: 0,
    burn: 0.75,
    deathPenalty: 25,
  },
  holdCatGodUntilBurn: true,
  finalRoundOnlyDamage: true,
}

export const DEFENSIVE_BOT: BotConfig = {
  name: 'defensive',
  weights: {
    damage: 0.8,
    health: 1.2,
    shield: 0,
    burn: 0.75,
    deathPenalty: 45,
  },
  holdCatGodUntilBurn: true,
  finalRoundOnlyDamage: true,
}

// v0.9: persistent shields make pre-shielding useful. This policy values
// shield left after the forecasted boss attack, so it banks shields across
// rounds instead of only blocking the current hit.
export const SHIELD_SAVER_BOT: BotConfig = {
  name: 'shield-saver',
  weights: {
    damage: 1,
    health: 1,
    shield: 1,
    burn: 0.75,
    deathPenalty: 35,
  },
  holdCatGodUntilBurn: true,
  finalRoundOnlyDamage: true,
}

// With both health weights at zero, these policies never choose a shield or
// heal: they only play damage cards. They are a regression benchmark so a
// rebalance cannot look healthy only because the chosen bot over-defends.
export const ATTACK_ONLY_BOT: BotConfig = {
  name: 'attack-only',
  weights: {
    damage: 1,
    health: 0,
    shield: 0,
    burn: 0.75,
    deathPenalty: 0,
  },
  holdCatGodUntilBurn: true,
  finalRoundOnlyDamage: true,
}

export const ATTACK_ANYTIME_BOT: BotConfig = {
  name: 'attack-anytime',
  weights: {
    damage: 1,
    health: 0,
    shield: 0,
    burn: 0.75,
    deathPenalty: 0,
  },
  holdCatGodUntilBurn: false,
  finalRoundOnlyDamage: true,
}

interface BotAction {
  uid: string
  cardId: CardId
  targetId?: HeroId
}

export interface PlayedCard {
  cardId: CardId
  targetId?: HeroId
  damageToBoss: number
}

export interface GameResult {
  seed: number
  status: BattleState['status']
  endReason: BattleState['endReason']
  rounds: number
  bossHp: number
  remainingHp: number
  totalMaxHp: number
  heroHp: Record<HeroId, number>
  damageDealt: number
  damageTaken: number
  healingDone: number
  shieldAbsorbed: number
  cardPlays: Record<CardId, number>
  cardDamage: Record<CardId, number>
}

export interface TopCard {
  cardId: CardId
  name: string
  plays: number
  share: number
  damage: number
  damageShare: number
}

export interface SimulationSummary {
  botName: string
  games: number
  wins: number
  losses: number
  winRate: number
  timeouts: number
  partyWipes: number
  averageRounds: number
  averageRemainingHp: number
  averageBossHp: number
  averageDamageDealt: number
  averageDamageTaken: number
  cardPlays: Record<CardId, number>
  cardDamage: Record<CardId, number>
  topCards: TopCard[]
  results: GameResult[]
}

const ALL_CARD_IDS = Object.keys(CARD_DEFINITIONS) as CardId[]

function createEmptyCardRecord(): Record<CardId, number> {
  const record = {} as Record<CardId, number>
  for (const cardId of ALL_CARD_IDS) {
    record[cardId] = 0
  }
  return record
}

/** Score a state from the player's point of view. Higher is better. */
export function evaluateState(state: BattleState, bot: BotConfig): number {
  if (state.status === 'victory') {
    return 1_000_000
  }
  if (state.status === 'defeat') {
    return -1_000_000
  }

  const score =
    (state.boss.maxHp - state.boss.hp) * bot.weights.damage +
    (state.boss.burn
      ? Math.min(
          state.boss.hp,
          state.boss.burn.damagePerTurn * state.boss.burn.turns,
        ) * bot.weights.burn
      : 0)

  let heroScore = 0
  const afterAttackHp = state.heroes.map((hero) => hero.hp)
  const afterAttackShield = state.heroes.map((hero) => hero.shield)
  const intent = getIntentSpecForRound(state.round)

  if (intent.targetMode) {
    const target = pickTarget(state.heroes, intent.targetMode)
    if (target) {
      const forecast = forecastHeroDamage(target, intent.damage)
      const targetIndex = state.heroes.findIndex((hero) => hero.id === target.id)
      if (targetIndex >= 0) {
        afterAttackHp[targetIndex] = Math.max(0, target.hp - forecast.hpLoss)
        afterAttackShield[targetIndex] = Math.max(
          0,
          target.shield - forecast.shieldAbsorbed,
        )
      }
    }
  }

  for (let i = 0; i < state.heroes.length; i += 1) {
    const hp = afterAttackHp[i]
    heroScore += hp * bot.weights.health + afterAttackShield[i] * bot.weights.shield
    if (hp <= 0) {
      heroScore -= bot.weights.deathPenalty
    }
  }

  return score + heroScore
}

function wouldWinByEndingTurn(state: BattleState): boolean {
  return (
    state.boss.burn !== null &&
    state.boss.hp <= state.boss.burn.damagePerTurn
  )
}

function candidateActions(state: BattleState, bot: BotConfig): BotAction[] {
  const actions: BotAction[] = []

  for (const card of state.hand) {
    const definition = getCardDefinition(card.cardId)
    if (!getCardPlayability(state, card.uid).playable) {
      continue
    }

    if (bot.finalRoundOnlyDamage && state.round >= MAX_ROUNDS) {
      if (definition.kind !== 'damage') {
        continue
      }
    }

    if (definition.kind === 'shield') {
      for (const hero of state.heroes) {
        if (hero.hp > 0) {
          actions.push({
            uid: card.uid,
            cardId: card.cardId,
            targetId: hero.id,
          })
        }
      }
    } else {
      actions.push({
        uid: card.uid,
        cardId: card.cardId,
      })
    }
  }

  return actions
}

function chooseBestAction(
  state: BattleState,
  bot: BotConfig,
): { action: BotAction; next: BattleState } | null {
  let bestAction: BotAction | null = null
  let bestNext: BattleState | null = null
  let bestScore = evaluateState(state, bot)

  for (const action of candidateActions(state, bot)) {
    const next = playCard(state, action.uid, action.targetId)
    if (next === state) {
      continue
    }

    const definition = getCardDefinition(action.cardId)
    if (
      bot.holdCatGodUntilBurn &&
      definition.id === 'catGod' &&
      !state.boss.burn &&
      state.round < MAX_ROUNDS &&
      next.status !== 'victory'
    ) {
      continue
    }

    const score = evaluateState(next, bot)
    if (score > bestScore) {
      bestScore = score
      bestAction = action
      bestNext = next
    }
  }

  return bestAction && bestNext ? { action: bestAction, next: bestNext } : null
}

function runPlayerTurn(
  initial: BattleState,
  bot: BotConfig,
): { state: BattleState; played: PlayedCard[] } {
  let state = initial
  const played: PlayedCard[] = []
  let guard = 0

  while (state.status === 'playing' && guard < 30) {
    guard += 1

    if (wouldWinByEndingTurn(state)) {
      state = endTurn(state)
      break
    }

    const choice = chooseBestAction(state, bot)
    if (!choice) {
      state = endTurn(state)
      break
    }

    const bossHpBefore = state.boss.hp
    state = choice.next
    played.push({
      cardId: choice.action.cardId,
      targetId: choice.action.targetId,
      damageToBoss: bossHpBefore - state.boss.hp,
    })
  }

  return { state, played }
}

export function simulateGame(seed: number, bot: BotConfig = BALANCED_BOT): GameResult {
  let state = createBattle(seed)
  const cardPlays = createEmptyCardRecord()
  const cardDamage = createEmptyCardRecord()

  while (state.status === 'playing') {
    const turn = runPlayerTurn(state, bot)
    state = turn.state

    for (const played of turn.played) {
      cardPlays[played.cardId] += 1
      cardDamage[played.cardId] += played.damageToBoss
    }
  }

  const remainingHp = state.heroes.reduce((total, hero) => total + hero.hp, 0)
  const totalMaxHp = state.heroes.reduce((total, hero) => total + hero.maxHp, 0)
  const heroHp = Object.fromEntries(
    state.heroes.map((hero) => [hero.id, hero.hp]),
  ) as Record<HeroId, number>

  return {
    seed,
    status: state.status,
    endReason: state.endReason,
    rounds: state.round,
    bossHp: state.boss.hp,
    remainingHp,
    totalMaxHp,
    heroHp,
    damageDealt: state.stats.damageDealt,
    damageTaken: state.stats.damageTaken,
    healingDone: state.stats.healingDone,
    shieldAbsorbed: state.stats.shieldAbsorbed,
    cardPlays,
    cardDamage,
  }
}

export function runSimulation(
  seeds: number[],
  bot: BotConfig = BALANCED_BOT,
): SimulationSummary {
  const results = seeds.map((seed) => simulateGame(seed, bot))
  const cardPlays = createEmptyCardRecord()
  const cardDamage = createEmptyCardRecord()

  let wins = 0
  let timeouts = 0
  let partyWipes = 0

  for (const result of results) {
    if (result.status === 'victory') {
      wins += 1
    }
    if (result.endReason === 'turn-limit') {
      timeouts += 1
    }
    if (result.endReason === 'party-wiped') {
      partyWipes += 1
    }

    for (const cardId of ALL_CARD_IDS) {
      cardPlays[cardId] += result.cardPlays[cardId]
      cardDamage[cardId] += result.cardDamage[cardId]
    }
  }

  const totalPlays = Object.values(cardPlays).reduce((total, count) => total + count, 0)
  const totalCardDamage = Object.values(cardDamage).reduce(
    (total, damage) => total + damage,
    0,
  )

  const topCards = ALL_CARD_IDS.map((cardId) => ({
    cardId,
    name: getCardDefinition(cardId).name,
    plays: cardPlays[cardId],
    share: totalPlays > 0 ? cardPlays[cardId] / totalPlays : 0,
    damage: cardDamage[cardId],
    damageShare: totalCardDamage > 0 ? cardDamage[cardId] / totalCardDamage : 0,
  }))
    .sort((a, b) => {
      if (b.plays !== a.plays) {
        return b.plays - a.plays
      }
      return b.damage - a.damage
    })
    .slice(0, 3)

  const games = results.length
  const sum = (pick: (result: GameResult) => number) =>
    results.reduce((total, result) => total + pick(result), 0)

  return {
    botName: bot.name,
    games,
    wins,
    losses: games - wins,
    winRate: games > 0 ? wins / games : 0,
    timeouts,
    partyWipes,
    averageRounds: games > 0 ? sum((result) => result.rounds) / games : 0,
    averageRemainingHp: games > 0 ? sum((result) => result.remainingHp) / games : 0,
    averageBossHp: games > 0 ? sum((result) => result.bossHp) / games : 0,
    averageDamageDealt: games > 0 ? sum((result) => result.damageDealt) / games : 0,
    averageDamageTaken: games > 0 ? sum((result) => result.damageTaken) / games : 0,
    cardPlays,
    cardDamage,
    topCards,
    results,
  }
}

export function buildSeedRange(start: number, count: number): number[] {
  return Array.from({ length: count }, (_, index) => start + index)
}
