from typing import Literal

from pydantic import BaseModel, Field, SecretStr


DatabaseType = Literal["mysql", "postgresql", "sqlserver"]


class ConnectionDetails(BaseModel):
    database_type: DatabaseType
    host: str = Field(min_length=1, max_length=255)
    port: int = Field(ge=1, le=65535)
    database: str = Field(min_length=1, max_length=128)
    username: str = Field(min_length=1, max_length=128)
    password: SecretStr = Field(max_length=1024)


class ConnectionTestResponse(BaseModel):
    success: Literal[True] = True
    database_type: DatabaseType
    message: str = "Connection successful."


class ColumnInfo(BaseModel):
    name: str
    data_type: str
    nullable: bool
    primary_key: bool


class RelationshipInfo(BaseModel):
    column: str
    referenced_table: str
    referenced_column: str
    referenced_schema: str | None = None


class TableInfo(BaseModel):
    schema: str
    name: str
    kind: Literal["table", "view"]
    columns: list[ColumnInfo]
    relationships: list[RelationshipInfo]


class SchemaResponse(BaseModel):
    database: str
    schemas: list[str]
    tables: list[TableInfo]
