import { useEffect, useState, type ReactNode } from 'react'
import { Check, CircleCheck, Play } from 'lucide-react'
import { Button, Segments, Switch } from '../system/ui'
import { Intro, Code, type CopyValue } from './shared'
import './motion.css'
import { MotionGuide } from './MotionGuide'
import { MotionTiming } from './MotionTiming'

const presets = [
  ['Fade', 'fade', '200ms', 'Standard', 'Reveal supporting content in place.'],
  ['Rise', 'rise', '320ms', 'Ease out', 'Bring a notification into view.'],
  ['Scale', 'scale', '200ms', 'Ease out', 'Focus attention on a dialog.'],
  ['Slide', 'slide', '320ms', 'Ease out', 'Open a side panel from its edge.'],
  ['Pop', 'pop', '320ms', 'Spring', 'Confirm an occasional milestone. Skip routine saves.'],
  [
    'Stagger',
    'stagger',
    '320ms + delays',
    'Ease out',
    'Introduce a short sequence. Keep tables and search results still.',
  ],
] as const
function Sample({ name, active }: { name: string; active: boolean }) {
  let sample: ReactNode
  switch (name) {
    case 'fade':
      sample = <div className="mock-tip">Copy link</div>
      break
    case 'rise':
      sample = (
        <div className="mock-toast row">
          <CircleCheck size={19} />
          Changes saved
        </div>
      )
      break
    case 'pop':
      sample = (
        <div className="mock-check">
          <Check size={30} />
        </div>
      )
      break
    case 'stagger':
      sample = Array.from({ length: 3 }, (_, i) => (
        <div key={i} className="mock-item">
          <i />
          <b />
        </div>
      ))
      break
    default:
      sample = (
        <div className="mock-panel">
          <i />
          <b />
          <b />
          <span />
        </div>
      )
  }
  return (
    <div className={'motion-demo sample-' + name + (active ? ' enter-' + name : '')} aria-hidden>
      {sample}
    </div>
  )
}
const speeds = ['1×', '0.5×', '0.25×'] as const
function Presets({ copy, reduced }: { copy: CopyValue; reduced: boolean }) {
  const [run, replay] = useState({ name: '', id: 0 })
  const [speed, change] = useState<(typeof speeds)[number]>('1×')
  return (
    <>
      <div className="between wrap playback">
        <p>Preview one effect at a time. Use the smallest cue that explains the change.</p>
        {!reduced && (
          <div className="row">
            Speed
            <Segments
              label="Playback speed"
              options={speeds}
              selected={speed}
              onSelect={(v) => {
                change(v)
                replay({ name: '', id: 0 })
              }}
            />
          </div>
        )}
      </div>
      <section className="motion-grid" data-speed={speed}>
        {presets.map(([title, name, time, ease, description]) => {
          const active = !reduced && run.name === name
          return (
            <article key={name} className="panel playground">
              <div className="stage">
                <Sample key={active ? run.id : 0} name={name} active={active} />
              </div>
              <div className="motion-caption">
                <div className="between">
                  <h2>{title}</h2>
                  {!reduced && (
                    <Button
                      variant="ghost"
                      size="sm"
                      aria-label={'Replay ' + title}
                      onClick={() => replay({ name, id: run.id + 1 })}
                    >
                      <Play />
                      Replay
                    </Button>
                  )}
                </div>
                <p>{description}</p>
                <code>
                  {time} · {ease}
                </code>
              </div>
              <Code copy={copy} value={`<div className="enter-${name}">\n  {children}\n</div>`} />
            </article>
          )
        })}
      </section>
    </>
  )
}

const tabs = ['In practice', 'Presets', 'Timing & easing'] as const
const pages = ['motion', 'motion/presets', 'motion/timing']
export function Motion({ copy, sub }: { copy: CopyValue; sub?: string }) {
  const tab = tabs[pages.indexOf('motion/' + sub)] ?? tabs[0]
  const [osReduced, setOsReduced] = useState(matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [preference, setPreference] = useState(document.documentElement.dataset.motion === 'reduce')
  const reduced = osReduced || preference
  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setOsReduced(media.matches)
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])
  function setReduced(value: boolean) {
    setPreference(value)
    const mode = value ? 'reduce' : 'auto'
    document.documentElement.dataset.motion = mode
    try {
      localStorage.setItem('forma-motion', mode)
    } catch {}
  }
  return (
    <div className="docs motion-docs">
      <div className="between wrap motion-heading">
        <Intro title="Motion" description="Guide attention to what changed and what to do next." />
        <div className="row motion-switch">
          {osReduced ? 'Reduced by system' : 'Reduce motion'}
          <Switch
            label="Reduce motion"
            checked={reduced}
            disabled={osReduced}
            onChange={setReduced}
          />
        </div>
      </div>
      <Segments
        label="Motion reference"
        options={tabs}
        selected={tab}
        onSelect={(value) => (location.hash = pages[tabs.indexOf(value)])}
      />
      {reduced && (
        <p className="reduce-note">
          Motion is off across Forma. All actions and status messages still work.
        </p>
      )}
      {tab === 'In practice' ? (
        <MotionGuide copy={copy} />
      ) : tab === 'Presets' ? (
        <Presets copy={copy} reduced={reduced} />
      ) : (
        <MotionTiming copy={copy} reduced={reduced} />
      )}
    </div>
  )
}
