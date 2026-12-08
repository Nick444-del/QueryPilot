# QueryPilot Backend

FastAPI backend for QueryPilot's local development and database metadata API.

## Setup (PowerShell)

From this `backend` directory:

```powershell
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
Copy-Item .env.example .env
```

Create the fictional sample database using a local MySQL account with permission to create databases:

```powershell
Get-Content -Raw .\database\demo_database.sql | mysql -u root -p
```

Start the API:

```powershell
python -m uvicorn app.main:app --reload
```

The API is available at `http://127.0.0.1:8000`; interactive API documentation is at `http://127.0.0.1:8000/docs`.

## API endpoints

- `GET /api/v1/health` checks whether the API is running.
- `POST /api/v1/connections/test` tests a MySQL, PostgreSQL, or SQL Server connection using the submitted details.
- `POST /api/v1/connections/schema` returns visible schemas, tables, views, columns, primary-key flags, and foreign-key relationships.

Each connection request contains `database_type` (`mysql`, `postgresql`, or `sqlserver`), `host`, `port`, `database`, `username`, and `password`. The selected database driver is chosen by the backend adapter. PostgreSQL uses Psycopg 3; SQL Server uses Microsoft's `mssql-python` driver.

Connection details are accepted per request and are not persisted by this backend. The schema inspector normalizes results across dialects while preserving schema names. Do not use employer or third-party databases without explicit authorization.
