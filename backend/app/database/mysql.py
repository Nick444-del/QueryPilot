from sqlalchemy import URL, Engine, create_engine

from app.schemas.connections import MySQLConnectionDetails


def create_mysql_engine(details: MySQLConnectionDetails) -> Engine:
    url = URL.create(
        drivername="mysql+pymysql",
        username=details.username,
        password=details.password.get_secret_value(),
        host=details.host,
        port=details.port,
        database=details.database,
        query={"charset": "utf8mb4"},
    )
    return create_engine(
        url,
        pool_pre_ping=True,
        connect_args={"connect_timeout": 5},
    )
