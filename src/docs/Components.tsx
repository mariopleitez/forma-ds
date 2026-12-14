import {Slider,RangeSlider} from '../system/Slider'
import { useState } from 'react'
import { Plus, Trash2, CircleCheck } from 'lucide-react'
import { Button, Checkbox, Field, Switch, Segments, Modal, Badge, type Tone } from '../system/ui'
import { Code, Intro, type DemoProps } from './shared'

const options = [
  'Buttons',
  'Form fields',
  'Selection controls',
  'Status badges',
  'Dialog',
  'Notifications',
  'Sliders',
] as const
const statuses = {
  success: 'Paid',
  warning: 'Pending',
  error: 'Overdue',
  info: 'Processing',
  neutral: 'Draft',
}
export function Components({ sub, copy, feedback }: DemoProps) {
  const selected = options[Number(sub)] ?? options[0]
  const [variant, setVariant] = useState<'primary' | 'secondary' | 'ghost' | 'danger'>('primary')
  const [size, setSize] = useState<'sm' | 'md' | 'lg'>('md')
  const [state, setState] = useState<'Default' | 'Loading' | 'Disabled'>('Default')
  const [showIcon, icon] = useState(true)
  const [email, setEmail] = useState('')
  const [emailTouched, setEmailTouched] = useState(false)
  const [company, setCompany] = useState('')
  const [checked, check] = useState(true)
  const [enabled, enable] = useState(true)
  const [open, show] = useState(false)
  const [project, setProject] = useState('')
  const error =
    emailTouched && email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)
      ? 'Enter a valid email address.'
      : ''
  const label = variant === 'danger' ? 'Delete project' : 'New project'
  const ActionIcon = variant === 'danger' ? Trash2 : Plus
  const [discount,setDiscount]=useState(15)
  const [budget,setBudget]=useState<[number,number]>([1500,6500])
  const [locked,lock]=useState(false)
  const demos = {
    Sliders:{
      summary:'Drag a handle or use the arrow keys for one step at a time. Home and End move to the available limits.',
      view:<div className="example-form stack">
        <Slider label="Discount" max={50} step={5} value={discount} onChange={setDiscount} disabled={locked} format={n=>n+'%'}/>
        <RangeSlider label="Budget" max={10000} step={250} value={budget} onChange={setBudget} disabled={locked} format={n=>'$'+n.toLocaleString('en-US')}/>
      </div>,
      options:<><Checkbox label="Disable sliders" checked={locked} onChange={lock}/><Button variant="secondary" onClick={()=>{setDiscount(15);setBudget([1500,6500]);lock(false)}}>Reset</Button></>,
      code:`<Slider label="Discount" max={50} step={5} value={discount} onChange={setDiscount} format={n=>n+'%'} />
<RangeSlider label="Budget" max={10000} step={250} value={budget} onChange={setBudget} />`
    },
    Buttons: {
      summary:
        'Use one primary action per task. Secondary and ghost buttons keep related actions available.',
      view: (
        <Button
          variant={variant}
          size={size}
          loading={state === 'Loading'}
          disabled={state === 'Disabled'}
          onClick={() => feedback('Button pressed')}
        >
          {showIcon && state !== 'Loading' && <ActionIcon />}
          {label}
        </Button>
      ),
      options: (
        <>
          <label className="field">
            Variant
            <select value={variant} onChange={(e) => setVariant(e.target.value as typeof variant)}>
              {['primary', 'secondary', 'ghost', 'danger'].map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </label>
          <div className="stack">
            Size
            <Segments
              options={['sm', 'md', 'lg']}
              label="Size"
              selected={size}
              onSelect={setSize}
            />
          </div>
          <div className="stack">
            State
            <Segments
              options={['Default', 'Loading', 'Disabled']}
              label="State"
              selected={state}
              onSelect={setState}
            />
          </div>
          <Checkbox label="Show icon" checked={showIcon} onChange={icon} />
        </>
      ),
      code: `<Button variant="${variant}" size="${size}"${state === 'Loading' ? ' loading' : state === 'Disabled' ? ' disabled' : ''}>
  ${showIcon && state !== 'Loading' ? (variant === 'danger' ? '<Trash2 /> ' : '<Plus /> ') : ''}${label}
</Button>`,
    },
    'Form fields': {
      summary:
        'Keep labels visible while typing. Give a specific correction when a value is invalid.',
      view: (
        <div className="stack example-form">
          <Field
            label="Company name"
            placeholder="Northwind"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
          />
          <Field
            label="Billing email"
            type="email"
            placeholder="billing@company.com"
            hint="Receipts go to this address."
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onBlur={() => setEmailTouched(true)}
            error={error}
          />
        </div>
      ),
      code: `<Field label="Company name" placeholder="Northwind" />
<Field label="Billing email" type="email" hint="Receipts go to this address."
  value={email} onChange={e => setEmail(e.target.value)} error={error} />`,
    },
    'Selection controls': {
      summary:
        'Apply switch changes immediately. Use checkboxes to collect selections for a later action.',
      view: (
        <div className="stack example-form">
          <div className="between">
            Weekly report <Switch label="Weekly report" checked={enabled} onChange={enable} />
          </div>
          <Checkbox label="Include archived projects" checked={checked} onChange={check} />
          <Checkbox label="Include private projects" checked={false} onChange={() => {}} disabled />
        </div>
      ),
      code: `<Switch label="Weekly report" checked={enabled} onChange={setEnabled} />
<Checkbox label="Include archived projects" checked={checked} onChange={setChecked} />`,
    },
    'Status badges': {
      summary:
        'Pair each status color with a short text label so the meaning survives without color.',
      view: (
        <div className="wrap">
          {Object.entries(statuses).map(([tone, text]) => (
            <Badge key={tone} tone={tone as Tone}>
              {text}
            </Badge>
          ))}
        </div>
      ),
      code: Object.entries(statuses)
        .map(([tone, text]) => `<Badge tone="${tone}">${text}</Badge>`)
        .join('\n'),
    },
    Dialog: {
      summary:
        'Use a dialog for a short, focused task. Escape closes it and returns focus to the trigger.',
      view: (
        <>
          <Button onClick={() => show(true)}>
            <Plus />
            New project
          </Button>
          {open && (
            <Modal title="New project" close={() => show(false)}>
              <form
                className="stack"
                onSubmit={(e) => {
                  e.preventDefault()
                  show(false)
                  setProject('')
                  feedback('Project created in preview')
                }}
              >
                <Field
                  label="Project name"
                  placeholder="Quarterly review"
                  required
                  value={project}
                  onChange={(e) => setProject(e.target.value)}
                />
                <div className="wrap">
                  <Button type="submit" disabled={!project.trim()}>
                    Create project
                  </Button>
                  <Button variant="secondary" onClick={() => show(false)}>
                    Cancel
                  </Button>
                </div>
              </form>
            </Modal>
          )}
        </>
      ),
      code: `{open && <Modal title="New project" close={() => setOpen(false)}>
  <Field label="Project name" required />
  <Button onClick={createProject}>Create project</Button>
</Modal>}`,
    },
    Notifications: {
      summary:
        'Confirm a completed action briefly. Keep errors that require a response on the page.',
      view: (
        <Button variant="secondary" onClick={() => feedback('Changes saved')}>
          <CircleCheck />
          Show notification
        </Button>
      ),
      code: `<Toast message={message} />`,
    },
  }
  const demo = demos[selected]
  return (
    <div className="docs">
      <Intro
        title="Components"
        description="Try each control and copy the JSX for your interface."
      />
      <Segments
        label="Component"
        options={options}
        selected={selected}
        onSelect={(v) => (location.hash = 'components/' + options.indexOf(v))}
      />
      <h2>{selected}</h2>
      <p>{demo.summary}</p>
      <div key={selected} className="panel playground">
        <div className="preview">{demo.view}</div>
        {'options' in demo && <div className="controls wrap">{demo.options}</div>}
        <Code copy={copy} value={demo.code} />
      </div>
      <a className="table-reference" href="#tables">
        Explore data tables and cards →
      </a>
    </div>
  )
}
