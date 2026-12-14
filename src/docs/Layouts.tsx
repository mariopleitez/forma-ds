import {Bento} from '../system/layouts/Bento'
import bento from '../system/layouts/Bento.tsx?raw'
import { Dashboard } from '../system/layouts/Dashboard'
import { Invoices } from '../system/layouts/Invoices'
import { Settings } from '../system/layouts/Settings'
import dashboard from '../system/layouts/Dashboard.tsx?raw'
import invoices from '../system/layouts/Invoices.tsx?raw'
import settings from '../system/layouts/Settings.tsx?raw'
import { Segments } from '../system/ui'
import { Intro, Code, type DemoProps } from './shared'

const names = ['Dashboard', 'Data table', 'Settings','Bento'] as const
export function Layouts({ sub, copy }: DemoProps) {
  const selected = names[Number(sub)] ?? names[0]
  const index = names.indexOf(selected)
  return (
    <div className="docs">
      <Intro
        title="Layouts"
        description="Responsive templates with interactive sample data. Changes last until you leave the example."
      />
      <Segments
        options={names}
        selected={selected}
        label="Layout"
        onSelect={(v) => (location.hash = 'layouts/' + names.indexOf(v))}
      />
      <p>
        {
          [
            'Switch periods to compare revenue. The bars update immediately so you can read their actual heights.',
            'Switch between rows and cards, compare totals, or export selected invoices.',
            'Try saving an incomplete email address. Focus moves to the first field that needs a correction.',
            'Use more space for the main chart. Related tasks, dates, and invoices stack in reading order on small screens.',
          ][index]
        }
      </p>
      <div key={selected} className="panel playground">
        <div className="layout-preview">{[<Dashboard />, <Invoices />, <Settings />,<Bento/>][index]}</div>
        <Code value={[dashboard, invoices, settings,bento][index]} copy={copy} />
      </div>
    </div>
  )
}
