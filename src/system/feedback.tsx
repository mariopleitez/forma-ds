import { useId, useState, type ReactNode } from 'react'
import { Check, ChevronDown, LoaderCircle } from 'lucide-react'
import { Button } from './ui'

/** Keep the trigger mounted and focused when its contents expand or collapse. */
export function Disclosure({ label, children }: { label: string; children: ReactNode }) {
  const [expanded, setExpanded] = useState(false)
  const id = useId()
  return (
    <div className="disclosure">
      <button
        className="between"
        type="button"
        aria-expanded={expanded}
        aria-controls={id}
        onClick={() => setExpanded(!expanded)}
      >
        {label}
        <ChevronDown size={17} aria-hidden />
      </button>
      <div id={id} className="disclosure-body" inert={!expanded}>
        <div>{children}</div>
      </div>
    </div>
  )
}

type SaveState = 'idle' | 'saving' | 'saved' | 'failed'

/** Only the operation determines completion. No artificial delay in production. */
export function useSave() {
  const [state, setState] = useState<SaveState>('idle')
  async function submit(operation: () => void | Promise<void>) {
    if (state === 'saving') return
    setState('saving')
    try {
      await operation()
      setState('saved')
    } catch {
      setState('failed')
    }
  }
  return { state, submit, reset: () => setState('idle') }
}

export function SaveButton({ state, disabled = false }: { state: SaveState; disabled?: boolean }) {
  const messages = { idle: 'Save changes', saving: 'Saving…', saved: 'Saved', failed: 'Try again' }
  return (
    <Button
      className="save-button"
      type="submit"
      disabled={disabled && state === 'idle'}
      aria-busy={state === 'saving'}
      aria-disabled={state === 'saving' || state === 'saved'}
    >
      {state === 'saving' && <LoaderCircle className="spin" aria-hidden />}
      {state === 'saved' && <Check aria-hidden />}
      {messages[state]}
    </Button>
  )
}

export function SaveResult({ state }: { state: SaveState }) {
  return (
    <div role="status" className="save-result">
      {state === 'failed' && (
        <span className="save-error">Couldn’t save. Your edits are here. Try again.</span>
      )}
      <span className="visually-hidden">
        {state === 'saved' ? 'Changes saved' : state === 'saving' ? 'Saving changes' : ''}
      </span>
    </div>
  )
}
