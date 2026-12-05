# QueryPilot Backend

Phase 1 FastAPI backend for the local synthetic MySQL database.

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

## Phase 1 endpoints

- `GET /api/v1/health` checks whether the API is running.
- `POST /api/v1/connections/test` tests a MySQL connection using the submitted details.
- `POST /api/v1/connections/schema` returns tables, views, columns, primary-key flags, and foreign-key relationships.

Connection details are accepted per request and are not persisted by this Phase 1 backend. Do not use employer or third-party databases without explicit authorization.
