export type DatabaseType = 'mysql' | 'postgresql' | 'sqlserver'

export interface DatabaseConnectionRequest {
  database_type: DatabaseType
  host: string
  port: number
  database: string
  username: string
  password: string
}

export interface ConnectionTestResponse {
  success: true
  database_type: DatabaseType
  message: string
}

export interface ColumnInfo {
  name: string
  data_type: string
  nullable: boolean
  primary_key: boolean
}

export interface RelationshipInfo {
  column: string
  referenced_table: string
  referenced_column: string
  referenced_schema: string | null
}

export interface TableInfo {
  schema: string
  name: string
  kind: 'table' | 'view'
  columns: ColumnInfo[]
  relationships: RelationshipInfo[]
}

export interface SchemaResponse {
  database: string
  schemas: string[]
  tables: TableInfo[]
}

export interface ActiveConnection {
  databaseType: 'MySQL' | 'PostgreSQL' | 'SQL Server'
  host: string
  port: number
  database: string
  username: string
}
