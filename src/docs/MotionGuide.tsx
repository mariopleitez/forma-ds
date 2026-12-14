import { useState } from 'react'
import {
  ArrowRight,
  Check,
  CircleCheck,
  CircleAlert,
  Clock3,
  FileText,
  Focus,
  Layers,
  MousePointer2,
  RotateCcw,
  Table2,
  TextCursorInput,
} from 'lucide-react'
import {
  Badge,
  Button,
  Checkbox,
  Disclosure,
  Field,
  SaveButton,
  SaveResult,
  useSave,
} from '../system'
import { validEmail } from '../system/layouts/Settings'
import { Code, type CopyValue } from './shared'

function Payment() {
  const [paid, setPaid] = useState(false)
  return (
    <div className="task-card">
      <h3>Recent invoices</h3>
      <table className="payment-table">
        <thead>
          <tr>
            <th>Client</th>
            <th>Amount</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Astor Studio</td>
            <td>$4,800</td>
            <td>
              <Badge tone="success">Paid</Badge>
            </td>
          </tr>
          <tr className={paid ? 'highlight-change' : ''}>
            <td>Cascade</td>
            <td>$1,650</td>
            <td>
              <Badge tone={paid ? 'success' : 'warning'}>{paid ? 'Paid' : 'Pending'}</Badge>
            </td>
          </tr>
          <tr>
            <td>West River</td>
            <td>$3,750</td>
            <td>
              <Badge tone="error">Overdue</Badge>
            </td>
          </tr>
        </tbody>
      </table>
      <div className="task-footer wrap">
        <Button size="sm" variant={paid ? 'secondary' : 'primary'} onClick={() => setPaid(!paid)}>
          {paid ? (
            <>
              <RotateCcw />
              Reset example
            </>
          ) : (
            <>
              Record payment
              <ArrowRight />
            </>
          )}
        </Button>
        <span role="status">{paid ? 'Cascade paid $1,650.' : 'Cascade · $1,650'}</span>
      </div>
    </div>
  )
}
function Details() {
  return (
    <div className="task-card">
      <div className="between">
        <h3 className="row">
          <FileText size={18} />
          INV-1057
        </h3>
        <Badge tone="warning">Pending</Badge>
      </div>
      <div className="bill-total between">
        <span>Cascade</span>
        <strong>$1,650</strong>
      </div>
      <Disclosure label="Invoice breakdown">
        <div className="bill-row between">
          <span>Design · 12 hours</span>
          <strong>$1,200</strong>
        </div>
        <div className="bill-row between">
          <span>Review · 5 hours</span>
          <strong>$450</strong>
        </div>
      </Disclosure>
    </div>
  )
}
function Correction() {
  const [email, edit] = useState('billing@cascade')
  const [checked, validate] = useState(false)
  const invalid = checked && !validEmail(email)
  return (
    <form
      noValidate
      className="task-card stack"
      onSubmit={(e) => {
        e.preventDefault()
        validate(true)
        if (!validEmail(email)) e.currentTarget.querySelector('input')?.focus()
      }}
    >
      <h3>Receipt delivery</h3>
      <Field
        label="Billing email"
        type="email"
        value={email}
        required
        onChange={(e) => {
          edit(e.target.value)
          if (!invalid || validEmail(e.target.value)) validate(false)
        }}
        error={invalid ? 'Enter a complete address, like billing@cascade.com.' : ''}
        hint="Use the address that receives your receipts."
      />
      <div className="wrap">
        <Button size="sm" type="submit">
          Check email
        </Button>
        <span role="status">
          {checked && !invalid && (
            <span className="valid row">
              <Check size={15} />
              Valid format
            </span>
          )}
        </span>
      </div>
    </form>
  )
}
function Save() {
  const { state, submit, reset } = useSave()
  const [name, edit] = useState('Cascade Studio')
  const [fail, setFail] = useState(false)
  const busy = state === 'saving'
  return (
    <form
      className="task-card stack"
      onSubmit={(e) => {
        e.preventDefault()
        if (state === 'saved' || !name.trim()) return
        void submit(async () => {
          await new Promise((resolve) => setTimeout(resolve, 950))
          if (fail) {
            setFail(false)
            throw Error('Simulated failure')
          }
        })
      }}
    >
      <h3>Company profile</h3>
      <Field
        label="Display name"
        value={name}
        required
        readOnly={busy}
        onChange={(e) => {
          edit(e.target.value)
          reset()
        }}
      />
      <Checkbox
        label="Simulate a failed save"
        checked={fail}
        disabled={busy}
        onChange={(value) => {
          setFail(value)
          reset()
        }}
      />
      <div className="wrap">
        <SaveButton state={state} disabled={!name.trim()} />
        {state === 'saved' && (
          <Button variant="ghost" onClick={reset}>
            <RotateCcw />
            Reset
          </Button>
        )}
        <SaveResult state={state} />
      </div>
    </form>
  )
}

const cases = [
  {
    title: 'Status change',
    icon: Focus,
    Demo: Payment,
    question: 'What changed?',
    prompt: 'Record the payment for Cascade.',
    why: 'A brief tint draws the eye to the updated invoice. Keep every row in place so the reader can continue scanning.',
    time: '480 ms · One highlight',
    fallback: 'The Paid badge stays visible and the payment is announced.',
    code: `<tr className={justPaid ? 'highlight-change' : ''}>
  <td>{client}</td>
  <td>{amount}</td>
  <td><Badge tone={paid ? 'success' : 'warning'}>
    {paid ? 'Paid' : 'Pending'}
  </Badge></td>
</tr>`,
  },
  {
    title: 'More detail',
    icon: Layers,
    Demo: Details,
    question: 'Where did this come from?',
    prompt: 'Open and close the invoice breakdown.',
    why: 'Expand the line items directly under their trigger. The total stays in view, and the chevron shows how to close the section.',
    time: '200 ms · Expand in place',
    fallback: 'The items appear immediately. The chevron and expanded state still change.',
    code: `<Disclosure label="Invoice breakdown">
  <div>Design · $1,200</div>
  <div>Review · $450</div>
</Disclosure>`,
  },
  {
    title: 'Validation',
    icon: CircleAlert,
    Demo: Correction,
    question: 'What should I fix?',
    prompt: 'Check the email, then add .com to the address.',
    why: 'On submit, move focus to the first invalid field. Fade in one correction beside it. Keep the form still while the user types.',
    time: '120 ms · Inline feedback',
    fallback: 'The focused field keeps its error message until the address is valid.',
    code: `<Field label="Billing email" type="email"
  value={email} onChange={e => edit(e.target.value)}
  error={invalid ? 'Enter a complete address, like billing@cascade.com.' : ''} />`,
  },
  {
    title: 'Saving',
    icon: CircleCheck,
    Demo: Save,
    question: 'Did my changes save?',
    prompt: 'Save the sample profile, then simulate a failure and retry.',
    why: 'Keep the result on the button. Show progress only while the request runs. On failure, preserve the edits and offer a retry.',
    time: '120 ms · Confirm once',
    fallback: 'Saving, Saved, and Try again remain readable without the spinner.',
    code: `const { state, submit, reset } = useSave()
// Call reset() when the user edits the form.
<form onSubmit={event => {
  event.preventDefault()
  if (state !== 'saved') void submit(() => saveProfile(profile))
}}>
  <SaveButton state={state} />
  <SaveResult state={state} />
</form>`,
  },
]
export function MotionGuide({ copy }: { copy: CopyValue }) {
  const [active, select] = useState(0)
  const { Demo, question, prompt, why, time, fallback, code } = cases[active]
  return (
    <>
      <section className="panel guide" aria-label="Motion in practice">
        <div className="case-list" role="group" aria-label="Example">
          {cases.map(({ title, icon: Icon }, i) => (
            <button key={title} aria-pressed={active === i} onClick={() => select(i)}>
              <Icon size={17} />
              {title}
            </button>
          ))}
        </div>
        <h2 className="visually-hidden">{cases[active].title} example</h2>
        <div className="guide-body">
          <div className="task-area">
            <div className="task-prompt">
              <MousePointer2 size={16} />
              {prompt}
            </div>
            <Demo />
          </div>
          <div className="task-guide">
            <h3 className="guide-question">{question}</h3>
            <p>{why}</p>
            <div className="row task-time">
              <Clock3 size={15} />
              {time}
            </div>
            <div className="still">
              <strong>Without motion</strong>
              <p>{fallback}</p>
            </div>
          </div>
        </div>
        <Code key={active} value={code} copy={copy} />
      </section>
      <h2>When to keep things still</h2>
      <div className="restraint">
        <div>
          <TextCursorInput />
          <div>
            <h3>Typing</h3>
            <p>
              Keep the cursor and field in place. Wait for a check or submit before pointing out
              mistakes.
            </p>
          </div>
        </div>
        <div>
          <Table2 />
          <div>
            <h3>Comparing data</h3>
            <p>
              Show final values immediately. Counting totals up or replaying chart bars makes
              comparisons harder.
            </p>
          </div>
        </div>
        <div>
          <Layers />
          <div>
            <h3>Routine navigation</h3>
            <p>
              Keep the page frame stable. Use the selected link and heading to show where the user
              landed.
            </p>
          </div>
        </div>
      </div>
    </>
  )
}
