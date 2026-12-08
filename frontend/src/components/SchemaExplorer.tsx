import { useMemo, useState } from 'react'
import { useConnection } from '../context/ConnectionContext'
import type { TableInfo } from '../types/database'

function objectKey(table: TableInfo) {
  return `${table.schema}.${table.name}`
}

export function SchemaExplorer({ onConnect }: { onConnect: () => void }) {
  const { connection, schema } = useConnection()
  const [filter, setFilter] = useState('')
  const [selectedName, setSelectedName] = useState('')
  const tables = useMemo(
    () => schema?.tables.filter((table) => `${table.schema}.${table.name}`.toLowerCase().includes(filter.toLowerCase())) ?? [],
    [schema, filter],
  )
  const selectedTable = tables.find((table) => objectKey(table) === selectedName) ?? tables[0] ?? null
  const totalColumns = schema?.tables.reduce((total, table) => total + table.columns.length, 0) ?? 0
  const relationshipCount = schema?.tables.reduce((total, table) => total + table.relationships.length, 0) ?? 0

  return (
    <div className="space-y-7">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-medium text-indigo-600">Database metadata</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">Schema explorer</h1>
          <p className="mt-2 text-sm leading-6 text-slate-500">Browse the schemas, tables, columns, and relationships visible to your database account.</p>
        </div>
        {connection && <div className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs text-slate-600"><span className="font-semibold text-slate-800">{connection.database}</span><span className="px-2 text-slate-300">·</span>{connection.databaseType}</div>}
      </section>

      {!schema ? (
        <div className="rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">▤</div>
          <h2 className="mt-4 text-base font-semibold text-slate-900">Connect a database to see its schema</h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">Once the connection test succeeds, QueryPilot will list the metadata your database account is allowed to read.</p>
          <button onClick={onConnect} className="mt-5 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500">Go to connections</button>
        </div>
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <SummaryCard label="Schemas" value={schema.schemas.length} />
            <SummaryCard label="Tables and views" value={schema.tables.length} />
            <SummaryCard label="Columns" value={totalColumns} />
            <SummaryCard label="Relationships" value={relationshipCount} />
          </div>
          <div className="grid min-h-[520px] overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm lg:grid-cols-[280px_minmax(0,1fr)]">
            <aside className="border-b border-slate-200 bg-slate-50/70 p-4 lg:border-b-0 lg:border-r">
              <label className="relative block">
                <span className="sr-only">Filter schemas and tables</span>
                <svg viewBox="0 0 24 24" fill="none" className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.3" stroke="currentColor" strokeWidth="1.7" /><path d="m15.5 15.5 4.2 4.2" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" /></svg>
                <input value={filter} onChange={(event) => setFilter(event.target.value)} placeholder="Find a schema or table…" className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-xs outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50" />
              </label>
              <p className="mb-2 mt-5 px-2 text-[10px] font-semibold uppercase tracking-[0.15em] text-slate-400">Objects <span className="float-right">{tables.length}</span></p>
              <div className="space-y-1">
                {tables.map((table) => <TableNavItem key={objectKey(table)} table={table} selected={selectedTable ? objectKey(selectedTable) === objectKey(table) : false} onClick={() => setSelectedName(objectKey(table))} />)}
                {tables.length === 0 && <p className="px-2 py-4 text-xs text-slate-500">No matching tables or views.</p>}
              </div>
            </aside>
            <section className="min-w-0 p-5 sm:p-7">
              {selectedTable ? <TableDetails table={selectedTable} /> : <p className="py-12 text-center text-sm text-slate-500">No schema objects are visible.</p>}
            </section>
          </div>
        </>
      )}
    </div>
  )
}

function SummaryCard({ label, value }: { label: string; value: number }) {
  return <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"><p className="text-xs font-medium text-slate-500">{label}</p><p className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">{value}</p></div>
}

function TableNavItem({ table, selected, onClick }: { table: TableInfo; selected: boolean; onClick: () => void }) {
  return (
    <button onClick={onClick} className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left transition ${selected ? 'bg-white text-indigo-700 shadow-sm ring-1 ring-slate-200' : 'text-slate-600 hover:bg-white/70'}`}>
      <span className="flex min-w-0 items-center gap-2.5"><span className={`h-2 w-2 shrink-0 rounded-sm ${selected ? 'bg-indigo-500' : 'bg-slate-300'}`} /><span className="min-w-0 truncate"><span className="block truncate font-mono text-xs font-medium">{table.name}</span><span className="block truncate text-[10px] text-slate-400">{table.schema}</span></span></span>
      <span className="ml-2 text-[10px] text-slate-400">{table.columns.length}</span>
    </button>
  )
}

function TableDetails({ table }: { table: TableInfo }) {
  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-5">
        <div className="flex items-center gap-3"><div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">▤</div><div><h2 className="font-mono text-lg font-semibold text-slate-900">{table.schema}.{table.name}</h2><p className="mt-0.5 text-xs capitalize text-slate-500">{table.kind} · {table.columns.length} columns</p></div></div>
        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-slate-500">{table.kind}</span>
      </div>
      <div className="mt-6 overflow-x-auto">
        <table className="w-full min-w-[560px] text-left">
          <thead><tr className="border-b border-slate-100 text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400"><th className="pb-3 pr-4">Column</th><th className="pb-3 pr-4">Type</th><th className="pb-3 pr-4">Nullable</th><th className="pb-3">Key</th></tr></thead>
          <tbody className="divide-y divide-slate-50">{table.columns.map((column) => <tr key={column.name} className="text-xs"><td className="py-3 pr-4 font-mono font-medium text-slate-800">{column.name}</td><td className="py-3 pr-4 font-mono text-slate-500">{column.data_type}</td><td className="py-3 pr-4 text-slate-500">{column.nullable ? 'Yes' : 'No'}</td><td className="py-3">{column.primary_key ? <span className="rounded-md bg-amber-50 px-2 py-1 text-[10px] font-semibold text-amber-700">PRIMARY KEY</span> : <span className="text-slate-300">—</span>}</td></tr>)}</tbody>
        </table>
      </div>
      <div className="mt-8">
        <div className="flex items-center justify-between"><h3 className="text-sm font-semibold text-slate-900">Relationships</h3><span className="text-xs text-slate-400">{table.relationships.length}</span></div>
        {table.relationships.length ? <div className="mt-3 space-y-2">{table.relationships.map((relation) => <div key={`${relation.column}-${relation.referenced_schema}-${relation.referenced_table}-${relation.referenced_column}`} className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-100 bg-slate-50 px-3 py-2.5 text-xs"><span className="font-mono text-slate-700">{table.name}.{relation.column}</span><span className="text-slate-400">references</span><span className="font-mono text-indigo-700">{relation.referenced_schema ? `${relation.referenced_schema}.` : ''}{relation.referenced_table}.{relation.referenced_column}</span></div>)}</div> : <p className="mt-3 rounded-xl bg-slate-50 px-3 py-3 text-xs text-slate-500">No foreign-key relationships reported for this object.</p>}
      </div>
    </div>
  )
}
