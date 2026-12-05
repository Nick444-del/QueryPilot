import { createContext, useContext, useMemo, useReducer, type ReactNode } from 'react'
import type { ActiveConnection, SchemaResponse } from '../types/database'

interface ConnectionState {
  connection: ActiveConnection | null
  schema: SchemaResponse | null
}

type ConnectionAction =
  | { type: 'connection-ready'; connection: ActiveConnection; schema: SchemaResponse }
  | { type: 'disconnect' }

interface ConnectionContextValue extends ConnectionState {
  setConnection: (connection: ActiveConnection, schema: SchemaResponse) => void
  disconnect: () => void
}

const initialState: ConnectionState = { connection: null, schema: null }

function connectionReducer(_state: ConnectionState, action: ConnectionAction): ConnectionState {
  switch (action.type) {
    case 'connection-ready':
      return { connection: action.connection, schema: action.schema }
    case 'disconnect':
      return initialState
  }
}

const ConnectionContext = createContext<ConnectionContextValue | null>(null)

export function ConnectionProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(connectionReducer, initialState)
  const value = useMemo<ConnectionContextValue>(() => ({
    ...state,
    setConnection: (connection, schema) => dispatch({ type: 'connection-ready', connection, schema }),
    disconnect: () => dispatch({ type: 'disconnect' }),
  }), [state])

  return <ConnectionContext.Provider value={value}>{children}</ConnectionContext.Provider>
}

export function useConnection() {
  const context = useContext(ConnectionContext)
  if (!context) throw new Error('useConnection must be used inside ConnectionProvider')
  return context
}
