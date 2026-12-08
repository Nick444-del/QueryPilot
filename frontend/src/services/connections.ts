import { api } from './api'
import type { ConnectionTestResponse, DatabaseConnectionRequest, SchemaResponse } from '../types/database'

export async function testDatabaseConnection(details: DatabaseConnectionRequest) {
  const response = await api.post<ConnectionTestResponse>('/connections/test', details)
  return response.data
}

export async function inspectDatabaseSchema(details: DatabaseConnectionRequest) {
  const response = await api.post<SchemaResponse>('/connections/schema', details)
  return response.data
}
