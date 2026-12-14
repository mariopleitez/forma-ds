# Forma Design System

A React and TypeScript UI library for business applications, with a searchable reference and live examples.

## Preview

- Run `npm ci` and `npm run dev` to work on the reference.
- Run `npm run build` to type-check the project and generate both the website in `dist/` and a self-contained `dist/Forma.html`. Open that file directly for an offline preview.
- Press ⌘K or Ctrl K to search. Press ? for shortcuts.
- Use **Export tokens** to download CSS or JSON. JSON contains the default CSS values and a set of dark overrides. Variable references are preserved.

## Use the library

Copy `src/system` into your React project and install `lucide-react` and `@fontsource-variable/inter`. The entry point loads global typography, element defaults, theme variables, and component styles. Import individual controls from `system/ui` and load `system/system.css` once if you prefer explicit stylesheet imports.

```tsx
import { useState } from 'react'
import { Button, Field, Switch } from './system'

export function BillingForm({ onSave }: { onSave: (email: string, reports: boolean) => void }) {
  const [email, setEmail] = useState('')
  const [reports, setReports] = useState(true)
  return (
    <form className="panel stack enter-rise" onSubmit={event => {
      event.preventDefault()
      onSave(email, reports)
    }}>
      <Field required type="email" label="Billing email" value={email}
        onChange={event => setEmail(event.target.value)} />
      <div className="between">
        Weekly summary
        <Switch label="Weekly summary" checked={reports} onChange={setReports} />
      </div>
      <Button type="submit">Save changes</Button>
    </form>
  )
}
```

## Reference

| File | Contents |
| --- | --- |
| [tokens.css](src/system/tokens.css) | Primitive values, semantic roles, control tokens and dark overrides |
| [ui.tsx](src/system/ui.tsx) | Button, Field, Checkbox, Switch, Segments, Badge, Modal and Toast |
| [layouts](src/system/layouts) | Dashboard, Invoices and Settings templates |
| [motion.css](src/system/motion.css) | Fade, rise, scale, slide, pop and stagger entrance classes |
| [system.css](src/system/system.css) | Base styles, layout utilities, keyframes and reduced-motion rules |

Use `data-theme="dark"` on the document root for dark mode. The reference remembers the theme locally. The preview uses sample data and resets when an example unmounts. No customer records are stored or transmitted.

- **Dashboard** accepts a `revenue` object with `'7 days'` and `'30 days'` arrays of daily USD amounts in chronological order.
- **Invoices** accepts an `invoices` array of objects with `id`, `client`, `amount` in USD and `status` set to Paid, Pending or Overdue.
- **Settings** accepts an `initial` object with `name`, `email` and `reports`, and an `onSave` callback. Connect that callback to your application's persistence layer.
- **Motion** uses CSS classes from `enter-fade` through `enter-stagger`. Apply stagger to the parent of a short list. The library disables motion when the operating system requests reduced motion.

## Data tables and cards

Open `#tables` to explore the invoice example. The [DataTable component](src/system/table/DataTable.tsx) uses typed [column definitions](src/system/table/model.ts) and stable record IDs. Search, sort, filters, pagination, expansion, and selection are shared between presentations.

```tsx
import { DataTable, type Column, type RowAction } from './system'

type Client = { id: string, name: string, active: boolean }

const columns: Column<Client>[] = [
  { key: 'name', label: 'Client', value: row => row.name, required: true },
  { key: 'status', label: 'Status', value: row => row.active ? 'Active' : 'Archived',
    filter: { all: 'All statuses', options: ['Active', 'Archived'] } },
]

function Clients({ clients, open, archive }: {
  clients: Client[]
  open: (id: string) => void
  archive: (id: string) => void
}) {
  function actions(row: Client): RowAction[] {
    const items: RowAction[] = [
      { label: 'Open', primary: true, onSelect: () => open(row.id) },
    ]
    if (row.active) items.push({
      label: 'Archive', confirm: 'Move this client to the archive?',
      onSelect: () => archive(row.id),
    })
    return items
  }

  return <DataTable title="Clients" rows={clients} columns={columns}
    getId={row => row.id} getLabel={row => row.name}
    rowActions={actions} exportName="clients"
    renderCard={row => <div><strong>{row.name}</strong><p>{row.active ? 'Active' : 'Archived'}</p></div>}
  />
}
```

- Omit `renderCard` for a table-only workflow. With cards available, containers under 660px initially show cards. An explicit view choice takes priority.
- Return only the applicable actions for each record. One optional primary action stays visible. Other actions share an accessible menu. Use `danger: true` to require confirmation. The caller handles persistence and operation errors.
- `bulkActions(selectedRows, clearSelection)` operates on all selected IDs across filters and pages. Use `exportName` to enable CSV export for the selection or all matching records. Exports include all configured columns, including hidden ones.
- Sorting, filtering and paging run locally over the supplied array. Use `loading`, `error` and `onRetry` when fetching it. This component assumes the full dataset is available.
- The invoice demo uses optional ISO dates in `due` and supports Draft status. When you provide your own invoices, editing, payments and deletion are omitted. Demo edits and the latest undo snapshot are in memory only.

## Motion for guidance

Open `#motion` to try status changes, disclosure, validation, and asynchronous saves. Use `#motion/presets` to replay a single entrance and `#motion/timing` to compare curves. The reference remembers the reduced-motion switch locally and respects the operating system preference. Set `data-motion="reduce"` on the document root to request the same behavior in your app.

Use a 120ms fade for a new correction, a 200ms expansion for related details, or a single 480ms highlight for an updated value. Maintain keyboard focus and a persistent textual outcome. Keep charts, routine navigation, and bulk results still. The [feedback components](src/system/feedback.tsx) include Disclosure, useSave, SaveButton and SaveResult. Return a promise from Settings onSave to keep the saving state active until completion. Reject it to keep the edits and offer a retry.
