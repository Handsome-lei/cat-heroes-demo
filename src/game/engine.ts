import { createStarterDeck, getCardDefinition } from './cards'
import { SeededRng, shuffle } from './rng'
import {
  BOSS_COUNTER_DAMAGE,
  BOSS_INTENT_DAMAGE,
  DRAW_PER_TURN,
  MAX_ENERGY,
  MAX_HAND_SIZE,
  MAX_ROUNDS,
  SHIELD_CAP,
  STARTING_HAND,
  DEFAULT_SEED,
  WEAKENED_DAMAGE_MULTIPLIER,
  createBoss,
  createHeroes,
  forecastHeroDamage,
  getIntentSpecForRound,
  isAlive,
  pickTarget,
  resolveDamage,
} from './rules'
import type {
  BattleState,
  BossIntentKind,
  DamageCardDef,
  EndReason,
  HeroId,
  HeroState,
  LogKind,
  ShieldCardDef,
  HealCardDef,
} from './types'

export interface BossIntentHint {
  label: string
  rawDamage: number
  targetId: HeroId | null
  targetName: string | null
}

export interface BossIntentView {
  kind: BossIntentKind
  label: string
  rawDamage: number
  targetId: HeroId | null
  targetName: string | null
  expectedHpLoss: number
  expectedShieldAbsorb: number
  tankPassiveApplied: boolean
  nextHint: BossIntentHint | null
}

export interface CardPlayability {
  playable: boolean
  reason: string | null
}

function emptyStats(): BattleState['stats'] {
  return {
    damageDealt: 0,
    damageTaken: 0,
    healingDone: 0,
    shieldAbsorbed: 0,
    cardsPlayed: 0,
  }
}

function addLog(state: BattleState, kind: LogKind, text: string): void {
  state.logs.push({
    id: state.logs.length + 1,
    kind,
    text,
  })
}

function cloneBattle(state: BattleState): BattleState {
  return {
    ...state,
    hand: [...state.hand],
    deck: [...state.deck],
    discard: [...state.discard],
    heroes: state.heroes.map((hero) => ({
      ...hero,
      burn: hero.burn ? { ...hero.burn } : null,
    })),
    boss: {
      ...state.boss,
      burn: state.boss.burn ? { ...state.boss.burn } : null,
    },
    stats: { ...state.stats },
    logs: [...state.logs],
  }
}

function isHeroAlive(state: BattleState, heroId: HeroId): boolean {
  const hero = state.heroes.find((item) => item.id === heroId)
  return hero ? isAlive(hero) : false
}

function finishVictory(state: BattleState): void {
  if (state.status !== 'playing') {
    return
  }
  state.status = 'victory'
  state.endReason = 'boss-defeated'
  addLog(state, 'system', '机械鼠王倒下，试炼胜利！')
}

function finishDefeat(state: BattleState, reason: Exclude<EndReason, 'boss-defeated'>): void {
  if (state.status !== 'playing') {
    return
  }
  state.status = 'defeat'
  state.endReason = reason
  if (reason === 'party-wiped') {
    addLog(state, 'defeat', '三只猫英雄全部倒下，试炼失败。')
  } else {
    addLog(state, 'defeat', '第 10 回合结束，机械鼠王仍存活，试炼超时失败。')
  }
}

/**
 * Draw cards sequentially. A drawn card stays in the hand only if there is
 * room; otherwise that newly drawn card is discarded ("爆牌").
 */
function drawCards(
  state: BattleState,
  rng: SeededRng,
  count: number,
  options: { logDraws?: boolean } = {},
): void {
  for (let drawn = 0; drawn < count; drawn += 1) {
    if (state.deck.length === 0) {
      if (state.discard.length === 0) {
        addLog(state, 'draw', '牌库和弃牌堆都已空，没有牌可抽。')
        break
      }

      const recycledCount = state.discard.length
      state.deck = state.discard
      state.discard = []
      shuffle(state.deck, rng)
      addLog(state, 'draw', `牌库已空，弃牌堆的 ${recycledCount} 张牌洗回牌库。`)
    }

    const instance = state.deck.pop()
    if (!instance) {
      break
    }

    const definition = getCardDefinition(instance.cardId)

    if (state.hand.length >= MAX_HAND_SIZE) {
      state.discard.push(instance)
      addLog(
        state,
        'draw',
        `手牌已满（${MAX_HAND_SIZE}/${MAX_HAND_SIZE}），新抽到的「${definition.name}」被爆掉并进入弃牌堆。`,
      )
      continue
    }

    state.hand.push(instance)
    if (options.logDraws) {
      addLog(state, 'draw', `抽到「${definition.name}」。`)
    }
  }
}

function applyBurningToBoss(state: BattleState, def: DamageCardDef): void {
  if (!def.applyBurn) {
    return
  }

  const wasBurning = state.boss.burn !== null
  state.boss.burn = {
    damagePerTurn: def.applyBurn.damagePerTurn,
    turns: def.applyBurn.turns,
  }

  addLog(
    state,
    'burn',
    wasBurning
      ? `机械鼠王的燃烧被刷新为 ${def.applyBurn.damagePerTurn}×${def.applyBurn.turns} 回合。`
      : `机械鼠王被施加燃烧 ${def.applyBurn.damagePerTurn}×${def.applyBurn.turns} 回合。`,
  )
}

/** The party is weakened for the single player turn after the boss's normal attack. */
export function isPartyWeakened(state: BattleState): boolean {
  return state.weakUntilRound !== null && state.round <= state.weakUntilRound
}

function resolveDamageCard(
  state: BattleState,
  rng: SeededRng,
  def: DamageCardDef,
): void {
  const bossHpBefore = state.boss.hp
  const comboActive = state.comboCount >= 2
  const comboBonus = comboActive ? 5 : 0
  const blackCatBonus =
    isHeroAlive(state, 'black') && bossHpBefore * 2 < state.boss.maxHp ? 3 : 0
  const conditionalBonus =
    def.bonusIfBurning && state.boss.burn ? def.bonusIfBurning : 0
  const randomFactor = 0.95 + rng.next() * 0.1

  const result = resolveDamage({
    baseDamage: def.damage,
    attackElement: def.element,
    defenderElement: state.boss.element,
    randomFactor,
    comboBonus,
    blackCatBonus,
    conditionalBonus,
  })

  state.comboCount += 1

  const weakened = isPartyWeakened(state)
  const finalDamage = weakened
    ? Math.floor(result.finalDamage * WEAKENED_DAMAGE_MULTIPLIER)
    : result.finalDamage
  const actualDamage = Math.min(state.boss.hp, finalDamage)
  state.boss.hp = Math.max(0, state.boss.hp - actualDamage)
  state.stats.damageDealt += actualDamage

  const bonusParts: string[] = []
  if (comboBonus > 0) {
    bonusParts.push(`连击 +${comboBonus}`)
  }
  if (blackCatBonus > 0) {
    bonusParts.push(`黑猫被动 +${blackCatBonus}`)
  }
  if (conditionalBonus > 0) {
    bonusParts.push(`喵神 +${conditionalBonus}`)
  }

  const bonusText = bonusParts.length > 0 ? `；${bonusParts.join('，')}` : ''
  const weakText = weakened ? `；虚弱 -25%（${result.finalDamage} → ${finalDamage}）` : ''
  const overflowText =
    actualDamage < finalDamage ? `（最终伤害 ${finalDamage}，溢出部分不计）` : ''

  addLog(
    state,
    'damage',
    `${def.name} 对机械鼠王造成 ${actualDamage} 点伤害${overflowText}（基础 ${def.damage} × 倍率 ${result.multiplier} × 随机 ${randomFactor.toFixed(3)}，取整 ${result.roundedBase}${bonusText}${weakText}；剩余生命 ${state.boss.hp}/${state.boss.maxHp}）。`,
  )

  if (state.boss.hp <= 0) {
    finishVictory(state)
    return
  }

  if (
    BOSS_COUNTER_DAMAGE.damage > 0 &&
    getIntentSpecForRound(state.round).kind === 'charge'
  ) {
    const counterTarget = pickTarget(state.heroes, 'lowest')
    if (counterTarget) {
      dealDamageToHero(state, counterTarget, BOSS_COUNTER_DAMAGE.damage, '机械鼠王反震')
      if (!state.heroes.some((hero) => hero.hp > 0)) {
        finishDefeat(state, 'party-wiped')
        return
      }
    }
  }

  applyBurningToBoss(state, def)

  if (def.draw && def.draw > 0) {
    addLog(state, 'draw', `${def.name}：抽 ${def.draw} 张牌。`)
    drawCards(state, rng, def.draw, { logDraws: true })
  }
}

function resolveShieldCard(
  state: BattleState,
  def: ShieldCardDef,
  targetId: HeroId,
): void {
  const target = state.heroes.find((hero) => hero.id === targetId)
  if (!target || !isAlive(target)) {
    return
  }

  const added = Math.max(0, Math.min(def.shield, SHIELD_CAP - target.shield))
  target.shield += added

  if (added === 0) {
    addLog(
      state,
      'shield',
      `${def.name} 试图为${target.name}增加护盾，但其护盾已达上限 ${SHIELD_CAP}。`,
    )
  } else {
    const capText = target.shield === SHIELD_CAP ? '，已达上限' : ''
    addLog(
      state,
      'shield',
      `${def.name} 为${target.name}增加 ${added} 点护盾（${target.shield}/${SHIELD_CAP}${capText}）。`,
    )
  }

  if (def.clearBurn) {
    if (target.burn) {
      target.burn = null
      addLog(state, 'shield', `${target.name}的燃烧被清除。`)
    } else {
      addLog(state, 'shield', `${target.name}当前没有燃烧。`)
    }
  }
}

function hasHealTarget(state: BattleState): boolean {
  return state.heroes.some((hero) => isAlive(hero) && hero.hp < hero.maxHp)
}

function resolveHealCard(state: BattleState, def: HealCardDef): void {
  const target = pickTarget(
    state.heroes.filter((hero) => isAlive(hero) && hero.hp < hero.maxHp),
    'lowest',
  )
  if (!target) {
    return
  }

  const priestAlive = isHeroAlive(state, 'white')
  const requested = def.heal + (priestAlive ? 2 : 0)
  const healed = Math.max(0, Math.min(requested, target.maxHp - target.hp))

  target.hp += healed
  state.stats.healingDone += healed

  const priestText = priestAlive ? '，白猫被动 +2' : ''
  if (healed > 0) {
    addLog(
      state,
      'heal',
      `${def.name} 治疗了${target.name} ${healed} 点（基础 ${def.heal}${priestText}；生命 ${target.hp}/${target.maxHp}）。`,
    )
  } else {
    addLog(
      state,
      'heal',
      `${def.name} 选中了${target.name}，但其生命已满，没有恢复生命。`,
    )
  }
}

function resolveBossBurn(state: BattleState): void {
  const burn = state.boss.burn
  if (!burn) {
    return
  }

  const actualDamage = Math.min(state.boss.hp, burn.damagePerTurn)
  state.boss.hp = Math.max(0, state.boss.hp - actualDamage)
  state.stats.damageDealt += actualDamage
  burn.turns -= 1

  addLog(
    state,
    'burn',
    `燃烧结算：机械鼠王受到 ${actualDamage} 点伤害（剩余燃烧 ${Math.max(0, burn.turns)} 回合；生命 ${state.boss.hp}/${state.boss.maxHp}）。`,
  )

  if (burn.turns <= 0) {
    state.boss.burn = null
  }

  if (state.boss.hp <= 0) {
    finishVictory(state)
  }
}

function dealDamageToHero(
  state: BattleState,
  hero: HeroState,
  rawDamage: number,
  sourceLabel: string,
): void {
  const hpBefore = hero.hp
  const tankPassiveApplied =
    hero.id === 'orange' && !hero.firstDamageTakenThisRound && rawDamage > 0
  const incomingAfterPassive = tankPassiveApplied
    ? Math.max(0, rawDamage - 2)
    : rawDamage

  if (tankPassiveApplied) {
    hero.firstDamageTakenThisRound = true
  }

  const shieldAbsorbed = Math.min(hero.shield, incomingAfterPassive)
  hero.shield -= shieldAbsorbed
  const hpLoss = Math.min(hero.hp, Math.max(0, incomingAfterPassive - shieldAbsorbed))
  hero.hp -= hpLoss

  state.stats.damageTaken += hpLoss
  state.stats.shieldAbsorbed += shieldAbsorbed

  const tankText = tankPassiveApplied ? '，坦克被动 -2' : ''
  const shieldText = shieldAbsorbed > 0 ? `，护盾吸收 ${shieldAbsorbed}` : ''
  const hpText =
    hpLoss > 0 ? `，生命 ${hpBefore} → ${hero.hp}` : `，护盾抵挡了本次伤害（生命保持 ${hero.hp}）`

  addLog(
    state,
    'boss',
    `${sourceLabel} → ${hero.name}：原始 ${rawDamage}${tankText}${shieldText}${hpText}。`,
  )

  if (hero.hp <= 0) {
    addLog(state, 'defeat', `${hero.name}倒下了。`)
  }
}

function describeIntent(view: BossIntentView): string {
  if (view.kind === 'charge') {
    const target = view.nextHint?.targetName
    const next = target ? ` → 届时目标 ${target}` : ''
    return `机械鼠王意图：蓄力（本回合不造成伤害；下回合重击 ${view.nextHint?.rawDamage ?? BOSS_INTENT_DAMAGE.heavy}${next}）。`
  }

  return `机械鼠王意图：${view.label} ${view.rawDamage}，目标 ${view.targetName ?? '无'}。`
}

function startNextTurn(state: BattleState, rng: SeededRng): void {
  state.round += 1

  if (state.weakUntilRound !== null && state.round > state.weakUntilRound) {
    state.weakUntilRound = null
    addLog(state, 'system', '猫方的虚弱效果消散。')
  }

  for (const hero of state.heroes) {
    hero.firstDamageTakenThisRound = false
  }

  state.energy = MAX_ENERGY
  state.comboCount = 0

  addLog(
    state,
    'turn',
    `第 ${state.round} 回合开始：护盾保留（单猫上限 ${SHIELD_CAP}），能量重置为 ${MAX_ENERGY}，抽 ${DRAW_PER_TURN} 张牌。`,
  )

  drawCards(state, rng, DRAW_PER_TURN)
  addLog(state, 'boss', describeIntent(getBossIntentView(state)))
}

function applyBossAction(state: BattleState): void {
  const view = getBossIntentView(state)

  if (view.kind === 'charge') {
    addLog(state, 'boss', describeIntent(view))
    return
  }

  const target = view.targetId
    ? state.heroes.find((hero) => hero.id === view.targetId)
    : undefined

  if (!target) {
    addLog(state, 'boss', '机械鼠王没有可攻击的存活目标。')
    return
  }

  dealDamageToHero(state, target, view.rawDamage, `机械鼠王使用${view.label}`)

  if (!state.heroes.some(isAlive)) {
    finishDefeat(state, 'party-wiped')
    return
  }

  if (view.kind === 'heavy') {
    state.weakUntilRound = state.round + 1
    addLog(state, 'boss', '猫方陷入虚弱：下个玩家回合伤害牌最终伤害 -25%（1 回合）。')
  }
}

export function getBossIntentView(state: BattleState): BossIntentView {
  const spec = getIntentSpecForRound(state.round)
  const target = spec.targetMode ? pickTarget(state.heroes, spec.targetMode) : null
  const forecast = target && spec.targetMode
    ? forecastHeroDamage(target, spec.damage)
    : null

  let nextHint: BossIntentHint | null = null
  if (spec.kind === 'charge') {
    const nextSpec = getIntentSpecForRound(state.round + 1)
    const nextTarget = nextSpec.targetMode
      ? pickTarget(state.heroes, nextSpec.targetMode)
      : null
    nextHint = {
      label: nextSpec.label,
      rawDamage: nextSpec.damage,
      targetId: nextTarget?.id ?? null,
      targetName: nextTarget?.name ?? null,
    }
  }

  return {
    kind: spec.kind,
    label: spec.label,
    rawDamage: spec.damage,
    targetId: target?.id ?? null,
    targetName: target?.name ?? null,
    expectedHpLoss: forecast?.hpLoss ?? 0,
    expectedShieldAbsorb: forecast?.shieldAbsorbed ?? 0,
    tankPassiveApplied: forecast?.tankPassiveApplied ?? false,
    nextHint,
  }
}

export function getCardPlayability(
  state: BattleState,
  cardUid: string,
): CardPlayability {
  if (state.status !== 'playing') {
    return { playable: false, reason: '本局已经结束' }
  }

  const instance = state.hand.find((card) => card.uid === cardUid)
  if (!instance) {
    return { playable: false, reason: '这张牌不在手牌中' }
  }

  const definition = getCardDefinition(instance.cardId)
  if (state.energy < definition.cost) {
    return { playable: false, reason: '能量不足' }
  }

  if (definition.kind === 'shield' && !state.heroes.some(isAlive)) {
    return { playable: false, reason: '没有可作为目标的存活猫' }
  }

  if (definition.kind === 'heal' && !hasHealTarget(state)) {
    return { playable: false, reason: '没有需要治疗的猫' }
  }

  return { playable: true, reason: null }
}

export function createBattle(seed: number = DEFAULT_SEED): BattleState {
  const rng = new SeededRng(seed)
  const deck = createStarterDeck()
  shuffle(deck, rng)

  const state: BattleState = {
    seed,
    rngState: rng.getState(),
    round: 1,
    energy: MAX_ENERGY,
    hand: [],
    deck,
    discard: [],
    heroes: createHeroes(),
    boss: createBoss(),
    comboCount: 0,
    weakUntilRound: null,
    stats: emptyStats(),
    logs: [],
    status: 'playing',
    endReason: null,
  }

  addLog(state, 'system', `战斗开始：固定种子 ${seed}，机械鼠王 ${state.boss.hp}/${state.boss.maxHp} 生命。`)
  addLog(state, 'turn', `第 1 回合开始：能量 ${MAX_ENERGY}；首回合不额外抽牌。`)
  drawCards(state, rng, STARTING_HAND)
  addLog(state, 'draw', `起手抽 ${STARTING_HAND} 张牌。`)
  addLog(state, 'boss', describeIntent(getBossIntentView(state)))

  state.rngState = rng.getState()
  return state
}

export function restartBattle(seed: number = DEFAULT_SEED): BattleState {
  return createBattle(seed)
}

export function playCard(
  state: BattleState,
  cardUid: string,
  targetId?: HeroId,
): BattleState {
  if (state.status !== 'playing') {
    return state
  }

  const handIndex = state.hand.findIndex((card) => card.uid === cardUid)
  if (handIndex < 0) {
    return state
  }

  const instance = state.hand[handIndex]
  const definition = getCardDefinition(instance.cardId)

  if (state.energy < definition.cost) {
    return state
  }

  if (definition.kind === 'heal' && !hasHealTarget(state)) {
    return state
  }

  let shieldTargetId: HeroId | null = null
  if (definition.kind === 'shield') {
    if (!targetId) {
      return state
    }

    const target = state.heroes.find((hero) => hero.id === targetId)
    if (!target || !isAlive(target)) {
      return state
    }
    shieldTargetId = target.id
  }

  const next = cloneBattle(state)
  const rng = new SeededRng(next.seed, next.rngState)
  next.hand.splice(handIndex, 1)
  next.energy -= definition.cost
  next.stats.cardsPlayed += 1

  addLog(
    next,
    'card',
    `打出「${definition.name}」（费用 ${definition.cost}），剩余能量 ${next.energy}/${MAX_ENERGY}。`,
  )

  if (definition.kind === 'damage') {
    resolveDamageCard(next, rng, definition)
  } else if (definition.kind === 'heal') {
    resolveHealCard(next, definition)
  } else if (definition.kind === 'shield' && shieldTargetId) {
    resolveShieldCard(next, definition, shieldTargetId)
  }

  next.discard.push(instance)
  next.rngState = rng.getState()
  return next
}

export function endTurn(state: BattleState): BattleState {  if (state.status !== 'playing') {
    return state
  }

  const next = cloneBattle(state)
  const rng = new SeededRng(next.seed, next.rngState)

  addLog(next, 'turn', '结束回合。')

  resolveBossBurn(next)
  if (next.status !== 'playing') {
    next.rngState = rng.getState()
    return next
  }

  applyBossAction(next)
  if (next.status !== 'playing') {
    next.rngState = rng.getState()
    return next
  }

  if (next.round >= MAX_ROUNDS) {
    finishDefeat(next, 'turn-limit')
    next.rngState = rng.getState()
    return next
  }

  startNextTurn(next, rng)
  next.rngState = rng.getState()
  return next
}
