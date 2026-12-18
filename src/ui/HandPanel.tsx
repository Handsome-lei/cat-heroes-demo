import {
  getCardDefinition,
  getCardKindLabel,
  getCardTargetLabel,
} from '../game/cards'
import { getCardPlayability } from '../game/engine'
import { MAX_ENERGY, MAX_HAND_SIZE } from '../game/rules'
import type { BattleState, CardDef } from '../game/types'
import {
  elementLabel,
  getCardTargetShort,
  getDamageMultiplierText,
  getDamageRelationText,
} from './labels'

interface HandPanelProps {
  battle: BattleState
  selectedCardUid: string | null
  targeting: boolean
  onSelectCard: (uid: string) => void
  onPlaySelected: () => void
  onBeginTargeting: () => void
  onEndTurn: () => void
  onCancelSelection: () => void
}

interface CardButtonProps {
  uid: string
  definition: CardDef
  bossElement: BattleState['boss']['element']
  selected: boolean
  locked: boolean
  playable: boolean
  onSelect: (uid: string) => void
}

function CardButton({
  uid,
  definition,
  bossElement,
  selected,
  locked,
  playable,
  onSelect,
}: CardButtonProps) {
  const multiplier = getDamageMultiplierText(definition, bossElement)
  const className = [
    'card',
    `card--${definition.element}`,
    `card--${definition.kind}`,
    selected ? 'is-selected' : '',
    !playable ? 'is-unaffordable' : '',
    locked ? 'is-locked' : '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <button
      type="button"
      className={className}
      onClick={() => onSelect(uid)}
      disabled={locked}
      aria-pressed={selected}
      aria-label={`${definition.name}，费用 ${definition.cost}，${elementLabel(definition.element)}属性，${definition.description}，${getCardTargetLabel(definition)}`}
    >
      <span className="card-top">
        <span className="card-cost">{definition.cost} 费</span>
        <span className="card-tags">
          <span className={`element-tag element-tag--${definition.element}`}>
            {elementLabel(definition.element)}
          </span>
          {multiplier && <span className="mult-tag">{multiplier}</span>}
        </span>
      </span>

      <span className="card-name">{definition.name}</span>
      <span className="card-description">{definition.description}</span>

      <span className="card-footer">
        <span>{getCardKindLabel(definition.kind)}</span>
        <span>{getCardTargetShort(definition)}</span>
      </span>
    </button>
  )
}

export default function HandPanel({
  battle,
  selectedCardUid,
  targeting,
  onSelectCard,
  onPlaySelected,
  onBeginTargeting,
  onEndTurn,
  onCancelSelection,
}: HandPanelProps) {
  const selectedInstance = selectedCardUid
    ? battle.hand.find((card) => card.uid === selectedCardUid)
    : undefined
  const selectedDefinition = selectedInstance
    ? getCardDefinition(selectedInstance.cardId)
    : null
  const selectedPlayability = selectedInstance
    ? getCardPlayability(battle, selectedInstance.uid)
    : null
  const energyPips = Array.from(
    { length: MAX_ENERGY },
    (_, index) => index < battle.energy,
  )
  const locked = battle.status !== 'playing' || targeting

  return (
    <section className="hand-panel" aria-label="手牌与回合操作">
      <div className="hand-controls">
        <div
          className="energy-group"
          role="group"
          aria-label={`能量 ${battle.energy}/${MAX_ENERGY}`}
        >
          <span className="energy-label">能量</span>
          <span className="energy-pips" aria-hidden="true">
            {energyPips.map((filled, index) => (
              <span
                key={index}
                className={`energy-pip${filled ? ' is-filled' : ''}`}
              />
            ))}
          </span>
          <strong className="energy-number">
            {battle.energy}/{MAX_ENERGY}
          </strong>
        </div>

        <div className="hand-meta" aria-label="牌堆与本回合状态">
          <span>
            手牌 {battle.hand.length}/{MAX_HAND_SIZE}
          </span>
          <span>牌库 {battle.deck.length}</span>
          <span>弃牌 {battle.discard.length}</span>
          <span title="本回合已打出的伤害牌数量；第 3 张起每次 +5">
            本回合伤害牌 {battle.comboCount}
          </span>
        </div>

        <button
          type="button"
          className="end-turn-button"
          onClick={onEndTurn}
          disabled={battle.status !== 'playing'}
        >
          结束回合
        </button>
      </div>

      <div className="inspector" aria-live="polite">
        {selectedDefinition && selectedInstance ? (
          targeting ? (
            <>
              <div className="inspector-text">
                <span className="inspector-kicker">选择目标</span>
                <p>
                  点击一只存活猫，把「{selectedDefinition.name}」用在它身上。
                </p>
              </div>
              <button
                type="button"
                className="subtle-button"
                onClick={onCancelSelection}
              >
                取消
              </button>
            </>
          ) : (
            <>
              <div className="inspector-text">
                <div className="inspector-title-line">
                  <strong>{selectedDefinition.name}</strong>
                  <span>
                    费用 {selectedDefinition.cost} ·{' '}
                    {getDamageRelationText(selectedDefinition, battle.boss.element)}
                  </span>
                </div>
                <p>{selectedDefinition.description}</p>
              </div>

              <div className="inspector-actions">
                {!selectedPlayability?.playable ? (
                  <span className="play-reason">
                    {selectedPlayability?.reason ?? '当前无法打出'}
                  </span>
                ) : selectedDefinition.kind === 'shield' ? (
                  <button
                    type="button"
                    className="primary-button"
                    onClick={onBeginTargeting}
                  >
                    选择猫作为目标
                  </button>
                ) : (
                  <button
                    type="button"
                    className="primary-button"
                    onClick={onPlaySelected}
                  >
                    {selectedDefinition.kind === 'heal'
                      ? '自动治疗并打出'
                      : '对 Boss 打出'}
                  </button>
                )}
                <button
                  type="button"
                  className="icon-button"
                  onClick={onCancelSelection}
                  aria-label="取消选择"
                >
                  ×
                </button>
              </div>
            </>
          )
        ) : (
          <p className="inspector-hint">
            选择一张手牌查看效果并打出。第 3 张伤害牌起，本回合后续伤害牌 +5。
          </p>
        )}
      </div>

      <div
        className={`hand-row${targeting ? ' is-targeting' : ''}`}
        role="group"
        aria-label={`手牌 ${battle.hand.length} 张，最多 ${MAX_HAND_SIZE} 张`}
      >
        {battle.hand.length === 0 ? (
          <p className="empty-hand">手牌已空。结束回合，等待下一回合抽牌。</p>
        ) : (
          battle.hand.map((instance) => {
            const definition = getCardDefinition(instance.cardId)
            return (
              <CardButton
                key={instance.uid}
                uid={instance.uid}
                definition={definition}
                bossElement={battle.boss.element}
                selected={instance.uid === selectedCardUid}
                locked={locked}
                playable={getCardPlayability(battle, instance.uid).playable}
                onSelect={onSelectCard}
              />
            )
          })
        )}
      </div>
    </section>
  )
}
