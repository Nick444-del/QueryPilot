from fastapi import APIRouter, HTTPException
from sqlalchemy import text
from sqlalchemy.exc import OperationalError, SQLAlchemyError

from app.database.connectors import create_database_engine
from app.schemas.connections import (
    ConnectionTestResponse,
    ConnectionDetails,
    SchemaResponse,
)
from app.services.schema_inspector import inspect_database_schema

router = APIRouter(prefix="/connections", tags=["connections"])


def _connection_error_message(error: SQLAlchemyError, database_type: str) -> str:
    original_error = getattr(error, "orig", None)
    error_code = None
    if original_error is not None and getattr(original_error, "args", None):
        error_code = original_error.args[0]

    if database_type == "mysql":
        if error_code == 1045:
            return "MySQL rejected the credentials. Check the username and password."
        if error_code == 1049:
            return "MySQL could not find that database. Check the database name."
        if error_code in (2002, 2003, 2005):
            return "Could not reach the MySQL server. Check the host, port, and server status."
    if database_type == "postgresql":
        sqlstate = getattr(original_error, "sqlstate", None) or getattr(original_error, "pgcode", None)
        if sqlstate == "28P01":
            return "PostgreSQL rejected the credentials. Check the username and password."
        if sqlstate == "3D000":
            return "PostgreSQL could not find that database. Check the database name."
    name = {"mysql": "MySQL", "postgresql": "PostgreSQL", "sqlserver": "SQL Server"}.get(database_type, "Database")
    return f"The {name} connection failed. Check the host, port, database, credentials, and server status."


@router.post("/test", response_model=ConnectionTestResponse)
def test_connection(details: ConnectionDetails) -> ConnectionTestResponse:
    engine = create_database_engine(details)
    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))
    except OperationalError as error:
        raise HTTPException(
            status_code=400,
            detail={
                "code": "database_connection_failed",
                "message": _connection_error_message(error, details.database_type),
            },
        ) from None
    except SQLAlchemyError:
        raise HTTPException(
            status_code=400,
            detail={
                "code": "database_connection_failed",
                "message": "The database connection could not be completed.",
            },
        ) from None
    finally:
        engine.dispose()

    return ConnectionTestResponse(database_type=details.database_type)


@router.post("/schema", response_model=SchemaResponse)
def get_schema(details: ConnectionDetails) -> SchemaResponse:
    engine = create_database_engine(details)
    try:
        return inspect_database_schema(engine, details)
    except OperationalError as error:
        raise HTTPException(
            status_code=400,
            detail={
                "code": "database_connection_failed",
                "message": _connection_error_message(error, details.database_type),
            },
        ) from None
    except SQLAlchemyError:
        raise HTTPException(
            status_code=400,
            detail={
                "code": "schema_inspection_failed",
                "message": "Connected, but could not read schema metadata. Check database permissions.",
            },
        ) from None
    finally:
        engine.dispose()
