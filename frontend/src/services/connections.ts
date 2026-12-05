import { api } from './api'
import type { ConnectionTestResponse, MySQLConnectionRequest, SchemaResponse } from '../types/database'

export async function testMySQLConnection(details: MySQLConnectionRequest) {
  const response = await api.post<ConnectionTestResponse>('/connections/test', details)
  return response.data
}

export async function inspectMySQLSchema(details: MySQLConnectionRequest) {
  const response = await api.post<SchemaResponse>('/connections/schema', details)
  return response.data
}
