import { useState } from 'react'
import { ConnectionForm } from './components/ConnectionForm'
import { SchemaExplorer } from './components/SchemaExplorer'
import { useConnection } from './context/ConnectionContext'

type Page = 'overview' | 'connections' | 'schema'

const pageTitles: Record<Page, string> = {
  overview: 'Overview',
  connections: 'Connections',
  schema: 'Schema explorer',
}

function BrandMark() {
  return (
    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500 text-white shadow-lg shadow-indigo-950/20">
      <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6" aria-hidden="true">
        <path d="M5 7.5 12 4l7 3.5v9L12 20l-7-3.5v-9Z" stroke="currentColor" strokeWidth="1.7" />
        <path d="M8.5 12h7M12 8.5v7" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      </svg>
    </div>
  )
}

function NavIcon({ name }: { name: Page }) {
  const paths: Record<Page, string> = {
    overview: 'M3.75 3.75h6.5v6.5h-6.5zM13.75 3.75h6.5v6.5h-6.5zM3.75 13.75h6.5v6.5h-6.5zM13.75 13.75h6.5v6.5h-6.5z',
    connections: 'M8.25 8.5a3.25 3.25 0 1 0 0-6.5 3.25 3.25 0 0 0 0 6.5ZM15.75 15.5a3.25 3.25 0 1 0 0-6.5 3.25 3.25 0 0 0 0 6.5ZM3 21c.5-3.2 2.25-4.8 5.25-4.8 1.2 0 2.2.3 3 .9M13 17.1c.75-.6 1.65-.9 2.75-.9 3 0 4.75 1.6 5.25 4.8M11.5 7h2M10.5 12h2',
    schema: 'M4 4.5h16v4H4zM4 10h7v4H4zM13 10h7v4h-7zM4 15.5h7v4H4zM13 15.5h7v4h-7z',
  }
  return <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden="true"><path d={paths[name]} stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
}

function Sidebar({ page, onNavigate }: { page: Page; onNavigate: (page: Page) => void }) {
  const { connection } = useConnection()
  const pages: Page[] = ['overview', 'connections', 'schema']
  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 flex-col bg-slate-950 px-4 py-6 text-slate-300 lg:flex">
        <div className="flex items-center gap-3 px-2"><BrandMark /><div><p className="text-lg font-semibold tracking-tight text-white">QueryPilot</p><p className="text-xs text-slate-500">Database workspace</p></div></div>
        <p className="mb-3 mt-10 px-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">Workspace</p>
        <nav className="space-y-1" aria-label="Main navigation">
          {pages.map((item) => <button key={item} type="button" onClick={() => onNavigate(item)} className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium transition ${page === item ? 'bg-indigo-500/15 text-indigo-200 ring-1 ring-inset ring-indigo-400/20' : 'text-slate-400 hover:bg-white/5 hover:text-white'}`}><NavIcon name={item} />{pageTitles[item]}{item === 'connections' && connection && <span className="ml-auto h-2 w-2 rounded-full bg-emerald-400" />}</button>)}
        </nav>
        <div className="mt-auto rounded-2xl border border-white/10 bg-white/[0.04] p-4"><div className="flex items-center gap-2 text-xs font-medium text-slate-300"><span className={`h-2 w-2 rounded-full ${connection ? 'bg-emerald-400' : 'bg-slate-600'}`} />{connection ? 'Database connected' : 'No active connection'}</div><p className="mt-2 truncate text-xs text-slate-500">{connection ? `${connection.database} · ${connection.host}` : 'Connect a local database to begin'}</p></div>
      </aside>
      <div className="border-b border-slate-200 bg-slate-950 px-4 py-3 text-white lg:hidden">
        <div className="flex items-center gap-3"><BrandMark /><div><p className="font-semibold">QueryPilot</p><p className="text-xs text-slate-400">Database workspace</p></div></div>
        <nav className="mt-4 flex gap-2 overflow-x-auto pb-1" aria-label="Main navigation">{pages.map((item) => <button key={item} type="button" onClick={() => onNavigate(item)} className={`whitespace-nowrap rounded-lg px-3 py-2 text-xs font-medium ${page === item ? 'bg-indigo-500 text-white' : 'bg-white/5 text-slate-300'}`}>{pageTitles[item]}</button>)}</nav>
      </div>
    </>
  )
}

function MetricCard({ label, value, helper, tone }: { label: string; value: string; helper: string; tone: 'green' | 'slate' | 'indigo' | 'blue' }) {
  const colors = { green: 'bg-emerald-500', slate: 'bg-slate-300', indigo: 'bg-indigo-500', blue: 'bg-sky-500' }
  return <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><div className="flex items-center justify-between gap-2"><p className="text-sm font-medium text-slate-500">{label}</p><span className={`h-2 w-2 rounded-full ${colors[tone]}`} /></div><p className="mt-4 text-2xl font-semibold tracking-tight text-slate-950">{value}</p><p className="mt-1 text-xs text-slate-500">{helper}</p></div>
}

function OverviewPage({ onNavigate }: { onNavigate: (page: Page) => void }) {
  const { connection, schema } = useConnection()
  const tableCount = schema?.tables.length ?? 0
  const columnCount = schema?.tables.reduce((count, table) => count + table.columns.length, 0) ?? 0
  return (
    <div className="space-y-8">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-sm font-medium text-indigo-600">Your reporting workspace</p><h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">Overview</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">Connect a database to explore its structure and prepare your first report.</p></div><button onClick={() => onNavigate('connections')} className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-500 focus:outline-none focus:ring-4 focus:ring-indigo-100"><span className="text-lg leading-none">+</span> Add connection</button></section>
      <section className="grid gap-4 sm:grid-cols-3"><MetricCard label="Connection" value={connection ? 'Connected' : 'Not connected'} helper={connection ? `${connection.databaseType} database` : 'Connect a database to start'} tone={connection ? 'green' : 'slate'} /><MetricCard label="Tables and views" value={schema ? String(tableCount) : '—'} helper={schema ? 'Visible in the selected database' : 'Appears after schema inspection'} tone="indigo" /><MetricCard label="Columns discovered" value={schema ? String(columnCount) : '—'} helper={schema ? 'Across tables and views' : 'Ready when you connect'} tone="blue" /></section>

      {connection && schema ? <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm"><div className="flex flex-col justify-between gap-4 border-b border-slate-100 px-6 py-5 sm:flex-row sm:items-center"><div><div className="flex items-center gap-2 text-sm font-semibold text-slate-900"><span className="h-2 w-2 rounded-full bg-emerald-500" /> Active database</div><p className="mt-1 text-sm text-slate-500">{connection.database} · {connection.databaseType} · {connection.host}:{connection.port}</p></div><button onClick={() => onNavigate('schema')} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">Browse schema <span aria-hidden="true">→</span></button></div><div className="grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-3">{schema.tables.slice(0, 6).map((table) => <button key={`${table.schema}.${table.name}`} onClick={() => onNavigate('schema')} className="group rounded-2xl border border-slate-100 p-4 text-left transition hover:border-indigo-200 hover:bg-indigo-50/40"><div className="flex items-center justify-between"><span className="font-mono text-sm font-semibold text-slate-800">{table.name}</span><span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-500">{table.kind}</span></div><p className="mt-2 text-xs text-slate-500">{table.schema} · {table.columns.length} columns</p></button>)}{schema.tables.length === 0 && <p className="px-3 py-5 text-sm text-slate-500">No tables or views were visible to this database account.</p>}</div></section> : <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-700 via-indigo-600 to-violet-600 p-7 text-white shadow-lg shadow-indigo-900/10 sm:p-9"><div className="absolute -right-16 -top-24 h-64 w-64 rounded-full border border-white/10" /><div className="absolute -right-4 -top-12 h-40 w-40 rounded-full border border-white/10" /><div className="relative max-w-2xl"><span className="inline-flex rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium text-indigo-50">Phase 1 · Connection setup</span><h2 className="mt-5 text-2xl font-semibold tracking-tight sm:text-3xl">Start with a database connection</h2><p className="mt-3 max-w-xl text-sm leading-6 text-indigo-100">QueryPilot supports MySQL, PostgreSQL, and SQL Server schema discovery. Your password is used for the request and is not saved in this browser.</p><button onClick={() => onNavigate('connections')} className="mt-6 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-indigo-700 shadow-sm transition hover:bg-indigo-50">Configure connection <span aria-hidden="true">→</span></button></div></section>}

      <section className="grid gap-4 lg:grid-cols-[1.4fr_1fr]"><div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"><div className="flex items-start justify-between"><div><p className="text-sm font-semibold text-slate-900">Getting started</p><p className="mt-1 text-sm text-slate-500">Your first release checklist</p></div><span className="rounded-xl bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700">{connection ? '2 / 2' : '0 / 2'}</span></div><div className="mt-5 space-y-3"><ChecklistRow complete={Boolean(connection)} title="Connect to a permitted database" /><ChecklistRow complete={Boolean(schema)} title="Inspect schemas, tables, columns, and relationships" /></div></div><div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"><p className="text-sm font-semibold text-slate-900">Recent activity</p><p className="mt-1 text-sm text-slate-500">Connection and schema activity will appear here.</p><div className="mt-5 flex items-center gap-3 rounded-2xl bg-slate-50 p-4"><div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-slate-400 shadow-sm">◷</div><p className="text-xs leading-5 text-slate-500">No activity yet. Connect a database to begin.</p></div></div></section>
    </div>
  )
}

function ChecklistRow({ complete, title }: { complete: boolean; title: string }) {
  return <div className="flex items-center gap-3"><span className={`flex h-5 w-5 items-center justify-center rounded-full text-xs ${complete ? 'bg-emerald-100 text-emerald-700' : 'border border-slate-300 text-transparent'}`}>{complete ? '✓' : '•'}</span><span className={`text-sm ${complete ? 'text-slate-700' : 'text-slate-500'}`}>{title}</span></div>
}

function ConnectionsPage() {
  const { connection, schema, disconnect } = useConnection()
  return (
    <div className="space-y-8">
      <section><p className="text-sm font-medium text-indigo-600">Database setup</p><h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">Connections</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">Connect to your local synthetic MySQL database. Connection details are sent to the backend for each request and aren’t saved by this frontend.</p></section>
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.15fr)_minmax(300px,0.85fr)]"><ConnectionForm /><div className="space-y-5"><section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"><div className="flex items-start justify-between gap-3"><div><p className="text-sm font-semibold text-slate-900">Active session</p><p className="mt-1 text-xs text-slate-500">This connection is kept in memory only.</p></div>{connection && <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">Connected</span>}</div>{connection ? <div className="mt-5"><div className="rounded-2xl bg-slate-50 p-4"><p className="font-mono text-sm font-semibold text-slate-800">{connection.database}</p><p className="mt-1 text-xs text-slate-500">{connection.databaseType} · {connection.host}:{connection.port}</p><p className="mt-2 text-xs text-slate-500">Connected as <span className="font-medium text-slate-700">{connection.username}</span></p></div><div className="mt-4 flex items-center justify-between text-xs text-slate-500"><span>{schema?.tables.length ?? 0} tables and views discovered</span><button onClick={disconnect} className="font-semibold text-rose-600 hover:text-rose-700">Disconnect</button></div></div> : <div className="mt-5 rounded-2xl border border-dashed border-slate-200 px-4 py-8 text-center"><div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-500">↔</div><p className="mt-3 text-sm font-medium text-slate-700">No active connection</p><p className="mt-1 text-xs leading-5 text-slate-500">Enter your local database details to test and inspect it.</p></div>}</section><section className="rounded-3xl border border-indigo-100 bg-indigo-50/70 p-5"><p className="text-sm font-semibold text-indigo-950">Use synthetic data first</p><p className="mt-2 text-xs leading-5 text-indigo-800/80">The project plan calls for fictional sample data during development. Don’t connect an employer or third-party database without explicit authorization.</p></section></div></div>
    </div>
  )
}

function App() {
  const [page, setPage] = useState<Page>('overview')
  const { connection } = useConnection()
  const pageContent = { overview: <OverviewPage onNavigate={setPage} />, connections: <ConnectionsPage />, schema: <SchemaExplorer onConnect={() => setPage('connections')} /> }
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900"><Sidebar page={page} onNavigate={setPage} /><div className="min-w-0 lg:pl-64"><header className="sticky top-0 z-10 hidden h-[68px] items-center justify-between border-b border-slate-200/80 bg-white/90 px-8 backdrop-blur lg:flex"><div className="flex items-center gap-2 text-sm text-slate-500"><span>Workspace</span><span className="text-slate-300">/</span><span className="font-medium text-slate-800">{pageTitles[page]}</span></div><div className="flex items-center gap-3"><span className={`h-2 w-2 rounded-full ${connection ? 'bg-emerald-500' : 'bg-slate-300'}`} /><span className="text-xs font-medium text-slate-600">{connection ? connection.database : 'Waiting for connection'}</span><div className="ml-2 flex h-8 w-8 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-700">QP</div></div></header><main className="mx-auto max-w-7xl px-4 py-7 sm:px-6 lg:px-8 lg:py-9">{pageContent[page]}<footer className="mt-12 border-t border-slate-200 pt-5 text-xs text-slate-400">QueryPilot <span className="px-1">·</span> Local development workspace</footer></main></div></div>
  )
}

export default App
