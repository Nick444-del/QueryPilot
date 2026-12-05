from typing import Literal

from pydantic import BaseModel, Field, SecretStr


class MySQLConnectionDetails(BaseModel):
    database_type: Literal["mysql"] = "mysql"
    host: str = Field(min_length=1, max_length=255)
    port: int = Field(default=3306, ge=1, le=65535)
    database: str = Field(min_length=1, max_length=64)
    username: str = Field(min_length=1, max_length=128)
    password: SecretStr = Field(max_length=1024)


class ConnectionTestResponse(BaseModel):
    success: Literal[True] = True
    database_type: Literal["mysql"] = "mysql"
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


class TableInfo(BaseModel):
    name: str
    kind: Literal["table", "view"]
    columns: list[ColumnInfo]
    relationships: list[RelationshipInfo]


class SchemaResponse(BaseModel):
    database: str
    tables: list[TableInfo]
