import {Calendar} from '../calendar/Calendar'
import {today} from '../calendar/dates'
import { Fragment, useId, useMemo, useRef, useState, useLayoutEffect } from 'react'
import {
  CalendarDays,
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  LayoutGrid,
  List,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react'
import { Button, Checkbox, Modal, Segments } from '../ui'
import { exportRows, queryRows, type DataTableProps, type Sort } from './model'
import { RowActions } from './RowActions'
import './table.css'

function SelectBox({
  label,
  checked,
  partial = false,
  change,
}: {
  label: string
  checked: boolean
  partial?: boolean
  change: (value: boolean) => void
}) {
  return (
    <input
      className="dt-check"
      type="checkbox"
      aria-label={label}
      checked={checked}
      ref={(el) => {
        if (el) el.indeterminate = partial
      }}
      onChange={(e) => change(e.target.checked)}
    />
  )
}

function usePresentation(hasCards: boolean) {
  const root = useRef<HTMLElement>(null)
  const [narrow, resize] = useState(false)
  const [choice, choose] = useState<'table' | 'cards' | 'calendar'>()
  useLayoutEffect(() => {
    if (!hasCards) return
    const target = root.current!
    const sync = () => resize(target.clientWidth < 660)
    const observer = new ResizeObserver(sync)
    sync()
    observer.observe(target)
    return () => observer.disconnect()
  }, [hasCards])
  return { root, agenda:choice==="calendar",cards: hasCards && (choice ? choice === 'cards' : narrow), choose }
}

export function DataTable<T>({
  title,
  rows,
  columns,
  getId,
  getLabel = getId,
  searchPlaceholder = 'Search records',
  pageSize = 6,
  calendar,
  renderCard,
  renderDetails,
  rowActions,
  bulkActions,
  exportName,
  loading,
  error,
  onRetry,
}: DataTableProps<T>) {
  pageSize = Number.isFinite(pageSize) ? Math.max(1, Math.floor(pageSize)) : 6
  const { root, cards, agenda, choose } = usePresentation(!!renderCard)
  const id = useId()
  const [query, search] = useState('')
  const [filters, filter] = useState<Record<string, string>>({})
  const [sort, sortBy] = useState<Sort | null>(null)
  const [size, setSize] = useState(pageSize)
  const [page, go] = useState(0)
  const [selection, select] = useState(new Set<string>())
  const [expanded, expand] = useState(new Set<string>())
  const [hidden, hide] = useState<string[]>([])
  const [options, configure] = useState(false)
  const [density, setDensity] = useState<'Comfortable' | 'Compact'>('Comfortable')
  const visible = columns.filter((c) => !hidden.includes(c.key))
  const sortable = columns.filter((c) => c.sortable !== false)
  const matches = useMemo(
    () => queryRows(rows, columns, query, filters, sort),
    [rows, columns, query, filters, sort],
  )
  const pages = Math.max(1, Math.ceil(matches.length / size))
  const current = Math.min(page, pages - 1)
  const start = current * size
  const batch = matches.slice(start, start + size)
  const selected = rows.filter((row) => selection.has(getId(row)))
  const count = batch.filter((row) => selection.has(getId(row))).length
  const other = selected.length - count
  const all = count === batch.length && count > 0
  const hasFilters = query !== '' || Object.values(filters).some(Boolean)
  const canSelect = !!(bulkActions || exportName)
  const ready = !loading && !error
  const clear = () => select(new Set())
  function setSelected(items: readonly T[], checked: boolean) {
    const next = new Set(selection)
    items.forEach((row) => (checked ? next.add(getId(row)) : next.delete(getId(row))))
    select(next)
  }
  function sortRows(next: Sort | null) {
    sortBy(next)
    go(0)
  }
  function resetSearch() {
    search('')
    filter({})
    go(0)
  }
  function visit(next: number) {
    go(next)
    const list = root.current?.querySelector('.dt-scroll')
    if (list) list.scrollTop = 0
    if (root.current && root.current.getBoundingClientRect().top < 0) {
      root.current.scrollIntoView({ block: 'start' })
    }
  }
  const checkPage = (
    <SelectBox
      label="Select page"
      checked={all}
      partial={!all && count > 0}
      change={(value) => setSelected(batch, value)}
    />
  )
  function check(row: T) {
    return (
      <SelectBox
        label={'Select ' + getLabel(row)}
        checked={selection.has(getId(row))}
        change={(value) => setSelected([row], value)}
      />
    )
  }
  function disclosure(row: T) {
    const key = getId(row)
    const open = expanded.has(key)
    return (
      <button
        type="button"
        className="dt-reveal"
        aria-expanded={open}
        aria-label={'Details for ' + getLabel(row)}
        aria-controls={open ? id + encodeURIComponent(key) : undefined}
        onClick={() => {
          const next = new Set(expanded)
          if (open) next.delete(key)
          else next.add(key)
          expand(next)
        }}
      >
        {cards && 'Details'}
        <ChevronDown size={16} />
      </button>
    )
  }
  const hasActions = Boolean(renderDetails || rowActions)
  function controls(row: T) {
    return (
      <div className="dt-controls">
        {renderDetails && disclosure(row)}
        {rowActions && <RowActions label={getLabel(row)} actions={rowActions(row)} />}
      </div>
    )
  }
  function details(row: T) {
    return (
      <div id={id + encodeURIComponent(getId(row))} className="dt-detail enter-fade">
        {renderDetails?.(row)}
      </div>
    )
  }
  const sorting = (
    <select
      aria-label="Sort by"
      value={sort ? JSON.stringify(sort) : ''}
      onChange={(e) => sortRows(e.target.value ? JSON.parse(e.target.value) : null)}
    >
      <option value="">Default order</option>
      {sortable.flatMap((c) =>
        (['ascending', 'descending'] as const).map((direction) => (
          <option key={c.key + direction} value={JSON.stringify({ key: c.key, direction })}>
            {c.label} {direction === 'ascending' ? '↑' : '↓'}
          </option>
        )),
      )}
    </select>
  )
  const showSort = !agenda&&(cards || !!(sort && hidden.includes(sort.key)))
  const days=agenda&&calendar ? matches.map(calendar.getDate).filter((d):d is string=>!!d).sort():[]
  const firstDue=days.find(d=>d>=today())??days.at(-1)
  return (
    <section className="data-table panel" ref={root} aria-label={title} data-density={density}>
      <div className="dt-top between wrap">
        <h2>
          {title} <span>{rows.length}</span>
        </h2>
        <div className="row">
          {exportName && (
            <Button
              variant="secondary"
              size="sm"
              disabled={!ready || !(selected.length || matches.length)}
              onClick={() => exportRows(exportName, columns, selected.length ? selected : matches)}
            >
              <Download />
              {selected.length ? 'Export selected' : 'Export CSV'}
            </Button>
          )}
          {(renderCard||calendar) && (
            <div className="dt-switch" role="group" aria-label="View">
              <button type="button" aria-pressed={!cards&&!agenda} onClick={() => choose('table')}>
                <List size={16} />
                Table
              </button>
              {renderCard&&<button type="button" aria-pressed={cards} onClick={() => choose('cards')}>
                <LayoutGrid size={15} />
                Cards
              </button>}
              {calendar&&<button type="button" aria-pressed={agenda} onClick={()=>choose('calendar')}><CalendarDays size={15}/>Calendar</button>}
            </div>
          )}
        </div>
      </div>
      <div className="dt-tools wrap">
        <label className="dt-search">
          <Search size={16} />
          <input
            aria-label={'Search ' + title.toLowerCase()}
            type="search"
            placeholder={searchPlaceholder}
            value={query}
            onChange={(e) => {
              search(e.target.value)
              go(0)
            }}
          />
        </label>
        {columns.map(
          (c) =>
            c.filter && (
              <select
                key={c.key}
                aria-label={c.label}
                value={filters[c.key] ?? ''}
                onChange={(e) => {
                  filter({ ...filters, [c.key]: e.target.value })
                  go(0)
                }}
              >
                <option value="">{c.filter.all}</option>
                {c.filter.options.map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
            ),
        )}
        {showSort && sortable.length > 0 && sorting}
        {!cards && !agenda && (
          <Button variant="secondary" onClick={() => configure(true)}>
            <SlidersHorizontal />
            Display
          </Button>
        )}
        {hasFilters && (
          <Button variant="ghost" size="sm" onClick={resetSearch}>
            Clear filters
          </Button>
        )}
      </div>
      {!ready || !batch.length ? (
        <div className="dt-empty stack" role="status">
          {loading ? (
            'Loading records…'
          ) : error ? (
            <>
              {error}
              {onRetry && (
                <Button variant="secondary" onClick={onRetry}>
                  Retry
                </Button>
              )}
            </>
          ) : hasFilters ? (
            <>
              <strong>No matching records</strong>
              <Button variant="secondary" onClick={resetSearch}>
                Reset search and filters
              </Button>
            </>
          ) : (
            'No records yet.'
          )}
        </div>
      ) : (
        <>
          {agenda&&calendar ? <Calendar key={JSON.stringify([filters,query])} items={matches} {...calendar}
             getId={getId} initialDate={firstDue}
             renderItem={row=><>
               <div className="between"><div className="row">{canSelect&&check(row)}<strong>{getLabel(row)}</strong>{calendar.getTitle(row)}</div>{hasActions&&controls(row)}</div>
               {renderDetails&&expanded.has(getId(row))&&details(row)}
             </>}
           />:cards && renderCard ? (
            <div className="dt-cards">
              {canSelect && <label className="row">{checkPage}Select page</label>}
              <div className="dt-grid">
                {batch.map((row) => (
                  <article
                    key={getId(row)}
                    aria-label={getLabel(row)}
                    data-selected={selection.has(getId(row))}
                  >
                    <div className="between">
                      {canSelect && check(row)}
                      {hasActions && controls(row)}
                    </div>
                    {renderCard(row)}
                    {renderDetails && expanded.has(getId(row)) && details(row)}
                  </article>
                ))}
              </div>
            </div>
          ) : (
            <div className="dt-scroll" tabIndex={0} role="region" aria-label={title + ' results'}>
              <table aria-label={title}>
                <thead>
                  <tr>
                    {canSelect && <th scope="col">{checkPage}</th>}
                    {visible.map((c) => {
                      const direction = sort?.key === c.key ? sort.direction : 'none'
                      const Icon =
                        direction === 'ascending'
                          ? ArrowUp
                          : direction === 'descending'
                            ? ArrowDown
                            : ArrowUpDown
                      return (
                        <th
                          key={c.key}
                          scope="col"
                          data-align={c.align}
                          aria-sort={direction === 'none' ? undefined : direction}
                        >
                          {c.sortable === false ? (
                            c.label
                          ) : (
                            <button
                              type="button"
                              onClick={() =>
                                sortRows(
                                  direction === 'descending'
                                    ? null
                                    : {
                                        key: c.key,
                                        direction:
                                          direction === 'ascending' ? 'descending' : 'ascending',
                                      },
                                )
                              }
                            >
                              {c.label}
                              <Icon size={13} />
                            </button>
                          )}
                        </th>
                      )
                    })}
                    {hasActions && (
                      <th scope="col" className="dt-action-cell">
                        <span className="visually-hidden">Actions</span>
                      </th>
                    )}
                  </tr>
                </thead>
                <tbody>
                  {batch.map((row) => (
                    <Fragment key={getId(row)}>
                      <tr data-selected={selection.has(getId(row))}>
                        {canSelect && <td>{check(row)}</td>}
                        {visible.map((c) => (
                          <td key={c.key} data-align={c.align}>
                            {c.render ? c.render(row) : c.value(row)}
                          </td>
                        ))}
                        {hasActions && <td className="dt-action-cell">{controls(row)}</td>}
                      </tr>
                      {renderDetails && expanded.has(getId(row)) && (
                        <tr>
                          <td className="dt-extra" colSpan={visible.length + Number(canSelect) + 1}>
                            {details(row)}
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
      {ready && selected.length > 0 && (
        <div className="dt-bulk between wrap enter-fade">
          <span role="status">
            {selected.length} selected{!agenda&&other > 0 ? ' · ' + other + ' off page' : ''}
          </span>
          <div className="wrap">
            {matches.some((r) => !selection.has(getId(r))) && (
              <button type="button" onClick={() => setSelected(matches, true)}>
                Select all {matches.length} results
              </button>
            )}
            {bulkActions?.(selected, clear)}
            <button type="button" aria-label="Clear selection" onClick={clear}>
              <X size={16} />
            </button>
          </div>
        </div>
      )}
      {ready && !agenda&&batch.length > 0 && (
        <div className="dt-footer between wrap">
          <span role="status">
            {start + 1}–{start + batch.length} of {matches.length}
            {hasFilters ? ' matching' : ''}
          </span>
          <div className="row">
            <select
              aria-label="Rows per page"
              value={size}
              onChange={(e) => {
                setSize(Number(e.target.value))
                go(0)
              }}
            >
              {[pageSize, pageSize * 2, pageSize * 4].map((n) => (
                <option key={n} value={n}>
                  {n} / page
                </option>
              ))}
            </select>
            <Button
              className="icon-btn"
              variant="secondary"
              aria-label="Previous page"
              disabled={current === 0}
              onClick={() => visit(current - 1)}
            >
              <ChevronLeft />
            </Button>
            <span>
              {current + 1} / {pages}
            </span>
            <Button
              className="icon-btn"
              variant="secondary"
              aria-label="Next page"
              disabled={current + 1 >= pages}
              onClick={() => visit(current + 1)}
            >
              <ChevronRight />
            </Button>
          </div>
        </div>
      )}
      {options && (
        <Modal title="Table display" close={() => configure(false)}>
          <div className="stack">
            <strong>Row density</strong>
            <Segments
              label="Row density"
              options={['Comfortable', 'Compact']}
              selected={density}
              onSelect={setDensity}
            />
            <strong>Visible columns</strong>
            {columns.map((c) => (
              <Checkbox
                key={c.key}
                checked={!hidden.includes(c.key)}
                label={c.label}
                disabled={c.required || (visible.length === 1 && !hidden.includes(c.key))}
                onChange={(checked) =>
                  hide(checked ? hidden.filter((v) => v !== c.key) : [...hidden, c.key])
                }
              />
            ))}
            <div className="between">
              <Button
                variant="ghost"
                onClick={() => {
                  hide([])
                  setDensity('Comfortable')
                }}
              >
                Reset defaults
              </Button>
              <Button onClick={() => configure(false)}>Done</Button>
            </div>
          </div>
        </Modal>
      )}
    </section>
  )
}
