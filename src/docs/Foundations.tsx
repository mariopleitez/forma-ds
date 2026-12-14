import { type CSSProperties } from 'react'
import {
  ArrowUpRight,
  Copy,
  Palette,
  Type,
  MoveHorizontal,
  Layers,
  Shapes,
  Search,
  Settings,
  PanelLeft,
  Calendar,
  Clock,
  FileText,
  Plus,
  Minus,
  Trash2,
  Check,
  X,
  Menu,
  Bell,
  Filter,
  Download,
  Upload,
  Pencil,
  Eye,
  EyeOff,
  Mail,
  User,
  Users,
  Building2,
  CreditCard,
  ShoppingBag,
  ChartColumn,
  CircleHelp,
  CircleAlert,
  CircleCheck,
  House,
  Box,
  BriefcaseBusiness,
  ChevronDown,
  ChevronRight,
  Ellipsis,
  RefreshCw,
  ArrowRight,
} from 'lucide-react'
import { Intro, type CopyValue } from './shared'

const foundations = [
  ['Colors', 'A neutral workspace, a warm accent, and feedback colors.', Palette],
  ['Typography', 'Inter for labels, body text, figures, and headings.', Type],
  ['Spacing', 'A four-pixel spacing scale and corner radii.', MoveHorizontal],
  ['Elevation', 'Three shadow levels for controls and overlays.', Layers],
  ['Iconography', 'Consistent symbols for navigation and actions.', Shapes],
] as const
const icons = {
  Search,
  Settings,
  PanelLeft,
  Calendar,
  Clock,
  FileText,
  Plus,
  Minus,
  Trash2,
  Check,
  X,
  Menu,
  Bell,
  Filter,
  Download,
  Upload,
  Pencil,
  Copy,
  Eye,
  EyeOff,
  Mail,
  User,
  Users,
  Building2,
  CreditCard,
  ShoppingBag,
  ChartColumn,
  CircleHelp,
  CircleAlert,
  CircleCheck,
  House,
  Box,
  BriefcaseBusiness,
  ChevronDown,
  ChevronRight,
  Ellipsis,
  RefreshCw,
  ArrowRight,
  ArrowUpRight,
  Layers,
}
const typeScale = [
  ['display', 'Display', 'Annual report'],
  ['2xl', 'Page title', 'Account overview'],
  ['xl', 'Section', 'Sales by region'],
  ['lg', 'Subheading', 'Open invoices'],
  ['md', 'Body', 'Review your updated billing details.'],
  ['sm', 'Control', 'Save changes'],
  ['xs', 'Caption', 'Updated yesterday'],
]
function token(name: string) {
  return getComputedStyle(document.documentElement)
    .getPropertyValue('--' + name)
    .trim()
}
function varName(name: string) {
  return 'var(--' + name + ')'
}
function Swatches({ names, copy }: { names: string[]; copy: CopyValue }) {
  return (
    <div className="swatches">
      {names.map((name) => (
        <button key={name} onClick={() => copy(token(name))} title={'Copy ' + token(name)}>
          <i style={{ background: varName(name) }} />
          <strong>{name.replace(/^(gray|flame)-/, '')}</strong>
          <code>{token(name)}</code>
        </button>
      ))}
    </div>
  )
}
function Scale({
  name,
  steps,
  copy,
}: {
  name: 'space' | 'radius'
  steps: (string | number)[]
  copy: CopyValue
}) {
  return (
    <div className="panel token-list">
      {steps.map((step) => {
        const key = name + '-' + step
        return (
          <button key={key} onClick={() => copy(varName(key))}>
            <code>--{key}</code>
            <span>{token(key)}</span>
            <i
              style={name === 'space' ? { width: varName(key) } : { borderRadius: varName(key) }}
            />
            <Copy size={16} />
          </button>
        )
      })}
    </div>
  )
}
export function Foundations({
  page,
  title,
  copy,
}: {
  page: string
  title: string
  copy: CopyValue
}) {
  const summary = foundations.find(([name]) => name === title)
  return (
    <div className="docs">
      <Intro
        title={title}
        description={summary?.[1] ?? 'Shared design decisions for every screen.'}
      />
      {page === 'foundations' && (
        <div className="panel index-list">
          {foundations.map(([name, desc, Icon]) => (
            <a key={name} href={'#' + (name === 'Iconography' ? 'icons' : name.toLowerCase())}>
              <Icon />
              <div>
                <h2>{name}</h2>
                <p>{desc}</p>
              </div>
              <ArrowUpRight size={18} />
            </a>
          ))}
        </div>
      )}
      {page === 'colors' && (
        <>
          <p>
            Select a swatch to copy its hex value. Use semantic variables in interfaces that support
            both themes.
          </p>
          <h2>Flame</h2>
          <Swatches
            names={[50, 100, 200, 300, 400, 500, 600, 700, 800, 900].map((n) => 'flame-' + n)}
            copy={copy}
          />
          <h2>Neutral</h2>
          <Swatches
            names={[50, 100, 200, 300, 400, 500, 600, 700, 800, 900].map((n) => 'gray-' + n)}
            copy={copy}
          />
          <h2>Semantic roles</h2>
          <Swatches
            names={[
              'surface',
              'canvas',
              'line',
              'body',
              'ink',
              'accent',
              'success',
              'warning',
              'error',
              'info',
            ]}
            copy={copy}
          />
        </>
      )}
      {page === 'typography' && (
        <>
          <p>
            Select a row to copy the font-size variable. Use tabular figures for amounts in columns.
          </p>
          <div className="panel token-list">
            {typeScale.map(([step, role, text], i) => {
              const key = 'text-' + step
              const style: CSSProperties = {
                fontSize: varName(key),
                fontWeight: i < 4 ? 650 : i === 5 ? 550 : 400,
                letterSpacing: i < 4 ? '-.035em' : '-.012em',
                lineHeight: i < 4 ? 1.22 : 1.5,
              }
              return (
                <button key={key} className="type-row" onClick={() => copy(varName(key))}>
                  <span>
                    {role}
                    <code>
                      {token(key)} / {style.fontWeight}
                    </code>
                  </span>
                  <span style={style}>{text}</span>
                  <Copy size={16} />
                </button>
              )
            })}
          </div>
        </>
      )}
      {page === 'spacing' && (
        <>
          <h2>Spacing</h2>
          <p>
            Use 8px between related controls, 16px between fields, and 24px inside panels. Select a
            row to copy the variable.
          </p>
          <Scale name="space" steps={[1, 2, 3, 4, 5, 6, 8, 10, 12, 16]} copy={copy} />
          <h2>Corner radius</h2>
          <Scale name="radius" steps={['sm', 'md', 'lg', 'xl', 'full']} copy={copy} />
        </>
      )}
      {page === 'elevation' && (
        <>
          <p>
            Use borders for adjacent content and shadows for raised surfaces. Select a sample to
            copy the shadow variable.
          </p>
          <div className="shadow-list">
            {['Controls', 'Menus', 'Dialogs'].map((item, i) => {
              const key = 'shadow-' + ['sm', 'md', 'lg'][i]
              return (
                <button
                  key={key}
                  className="panel stack"
                  style={{ boxShadow: varName(key) }}
                  onClick={() => copy(varName(key))}
                >
                  <strong>{item}</strong>
                  <code>--{key}</code>
                </button>
              )
            })}
          </div>
        </>
      )}
      {page === 'icons' && (
        <>
          <p>
            Use Lucide icons at 16px for compact actions, 18px in navigation, and 24px for
            standalone symbols. Select an icon to copy its JSX.
          </p>
          <div className="icon-grid">
            {Object.entries(icons).map(([name, Icon]) => (
              <button
                key={name}
                className="panel"
                onClick={() => copy('<' + name + ' size={18} aria-hidden="true" />')}
              >
                <Icon />
                <span>{name}</span>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
