import { useId, useLayoutEffect, useRef, useState } from 'react'
import { Ellipsis, type LucideIcon } from 'lucide-react'
import { Button, Modal } from '../ui'

export type RowAction = {
  label: string
  icon?: LucideIcon
  onSelect: () => void
  primary?: boolean
  danger?: boolean
  confirm?: string
}

export function RowActions({ label, actions }: { label: string; actions: readonly RowAction[] }) {
  const [open, setOpen] = useState(false)
  const [pending, setPending] = useState<RowAction>()
  const trigger = useRef<HTMLButtonElement>(null)
  const popup = useRef<HTMLDivElement>(null)
  const fromEnd = useRef(false)
  const id = useId()
  const primary = actions.find((a) => a.primary && !a.danger)
  const items = actions.filter((a) => a !== primary)

  useLayoutEffect(() => {
    const menu = popup.current
    const button = trigger.current
    if (!open || !menu || !button) return
    // Native popovers escape the table's scrolling and clipping boundaries.
    menu.showPopover()
    const position = () => {
      const rect = button.getBoundingClientRect()
      const height = menu.offsetHeight
      const top =
        rect.bottom + height + 12 <= window.innerHeight ? rect.bottom + 5 : rect.top - height - 5
      menu.style.top = Math.max(8, Math.min(top, window.innerHeight - height - 8)) + 'px'
      menu.style.left =
        Math.max(
          8,
          Math.min(rect.right - menu.offsetWidth, window.innerWidth - menu.offsetWidth - 8),
        ) + 'px'
    }
    position()
    const buttons = menu.querySelectorAll('button')
    buttons[fromEnd.current ? buttons.length - 1 : 0]?.focus({ preventScroll: true })
    window.addEventListener('resize', position)
    window.addEventListener('scroll', position, true)
    return () => {
      window.removeEventListener('resize', position)
      window.removeEventListener('scroll', position, true)
      if (menu.matches(':popover-open')) menu.hidePopover()
    }
  }, [open])

  function dismiss() {
    setOpen(false)
    trigger.current?.focus({ preventScroll: true })
  }
  function run(action: RowAction) {
    if (open) dismiss()
    if (action.danger || action.confirm) setPending(action)
    else action.onSelect()
  }
  if (!actions.length) return null
  return (
    <>
      {primary && (
        <Button
          variant="ghost"
          size="sm"
          aria-label={primary.label + ' for ' + label}
          onClick={() => run(primary)}
        >
          {primary.label}
        </Button>
      )}
      {items.length > 0 && (
        <button
          type="button"
          ref={trigger}
          className="dt-more"
          aria-haspopup="menu"
          title={'More actions for ' + label}
          aria-label={'More actions for ' + label}
          aria-expanded={open}
          aria-controls={open ? id : undefined}
          onKeyDown={(event) => {
            if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
              event.preventDefault()
              fromEnd.current = event.key === 'ArrowUp'
              setOpen(true)
            }
          }}
          onClick={() => {
            fromEnd.current = false
            setOpen(!open)
          }}
        >
          <Ellipsis size={18} />
        </button>
      )}
      {open && (
        <div
          id={id}
          role="menu"
          aria-label={'Actions for ' + label}
          popover="auto"
          ref={popup}
          className="dt-menu"
          onToggle={(event) => {
            if (event.newState === 'closed') setOpen(false)
          }}
          onKeyDown={(event) => {
            const entries = Array.from(event.currentTarget.querySelectorAll('button'))
            const index = entries.indexOf(document.activeElement as HTMLButtonElement)
            if (event.key === 'Tab') {
              dismiss()
              return
            }
            if (event.key === 'Escape') {
              event.preventDefault()
              dismiss()
              return
            }
            const next = (
              {
                ArrowDown: index + 1,
                ArrowUp: index - 1,
                Home: 0,
                End: entries.length - 1,
              } as Record<string, number>
            )[event.key]
            if (next !== undefined) {
              event.preventDefault()
              entries[(next + entries.length) % entries.length]?.focus()
            }
          }}
        >
          <div className="dt-menu-label">{label}</div>
          {items.map(({ label: name, icon: Icon, danger }, index) => (
            <button
              key={name}
              role="menuitem"
              type="button"
              tabIndex={-1}
              className={danger ? 'destructive' : ''}
              onClick={() => run(items[index])}
            >
              {Icon && <Icon size={16} aria-hidden />}
              {name}
            </button>
          ))}
        </div>
      )}
      {pending && (
        <Modal title={pending.label + '?'} close={() => setPending(undefined)}>
          <div className="stack">
            <strong>{label}</strong>
            <p>{pending.confirm ?? 'Confirm this change to the selected record.'}</p>
            <div className="between">
              <Button variant="secondary" onClick={() => setPending(undefined)}>
                Cancel
              </Button>
              <Button
                variant={pending.danger ? 'danger' : 'primary'}
                onClick={() => {
                  setPending(undefined)
                  pending.onSelect()
                }}
              >
                {pending.label}
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </>
  )
}
