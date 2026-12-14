import { useState } from 'react'
import { Play } from 'lucide-react'
import { Button, Segments } from '../system'
import { Code, type CopyValue } from './shared'

const curves = ['Standard', 'Ease out', 'Spring'] as const
const durations = ['120 ms', '200 ms', '320 ms', '480 ms'] as const
const uses = [
  'A quick response for a control or an inline correction.',
  'A short transition between two related states, such as a collapsed and expanded section.',
  'An entrance for a panel that travels from the edge of the screen.',
  'A single background highlight that helps the eye find a changed record.',
]
const guidance = [
  'Start promptly and slow down near the destination. Use this for a control that moves between two positions.',
  'Cover most of the distance early so the new content is readable quickly. Use this for an incoming panel.',
  'Overshoot the destination slightly. Reserve this for small, occasional confirmations. Avoid it on text, totals, and errors.',
]
export function MotionTiming({ copy, reduced }: { copy: CopyValue; reduced: boolean }) {
  const [curve, setCurve] = useState<(typeof curves)[number]>('Standard')
  const [duration, setDuration] = useState<(typeof durations)[number]>('200 ms')
  const [run, play] = useState(0)
  const durationIndex = durations.indexOf(duration)
  const durationToken = '--duration-' + ['fast', 'base', 'enter', 'emphasis'][durationIndex]
  const curveToken = '--ease-' + ['standard', 'out', 'spring'][curves.indexOf(curve)]
  const css = getComputedStyle(document.documentElement)
  const timing = css.getPropertyValue(curveToken).trim()
  const [a, b, c, d] = timing
    .slice(timing.indexOf('(') + 1, -1)
    .split(',')
    .map(Number)
  const x = (t: number) => 24 + 252 * t
  const y = (t: number) => 178 - 106 * t
  const from = x(0) + ' ' + y(0),
    to = x(1) + ' ' + y(1)
  return (
    <>
      <section className="panel guide">
        <div className="guide-body">
          <div className="curve-plot">
            <svg
              viewBox="0 0 300 212"
              role="img"
              aria-label={curve + ' easing from start to finish'}
            >
              {[0, 0.25, 0.5, 0.75, 1].map((t) => (
                <path
                  stroke="var(--border)"
                  key={t}
                  d={`M${x(t)} ${y(0)}V${y(1)} M24 ${y(t)}H276`}
                />
              ))}
              <path stroke="var(--gray-400)" strokeDasharray="4 4" d={`M${from} L${to}`} />
              <path
                d={`M${from} C${x(a)} ${y(b)} ${x(c)} ${y(d)} ${to}`}
                fill="none"
                stroke="var(--accent)"
                strokeWidth="3"
              />
              {[0, 1].map((t) => (
                <circle key={t} cx={x(t)} cy={y(t)} r={5} fill="var(--accent)" />
              ))}
              <text x={24} y={199}>
                Start
              </text>
              <text x={276} y={199} textAnchor="end">
                {duration}
              </text>
            </svg>
            <code>{timing}</code>
            {!reduced && (
              <div className="curve-preview">
                <div className="travel">
                  <i
                    key={run}
                    className={run ? 'moving' : ''}
                    style={{
                      animationTimingFunction: timing,
                      animationDuration: 'var(' + durationToken + ')',
                    }}
                  />
                </div>
                <Button size="sm" variant="secondary" onClick={() => play(run + 1)}>
                  <Play />
                  Preview
                </Button>
              </div>
            )}
          </div>
          <div className="task-guide timing-options">
            <h2>Duration</h2>
            <Segments
              label="Duration"
              options={durations}
              selected={duration}
              onSelect={(value) => {
                setDuration(value)
                play(0)
              }}
            />
            <p>{uses[durationIndex]}</p>
            <h2>Easing</h2>
            <Segments
              label="Easing"
              options={curves}
              selected={curve}
              onSelect={(value) => {
                setCurve(value)
                play(0)
              }}
            />
            <p>{guidance[curves.indexOf(curve)]}</p>
          </div>
        </div>
        <Code
          value={`@media (prefers-reduced-motion: no-preference) {
  :root:not([data-motion="reduce"]) .target {
    transition: transform var(${durationToken}) var(${curveToken});
  }
}`}
          copy={copy}
        />
      </section>
      <h2>Before shipping</h2>
      <ul className="review-list">
        <li>Test the task with motion reduced. Keep focus, labels, and status updates intact.</li>
        <li>Reverse the action mid-transition. The interface should respond immediately.</li>
        <li>
          Try a slow request and a failed request. Only confirm success when the work finishes.
        </li>
      </ul>
    </>
  )
}
