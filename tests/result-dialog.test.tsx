// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { createBattle } from '../src/game/engine'
import ResultDialog from '../src/ui/ResultDialog'

afterEach(() => {
  cleanup()
})

describe('结算窗口', () => {
  it('shows victory copy and settled statistics', () => {
    const battle = createBattle()
    battle.status = 'victory'
    battle.endReason = 'boss-defeated'
    battle.round = 7
    battle.boss.hp = 0
    battle.stats.damageDealt = 260
    battle.stats.damageTaken = 37
    battle.stats.healingDone = 14
    battle.stats.shieldAbsorbed = 22

    render(<ResultDialog battle={battle} onRestart={() => {}} />)

    expect(screen.getByRole('dialog', { name: '试炼胜利' })).toBeTruthy()
    expect(screen.getByText('7')).toBeTruthy()
    expect(screen.getByText('260')).toBeTruthy()
    expect(screen.getByText('37')).toBeTruthy()
    expect(screen.getByRole('button', { name: '再来一局' })).toBeTruthy()
  })
})
