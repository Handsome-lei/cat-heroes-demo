export type Element = 'physical' | 'fire' | 'wind' | 'water' | 'nature'

export type HeroId = 'orange' | 'black' | 'white'

export type CardId =
  | 'claw'
  | 'tailGuard'
  | 'flameClaw'
  | 'windBlade'
  | 'waterVeil'
  | 'heal'
  | 'catGod'
  | 'waterBomb'

export type CardKind = 'damage' | 'shield' | 'heal'

export interface BurnSpec {
  damagePerTurn: number
  turns: number
}

interface CardBase {
  id: CardId
  name: string
  cost: number
  element: Element
  description: string
}

export interface DamageCardDef extends CardBase {
  kind: 'damage'
  damage: number
  draw?: number
  applyBurn?: BurnSpec
  bonusIfBurning?: number
}

export interface ShieldCardDef extends CardBase {
  kind: 'shield'
  shield: number
  clearBurn?: boolean
}

export interface HealCardDef extends CardBase {
  kind: 'heal'
  heal: number
}

export type CardDef = DamageCardDef | ShieldCardDef | HealCardDef

export interface CardInstance {
  uid: string
  cardId: CardId
}

export interface HeroState {
  id: HeroId
  name: string
  role: string
  maxHp: number
  hp: number
  shield: number
  burn: BurnSpec | null
  firstDamageTakenThisRound: boolean
  passive: string
}

export interface BossState {
  id: 'boss'
  name: string
  element: Element
  maxHp: number
  hp: number
  burn: BurnSpec | null
}

export interface BattleStats {
  damageDealt: number
  damageTaken: number
  healingDone: number
  shieldAbsorbed: number
  cardsPlayed: number
}

export type LogKind =
  | 'system'
  | 'turn'
  | 'card'
  | 'damage'
  | 'shield'
  | 'heal'
  | 'burn'
  | 'boss'
  | 'draw'
  | 'defeat'

export interface LogEntry {
  id: number
  kind: LogKind
  text: string
}

export type BattleStatus = 'playing' | 'victory' | 'defeat'

export type EndReason = 'boss-defeated' | 'party-wiped' | 'turn-limit'

export interface BattleState {
  seed: number
  rngState: number
  round: number
  energy: number
  hand: CardInstance[]
  deck: CardInstance[]
  discard: CardInstance[]
  heroes: HeroState[]
  boss: BossState
  comboCount: number
  /** Last round in which damage cards are weakened by the boss's heavy hit. */
  weakUntilRound: number | null
  stats: BattleStats
  logs: LogEntry[]
  status: BattleStatus
  endReason: EndReason | null
}

export type BossIntentKind = 'attack' | 'charge' | 'heavy'
