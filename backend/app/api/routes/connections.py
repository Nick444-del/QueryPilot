from fastapi import APIRouter, HTTPException
from sqlalchemy import text
from sqlalchemy.exc import OperationalError, SQLAlchemyError

from app.database.mysql import create_mysql_engine
from app.schemas.connections import (
    ConnectionTestResponse,
    MySQLConnectionDetails,
    SchemaResponse,
)
from app.services.mysql_metadata import inspect_mysql_schema

router = APIRouter(prefix="/connections", tags=["connections"])


def _connection_error_message(error: SQLAlchemyError) -> str:
    original_error = getattr(error, "orig", None)
    error_code = None
    if original_error is not None and getattr(original_error, "args", None):
        error_code = original_error.args[0]

    if error_code == 1045:
        return "MySQL rejected the credentials. Check the username and password."
    if error_code == 1049:
        return "MySQL could not find that database. Check the database name."
    if error_code in (2002, 2003, 2005):
        return "Could not reach the MySQL server. Check the host, port, and server status."
    return "The MySQL connection failed. Check the connection details and server status."


@router.post("/test", response_model=ConnectionTestResponse)
def test_connection(details: MySQLConnectionDetails) -> ConnectionTestResponse:
    engine = create_mysql_engine(details)
    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))
    except OperationalError as error:
        raise HTTPException(
            status_code=400,
            detail={
                "code": "mysql_connection_failed",
                "message": _connection_error_message(error),
            },
        ) from None
    except SQLAlchemyError:
        raise HTTPException(
            status_code=400,
            detail={
                "code": "mysql_connection_failed",
                "message": "The MySQL connection could not be completed.",
            },
        ) from None
    finally:
        engine.dispose()

    return ConnectionTestResponse()


@router.post("/schema", response_model=SchemaResponse)
def get_schema(details: MySQLConnectionDetails) -> SchemaResponse:
    engine = create_mysql_engine(details)
    try:
        return inspect_mysql_schema(engine, details)
    except OperationalError as error:
        raise HTTPException(
            status_code=400,
            detail={
                "code": "mysql_connection_failed",
                "message": _connection_error_message(error),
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