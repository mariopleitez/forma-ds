import { useState } from 'react'
import { Segments } from '../ui'
import './layouts.css'

export type RevenueByPeriod = Record<'7 days' | '30 days', readonly number[]>
export const sampleRevenue: RevenueByPeriod = {
  '7 days': [860, 1180, 680, 1450, 980, 1770, 2010],
  '30 days': [
    750, 980, 1200, 620, 870, 950, 830, 1260, 1390, 470, 740, 830, 1450, 1600, 1470, 880, 640, 1280,
    1390, 1530, 960, 1750, 1720, 860, 1180, 680, 1450, 980, 1770, 2010,
  ],
}

export function Dashboard({ revenue = sampleRevenue }: { revenue?: RevenueByPeriod }) {
  const [period, setPeriod] = useState<keyof typeof revenue>('7 days')
  const data = revenue[period]
  const total = data.reduce((a, b) => a + b, 0)
  const max = Math.max(0, ...data)
  const metrics = {
    Revenue: total,
    'Daily average': Math.round(total / (data.length || 1)),
    'Best day': max,
  }
  return (
    <section className="dashboard stack">
      <div className="between wrap">
        <h2>Sales overview</h2>
        <Segments
          label="Reporting period"
          options={['7 days', '30 days']}
          selected={period}
          onSelect={setPeriod}
        />
      </div>
      <div className="metrics">
        {Object.entries(metrics).map(([key, value]) => (
          <div key={key} className="panel">
            <p>{key}</p>
            <strong>${value.toLocaleString('en-US')}</strong>
          </div>
        ))}
      </div>
      <div className="panel stack">
        <strong>Daily revenue</strong>
        <span className="visually-hidden" role="status">
          {period} · Total revenue ${total.toLocaleString('en-US')}
        </span>
        <div
          className="bars"
          role="img"
          aria-label={'Daily revenue in dollars for the last ' + period + ': ' + data.join(', ')}
        >
          {data.map((value, i) => (
            <i
              key={i}
              style={{ height: (value / (max || 1)) * 100 + '%' }}
              title={`Day ${i + 1} · $${value}`}
            />
          ))}
        </div>
        <div className="between">
          <p>Day 1</p>
          <p>Day {data.length}</p>
        </div>
      </div>
    </section>
  )
}
