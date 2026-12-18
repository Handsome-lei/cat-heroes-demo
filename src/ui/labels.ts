import { ELEMENT_LABELS, getElementMultiplier } from '../game/rules'
import type { CardDef, Element } from '../game/types'

export function elementLabel(element: Element): string {
  return ELEMENT_LABELS[element]
}

/** Short multiplier badge for a damage card against the current boss element. */
export function getDamageMultiplierText(card: CardDef, defender: Element): string | null {
  if (card.kind !== 'damage') {
    return null
  }

  const multiplier = getElementMultiplier(card.element, defender)
  if (multiplier === 1.5) {
    return '×1.5'
  }
  if (multiplier === 0.75) {
    return '×0.75'
  }
  return null
}

/** Full matchup explanation used in the selected-card inspector. */
export function getDamageRelationText(card: CardDef, defender: Element): string {
  if (card.kind !== 'damage') {
    return '护盾/治疗牌不参与元素倍率'
  }

  const multiplier = getElementMultiplier(card.element, defender)

  if (card.element === 'physical') {
    return '物理伤害 ×1.0'
  }

  if (card.element === 'nature') {
    return '自然伤害 ×1.0'
  }

  if (multiplier === 1.5) {
    return `${ELEMENT_LABELS[card.element]}克${ELEMENT_LABELS[defender]} ×1.5`
  }

  if (multiplier === 0.75) {
    return `${ELEMENT_LABELS[card.element]}被${ELEMENT_LABELS[defender]}克 ×0.75`
  }

  return `同属性 ×1.0`
}

export function getCardTargetShort(card: CardDef): string {
  switch (card.kind) {
    case 'damage':
      return 'Boss'
    case 'shield':
      return '选一只猫'
    case 'heal':
      return '自动'
  }
}


