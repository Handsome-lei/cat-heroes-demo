import { useEffect, useRef } from 'react'
import type { LogEntry } from '../game/types'

interface LogPanelProps {
  logs: LogEntry[]
}

export default function LogPanel({ logs }: LogPanelProps) {
  const listRef = useRef<HTMLOListElement>(null)

  useEffect(() => {
    const list = listRef.current
    if (list) {
      list.scrollTop = list.scrollHeight
    }
  }, [logs.length])

  return (
    <section className="panel log-panel" aria-labelledby="log-title">
      <div className="panel-heading log-heading">
        <h2 id="log-title">战斗日志</h2>
        <span className="panel-subtitle">{logs.length} 条</span>
      </div>

      <ol className="log-list" ref={listRef}>
        {logs.map((log) => (
          <li key={log.id} className={`log-entry log-entry--${log.kind}`}>
            <span className="log-dot" aria-hidden="true" />
            <span>{log.text}</span>
          </li>
        ))}
      </ol>
    </section>
  )
}
