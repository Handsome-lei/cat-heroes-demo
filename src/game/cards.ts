import type { CardDef, CardId, CardInstance, CardKind } from './types'

/**
 * Starting card set for balance v0.2.
 * The deck shape is unchanged; values and Water Veil's cost were tuned against
 * the simulation in docs/simulation-report.md.
 */
export const CARD_DEFINITIONS: Record<CardId, CardDef> = {
  claw: {
    id: 'claw',
    name: '爪击',
    cost: 1,
    element: 'physical',
    kind: 'damage',
    damage: 10,
    description: '造成 10 点伤害',
  },
  tailGuard: {
    id: 'tailGuard',
    name: '铁尾防御',
    cost: 1,
    element: 'physical',
    kind: 'shield',
    shield: 10,
    description: '为一只猫 +10 护盾（上限 30）',
  },
  flameClaw: {
    id: 'flameClaw',
    name: '火焰爪',
    cost: 2,
    element: 'fire',
    kind: 'damage',
    damage: 15,
    applyBurn: { damagePerTurn: 3, turns: 2 },
    description: '造成 15 伤害，施加燃烧 3×2',
  },
  windBlade: {
    id: 'windBlade',
    name: '风刃',
    cost: 1,
    element: 'wind',
    kind: 'damage',
    damage: 8,
    draw: 2,
    description: '造成 8 伤害，抽 2 张牌',
  },
  waterVeil: {
    id: 'waterVeil',
    name: '水幕',
    cost: 0,
    element: 'water',
    kind: 'shield',
    shield: 6,
    clearBurn: true,
    description: '为一只猫 +6 护盾，清除其燃烧',
  },
  heal: {
    id: 'heal',
    name: '治愈呼噜',
    cost: 1,
    element: 'nature',
    kind: 'heal',
    heal: 8,
    description: '治疗非满血且当前生命最低的猫 8 点（祭司存活 +2）',
  },
  catGod: {
    id: 'catGod',
    name: '喵神降临',
    cost: 3,
    element: 'fire',
    kind: 'damage',
    damage: 24,
    bonusIfBurning: 10,
    description: '造成 24 伤害；目标已燃烧再 +10',
  },
  waterBomb: {
    id: 'waterBomb',
    name: '水弹',
    cost: 0,
    element: 'water',
    kind: 'damage',
    damage: 5,
    description: '造成 5 点伤害',
  },
}

export const STARTER_DECK: ReadonlyArray<{ cardId: CardId; count: number }> = [
  { cardId: 'claw', count: 2 },
  { cardId: 'tailGuard', count: 2 },
  { cardId: 'flameClaw', count: 2 },
  { cardId: 'windBlade', count: 1 },
  { cardId: 'waterVeil', count: 1 },
  { cardId: 'heal', count: 2 },
  { cardId: 'catGod', count: 1 },
  { cardId: 'waterBomb', count: 1 },
]

export function getCardDefinition(cardId: CardId): CardDef {
  return CARD_DEFINITIONS[cardId]
}

/** Build the 12-card deck with stable instance ids, before shuffling. */
export function createStarterDeck(): CardInstance[] {
  const deck: CardInstance[] = []

  for (const entry of STARTER_DECK) {
    for (let copy = 1; copy <= entry.count; copy += 1) {
      deck.push({
        uid: `${entry.cardId}-${copy}`,
        cardId: entry.cardId,
      })
    }
  }

  return deck
}

export function getCardKindLabel(kind: CardKind): string {
  switch (kind) {
    case 'damage':
      return '伤害'
    case 'shield':
      return '护盾'
    case 'heal':
      return '治疗'
  }
}

export function getCardTarget(card: CardDef): 'boss' | 'ally' | 'auto' {
  switch (card.kind) {
    case 'damage':
      return 'boss'
    case 'shield':
      return 'ally'
    case 'heal':
      return 'auto'
  }
}

export function getCardTargetLabel(card: CardDef): string {
  switch (card.kind) {
    case 'damage':
      return '目标：Boss'
    case 'shield':
      return '目标：一只存活猫'
    case 'heal':
      return '目标：自动选择'
  }
}
