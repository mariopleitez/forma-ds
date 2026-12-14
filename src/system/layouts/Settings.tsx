import { useState } from 'react'
import { Button, Field, Switch } from '../ui'
import { SaveButton, SaveResult, useSave } from '../feedback'
import './layouts.css'

export const validEmail = (value: string) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value)
export type Preferences = { name: string; email: string; reports: boolean }
const samplePreferences = { name: 'Forma Studio', email: 'office@example.com', reports: true }
export function Settings({
  onSave,
  initial = samplePreferences,
}: {
  initial?: Preferences
  onSave?: (data: Preferences) => void | Promise<void>
}) {
  const [saved, save] = useState(initial)
  const [form, setForm] = useState(initial)
  const { state, submit, reset } = useSave()
  const busy = state === 'saving'
  const [validate, setValidate] = useState(false)
  const nameError = validate && !form.name.trim() ? 'Enter a company name.' : ''
  const emailError =
    validate && !validEmail(form.email) ? 'Use an address like office@example.com.' : ''
  function change(next: Preferences) {
    setForm(next)
    reset()
  }
  const dirty =
    form.name !== saved.name || form.email !== saved.email || form.reports !== saved.reports
  return (
    <form
      className="panel preferences stack"
      noValidate
      onSubmit={(e) => {
        e.preventDefault()
        if (!dirty || busy) return
        setValidate(true)
        const invalid = !form.name.trim() ? 'company' : !validEmail(form.email) ? 'email' : null
        if (invalid) {
          e.currentTarget.querySelector<HTMLInputElement>('input[name="' + invalid + '"]')?.focus()
          return
        }
        void submit(async () => {
          await onSave?.(form)
          save(form)
          setValidate(false)
        })
      }}
    >
      <h2>Workspace settings</h2>
      <div className="settings-line">
        <div>
          <strong>Company profile</strong>
          <p>Shown on outgoing invoices.</p>
        </div>
        <div className="stack">
          <Field
            label="Company name"
            name="company"
            error={nameError}
            readOnly={busy}
            required
            value={form.name}
            onChange={(e) => change({ ...form, name: e.target.value })}
          />
          <Field
            label="Contact email"
            name="email"
            error={emailError}
            readOnly={busy}
            type="email"
            required
            value={form.email}
            onChange={(e) => change({ ...form, email: e.target.value })}
          />
        </div>
      </div>
      <div className="between settings-line">
        <div>
          <strong>Weekly summary</strong>
          <p>Receive a sales report every Monday.</p>
        </div>
        <Switch
          label="Weekly summary"
          checked={form.reports}
          disabled={busy}
          onChange={(reports) => change({ ...form, reports })}
        />
      </div>
      <div className="wrap">
        <SaveResult state={state} />
        <SaveButton state={state} disabled={!dirty} />
        <Button
          variant="secondary"
          disabled={!dirty || busy}
          onClick={() => {
            change(saved)
            setValidate(false)
          }}
        >
          Reset
        </Button>
      </div>
    </form>
  )
}
