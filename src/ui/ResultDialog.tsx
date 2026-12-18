import { MAX_ROUNDS } from '../game/rules'
import type { BattleState, EndReason } from '../game/types'

interface ResultDialogProps {
  battle: BattleState
  onRestart: () => void
}

interface ResultCopy {
  eyebrow: string
  title: string
  description: string
}

function getResultCopy(status: BattleState['status'], reason: EndReason | null): ResultCopy {
  if (status === 'victory') {
    return {
      eyebrow: 'BOSS 已击败',
      title: '试炼胜利',
      description: '机械鼠王倒下了。三只猫英雄守住了这一局。',
    }
  }

  if (reason === 'turn-limit') {
    return {
      eyebrow: `${MAX_ROUNDS} 回合结束`,
      title: '试炼超时',
      description: '机械鼠王仍存活。十回合已到，这一局只能到此为止。',
    }
  }

  return {
    eyebrow: '我方全队倒下',
    title: '试炼失败',
    description: '三只猫英雄全部倒下。下一次，把护盾留给最危险的那一击。',
  }
}

export default function ResultDialog({ battle, onRestart }: ResultDialogProps) {
  const copy = getResultCopy(battle.status, battle.endReason)
  const remainingHp = battle.heroes.reduce((total, hero) => total + hero.hp, 0)
  const totalMaxHp = battle.heroes.reduce((total, hero) => total + hero.maxHp, 0)

  return (
    <div className="dialog-backdrop">
      <section
        className={`result-dialog result-dialog--${battle.status}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="result-title"
        aria-describedby="result-description"
      >
        <p className="result-eyebrow">{copy.eyebrow}</p>
        <h2 id="result-title">{copy.title}</h2>
        <p id="result-description" className="result-description">
          {copy.description}
        </p>

        <dl className="result-stats">
          <div>
            <dt>使用回合</dt>
            <dd>
              {battle.round}
              <span>/{MAX_ROUNDS}</span>
            </dd>
          </div>
          <div>
            <dt>剩余生命</dt>
            <dd>
              {remainingHp}
              <span>/{totalMaxHp}</span>
            </dd>
          </div>
          <div>
            <dt>造成伤害</dt>
            <dd>{battle.stats.damageDealt}</dd>
          </div>
          <div>
            <dt>承受伤害</dt>
            <dd>{battle.stats.damageTaken}</dd>
          </div>
        </dl>

        <div className="result-heroes" aria-label="各猫剩余生命">
          {battle.heroes.map((hero) => (
            <span key={hero.id} className={hero.hp > 0 ? '' : 'is-down'}>
              {hero.name} {hero.hp}/{hero.maxHp}
            </span>
          ))}
        </div>

        <div className="result-secondary">
          治疗 {battle.stats.healingDone} · 护盾吸收 {battle.stats.shieldAbsorbed} · 本局种子{' '}
          {battle.seed}
        </div>

        <button type="button" className="primary-button result-restart" onClick={onRestart} autoFocus>
          再来一局
        </button>
      </section>
    </div>
  )
}
