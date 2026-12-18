// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import App from '../src/App'

afterEach(() => {
  cleanup()
})

describe('战斗界面交互', () => {
  it('renders the initial state and refreshes the boss intent after ending a turn', () => {
    render(<App />)

    expect(screen.getByRole('heading', { name: '三回合试炼' })).toBeTruthy()
    expect(screen.getByRole('heading', { name: '机械鼠王' })).toBeTruthy()
    expect(screen.getByRole('heading', { name: '我方小队' })).toBeTruthy()
    expect(screen.getByLabelText('当前第 1 回合，最多 10 回合')).toBeTruthy()
    expect(screen.getByRole('group', { name: '能量 3/3' })).toBeTruthy()
    expect(screen.getByRole('group', { name: '手牌 5 张，最多 8 张' })).toBeTruthy()
    expect(
      screen.getByRole('group', { name: /本回合意图：普攻，伤害 32/ }),
    ).toBeTruthy()
    expect(screen.queryByRole('note', { name: /蓄力反震/ })).toBeNull()

    fireEvent.click(screen.getByRole('button', { name: '结束回合' }))

    expect(screen.getByLabelText('当前第 2 回合，最多 10 回合')).toBeTruthy()
    expect(
      screen.getByRole('group', {
        name: /本回合意图：蓄力，不造成伤害；下回合重击 72/,
      }),
    ).toBeTruthy()
    expect(screen.getByRole('group', { name: '手牌 7 张，最多 8 张' })).toBeTruthy()
    expect(screen.getByRole('group', { name: '能量 3/3' })).toBeTruthy()
    expect(
      screen.getByRole('note', { name: /蓄力反震 14：仅在 Boss 蓄力回合/ }),
    ).toBeTruthy()
    expect(screen.queryByRole('status', { name: /虚弱/ })).toBeNull()

    // T2 is the charge round: a damage card now triggers the 14-point counter.
    fireEvent.click(screen.getAllByRole('button', { name: /火焰爪/ })[0])
    fireEvent.click(screen.getByRole('button', { name: '对 Boss 打出' }))
    expect(screen.getByText(/机械鼠王反震/)).toBeTruthy()
    expect(screen.getByLabelText(/橘猫战士.*生命 38\/80/)).toBeTruthy()
    expect(screen.queryByText(/虚弱 -25%/)).toBeNull()

    // T3 is heavy (no counter, no weakness yet). After it resolves, T4 is weakened.
    fireEvent.click(screen.getByRole('button', { name: '结束回合' }))
    expect(screen.getByLabelText('当前第 3 回合，最多 10 回合')).toBeTruthy()
    expect(screen.queryByRole('note', { name: /蓄力反震/ })).toBeNull()
    expect(screen.queryByRole('status', { name: /虚弱/ })).toBeNull()

    fireEvent.click(screen.getByRole('button', { name: '结束回合' }))
    expect(screen.getByLabelText('当前第 4 回合，最多 10 回合')).toBeTruthy()
    expect(screen.getByRole('status', { name: /虚弱：本回合伤害牌最终伤害降低 25%/ })).toBeTruthy()
    expect(screen.queryByRole('note', { name: /蓄力反震/ })).toBeNull()
  })

  it('plays a selected damage card with the action button', () => {
    render(<App />)

    const flameClaws = screen.getAllByRole('button', { name: /火焰爪/ })
    fireEvent.click(flameClaws[0])

    expect(screen.getByRole('button', { name: '对 Boss 打出' })).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: '对 Boss 打出' }))

    expect(screen.getByRole('group', { name: '能量 1/3' })).toBeTruthy()
    expect(screen.getByRole('group', { name: '手牌 4 张，最多 8 张' })).toBeTruthy()
    expect(screen.getByText(/火焰爪 对机械鼠王造成/)).toBeTruthy()
    expect(screen.queryByText(/机械鼠王反震/)).toBeNull()
    expect(screen.getByText('燃烧 3×2')).toBeTruthy()
    expect(screen.queryByRole('button', { name: '对 Boss 打出' })).toBeNull()
  })

  it('enters target selection for a shield card and applies it to a chosen cat', () => {
    render(<App />)

    fireEvent.click(screen.getByRole('button', { name: '结束回合' }))
    const guardCards = screen.getAllByRole('button', { name: /铁尾防御/ })
    fireEvent.click(guardCards[0])

    expect(
      screen.getByText('点击一只存活猫，把「铁尾防御」用在它身上。'),
    ).toBeTruthy()
    expect(
      screen.getByRole('button', { name: '选择橘猫战士作为目标' }),
    ).toBeTruthy()
    expect(
      screen.getByRole('button', { name: '选择黑猫刺客作为目标' }),
    ).toBeTruthy()
    expect(
      screen.getByRole('button', { name: '选择白猫祭司作为目标' }),
    ).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: '选择橘猫战士作为目标' }))

    expect(screen.getByRole('group', { name: '能量 2/3' })).toBeTruthy()
    expect(
      screen.getByLabelText('橘猫战士，坦克 / 护盾，生命 50/80，护盾 10'),
    ).toBeTruthy()
    expect(screen.getByText(/铁尾防御 为橘猫战士增加 10 点护盾/)).toBeTruthy()
    expect(
      screen.queryByRole('button', { name: '选择橘猫战士作为目标' }),
    ).toBeNull()
  })

  it('shows a defeat result and restarts with the same initial state', () => {
    render(<App />)

    for (let round = 1; round <= 10; round += 1) {
      fireEvent.click(screen.getByRole('button', { name: '结束回合' }))
      if (screen.queryByRole('dialog')) {
        break
      }
    }

    expect(screen.getByRole('dialog', { name: '试炼失败' })).toBeTruthy()
    expect(screen.getByText('使用回合')).toBeTruthy()
    expect(screen.getByText('承受伤害')).toBeTruthy()
    expect(screen.getByLabelText('当前第 9 回合，最多 10 回合')).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: '再来一局' }))

    expect(screen.queryByRole('dialog')).toBeNull()
    expect(screen.getByLabelText('当前第 1 回合，最多 10 回合')).toBeTruthy()
    expect(screen.getByRole('group', { name: '能量 3/3' })).toBeTruthy()
    expect(screen.getByRole('group', { name: '手牌 5 张，最多 8 张' })).toBeTruthy()
  })

  it('restarts from the header without a page refresh', () => {
    render(<App />)

    fireEvent.click(screen.getByRole('button', { name: '结束回合' }))
    expect(screen.getByLabelText('当前第 2 回合，最多 10 回合')).toBeTruthy()

    fireEvent.click(
      screen.getByRole('button', { name: '重开本局，重置所有状态并使用固定种子' }),
    )

    expect(screen.getByLabelText('当前第 1 回合，最多 10 回合')).toBeTruthy()
    expect(screen.getByRole('group', { name: '手牌 5 张，最多 8 张' })).toBeTruthy()
  })
})
