import { useEffect, useRef, useState, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import {
  ArrowRight,
  Blocks,
  CalendarDays,
  Box,
  ChevronRight,
  Download,
  Grid2X2,
  History,
  Keyboard,
  Layers,
  Menu,
  Moon,
  MoveHorizontal,
  Palette,
  PanelLeft,
  PanelsTopLeft,
  Search,
  Shapes,
  Sun,
  Table2,
  Type,
  Waves,
  X,
} from 'lucide-react'
import { Button, Modal, Segments, Toast } from './system'
import tokens from './system/tokens.css?raw'

import './docs/site.css'
import { Overview } from './docs/Overview'
import { Foundations } from './docs/Foundations'
import { Components } from './docs/Components'
import { Layouts } from './docs/Layouts'
import { Calendars } from './docs/Calendars'
import { Tables } from './docs/Tables'
import { Motion } from './docs/Motion'

const navigation = [
  ['overview', 'Overview', Grid2X2],
  ['colors', 'Colors', Palette],
  ['typography', 'Typography', Type],
  ['spacing', 'Spacing', MoveHorizontal],
  ['elevation', 'Elevation', Layers],
  ['icons', 'Iconography', Shapes],
  ['components', 'Components', Box],
  ['tables', 'Data tables', Table2],
  ['calendars','Calendars',CalendarDays],
  ['layouts', 'Layouts', PanelsTopLeft],
  ['motion', 'Motion', Waves],
  ['changelog', 'Changelog', History],
  ['foundations', 'Foundations', Blocks],
] as const
const index = [
  ...navigation,
  ...[
    'Buttons',
    'Form fields',
    'Selection controls',
    'Status badges',
    'Dialog',
    'Notifications',
    'Sliders',
  ].map((v, i) => ['components/' + i, v, Box] as const),
  ...['Dashboard', 'Data table', 'Settings','Bento'].map(
    (v, i) => ['layouts/' + i, v, PanelsTopLeft] as const,
  ),
  ['calendars/pickers','Date pickers',CalendarDays],
  ['tables', 'Card view', Table2],
  ['motion/presets', 'Animation presets', Waves],
  ['motion/timing', 'Timing and easing', Waves],
  ['motion', 'Reduced motion', Waves],
  ['spacing', 'Corner radius', MoveHorizontal],
  ['elevation', 'Shadows', Layers],
] as const
type Overlay = 'search' | 'export' | 'keys' | 'menu' | null
function SearchBox({ close }: { close: () => void }) {
  const [query, change] = useState('')
  const [cursor, move] = useState(0)
  const results = index.filter(([, label]) =>
    label.toLowerCase().includes(query.trim().toLowerCase()),
  )
  return (
    <Modal title="Search design system" close={close} className="finder">
      <input
        className="query"
        role="combobox"
        aria-expanded="true"
        aria-controls="matches"
        aria-activedescendant={results.length ? 'result-' + cursor : undefined}
        placeholder="Search pages and examples…"
        aria-label="Search pages and examples"
        ref={(el) => {
          if (el) queueMicrotask(() => el.focus())
        }}
        value={query}
        onChange={(e) => {
          change(e.target.value)
          move(0)
        }}
        onKeyDown={(e) => {
          if (!results.length) return
          if (e.key === 'Enter') {
            location.hash = results[cursor][0]
            close()
          }
          if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault()
            const n = (cursor + (e.key === 'ArrowDown' ? 1 : -1) + results.length) % results.length
            move(n)
            document.getElementById('result-' + n)?.scrollIntoView({ block: 'nearest' })
          }
        }}
      />
      <div className="results" id="matches" role="listbox" aria-label="Matching pages">
        {results.map(([key, label, Icon], i) => (
          <a
            key={label}
            role="option"
            aria-selected={cursor === i}
            id={'result-' + i}
            href={'#' + key}
            className={'row ' + (i === cursor ? 'current' : '')}
            onClick={close}
          >
            <Icon size={17} />
            {label}
            <ArrowRight size={16} />
          </a>
        ))}
        {!results.length && <p>No matches. Try “buttons” or “colors”.</p>}
      </div>
    </Modal>
  )
}

function Export({ close }: { close: () => void }) {
  const [format, choose] = useState<'CSS' | 'JSON'>('CSS')
  function download() {
    const groups = [...tokens.matchAll(/:root([^{}]*)\{([^{}]*)\}/g)]
    const json = Object.fromEntries(
      groups.map(([, selector, body]) => [
        selector.trim() ? 'dark' : 'default',
        Object.fromEntries(
          [...body.matchAll(/(--[\w-]+):\s*([^;]+)/g)].map(([, key, value]) => [key, value]),
        ),
      ]),
    )
    const blob = new Blob([format === 'CSS' ? tokens : JSON.stringify(json, null, 2)], {
      type: format === 'CSS' ? 'text/css' : 'application/json',
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'forma-tokens.' + format.toLowerCase()
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    close()
  }
  return (
    <Modal title="Export tokens" close={close}>
      <div className="stack">
        <p>Download colors, typography, spacing, elevation, and motion values for both themes.</p>
        <div className="between">
          File format{' '}
          <Segments
            label="File format"
            options={['CSS', 'JSON']}
            selected={format}
            onSelect={choose}
          />
        </div>
        <Button onClick={download}>
          <Download />
          Download {format}
        </Button>
      </div>
    </Modal>
  )
}
function App() {
  const [path, route] = useState(location.hash)
  const [key, sub] = path.slice(1).split('/')
  const [page, title] = navigation.find(([k]) => k === key) ?? navigation[0]
  const [overlay, show] = useState<Overlay>(null)
  const [collapsed, collapse] = useState(false)
  const [dark, toggle] = useState(document.documentElement.dataset.theme === 'dark')
  const [notice, notify] = useState('')
  const timer = useRef<number>(0)
  function feedback(message: string) {
    notify(message)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => notify(''), 2600)
  }
  async function copy(value: string) {
    try {
      await navigator.clipboard.writeText(value)
      feedback('Copied to clipboard')
    } catch {
      feedback('Clipboard unavailable. Select the text to copy.')
    }
  }
  const close = () => show(null)
  useEffect(() => {
    const change = () => {
      const inTabs = document.activeElement?.closest('.docs > .segments')
      route(location.hash)
      close()
      if (!inTabs) {
        window.scrollTo(0, 0)
        requestAnimationFrame(() => document.querySelector('main')?.focus({ preventScroll: true }))
      }
    }
    const keyboard = (e: KeyboardEvent) => {
      if (document.querySelector('dialog[open]')) return
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        show('search')
      }
      if ((e.target as HTMLElement).matches('input,textarea,select')) return
      if (e.key === '?') show('keys')
      if (e.key === '/') {
        e.preventDefault()
        show('search')
      }
    }
    window.addEventListener('hashchange', change)
    window.addEventListener('keydown', keyboard)
    return () => {
      window.removeEventListener('hashchange', change)
      window.removeEventListener('keydown', keyboard)
    }
  }, [])
  useEffect(() => {
    document.title = title + ' · Forma Design System'
  }, [title])
  function theme() {
    const next = dark ? 'light' : 'dark'
    document.documentElement.dataset.theme = next
    toggle(!dark)
    try {
      localStorage.setItem('forma-theme', next)
    } catch {}
  }
  function links(start: number, end: number) {
    return navigation.slice(start, end).map(([id, label, Icon]) => (
      <a
        key={id}
        href={'#' + id}
        onClick={close}
        className="nav-link"
        aria-current={page === id ? 'page' : undefined}
      >
        <Icon />
        <span className="nav-name">{label}</span>
      </a>
    ))
  }
  const sidebar = (
    <div className="nav-content">
      <div className="brandline">
        <a href="#overview" className="brand" onClick={close}>
          <img src="/forma.svg" alt="" />
          <span className="nav-name">Forma</span>
        </a>
        <span>v1.0</span>
        <Button className="icon-btn mobile" variant="ghost" onClick={close} aria-label="Close menu">
          <X />
        </Button>
      </div>
      <button className="search" onClick={() => show('search')}>
        <Search size={17} />
        <span className="nav-name">Search…</span> <kbd>⌘ K</kbd>
      </button>
      <nav aria-label="Documentation">
        {links(0, 1)}
        <a className="group-title" href="#foundations" onClick={close}>
          <Blocks className="group-icon" size={18}/><span className="nav-name">Foundations</span>
        </a>
        {links(1, 6)}
        <div className="group-title">Library</div>
        {links(6, 11)}
      </nav>
      <div className="nav-footer">
        {links(11, 12)}
        <button className="nav-link" onClick={() => show('keys')}>
          <Keyboard />
          <span className="nav-name">Keyboard shortcuts</span>
        </button>
      </div>
    </div>
  )
  let content: ReactNode
  switch (page) {
    case 'overview':
      content = <Overview />
      break
    case 'calendars':
      content=<Calendars copy={copy} sub={sub}/>
      break
    case 'tables':
      content = <Tables copy={copy} />
      break
    case 'components':
      content = <Components copy={copy} sub={sub} feedback={feedback} />
      break
    case 'layouts':
      content = <Layouts copy={copy} sub={sub} feedback={feedback} />
      break
    case 'motion':
      content = <Motion copy={copy} sub={sub} />
      break
    case 'changelog':
      content = (
        <div className="stack">
          <h1>Changelog</h1>
          <h2>v1.0.0</h2>
          <p>Initial release · December 14, 2026</p>
          <p>
            Includes light and dark tokens, interactive components, responsive business layouts, and
            motion presets with reduced-motion support.
          </p>
        </div>
      )
      break
    default:
      content = <Foundations page={page} title={title} copy={copy} />
  }
  return (
    <div className={'app' + (collapsed ? ' collapsed' : '')}>
      <button type="button" className="skip-link" onClick={()=>document.querySelector('main')?.focus()}>Skip to content</button>
      <aside id="sidebar" className="sidebar">{sidebar}</aside>
      <div className="workspace">
        <header>
          <div className="row">
            <Button
              variant="ghost"
              className="icon-btn desktop"
              aria-label="Toggle sidebar"
              title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              aria-controls="sidebar"
              aria-expanded={!collapsed}
              onClick={() => collapse(!collapsed)}
            >
              <PanelLeft />
            </Button>
            <Button
              variant="ghost"
              className="icon-btn mobile"
              aria-label="Open menu"
              onClick={() => show('menu')}
            >
              <Menu />
            </Button>
            <span className="divider" />
            <a href="#overview" className="crumb">
              Design System
            </a>
            <ChevronRight className="crumb" size={15} />
            <strong>{title}</strong>
          </div>
          <div className="row">
            <Button
              variant="ghost"
              className="icon-btn"
              onClick={theme}
              aria-label={'Switch to ' + (dark ? 'light' : 'dark') + ' mode'}
            >
              {dark ? <Sun /> : <Moon />}
            </Button>
            <Button
              className="export"
              variant="secondary"
              size="sm"
              onClick={() => show('export')}
              aria-label="Export tokens"
            >
              <Download />
              <span>Export tokens</span>
            </Button>
          </div>
        </header>
        <main key={page} tabIndex={-1}>
          {content}
        </main>
      </div>
      {overlay === 'menu' && (
        <Modal title="Navigation" close={close} className="mobile-nav">
          {sidebar}
        </Modal>
      )}
      {overlay === 'search' && <SearchBox close={close} />}
      {overlay === 'export' && <Export close={close} />}
      {overlay === 'keys' && (
        <Modal title="Keyboard shortcuts" close={close}>
          <div className="stack">
            {[
              ['Search', '⌘ K / Ctrl K / slash'],
              ['Keyboard shortcuts', '?'],
              ['Close dialog', 'Esc'],
              ['Browse search results', '↑ ↓'],
              ['Open selection', 'Enter'],
            ].map(([name, keys]) => (
              <div className="between" key={name}>
                {name}
                <kbd>{keys}</kbd>
              </div>
            ))}
          </div>
        </Modal>
      )}
      <Toast message={notice} />
    </div>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
