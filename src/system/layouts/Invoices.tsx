import {DatePicker} from '../calendar/DatePicker'
import { useLayoutEffect, useRef, useState } from 'react'
import { Check, Copy, Download, Pencil, Trash2, Undo2 } from 'lucide-react'
import { Badge, Button, Field, Modal } from '../ui'
import { Disclosure } from '../feedback'
import { DataTable } from '../table/DataTable'
import { exportRows, type Column } from '../table/model'
import type { RowAction } from '../table/RowActions'
import './layouts.css'

const tones = { Paid: 'success', Pending: 'warning', Overdue: 'error', Draft: 'neutral' } as const
export type Invoice = {
  id: string
  client: string
  amount: number
  status: keyof typeof tones
  due?: string
}
const sample: Invoice[] = [
  { id: '1058', client: 'Astor Studio', amount: 4800, status: 'Paid', due: '2026-12-10' },
  { id: '1057', client: 'Cascade', amount: 1650, status: 'Pending', due: '2026-12-20' },
  { id: '1056', client: 'West River', amount: 3750, status: 'Overdue', due: '2026-12-02' },
  { id: '1055', client: 'Fieldwork', amount: 8240, status: 'Paid', due: '2026-12-09' },
  { id: '1054', client: 'Pine Labs', amount: 2750, status: 'Pending', due: '2026-12-28' },
  { id: '1053', client: 'Forma Studio', amount: 1930, status: 'Draft', due: '2027-01-05' },
  { id: '1052', client: 'West River', amount: 6900, status: 'Paid', due: '2026-12-03' },
  { id: '1051', client: 'Juniper', amount: 760, status: 'Pending', due: '2026-12-16' },
  { id: '1050', client: 'Cascade', amount: 4100, status: 'Pending', due: '2026-12-21' },
  { id: '1049', client: 'Pine Labs', amount: 2300, status: 'Paid', due: '2026-12-08' },
  { id: '1048', client: 'Astor Studio', amount: 5600, status: 'Overdue', due: '2026-11-28' },
  { id: '1047', client: 'West River', amount: 1280, status: 'Draft', due: '2027-01-03' },
  { id: '1046', client: 'Fieldwork', amount: 2200, status: 'Pending', due: '2026-12-30' },
  { id: '1045', client: 'Pine Labs', amount: 1520, status: 'Pending', due: '2026-12-18' },
  { id: '1044', client: 'Juniper', amount: 4100, status: 'Paid', due: '2026-11-28' },
  { id: '1043', client: 'Astor Studio', amount: 3120, status: 'Overdue', due: '2026-11-16' },
  { id: '1042', client: 'Cascade', amount: 3800, status: 'Paid', due: '2026-11-14' },
  { id: '1041', client: 'Forma Studio', amount: 1950, status: 'Paid', due: '2026-11-02' },
]
const money = (amount: number) =>
  amount.toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })
const date = (value?: string) =>
  value
    ? new Date(value + 'T00:00:00').toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : '—'
const invoiceId = (row: Invoice) => 'INV-' + row.id
function client({ client }: Invoice) {
  const initials = client
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
  return (
    <span className="invoice-client">
      <span aria-hidden data-hue={client.charCodeAt(0) % 5}>
        {initials}
      </span>
      {client}
    </span>
  )
}
function Status({ value }: { value: Invoice['status'] }) {
  const previous = useRef(value)
  const host = useRef<HTMLSpanElement>(null)
  useLayoutEffect(() => {
    if (previous.current !== value) {
      host.current?.classList.add('highlight-change')
      previous.current = value
    }
  }, [value])
  return (
    <span
      ref={host}
      className="invoice-status"
      onAnimationEnd={(e) => e.currentTarget.classList.remove('highlight-change')}
    >
      <Badge tone={tones[value]}>{value}</Badge>
    </span>
  )
}
const status = (row: Invoice) => <Status value={row.status} />
const columns: Column<Invoice>[] = [
  { key: 'id', label: 'Invoice', value: invoiceId, required: true },
  { key: 'client', label: 'Client', value: (r) => r.client, render: client },
  { key: 'due', label: 'Due date', value: (r) => r.due ?? '', render: (r) => date(r.due) },
  {
    key: 'status',
    label: 'Status',
    value: (r) => r.status,
    render: status,
    filter: { all: 'All statuses', options: Object.keys(tones) },
  },
  {
    key: 'amount',
    label: 'Amount',
    value: (r) => r.amount,
    render: (r) => <strong>{money(r.amount)}</strong>,
    align: 'end',
  },
]
function invoiceCard(row: Invoice) {
  return (
    <div className="invoice-card">
      <div className="between">
        {client(row)} {status(row)}
      </div>
      <strong>{money(row.amount)}</strong>
      <div className="between">
        <span>{invoiceId(row)}</span>
        <span>Due {date(row.due)}</span>
      </div>
    </div>
  )
}
function invoiceDetails(row: Invoice) {
  return (
    <dl className="invoice-details">
      <div>
        <dt>Reference</dt>
        <dd>{invoiceId(row)}</dd>
      </div>
      <div>
        <dt>Currency</dt>
        <dd>USD</dd>
      </div>
      <div>
        <dt>Outstanding</dt>
        <dd>{money(row.status === 'Paid' || row.status === 'Draft' ? 0 : row.amount)}</dd>
      </div>
    </dl>
  )
}

export function Invoices({
  invoices,
  allowCards = true,
}: {
  invoices?: readonly Invoice[]
  allowCards?: boolean
}) {
  const [preview, setPreview] = useState(sample)
  const [undo, setUndo] = useState<{ before: Invoice[]; message: string }>()
  const [editing, edit] = useState<Invoice>()
  const [notice, notify] = useState('')
  const data = invoices ?? preview
  function update(next: Invoice[], message: string) {
    setUndo({ before: preview, message })
    setPreview(next)
  }
  function markPaid(ids: Set<string>) {
    const next = preview.map((row) => (ids.has(row.id) ? { ...row, status: 'Paid' as const } : row))
    const subject = ids.size === 1 ? 'INV-' + [...ids][0] : ids.size + ' invoices'
    update(next, subject + ' marked paid in preview.')
  }
  function actions(row: Invoice) {
    const label = invoiceId(row)
    const items: RowAction[] = []
    if (!invoices) {
      if (row.status === 'Pending' || row.status === 'Overdue') {
        items.push({
          label: 'Mark as paid',
          icon: Check,
          onSelect: () => markPaid(new Set([row.id])),
        })
      }
      if (row.status === 'Draft') {
        items.push({ label: 'Edit draft', icon: Pencil, onSelect: () => edit(row) })
      }
    }
    items.push(
      {
        label: 'Copy invoice ID',
        icon: Copy,
        onSelect: async () => {
          try {
            await navigator.clipboard.writeText(label)
            notify(label + ' copied')
          } catch {
            notify('Invoice ID · ' + label)
          }
        },
      },
      { label: 'Download CSV', icon: Download, onSelect: () => exportRows(label, columns, [row]) },
    )
    if (!invoices && row.status === 'Draft') {
      items.push({
        label: 'Delete draft',
        icon: Trash2,
        danger: true,
        confirm:
          'Remove the ' + money(row.amount) + ' draft for ' + row.client + ' from this preview?',
        onSelect: () =>
          update(
            preview.filter((item) => item.id !== row.id),
            label + ' deleted in preview.',
          ),
      })
    }
    return items
  }
  return (
    <div className="invoices stack">
      <DataTable
        title="Invoices"
        rows={data}
        getId={(row) => row.id}
        getLabel={invoiceId}
        columns={columns}
        renderCard={allowCards ? invoiceCard : undefined}
        calendar={{getDate:r=>r.due,getTitle:r=>r.client,getTone:r=>tones[r.status]}}
        renderDetails={invoiceDetails}
        rowActions={actions}
        exportName="invoices"
        searchPlaceholder="Search invoices…"
        bulkActions={
          invoices
            ? undefined
            : (selected, clear) => {
                const ids = new Set(
                  selected
                    .filter((r) => r.status === 'Pending' || r.status === 'Overdue')
                    .map((r) => r.id),
                )
                return ids.size > 0 ? (
                  <Button
                    size="sm"
                    onClick={() => {
                      markPaid(ids)
                      clear()
                    }}
                  >
                    <Check />
                    Mark {ids.size} paid
                  </Button>
                ) : null
              }
        }
      />
      {editing && (
        <Modal title={'Edit ' + invoiceId(editing)} close={() => edit(undefined)}>
          <form
            className="stack"
            onSubmit={(e) => {
              e.preventDefault()
              const values = new FormData(e.currentTarget)
              const changed = {
                ...editing,
                client: String(values.get('client')).trim(),
                amount: Number(values.get('amount')),
                due: String(values.get('due')),
              }
              update(
                preview.map((item) => (item.id === editing.id ? changed : item)),
                invoiceId(editing) + ' updated in preview.',
              )
              edit(undefined)
            }}
          >
            <Field
              label="Client"
              name="client"
              defaultValue={editing.client}
              required
              pattern=".*\S.*"
            />
            <Field
              label="Amount (USD)"
              name="amount"
              defaultValue={editing.amount}
              type="number"
              required
              min="0.01"
              step="0.01"
            />
            <DatePicker label="Due date" name="due" value={editing.due||""} onChange={due=>edit({...editing,due})}/>
            <div className="between">
              <Button variant="secondary" onClick={() => edit(undefined)}>
                Cancel
              </Button>
              <Button type="submit">Save draft</Button>
            </div>
          </form>
        </Modal>
      )}
      {notice && (
        <div role="status" className="copy-note between">
          {notice}
          <Button variant="ghost" size="sm" onClick={() => notify('')}>
            Dismiss
          </Button>
        </div>
      )}
      {undo && !invoices && (
        <div className="payment-note between" role="status">
          {undo.message}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setPreview(undo.before)
              setUndo(undefined)
            }}
          >
            <Undo2 />
            Undo
          </Button>
        </div>
      )}
      <Disclosure label="Totals by status · All invoices">
        {Object.entries(tones).map(([name, tone]) => {
          const amount = data.reduce((sum, row) => sum + (row.status === name ? row.amount : 0), 0)
          return (
            <div className="between status-total" key={name}>
              <Badge tone={tone}>{name}</Badge>
              <strong>{money(amount)}</strong>
            </div>
          )
        })}
      </Disclosure>
    </div>
  )
}
