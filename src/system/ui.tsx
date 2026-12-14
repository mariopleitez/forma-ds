import {
  useLayoutEffect,
  useId,
  useRef,
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
} from 'react'
import { Check, LoaderCircle, X } from 'lucide-react'

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger'
  size?: 'sm' | 'md' | 'lg'
  loading?: boolean
}
export function Button({
  variant = 'primary',
  size = 'md',
  loading,
  disabled,
  className = '',
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      type="button"
      className={`btn ${variant} ${size} ${className}`}
      disabled={disabled || loading}
      aria-busy={loading}
      {...rest}
    >
      {loading && <LoaderCircle aria-hidden className="spin" />}
      {children}
    </button>
  )
}

export type Tone = 'success' | 'warning' | 'error' | 'info' | 'neutral'
export function Badge({ tone = 'neutral', children }: { tone?: Tone; children: ReactNode }) {
  return <span className={'badge ' + tone}>{children}</span>
}

type ToggleProps = {
  label: string
  checked: boolean
  onChange: (checked: boolean) => void
  disabled?: boolean
}
export function Switch({ label, checked, onChange, disabled }: ToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      className="switch"
      onClick={() => onChange(!checked)}
    />
  )
}
export function Checkbox({ label, checked, onChange, disabled }: ToggleProps) {
  return (
    <label className="checkbox">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        disabled={disabled}
      />
      <span>
        <Check size={14} strokeWidth={3} />
      </span>
      {label}
    </label>
  )
}

export function Field({
  label,
  error,
  hint,
  ...rest
}: InputHTMLAttributes<HTMLInputElement> & { label: string; error?: string; hint?: string }) {
  const id = useId()
  return (
    <label className="field">
      {label}
      <input {...rest} aria-invalid={!!error} aria-describedby={error || hint ? id : undefined} />
      {(error || hint) && (
        <small id={id} key={error ? 'error' : 'hint'} role={error ? 'alert' : undefined}>
          {error || hint}
        </small>
      )}
    </label>
  )
}

export function Modal({
  title,
  children,
  close,
  className = '',
}: {
  title: string
  children: ReactNode
  close: () => void
  className?: string
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const id = useId()
  useLayoutEffect(() => {
    const el = dialog.current!
    el.showModal()
    return () => el.close()
  }, [])
  return (
    <dialog
      className={'modal ' + className}
      ref={dialog}
      aria-labelledby={id}
      onCancel={close}
      onClick={(e) => {
        if (e.target === dialog.current) close()
      }}
    >
      <div>
        <div className="between">
          <h2 id={id}>{title}</h2>
          <Button variant="ghost" className="icon-btn" aria-label="Close" onClick={close}>
            <X />
          </Button>
        </div>
        {children}
      </div>
    </dialog>
  )
}

export function Segments<T extends string>({
  options,
  selected,
  onSelect,
  label,
}: {
  options: readonly T[]
  selected: T
  onSelect: (value: T) => void
  label: string
}) {
  return (
    <div className="segments" role="group" aria-label={label}>
      {options.map((option) => (
        <button
          type="button"
          key={option}
          aria-pressed={selected === option}
          onClick={() => onSelect(option)}
        >
          {option}
        </button>
      ))}
    </div>
  )
}

export function Toast({ message }: { message: string }) {
  return (
    <div role="status" className="notice">
      {message && (
        <span className="row">
          <Check size={17} />
          {message}
        </span>
      )}
    </div>
  )
}
