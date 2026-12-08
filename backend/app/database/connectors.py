from sqlalchemy import URL, Engine, create_engine

from app.schemas.connections import ConnectionDetails


def create_database_engine(details: ConnectionDetails) -> Engine:
    drivers = {
        "mysql": "mysql+pymysql",
        "postgresql": "postgresql+psycopg",
        "sqlserver": "mssql+mssqlpython",
    }
    connection_timeouts = {
        "mysql": {"connect_timeout": 5},
        "postgresql": {"connect_timeout": 5},
        "sqlserver": {"timeout": 5},
    }
    query = {"charset": "utf8mb4"} if details.database_type == "mysql" else {}
    url = URL.create(
        drivername=drivers[details.database_type],
        username=details.username,
        password=details.password.get_secret_value(),
        host=details.host,
        port=details.port,
        database=details.database,
        query=query,
    )
    return create_engine(
        url,
        pool_pre_ping=True,
        connect_args=connection_timeouts[details.database_type],
    )
