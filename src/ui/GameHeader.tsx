import { MAX_ROUNDS } from '../game/rules'
import type { BattleState } from '../game/types'

interface GameHeaderProps {
  battle: BattleState
  onRestart: () => void
}

function BrandMark() {
  return (
    <span className="brand-mark" aria-hidden="true">
      <svg viewBox="0 0 40 40" focusable="false">
        <path
          d="M20 31c-7.5 0-13-4.2-13-10 0-4.6 3.4-8 7.7-8 2.3 0 4 1 5.3 2.8 1.3-1.8 3-2.8 5.3-2.8 4.3 0 7.7 3.4 7.7 8 0 5.8-5.5 10-13 10Z"
          fill="currentColor"
        />
        <circle cx="9.4" cy="10.8" r="3.1" fill="currentColor" />
        <circle cx="17.7" cy="6.7" r="3.3" fill="currentColor" />
        <circle cx="26.8" cy="7.2" r="3.2" fill="currentColor" />
        <circle cx="33.1" cy="12.8" r="2.7" fill="currentColor" />
      </svg>
    </span>
  )
}

export default function GameHeader({ battle, onRestart }: GameHeaderProps) {
  return (
    <header className="game-header">
      <div className="brand">
        <BrandMark />
        <div className="brand-copy">
          <p className="brand-kicker">猫咪英雄</p>
          <h1>三回合试炼</h1>
        </div>
      </div>

      <div
        className="round-pill"
        aria-label={`当前第 ${battle.round} 回合，最多 ${MAX_ROUNDS} 回合`}
      >
        <span className="round-pill__label">回合</span>
        <strong>
          {battle.round}
          <span>/{MAX_ROUNDS}</span>
        </strong>
      </div>

      <div className="header-actions">
        <span className="seed-chip" title={`固定随机种子：${battle.seed}`}>
          种子 <strong>{battle.seed}</strong>
        </span>
        <button
          type="button"
          className="ghost-button restart-button"
          onClick={onRestart}
          aria-label="重开本局，重置所有状态并使用固定种子"
        >
          重开
        </button>
      </div>
    </header>
  )
}
