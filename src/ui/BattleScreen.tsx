import { useEffect, useRef, useState } from 'react'
import { getCardDefinition } from '../game/cards'
import {
  createBattle,
  endTurn,
  getBossIntentView,
  getCardPlayability,
  isPartyWeakened,
  playCard,
  restartBattle,
} from '../game/engine'
import type { BattleState, HeroId } from '../game/types'
import BossPanel from './BossPanel'
import GameHeader from './GameHeader'
import HandPanel from './HandPanel'
import LogPanel from './LogPanel'
import PartyPanel from './PartyPanel'
import ResultDialog from './ResultDialog'

export default function BattleScreen() {
  const [battle, setBattle] = useState<BattleState>(() => createBattle())
  const [selectedCardUid, setSelectedCardUid] = useState<string | null>(null)
  const [targeting, setTargeting] = useState(false)
  const stageRef = useRef<HTMLDivElement>(null)

  const isEnded = battle.status !== 'playing'
  const intent = getBossIntentView(battle)
  const selectedInstance = selectedCardUid
    ? battle.hand.find((card) => card.uid === selectedCardUid)
    : undefined
  const selectedDefinition = selectedInstance
    ? getCardDefinition(selectedInstance.cardId)
    : null

  useEffect(() => {
    if (!targeting) {
      return
    }

    const stage = stageRef.current
    const party = stage?.querySelector<HTMLElement>('.party-panel')
    if (!stage || !party) {
      return
    }

    const stageRect = stage.getBoundingClientRect()
    const partyRect = party.getBoundingClientRect()
    if (partyRect.bottom > stageRect.bottom) {
      // On phones the party list can sit below the fold. Bring all targetable
      // cats into view while the player is choosing a shield target.
      stage.scrollTop += partyRect.top - stageRect.top - 4
    }
  }, [targeting])

  function clearInteraction() {
    setSelectedCardUid(null)
    setTargeting(false)
  }

  function handleRestart() {
    setBattle(restartBattle())
    clearInteraction()
  }

  function handleSelectCard(uid: string) {
    if (isEnded || targeting) {
      return
    }

    if (selectedCardUid === uid) {
      clearInteraction()
      return
    }

    const instance = battle.hand.find((card) => card.uid === uid)
    if (!instance) {
      return
    }

    const definition = getCardDefinition(instance.cardId)
    const playability = getCardPlayability(battle, uid)

    setSelectedCardUid(uid)
    setTargeting(definition.kind === 'shield' && playability.playable)
  }

  function handlePlaySelected() {
    if (!selectedCardUid || !selectedDefinition || isEnded) {
      return
    }

    if (selectedDefinition.kind === 'shield') {
      setTargeting(true)
      return
    }

    if (!getCardPlayability(battle, selectedCardUid).playable) {
      return
    }

    setBattle(playCard(battle, selectedCardUid))
    clearInteraction()
  }

  function handleBeginTargeting() {
    if (!selectedCardUid || !selectedDefinition || selectedDefinition.kind !== 'shield') {
      return
    }

    if (!getCardPlayability(battle, selectedCardUid).playable) {
      return
    }

    setTargeting(true)
  }

  function handlePickTarget(heroId: HeroId) {
    if (!targeting || !selectedCardUid || isEnded) {
      return
    }

    setBattle(playCard(battle, selectedCardUid, heroId))
    clearInteraction()
  }

  function handleEndTurn() {
    if (isEnded) {
      return
    }

    setBattle(endTurn(battle))
    clearInteraction()
  }

  return (
    <div className="app-shell">
      <GameHeader battle={battle} onRestart={handleRestart} />

      <main className="game-main">
        <div className="battle-stage" ref={stageRef}>
          <div className="battle-grid">
            <PartyPanel
              heroes={battle.heroes}
              targeting={targeting}
              threatenedHeroId={intent.targetId}
              weakened={isPartyWeakened(battle)}
              onPickTarget={handlePickTarget}
            />

            <BossPanel boss={battle.boss} intent={intent} />

            <LogPanel logs={battle.logs} />
          </div>
        </div>

        <HandPanel
          battle={battle}
          selectedCardUid={selectedCardUid}
          targeting={targeting}
          onSelectCard={handleSelectCard}
          onPlaySelected={handlePlaySelected}
          onBeginTargeting={handleBeginTargeting}
          onEndTurn={handleEndTurn}
          onCancelSelection={clearInteraction}
        />
      </main>

      {isEnded && <ResultDialog battle={battle} onRestart={handleRestart} />}
    </div>
  )
}
