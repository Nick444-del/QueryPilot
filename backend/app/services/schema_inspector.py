from sqlalchemy import Engine, inspect

from app.schemas.connections import ColumnInfo, ConnectionDetails, RelationshipInfo, SchemaResponse, TableInfo


def _visible_schemas(inspector, details: ConnectionDetails) -> list[str]:
    if details.database_type == "mysql":
        return [details.database]

    schemas = inspector.get_schema_names()
    if details.database_type == "postgresql":
        return sorted(
            schema
            for schema in schemas
            if schema != "information_schema"
            and schema != "pg_catalog"
            and not schema.startswith("pg_")
        )

    return sorted(
        schema
        for schema in schemas
        if schema.casefold() not in {"information_schema", "sys", "guest"}
    )


def inspect_database_schema(engine: Engine, details: ConnectionDetails) -> SchemaResponse:
    with engine.connect() as connection:
        inspector = inspect(connection)
        schemas = _visible_schemas(inspector, details)
        tables: list[TableInfo] = []
        for schema_name in schemas:
            table_names = set(inspector.get_table_names(schema=schema_name))
            view_names = set(inspector.get_view_names(schema=schema_name))
            for table_name in sorted(table_names | view_names):
                kind = "view" if table_name in view_names else "table"
                primary_keys = set()
                relationships: list[RelationshipInfo] = []
                if kind == "table":
                    primary_keys = set(
                        inspector.get_pk_constraint(table_name, schema=schema_name).get("constrained_columns") or []
                    )
                    relationships = [
                        RelationshipInfo(
                            column=column_name,
                            referenced_table=foreign_key["referred_table"],
                            referenced_column=referred_column,
                            referenced_schema=foreign_key.get("referred_schema"),
                        )
                        for foreign_key in inspector.get_foreign_keys(table_name, schema=schema_name)
                        for column_name, referred_column in zip(
                            foreign_key.get("constrained_columns") or [],
                            foreign_key.get("referred_columns") or [],
                        )
                        if foreign_key.get("referred_table")
                    ]

                columns = [
                    ColumnInfo(
                        name=column["name"],
                        data_type=str(column["type"]),
                        nullable=bool(column.get("nullable", True)),
                        primary_key=column["name"] in primary_keys,
                    )
                    for column in inspector.get_columns(table_name, schema=schema_name)
                ]
                tables.append(
                    TableInfo(
                        schema=schema_name,
                        name=table_name,
                        kind=kind,
                        columns=columns,
                        relationships=relationships,
                    )
                )

    return SchemaResponse(database=details.database, schemas=schemas, tables=tables)
