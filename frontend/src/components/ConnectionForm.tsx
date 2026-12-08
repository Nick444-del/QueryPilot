import { useState, type FormEvent, type ReactNode } from 'react'
import { useConnection } from '../context/ConnectionContext'
import { getApiErrorMessage } from '../services/api'
import { inspectDatabaseSchema, testDatabaseConnection } from '../services/connections'
import type { DatabaseConnectionRequest, DatabaseType } from '../types/database'

const inputClass = 'w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50'
const databaseOptions: { value: DatabaseType; label: string; port: string }[] = [
  { value: 'mysql', label: 'MySQL', port: '3306' },
  { value: 'postgresql', label: 'PostgreSQL', port: '5432' },
  { value: 'sqlserver', label: 'SQL Server', port: '1433' },
]
const databaseLabels: Record<DatabaseType, 'MySQL' | 'PostgreSQL' | 'SQL Server'> = {
  mysql: 'MySQL',
  postgresql: 'PostgreSQL',
  sqlserver: 'SQL Server',
}

export function ConnectionForm() {
  const { setConnection } = useConnection()
  const [databaseType, setDatabaseType] = useState<DatabaseType>('mysql')
  const [host, setHost] = useState('127.0.0.1')
  const [port, setPort] = useState('3306')
  const [database, setDatabase] = useState('querypilot_demo')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [isConnecting, setIsConnecting] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setNotice('')
    setIsConnecting(true)
    const details: DatabaseConnectionRequest = {
      database_type: databaseType,
      host: host.trim(),
      port: Number(port),
      database: database.trim(),
      username: username.trim(),
      password,
    }

    try {
      await testDatabaseConnection(details)
      const schema = await inspectDatabaseSchema(details)
      setConnection({ databaseType: databaseLabels[databaseType], host: details.host, port: details.port, database: details.database, username: details.username }, schema)
      setPassword('')
      setNotice(`Connection successful. Found ${schema.tables.length} tables and views.`)
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, 'Could not connect to this database. Check the details and try again.'))
    } finally {
      setIsConnecting(false)
    }
  }

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7">
      <div className="flex items-start gap-4"><div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600"><svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden="true"><ellipse cx="12" cy="5" rx="7.5" ry="3" stroke="currentColor" strokeWidth="1.6" /><path d="M4.5 5v7c0 1.66 3.36 3 7.5 3 .83 0 1.63-.06 2.38-.17M19.5 5v4M4.5 12v7c0 1.66 3.36 3 7.5 3 .83 0 1.63-.06 2.38-.17M18 14v7M14.5 17.5h7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg></div><div><h2 className="text-base font-semibold text-slate-900">Connect to a database</h2><p className="mt-1 text-sm leading-5 text-slate-500">Enter a permitted connection. We’ll test it and then inspect its schema.</p></div></div>
      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <Field label="Database type" htmlFor="database-type"><select id="database-type" value={databaseType} onChange={(event) => { const selected = databaseOptions.find((option) => option.value === event.target.value); if (selected) { setDatabaseType(selected.value); setPort(selected.port) } }} className={inputClass}>{databaseOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select></Field>
        <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_120px]"><Field label="Host" htmlFor="mysql-host"><input id="mysql-host" required value={host} onChange={(event) => setHost(event.target.value)} placeholder="127.0.0.1" autoComplete="off" className={inputClass} /></Field><Field label="Port" htmlFor="mysql-port"><input id="mysql-port" required type="number" min="1" max="65535" value={port} onChange={(event) => setPort(event.target.value)} className={inputClass} /></Field></div>
        <Field label="Database" htmlFor="mysql-database"><input id="mysql-database" required value={database} onChange={(event) => setDatabase(event.target.value)} placeholder="Database name" autoComplete="off" className={inputClass} /></Field>
        <div className="grid gap-4 sm:grid-cols-2"><Field label="Username" htmlFor="mysql-username"><input id="mysql-username" required value={username} onChange={(event) => setUsername(event.target.value)} placeholder="Read-only database user" autoComplete="username" className={inputClass} /></Field><Field label="Password" htmlFor="mysql-password"><input id="mysql-password" required type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="new-password" className={inputClass} /></Field></div>
        {error && <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>}
        {notice && <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{notice}</div>}
        <button type="submit" disabled={isConnecting} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-500 disabled:cursor-wait disabled:opacity-70 focus:outline-none focus:ring-4 focus:ring-indigo-100">{isConnecting ? <><span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" /> Testing connection and reading schema…</> : 'Test connection & inspect schema'}</button>
        <p className="text-center text-xs leading-5 text-slate-400">Credentials are sent to the backend for these requests only. They aren’t saved in browser storage.</p>
      </form>
    </section>
  )
}

function Field({ label, htmlFor, children }: { label: string; htmlFor: string; children: ReactNode }) {
  return <label htmlFor={htmlFor} className="block"><span className="mb-1.5 block text-xs font-semibold text-slate-700">{label}</span>{children}</label>
}
