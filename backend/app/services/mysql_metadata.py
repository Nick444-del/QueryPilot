from sqlalchemy import Engine, inspect

from app.schemas.connections import (
    ColumnInfo,
    MySQLConnectionDetails,
    RelationshipInfo,
    SchemaResponse,
    TableInfo,
)


def inspect_mysql_schema(
    engine: Engine, details: MySQLConnectionDetails
) -> SchemaResponse:
    with engine.connect() as connection:
        inspector = inspect(connection)
        table_names = set(inspector.get_table_names(schema=details.database))
        view_names = set(inspector.get_view_names(schema=details.database))
        primary_keys = {
            table_name: set(
                inspector.get_pk_constraint(
                    table_name, schema=details.database
                ).get("constrained_columns")
                or []
            )
            for table_name in table_names
        }

        tables: list[TableInfo] = []
        for table_name in sorted(table_names | view_names):
            kind = "view" if table_name in view_names else "table"
            columns = [
                ColumnInfo(
                    name=column["name"],
                    data_type=str(column["type"]),
                    nullable=bool(column.get("nullable", True)),
                    primary_key=column["name"]
                    in primary_keys.get(table_name, set()),
                )
                for column in inspector.get_columns(
                    table_name, schema=details.database
                )
            ]
            relationships = [
                RelationshipInfo(
                    column=column_name,
                    referenced_table=foreign_key["referred_table"],
                    referenced_column=referred_column,
                )
                for foreign_key in inspector.get_foreign_keys(
                    table_name, schema=details.database
                )
                for column_name, referred_column in zip(
                    foreign_key.get("constrained_columns") or [],
                    foreign_key.get("referred_columns") or [],
                )
                if foreign_key.get("referred_table")
            ]
            tables.append(
                TableInfo(
                    name=table_name,
                    kind=kind,
                    columns=columns,
                    relationships=relationships,
                )
            )

    return SchemaResponse(database=details.database, tables=tables)
