import type { BossIntentView } from '../game/engine'
import { BOSS_COUNTER_DAMAGE, BOSS_INTENT_DAMAGE, ELEMENT_LABELS } from '../game/rules'
import type { BattleState } from '../game/types'
import { BossPortrait } from './Portraits'

interface BossPanelProps {
  boss: BattleState['boss']
  intent: BossIntentView
}

function intentSummary(intent: BossIntentView) {
  if (intent.kind === 'charge') {
    const next = intent.nextHint
    return (
      <>
        <p className="intent-line">本回合不造成伤害。</p>
        {next && (
          <p className="intent-next">
            下回合 <strong>{next.label} {next.rawDamage}</strong>
            {next.targetName ? ` → 当前最低血 ${next.targetName}` : ''}
          </p>
        )}
      </>
    )
  }

  const detail: string[] = []
  if (intent.expectedShieldAbsorb > 0) {
    detail.push(`护盾吸收 ${intent.expectedShieldAbsorb}`)
  }
  if (intent.tankPassiveApplied) {
    detail.push('坦克被动已计入')
  }

  return (
    <>
      <p className="intent-line">
        目标：<strong>{intent.targetName ?? '无'}</strong>
        <span className="intent-separator">·</span>
        预计掉血 <strong>{intent.expectedHpLoss}</strong>
      </p>
      {detail.length > 0 && <p className="intent-note">{detail.join(' · ')}</p>}
    </>
  )
}

export default function BossPanel({ boss, intent }: BossPanelProps) {
  const hpPercent = boss.maxHp > 0 ? Math.max(0, (boss.hp / boss.maxHp) * 100) : 0
  const intentAria =
    intent.kind === 'charge'
      ? `本回合意图：蓄力，不造成伤害；下回合${intent.nextHint?.label ?? '重击'} ${intent.nextHint?.rawDamage ?? BOSS_INTENT_DAMAGE.heavy}${intent.nextHint?.targetName ? `，预计目标 ${intent.nextHint.targetName}` : ''}`
      : `本回合意图：${intent.label}，伤害 ${intent.rawDamage}，目标 ${intent.targetName ?? '无'}，预计掉血 ${intent.expectedHpLoss}`

  return (
    <section className="panel boss-panel" aria-labelledby="boss-title">
      <div className="boss-heading">
        <div>
          <p className="panel-kicker">BOSS</p>
          <h2 id="boss-title">{boss.name}</h2>
        </div>
        <span className="element-badge element-badge--wind">
          {ELEMENT_LABELS[boss.element]}属性
        </span>
      </div>

      <div className="boss-main">
        <div className="boss-art">
          <BossPortrait />
        </div>

        <div className="boss-vitals">
          <div className="boss-hp-row">
            <span className="vital-label">生命</span>
            <span className="vital-number">
              <strong>{boss.hp}</strong>
              <span>/{boss.maxHp}</span>
            </span>
          </div>
          <div
            className="meter meter--boss"
            role="progressbar"
            aria-label={`${boss.name}生命值`}
            aria-valuemin={0}
            aria-valuemax={boss.maxHp}
            aria-valuenow={boss.hp}
          >
            <span style={{ width: `${hpPercent}%` }} />
          </div>

          <div className="boss-statuses">
            {boss.burn ? (
              <span className="status-chip status-chip--burn">
                燃烧 {boss.burn.damagePerTurn}×{boss.burn.turns}
              </span>
            ) : (
              <span className="status-chip status-chip--quiet">无持续效果</span>
            )}
          </div>
        </div>
      </div>

      <div
        className={`intent-card intent-card--${intent.kind}`}
        role="group"
        aria-label={intentAria}
      >
        <div className="intent-head">
          <span className="intent-kicker">本回合意图</span>
          <span className="intent-title">
            {intent.label}
            <span className="intent-damage">
              {intent.rawDamage > 0 ? intent.rawDamage : '—'}
            </span>
          </span>
        </div>
        <div className="intent-body">{intentSummary(intent)}</div>
      </div>

      {BOSS_COUNTER_DAMAGE.damage > 0 && intent.kind === 'charge' && (
        <div
          className="counter-hint"
          role="note"
          aria-label={`蓄力反震 ${BOSS_COUNTER_DAMAGE.damage}：仅在 Boss 蓄力回合，每打出一张伤害牌，对当前生命最低的存活猫造成 ${BOSS_COUNTER_DAMAGE.damage} 点反震伤害，护盾可吸收；击倒 Boss 的那张牌不触发。`}
        >
          <span className="counter-hint__label">
            蓄力反震 {BOSS_COUNTER_DAMAGE.damage}
          </span>
          <span>每张伤害牌后 · 反击生命最低的存活猫（护盾可吸收）</span>
        </div>
      )}

      <div
        className="element-hint"
        aria-label="元素克制：火克风 1.5 倍，风克水 1.5 倍，水克火 1.5 倍；逆克 0.75 倍。Boss 为风属性，倍率只作用于伤害牌。"
      >
        <span className="element-hint__label">元素克制</span>
        <span className="element-cycle" aria-hidden="true">
          <span className="element-node element-node--fire">火</span>
          <span className="element-arrow">→</span>
          <span className="element-node element-node--wind is-boss-element">风</span>
          <span className="element-arrow">→</span>
          <span className="element-node element-node--water">水</span>
          <span className="element-arrow">→</span>
          <span className="element-node element-node--fire">火</span>
        </span>
        <span className="element-note">火打风 ×1.5 · 水打风 ×0.75 · 仅伤害牌</span>
      </div>
    </section>
  )
}
