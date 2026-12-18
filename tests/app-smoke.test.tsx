import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import App from '../src/App'

describe('project shell', () => {
  it('renders the initial battle screen', () => {
    const html = renderToStaticMarkup(<App />)

    expect(html).toContain('三回合试炼')
    expect(html).toContain('机械鼠王')
    expect(html).toContain('橘猫战士')
    expect(html).toContain('结束回合')
  })
})
