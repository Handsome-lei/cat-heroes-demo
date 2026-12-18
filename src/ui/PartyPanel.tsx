import { isAlive } from '../game/rules'
import type { HeroId, HeroState } from '../game/types'
import { CatPortrait } from './Portraits'

interface PartyPanelProps {
  heroes: HeroState[]
  targeting: boolean
  threatenedHeroId: HeroId | null
  weakened: boolean
  onPickTarget: (heroId: HeroId) => void
}

interface HeroCardProps {
  hero: HeroState
  targeting: boolean
  threatened: boolean
  onPickTarget: (heroId: HeroId) => void
}

function HeroCard({ hero, targeting, threatened, onPickTarget }: HeroCardProps) {
  const alive = isAlive(hero)
  const hpPercent = hero.maxHp > 0 ? Math.max(0, (hero.hp / hero.maxHp) * 100) : 0
  const targetable = targeting && alive
  const hasStatus = hero.shield > 0 || hero.burn !== null || !alive

  return (
    <article
      className={[
        'hero-card',
        `hero-card--${hero.id}`,
        !alive ? 'is-dead' : '',
        targetable ? 'is-targetable' : '',
        threatened && alive ? 'is-threatened' : '',
      ]
        .filter(Boolean)
        .join(' ')}
      aria-label={`${hero.name}，${hero.role}，生命 ${hero.hp}/${hero.maxHp}，护盾 ${hero.shield}`}
    >
      <div className="hero-avatar">
        <CatPortrait heroId={hero.id} />
      </div>

      <div className="hero-main">
        <div className="hero-name-row">
          <strong className="hero-name">{hero.name}</strong>
          <span className="hero-role">{hero.role}</span>
          {threatened && alive && <span className="threat-tag">Boss 目标</span>}
        </div>

        <p className="hero-passive">{hero.passive}</p>

        <div className="hero-hp-row">
          <div
            className="meter meter--hero"
            role="progressbar"
            aria-label={`${hero.name}生命值`}
            aria-valuemin={0}
            aria-valuemax={hero.maxHp}
            aria-valuenow={hero.hp}
          >
            <span style={{ width: `${hpPercent}%` }} />
          </div>
          <span className="hero-hp-number">
            {hero.hp}/{hero.maxHp}
          </span>
        </div>

        {hasStatus && (
          <div className="hero-status-row">
            {hero.shield > 0 && (
              <span className="status-chip status-chip--shield">
                护盾 {hero.shield}
              </span>
            )}
            {hero.burn && (
              <span className="status-chip status-chip--burn">
                燃烧 {hero.burn.damagePerTurn}×{hero.burn.turns}
              </span>
            )}
            {!alive && <span className="status-chip status-chip--down">已倒下</span>}
          </div>
        )}
      </div>

      {targetable && (
        <button
          type="button"
          className="target-overlay"
          onClick={() => onPickTarget(hero.id)}
          aria-label={`选择${hero.name}作为目标`}
        >
          <span>选择</span>
        </button>
      )}
    </article>
  )
}

export default function PartyPanel({
  heroes,
  targeting,
  threatenedHeroId,
  weakened,
  onPickTarget,
}: PartyPanelProps) {
  const aliveCount = heroes.filter(isAlive).length

  return (
    <section className="panel party-panel" aria-labelledby="party-title">
      <div className="panel-heading">
        <h2 id="party-title">我方小队</h2>
        <div className="party-heading-meta">
          {weakened && (
            <span
              className="status-chip status-chip--weak"
              role="status"
              aria-label="虚弱：本回合伤害牌最终伤害降低 25%"
            >
              虚弱 1回合 · 攻击 -25%
            </span>
          )}
          <span className="panel-subtitle">存活 {aliveCount}/3</span>
        </div>
      </div>

      <div className="party-list">
        {heroes.map((hero) => (
          <HeroCard
            key={hero.id}
            hero={hero}
            targeting={targeting}
            threatened={threatenedHeroId === hero.id}
            onPickTarget={onPickTarget}
          />
        ))}
      </div>
    </section>
  )
}
