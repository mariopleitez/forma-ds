import { LayoutGrid, Table2 } from 'lucide-react'
import { Invoices } from '../system'
import example from '../system/layouts/Invoices.tsx?raw'
import { Intro, Code, type CopyValue } from './shared'

export function Tables({ copy }: { copy: CopyValue }) {
  return (
    <div className="docs">
      <Intro
        title="Data tables"
        description="Compare invoices in rows or scan them as cards. Both views keep your place and selections."
      />
      <Invoices />
      <Code copy={copy} value={example} />
      <h2>Actions for one record</h2>
      <p>
        Use the chevron to inspect a record. Open the three-dot menu for actions on that invoice,
        even when other records are selected. Try a pending invoice and a draft to see how the
        choices change.
      </p>
      <p>
        Keep frequent actions visible. Group secondary actions in the menu, omit unavailable
        choices, and confirm destructive actions by naming the record. Arrow keys move through the
        menu and Escape returns to its trigger.
      </p>
      <Code
        copy={copy}
        value={`function actions(invoice: Invoice): RowAction[] {
  const items: RowAction[] = [
    { label: 'Open', primary: true, onSelect: () => openInvoice(invoice.id) },
    { label: 'Download', onSelect: () => downloadInvoice(invoice.id) },
  ]
  if (invoice.status === 'Draft') {
    items.push({
      label: 'Delete draft', danger: true,
      confirm: 'Remove this draft for ' + invoice.client + '?',
      onSelect: () => deleteDraft(invoice.id),
    })
  }
  return items
}

<DataTable title="Invoices" rows={invoices} columns={columns}
  getId={row => row.id} rowActions={actions} />`}
      />
      <h2>Choosing a view</h2>
      <div className="restraint view-tips">
        <div>
          <Table2 />
          <div>
            <h3>Table</h3>
            <p>
              Align values for comparison. Keep numeric columns right-aligned and sort on the
              underlying number. Use Display to hide columns or fit more rows.
            </p>
          </div>
        </div>
        <div>
          <LayoutGrid />
          <div>
            <h3>Cards</h3>
            <p>
              Put the most important details first when users review one record at a time. Supply a
              card layout to start in this view below 660px. The user can switch back anytime.
            </p>
          </div>
        </div>
      </div>
      <h2>Selection and export</h2>
      <p>
        The header checkbox selects the current page. Choose all matching results from the selection
        bar. Selections persist across filters, including records off the page. CSV includes all
        columns for selected records, or all filtered records when nothing is selected.
      </p>
      <p>Payment changes affect sample invoices only. Undo reverses the most recent batch.</p>
    </div>
  )
}
