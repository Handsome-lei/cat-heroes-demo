import { describe, expect, it } from 'vitest'
import { getCardDefinition } from '../src/game/cards'
import {
  createBattle,
  endTurn,
  getBossIntentView,
  getCardPlayability,
  isPartyWeakened,
  playCard,
  restartBattle,
} from '../src/game/engine'
import {
  DEFAULT_SEED,
  MAX_ENERGY,
  MAX_HAND_SIZE,
  MAX_ROUNDS,
  SHIELD_CAP,
  WEAKENED_DAMAGE_MULTIPLIER,
  resolveDamage,
} from '../src/game/rules'
import type { BattleState, CardId, HeroId } from '../src/game/types'
import {
  freshBattle,
  getHero,
  nextRandomFactor,
  setHand,
  totalLooseCards,
} from './helpers'

function copyFreshBattle(cardIds: CardId[], energy: number): BattleState {
  const state = freshBattle()
  setHand(state, cardIds)
  state.energy = energy
  return state
}

describe('初始化与固定种子', () => {
  it('starts with the expected units, energy, hand and deck', () => {
    const state = createBattle()

    expect(state.status).toBe('playing')
    expect(state.round).toBe(1)
    expect(state.energy).toBe(MAX_ENERGY)
    expect(state.seed).toBe(DEFAULT_SEED)
    expect(state.hand).toHaveLength(5)
    expect(state.deck).toHaveLength(7)
    expect(state.discard).toHaveLength(0)
    expect(state.heroes.map((hero) => hero.hp)).toEqual([80, 60, 60])
    expect(state.heroes.map((hero) => hero.shield)).toEqual([0, 0, 0])
    expect(state.boss).toMatchObject({
      name: '机械鼠王',
      element: 'wind',
      hp: 260,
      maxHp: 260,
      burn: null,
    })
    expect(totalLooseCards(state)).toBe(12)
  })

  it('creates the exact same battle for the same seed', () => {
    expect(createBattle()).toEqual(createBattle())
  })

  it('can create another shuffle for a different seed', () => {
    expect(createBattle(20261216).hand).not.toEqual(createBattle().hand)
  })

  it('reproduces the initial state and RNG after restarting', () => {
    const initial = createBattle()
    const firstDamageCard = initial.hand.find(
      (card) => getCardDefinition(card.cardId).kind === 'damage',
    )

    expect(firstDamageCard).toBeDefined()
    const progressed = playCard(initial, firstDamageCard!.uid)

    expect(progressed).not.toEqual(initial)
    expect(restartBattle()).toEqual(initial)
  })

  it('shows attack 32 on turn 1 and applies the tank passive in the forecast', () => {
    const intent = getBossIntentView(createBattle())

    expect(intent).toMatchObject({
      kind: 'attack',
      label: '普攻',
      rawDamage: 32,
      targetId: 'orange',
      targetName: '橘猫战士',
      expectedHpLoss: 30,
      expectedShieldAbsorb: 0,
      tankPassiveApplied: true,
      nextHint: null,
    })
  })
})

describe('回合、抽牌与 Boss 意图', () => {
  it('applies turn 1 normal attack, then starts turn 2 with a charge intent', () => {
    let state = createBattle()
    state = endTurn(state)

    expect(state.round).toBe(2)
    expect(getHero(state, 'orange').hp).toBe(50)
    expect(getHero(state, 'orange').firstDamageTakenThisRound).toBe(false)
    expect(state.energy).toBe(MAX_ENERGY)
    expect(state.hand).toHaveLength(7)
    expect(getBossIntentView(state)).toMatchObject({
      kind: 'charge',
      rawDamage: 0,
      targetId: null,
    })
    expect(getBossIntentView(state).nextHint).toMatchObject({
      label: '重击',
      rawDamage: 72,
      targetId: 'orange',
      targetName: '橘猫战士',
    })
  })

  it('does not draw extra cards at the start of turn 1', () => {
    const first = createBattle()
    const second = createBattle()

    expect(first.hand).toHaveLength(5)
    expect(first.hand.map((card) => card.uid)).toEqual(second.hand.map((card) => card.uid))
  })

  it('charges on turn 2 and kills the lowest-HP hero with the 72 heavy on turn 3', () => {
    let state = createBattle()
    state = endTurn(state) // T1 normal attack -> T2 charge
    state = endTurn(state) // T2 charge -> T3 heavy

    expect(state.round).toBe(3)
    expect(getHero(state, 'orange').hp).toBe(50)
    expect(getHero(state, 'black').hp).toBe(60)
    expect(getBossIntentView(state)).toMatchObject({
      kind: 'heavy',
      rawDamage: 72,
      targetId: 'orange',
      expectedHpLoss: 50,
    })

    state = endTurn(state) // T3 heavy -> T4 normal
    expect(getHero(state, 'orange').hp).toBe(0)
    expect(getHero(state, 'black').hp).toBe(60)
    expect(getBossIntentView(state)).toMatchObject({
      kind: 'attack',
      rawDamage: 32,
      targetId: 'black',
      expectedHpLoss: 32,
    })
  })

  it('resets the tank passive flag at the start of the next round', () => {
    const state = freshBattle()
    getHero(state, 'orange').firstDamageTakenThisRound = true

    const nextRound = endTurn(state)

    // With the flag already used, the first hit is not reduced by 2.
    expect(getHero(nextRound, 'orange').hp).toBe(48)
    // Starting round 2 clears the flag again.
    expect(getHero(nextRound, 'orange').firstDamageTakenThisRound).toBe(false)
  })

  it('times out after the end of round 10 when the boss is still alive', () => {
    const state = freshBattle()
    state.round = MAX_ROUNDS

    const next = endTurn(state)

    expect(next.round).toBe(MAX_ROUNDS)
    expect(next.status).toBe('defeat')
    expect(next.endReason).toBe('turn-limit')
    expect(next.heroes.some((hero) => hero.hp > 0)).toBe(true)
    expect(next.logs.at(-1)?.text).toContain('超时失败')
  })
})

describe('手牌上限、牌库与弃牌堆', () => {
  it('burns the newly drawn card when the hand is full', () => {
    let state = createBattle()
    state = endTurn(state) // T2: draw 2, hand 7
    state = endTurn(state) // T3: draw 2 -> hand 8, one overflow

    expect(state.round).toBe(3)
    expect(state.hand).toHaveLength(MAX_HAND_SIZE)
    expect(state.deck).toHaveLength(3)
    expect(state.discard).toHaveLength(1)
    expect(state.logs.some((log) => log.text.includes('手牌已满'))).toBe(true)
    expect(state.logs.some((log) => log.text.includes('被爆掉'))).toBe(true)
  })

  it('refills the deck from the discard pile when it runs out', () => {
    let state = createBattle()
    state = endTurn(state) // round 2
    state = endTurn(state) // round 3, first overflow
    state = endTurn(state) // round 4
    state = endTurn(state) // round 5, discard pile is reshuffled

    expect(state.round).toBe(5)
    expect(state.hand).toHaveLength(MAX_HAND_SIZE)
    expect(state.deck).toHaveLength(3)
    expect(state.discard).toHaveLength(1)
    expect(totalLooseCards(state)).toBe(12)
    expect(state.logs.some((log) => log.text.includes('洗回牌库'))).toBe(true)
  })

  it('moves a played card out of hand into the discard pile', () => {
    const state = copyFreshBattle(['claw'], 1)
    const playedUid = state.hand[0].uid
    const next = playCard(state, playedUid)

    expect(next.hand).toHaveLength(0)
    expect(next.discard.map((card) => card.uid)).toContain(playedUid)
    expect(next.comboCount).toBe(1)
  })

  it('draws after damage and does not shuffle the currently resolving card', () => {
    let state = copyFreshBattle(['windBlade'], 1)
    state.deck = []
    state.discard = [{ uid: 'recycled-claw', cardId: 'claw' }]
    const windBladeUid = state.hand[0].uid

    const next = playCard(state, windBladeUid)

    expect(next.hand.map((card) => card.uid)).toEqual(['recycled-claw'])
    expect(next.discard.map((card) => card.uid)).toEqual([windBladeUid])
    expect(next.logs.some((log) => log.text.includes('风刃：抽 2 张牌'))).toBe(true)
  })

  it('windBlade draws two cards after its damage', () => {
    const state = copyFreshBattle(['windBlade'], 1)
    const windBladeUid = state.hand[0].uid
    const deckBefore = state.deck.length

    const next = playCard(state, windBladeUid)

    expect(next.hand).toHaveLength(2)
    expect(next.deck).toHaveLength(deckBefore - 2)
    expect(next.discard.map((card) => card.uid)).toEqual([windBladeUid])
    expect(next.logs.filter((log) => log.text.includes('抽到「'))).toHaveLength(2)
  })
})

describe('能量与出牌校验', () => {
  it('spends energy, rejects unaffordable cards, and resets next round', () => {
    let state = copyFreshBattle(['claw', 'catGod'], 1)
    const godUid = state.hand[1].uid

    state = playCard(state, state.hand[0].uid)
    expect(state.energy).toBe(0)
    expect(state.hand.map((card) => card.uid)).toEqual([godUid])

    const rejected = playCard(state, godUid)
    expect(rejected).toBe(state)
    expect(getCardPlayability(state, godUid)).toEqual({
      playable: false,
      reason: '能量不足',
    })

    state = endTurn(state)
    expect(state.energy).toBe(MAX_ENERGY)
  })

  it('allows a 0-cost card without spending energy', () => {
    let state = copyFreshBattle(['waterBomb'], 0)

    state = playCard(state, state.hand[0].uid)

    expect(state.energy).toBe(0)
    expect(state.comboCount).toBe(1)
  })

  it('rejects a shield card aimed at a dead hero', () => {
    const state = copyFreshBattle(['tailGuard'], 1)
    const white = getHero(state, 'white')
    white.hp = 0
    const before = state
    const next = playCard(state, state.hand[0].uid, 'white')

    expect(next).toBe(before)
    expect(next.hand).toHaveLength(1)
    expect(next.energy).toBe(1)
  })
})

describe('伤害、元素倍率与连击', () => {
  it('applies the displayed multiplier and seeded random roll to a damage card', () => {
    const state = copyFreshBattle(['claw'], 1)
    const randomFactor = nextRandomFactor(state)
    const expected = resolveDamage({
      baseDamage: 10,
      attackElement: 'physical',
      defenderElement: 'wind',
      randomFactor,
      comboBonus: 0,
      blackCatBonus: 0,
      conditionalBonus: 0,
    })

    const next = playCard(state, state.hand[0].uid)

    expect(next.boss.hp).toBe(260 - expected.finalDamage)
    expect(next.stats.damageDealt).toBe(expected.finalDamage)
    expect(next.status).toBe('playing')
  })

  it('adds +5 from the third damage card of the turn, not the first two', () => {
    let state = copyFreshBattle(['waterBomb', 'waterBomb', 'waterBomb'], 0)
    const factors: number[] = []

    // Compute the three factors the engine will consume, in order.
    let probe = state
    for (let i = 0; i < 3; i += 1) {
      const factor = nextRandomFactor(probe)
      factors.push(factor)
      probe = playCard(probe, probe.hand[0].uid)
    }

    const expected = factors.map((factor, index) =>
      resolveDamage({
        baseDamage: 5,
        attackElement: 'water',
        defenderElement: 'wind',
        randomFactor: factor,
        comboBonus: index >= 2 ? 5 : 0,
        blackCatBonus: 0,
        conditionalBonus: 0,
      }).finalDamage,
    )

    const first = playCard(state, state.hand[0].uid)
    expect(first.comboCount).toBe(1)
    expect(first.boss.hp).toBe(260 - expected[0])
    expect(first.logs.at(-1)?.text).not.toContain('连击 +5')

    const second = playCard(first, first.hand[0].uid)
    expect(second.comboCount).toBe(2)
    expect(second.boss.hp).toBe(260 - expected[0] - expected[1])
    expect(second.logs.at(-1)?.text).not.toContain('连击 +5')

    const third = playCard(second, second.hand[0].uid)
    expect(third.comboCount).toBe(3)
    expect(third.boss.hp).toBe(260 - expected[0] - expected[1] - expected[2])
    expect(third.logs.some((log) => log.text.includes('连击 +5'))).toBe(true)

    // The next round resets the combo counter.
    const nextRound = endTurn(third)
    expect(nextRound.comboCount).toBe(0)
  })

  it('applies black-cat +3 only while the boss is strictly below half HP and the cat is alive', () => {
    const state = copyFreshBattle(['claw'], 1)
    state.boss.hp = 129
    const randomFactor = nextRandomFactor(state)
    const expected = resolveDamage({
      baseDamage: 10,
      attackElement: 'physical',
      defenderElement: 'wind',
      randomFactor,
      comboBonus: 0,
      blackCatBonus: 3,
      conditionalBonus: 0,
    })

    const next = playCard(state, state.hand[0].uid)

    expect(next.boss.hp).toBe(129 - expected.finalDamage)
    expect(next.logs.some((log) => log.text.includes('黑猫被动 +3'))).toBe(true)

    const atHalf = copyFreshBattle(['claw'], 1)
    atHalf.boss.hp = 130
    const atHalfExpected = resolveDamage({
      baseDamage: 10,
      attackElement: 'physical',
      defenderElement: 'wind',
      randomFactor: nextRandomFactor(atHalf),
      comboBonus: 0,
      blackCatBonus: 0,
      conditionalBonus: 0,
    })
    expect(playCard(atHalf, atHalf.hand[0].uid).boss.hp).toBe(130 - atHalfExpected.finalDamage)

    const deadCat = copyFreshBattle(['claw'], 1)
    deadCat.boss.hp = 129
    getHero(deadCat, 'black').hp = 0
    const deadCatExpected = resolveDamage({
      baseDamage: 10,
      attackElement: 'physical',
      defenderElement: 'wind',
      randomFactor: nextRandomFactor(deadCat),
      comboBonus: 0,
      blackCatBonus: 0,
      conditionalBonus: 0,
    })
    expect(playCard(deadCat, deadCat.hand[0].uid).boss.hp).toBe(129 - deadCatExpected.finalDamage)
  })

  it('adds the Cat God +10 as a flat bonus only when the boss is already burning', () => {
    const state = copyFreshBattle(['catGod'], 3)
    state.boss.hp = 100
    state.comboCount = 2
    state.boss.burn = { damagePerTurn: 3, turns: 2 }
    const randomFactor = nextRandomFactor(state)
    const expected = resolveDamage({
      baseDamage: 24,
      attackElement: 'fire',
      defenderElement: 'wind',
      randomFactor,
      comboBonus: 5,
      blackCatBonus: 3,
      conditionalBonus: 10,
    })

    const next = playCard(state, state.hand[0].uid)

    expect(next.boss.hp).toBe(100 - expected.finalDamage)
    expect(next.logs.some((log) => log.text.includes('喵神 +10'))).toBe(true)
    expect(next.boss.burn).toEqual({ damagePerTurn: 3, turns: 2 })

    const notBurning = copyFreshBattle(['catGod'], 3)
    notBurning.boss.hp = 200
    const noBurnExpected = resolveDamage({
      baseDamage: 24,
      attackElement: 'fire',
      defenderElement: 'wind',
      randomFactor: nextRandomFactor(notBurning),
      comboBonus: 0,
      blackCatBonus: 0,
      conditionalBonus: 0,
    })
    const noBurnNext = playCard(notBurning, notBurning.hand[0].uid)
    expect(noBurnNext.boss.hp).toBe(200 - noBurnExpected.finalDamage)
    expect(noBurnNext.boss.burn).toBeNull()
  })
})

describe('护盾、治疗、燃烧', () => {
  it('stacks shield on one cat up to 30 and keeps unused shield across rounds', () => {
    let state = copyFreshBattle(['tailGuard', 'tailGuard', 'tailGuard'], 3)
    const targetId: HeroId = 'black'

    state = playCard(state, state.hand[0].uid, targetId)
    expect(getHero(state, 'black').shield).toBe(10)

    state = playCard(state, state.hand[0].uid, targetId)
    expect(getHero(state, 'black').shield).toBe(20)

    state = playCard(state, state.hand[0].uid, targetId)
    expect(getHero(state, 'black').shield).toBe(SHIELD_CAP)
    expect(state.logs.some((log) => log.text.includes('已达上限'))).toBe(true)

    state = endTurn(state)
    expect(getHero(state, 'black').shield).toBe(SHIELD_CAP)
    expect(state.stats.shieldAbsorbed).toBe(0)
    expect(state.stats.damageTaken).toBe(30)
  })

  it('consumes shield before HP when the boss attacks', () => {
    let state = copyFreshBattle(['tailGuard'], 1)
    state = playCard(state, state.hand[0].uid, 'orange')
    expect(getHero(state, 'orange').shield).toBe(10)

    state = endTurn(state)
    expect(getHero(state, 'orange').hp).toBe(60)
    expect(getHero(state, 'orange').shield).toBe(0)
    expect(state.stats.shieldAbsorbed).toBe(10)
    expect(state.stats.damageTaken).toBe(20)
  })

  it('clears a cat burn with 0-cost Water Veil while granting 6 shield', () => {
    let state = copyFreshBattle(['waterVeil'], 0)
    const orange = getHero(state, 'orange')
    orange.burn = { damagePerTurn: 3, turns: 2 }

    state = playCard(state, state.hand[0].uid, 'orange')

    const updatedOrange = getHero(state, 'orange')
    expect(state.energy).toBe(0)
    expect(updatedOrange.burn).toBeNull()
    expect(updatedOrange.shield).toBe(6)
    expect(state.logs.some((log) => log.text.includes('燃烧被清除'))).toBe(true)
  })

  it('heals the lowest-HP living cat and adds +2 only while the priest is alive', () => {
    let state = copyFreshBattle(['heal'], 1)
    getHero(state, 'black').hp = 45
    getHero(state, 'white').hp = 50
    getHero(state, 'orange').hp = 80

    state = playCard(state, state.hand[0].uid)
    expect(getHero(state, 'black').hp).toBe(55)
    expect(state.stats.healingDone).toBe(10)

    const noPriest = copyFreshBattle(['heal'], 1)
    getHero(noPriest, 'black').hp = 45
    getHero(noPriest, 'white').hp = 0
    const noPriestNext = playCard(noPriest, noPriest.hand[0].uid)
    expect(getHero(noPriestNext, 'black').hp).toBe(53)
    expect(noPriestNext.stats.healingDone).toBe(8)
  })

  it('skips full-HP cats and heals the injured orange cat even when its HP is higher', () => {
    let state = copyFreshBattle(['heal'], 1)
    getHero(state, 'orange').hp = 72

    state = playCard(state, state.hand[0].uid)

    expect(getHero(state, 'orange').hp).toBe(80)
    expect(getHero(state, 'black').hp).toBe(60)
    expect(getHero(state, 'white').hp).toBe(60)
    expect(state.stats.healingDone).toBe(8)
  })

  it('heals the lowest-HP injured cat rather than any full-HP cat', () => {
    let state = copyFreshBattle(['heal'], 1)
    getHero(state, 'orange').hp = 72
    getHero(state, 'black').hp = 45

    state = playCard(state, state.hand[0].uid)

    expect(getHero(state, 'orange').hp).toBe(72)
    expect(getHero(state, 'black').hp).toBe(55)
    expect(getHero(state, 'white').hp).toBe(60)
    expect(state.stats.healingDone).toBe(10)
  })

  it('does not allow a heal card when every living cat is at full HP', () => {
    const state = copyFreshBattle(['heal'], 1)
    const uid = state.hand[0].uid

    expect(getCardPlayability(state, uid)).toEqual({
      playable: false,
      reason: '没有需要治疗的猫',
    })
    expect(playCard(state, uid)).toBe(state)
  })

  it('does not overheal beyond a hero maximum', () => {
    let state = copyFreshBattle(['heal'], 1)
    getHero(state, 'black').hp = 55
    getHero(state, 'white').hp = 60
    getHero(state, 'orange').hp = 80

    state = playCard(state, state.hand[0].uid)

    expect(getHero(state, 'black').hp).toBe(60)
    expect(state.stats.healingDone).toBe(5)
  })

  it('applies burn, ticks 3 before the boss acts, and expires after two ticks', () => {
    let state = copyFreshBattle(['flameClaw'], 2)
    state = playCard(state, state.hand[0].uid)

    expect(state.boss.burn).toEqual({ damagePerTurn: 3, turns: 2 })
    const afterCardHp = state.boss.hp

    state = endTurn(state) // round 1 end: burn tick, then boss normal attack
    expect(state.boss.hp).toBe(afterCardHp - 3)
    expect(state.boss.burn?.turns).toBe(1)

    state = endTurn(state) // round 2 end: burn tick, then boss charge
    expect(state.boss.hp).toBe(afterCardHp - 6)
    expect(state.boss.burn).toBeNull()

    state = endTurn(state) // round 3 end: no burn left
    expect(state.boss.hp).toBe(afterCardHp - 6)
  })

  it('refreshes burn duration without stacking extra ticks', () => {
    let state = copyFreshBattle(['flameClaw', 'flameClaw'], 4)
    state = playCard(state, state.hand[0].uid)
    state = playCard(state, state.hand[0].uid)

    expect(state.boss.burn).toEqual({ damagePerTurn: 3, turns: 2 })
    const hpAfterCards = state.boss.hp

    state = endTurn(state)

    expect(state.boss.hp).toBe(hpAfterCards - 3)
    expect(state.boss.burn?.turns).toBe(1)
    expect(state.logs.some((log) => log.text.includes('燃烧被刷新'))).toBe(true)
  })

  it('wins with a lethal burn tick before the boss can act', () => {
    let state = freshBattle()
    state.boss.hp = 2
    state.boss.burn = { damagePerTurn: 3, turns: 2 }

    state = endTurn(state)

    expect(state.status).toBe('victory')
    expect(state.endReason).toBe('boss-defeated')
    expect(state.round).toBe(1)
    expect(getHero(state, 'orange').hp).toBe(80)
    expect(state.logs.at(-1)?.text).toContain('试炼胜利')
  })
})

describe('Boss 蓄力反震（v0.4）', () => {
  it('counters for 14 in the charge round, but not on an attack round', () => {
    const attackRound = copyFreshBattle(['claw'], 1)
    const noCounter = playCard(attackRound, attackRound.hand[0].uid)
    expect(getHero(noCounter, 'black').hp).toBe(60)
    expect(noCounter.stats.damageTaken).toBe(0)

    const chargeRound = copyFreshBattle(['claw'], 1)
    chargeRound.round = 2
    const next = playCard(chargeRound, chargeRound.hand[0].uid)

    // All three cats start at 60+ HP; black wins the lowest-HP tie.
    expect(getHero(next, 'black').hp).toBe(46)
    expect(getHero(next, 'white').hp).toBe(60)
    expect(next.stats.damageTaken).toBe(14)
    expect(next.logs.some((log) => log.text.includes('机械鼠王反震'))).toBe(true)
  })

  it('sends counter damage through tank passive and shield first', () => {
    const state = copyFreshBattle(['claw'], 1)
    state.round = 2
    getHero(state, 'orange').hp = 60
    getHero(state, 'orange').shield = 20

    const next = playCard(state, state.hand[0].uid)
    const orange = getHero(next, 'orange')

    expect(orange.hp).toBe(60)
    expect(orange.shield).toBe(8)
    expect(orange.firstDamageTakenThisRound).toBe(true)
    expect(next.stats.shieldAbsorbed).toBe(12)
    expect(next.stats.damageTaken).toBe(0)
  })

  it('can wipe the party and ends the battle on the counter', () => {
    const state = copyFreshBattle(['claw'], 1)
    state.round = 2
    getHero(state, 'orange').hp = 0
    getHero(state, 'black').hp = 0
    getHero(state, 'white').hp = 1

    const next = playCard(state, state.hand[0].uid)

    expect(next.status).toBe('defeat')
    expect(next.endReason).toBe('party-wiped')
    expect(next.heroes.every((hero) => hero.hp === 0)).toBe(true)
  })

  it('does not counter when the damage card kills the boss', () => {
    const state = copyFreshBattle(['claw'], 1)
    state.round = 2
    state.boss.hp = 1

    const next = playCard(state, state.hand[0].uid)

    expect(next.status).toBe('victory')
    expect(getHero(next, 'black').hp).toBe(60)
    expect(next.stats.damageTaken).toBe(0)
  })

  it('does not counter shield or heal cards', () => {
    let state = copyFreshBattle(['tailGuard'], 1)
    state.round = 2
    state = playCard(state, state.hand[0].uid, 'orange')
    expect(getHero(state, 'black').hp).toBe(60)
    expect(state.stats.damageTaken).toBe(0)

    state = copyFreshBattle(['heal'], 1)
    state.round = 2
    getHero(state, 'black').hp = 50
    state = playCard(state, state.hand[0].uid)
    expect(state.stats.healingDone).toBe(10)
    expect(getHero(state, 'black').hp).toBe(60)
    expect(state.stats.damageTaken).toBe(0)
  })
})

describe('猫方虚弱（v0.6）', () => {
  it('is applied by the heavy attack, then expires after the next player turn', () => {
    const t2 = endTurn(createBattle())
    expect(t2.round).toBe(2)
    expect(t2.weakUntilRound).toBeNull()
    expect(isPartyWeakened(t2)).toBe(false)

    const t3 = endTurn(t2)
    expect(t3.round).toBe(3)
    expect(t3.weakUntilRound).toBeNull()

    const t4 = endTurn(t3)
    expect(t4.round).toBe(4)
    expect(t4.weakUntilRound).toBe(4)
    expect(isPartyWeakened(t4)).toBe(true)

    const t5 = endTurn(t4)
    expect(t5.round).toBe(5)
    expect(t5.weakUntilRound).toBeNull()
    expect(isPartyWeakened(t5)).toBe(false)

    // Normal attacks (T1, T4) do not apply weakness.
    expect(endTurn(createBattle()).weakUntilRound).toBeNull()
  })

  it('reduces damage cards by 25% during the weakened turn', () => {
    const state = copyFreshBattle(['claw'], 1)
    state.round = 4
    state.weakUntilRound = 4
    const raw = resolveDamage({
      baseDamage: 10,
      attackElement: 'physical',
      defenderElement: 'wind',
      randomFactor: nextRandomFactor(state),
      comboBonus: 0,
      blackCatBonus: 0,
      conditionalBonus: 0,
    })
    const expected = Math.floor(raw.finalDamage * WEAKENED_DAMAGE_MULTIPLIER)

    const next = playCard(state, state.hand[0].uid)

    expect(next.boss.hp).toBe(260 - expected)
    expect(next.stats.damageDealt).toBe(expected)
    expect(next.logs.some((log) => log.text.includes('虚弱 -25%'))).toBe(true)
  })

  it('does not reduce burn damage', () => {
    const state = createBattle()
    state.round = 4
    state.weakUntilRound = 4
    state.boss.hp = 100
    state.boss.burn = { damagePerTurn: 3, turns: 2 }

    const next = endTurn(state)

    expect(next.boss.hp).toBe(97)
    expect(isPartyWeakened(next)).toBe(false)
  })
})

describe('胜负与结算', () => {
  it('wins immediately when a damage card reduces the boss to 0 and locks further actions', () => {
    let state = copyFreshBattle(['claw'], 1)
    state.boss.hp = 1

    state = playCard(state, state.hand[0].uid)

    expect(state.status).toBe('victory')
    expect(state.endReason).toBe('boss-defeated')
    expect(state.boss.hp).toBe(0)
    expect(state.logs.some((log) => log.text.includes('试炼胜利'))).toBe(true)

    expect(playCard(state, state.hand[0]?.uid ?? '')).toBe(state)
    expect(endTurn(state)).toBe(state)
  })

  it('loses when the last living cat is defeated by the boss', () => {
    let state = freshBattle()
    getHero(state, 'orange').hp = 0
    getHero(state, 'black').hp = 0
    getHero(state, 'white').hp = 1

    state = endTurn(state)

    expect(state.status).toBe('defeat')
    expect(state.endReason).toBe('party-wiped')
    expect(state.heroes.every((hero) => hero.hp === 0)).toBe(true)
    expect(state.logs.at(-1)?.text).toContain('全部倒下')
  })

  it('does not let the boss act after being killed by a card', () => {
    const initial = createBattle()
    const firstDamageCard = initial.hand.find(
      (card) => getCardDefinition(card.cardId).kind === 'damage',
    )
    initial.boss.hp = 1

    const next = playCard(initial, firstDamageCard!.uid)
    const orangeHp = getHero(next, 'orange').hp

    expect(next.status).toBe('victory')
    expect(orangeHp).toBe(80)
    expect(endTurn(next)).toBe(next)
  })
})
