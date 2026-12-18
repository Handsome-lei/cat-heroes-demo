import { createBattle } from '../src/game/engine'
import { SeededRng } from '../src/game/rng'
import type { BattleState, CardId, HeroId, HeroState } from '../src/game/types'

export function freshBattle(): BattleState {
  return createBattle()
}

/** Replace the hand with test cards and stable, unique uids. */
export function setHand(state: BattleState, cardIds: CardId[]): BattleState {
  state.hand = cardIds.map((cardId, index) => ({
    uid: `test-${cardId}-${index}`,
    cardId,
  }))
  return state
}

export function getHero(state: BattleState, heroId: HeroId): HeroState {
  const hero = state.heroes.find((item) => item.id === heroId)
  if (!hero) {
    throw new Error(`Missing hero: ${heroId}`)
  }
  return hero
}

/** The damage factor the engine will use for the next damage roll. */
export function nextRandomFactor(state: BattleState): number {
  const rng = new SeededRng(state.seed, state.rngState)
  return 0.95 + rng.next() * 0.1
}

export function totalLooseCards(state: BattleState): number {
  return state.hand.length + state.deck.length + state.discard.length
}
