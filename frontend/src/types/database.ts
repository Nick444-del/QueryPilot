export interface MySQLConnectionRequest {
  database_type: 'mysql'
  host: string
  port: number
  database: string
  username: string
  password: string
}

export interface ConnectionTestResponse {
  success: true
  database_type: 'mysql'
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
}

export interface TableInfo {
  name: string
  kind: 'table' | 'view'
  columns: ColumnInfo[]
  relationships: RelationshipInfo[]
}

export interface SchemaResponse {
  database: string
  tables: TableInfo[]
}

export interface ActiveConnection {
  databaseType: 'MySQL'
  host: string
  port: number
  database: string
  username: string
}
