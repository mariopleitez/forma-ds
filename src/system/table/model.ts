import type {CalendarSource} from '../calendar/Calendar'
import type { RowAction } from './RowActions'
import type { ReactNode } from 'react'

export type Column<T> = {
  key: string
  label: string
  value: (record: T) => string | number
  render?: (record: T) => ReactNode
  align?: 'start' | 'end'
  sortable?: boolean
  required?: boolean
  filter?: { all: string; options: readonly string[] }
}

export type DataTableProps<T> = {
  title: string
  rows: readonly T[]
  columns: readonly Column<T>[]
  getId: (record: T) => string
  getLabel?: (record: T) => string
  searchPlaceholder?: string
  pageSize?: number
  calendar?:CalendarSource<T>
  renderCard?: (record: T) => ReactNode
  renderDetails?: (record: T) => ReactNode
  rowActions?: (record: T) => readonly RowAction[]
  bulkActions?: (selection: T[], clear: () => void) => ReactNode
  exportName?: string
  loading?: boolean
  error?: string
  onRetry?: () => void
}

export type Sort = { key: string; direction: 'ascending' | 'descending' }
export function queryRows<T>(
  rows: readonly T[],
  columns: readonly Column<T>[],
  query: string,
  filters: Record<string, string>,
  sort: Sort | null,
) {
  const needle = query.trim().toLowerCase()
  const matches = rows.filter(
    (row) =>
      columns.every((c) => !filters[c.key] || String(c.value(row)) === filters[c.key]) &&
      (!needle || columns.some((c) => String(c.value(row)).toLowerCase().includes(needle))),
  )
  const column = columns.find((c) => c.key === sort?.key)
  if (!column || !sort) return matches
  const collator = new Intl.Collator('en', { numeric: true, sensitivity: 'base' })
  return matches.sort((a, b) => {
    const x = column.value(a),
      y = column.value(b)
    const diff =
      typeof x === 'number' && typeof y === 'number'
        ? x - y
        : collator.compare(String(x), String(y))
    return sort.direction === 'ascending' ? diff : -diff
  })
}

function cell(value: string | number) {
  const plain = typeof value === 'string' && /^\s*[=+@-]/.test(value) ? "'" + value : String(value)
  return '"' + plain.replaceAll('"', '""') + '"'
}

export function exportRows<T>(filename: string, columns: readonly Column<T>[], rows: readonly T[]) {
  const header = columns.map((c) => cell(c.label)).join(',')
  const body = rows.map((row) => columns.map((c) => cell(c.value(row))).join(','))
  const url = URL.createObjectURL(
    new Blob(['\uFEFF', [header, ...body].join('\r\n')], { type: 'text/csv;charset=utf-8' }),
  )
  const link = document.createElement('a')
  link.download = filename + '.csv'
  link.href = url
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
