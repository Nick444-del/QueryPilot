# QueryPilot

## Multi-Database AI SQL & Reporting Assistant

**Project type:** Personal software project / portfolio application\
**Status:** Planning and Phase 1 preparation\
**Primary goal:** Build a web application that connects to different
databases, understands natural-language and image-based reporting
requests, and generates database-specific SQL for user review.

------------------------------------------------------------------------

## 1. Project overview

QueryPilot is a web-based AI assistant for database reporting. Users can
configure database connections using connection details (host, port,
database name, username and password), select a connection, and describe
the report they need.

The application uses the selected database's schema and SQL dialect to
generate a relevant query. Users can review the generated SQL before
choosing to execute it, then inspect results and export reports.

QueryPilot is intended to support multiple database systems rather than
being tied to one company or database.

**Important boundary:** The initial development must use
fictional/sample databases and synthetic data. Connecting to any
employer or third-party database requires explicit authorization, even
when the available account is read-only.

## 2. Main objectives

-   Connect to multiple supported database systems.
-   Store and manage multiple named database connections securely.
-   Test connections and display useful connection errors.
-   Inspect permitted database metadata: schemas, tables, columns, data
    types and relationships.
-   Generate SQL from plain-language prompts.
-   Generate SQL using the correct dialect for the selected database.
-   Accept screenshots and other images as additional context for
    reporting requests.
-   Validate generated SQL before execution.
-   Support read-only reporting workflows.
-   Display results in tables and, later, charts.
-   Export permitted results to CSV and Excel.
-   Save query history and reusable report definitions.

## 3. Planned user workflow

1.  User opens QueryPilot.
2.  User selects **Add Database Connection**.
3.  User chooses a database type and enters connection details.
4.  Backend tests the connection and reports success or a useful error.
5.  User selects a saved connection.
6.  QueryPilot retrieves permitted schema metadata.
7.  User enters a text request and optionally uploads a screenshot.
8.  AI receives the request, relevant schema context and SQL dialect.
9.  AI returns a SQL query and a short explanation.
10. QueryPilot parses and validates the SQL.
11. User reviews the SQL and explicitly approves execution.
12. Backend executes the approved query using a restricted read-only
    database account.
13. Results appear in a table; later versions can add charts and
    exports.

## 4. Database support

### Initial targets

  Database                 Planned priority   Typical default port
  ---------------------- ------------------ ----------------------
  MySQL                                   1                   3306
  PostgreSQL                              2                   5432
  Microsoft SQL Server                    3                   1433

Additional databases such as SQLite and Oracle may be considered later.

The architecture should use a common connection-management interface
with database-specific configuration and dialect handling. Do not assume
every database has identical metadata queries, authentication methods or
SQL syntax.

## 5. AI and image understanding

### Text-to-SQL

A user might ask:

> Show monthly invoice totals by vendor for the last six months.

The application should provide the model with: - The user's request. -
The selected database dialect. - Relevant table and column metadata. -
Known relationships and approved business definitions. - Any relevant
clarification supplied by the user.

The model should return structured output containing: - Generated SQL. -
A brief explanation. - Assumptions or ambiguities. - Tables and columns
used, where practical. - Clarification questions when required
information is missing.

### Screenshot-to-SQL / Screenshot-to-Report

Users should be able to attach an image such as: - A spreadsheet or
report screenshot. - A dashboard screenshot. - A database relationship
diagram. - A screenshot of written reporting requirements.

The vision-capable model can identify visible headings, measures,
filters, groupings and report layout. QueryPilot should compare the
inferred requirements with the connected schema and generate a query
only when the required data can be identified.

The system must not assume that a screenshot reveals hidden business
rules. It should ask the user to clarify unclear calculations, filters,
date ranges or relationships.

### AI provider approach

Start with one provider that offers a suitable free or low-cost API tier
and supports the required text and image capabilities. Keep the provider
integration behind a backend service interface so it can be replaced
without changing the rest of the application.

Free-tier availability, quotas, model access, retention and data-use
terms can change. Review current provider terms before use.

**Data policy:** During development, send only synthetic schemas,
synthetic prompts and sample images to external AI services. Do not send
company credentials, confidential schema details, customer/vendor
information, invoices, financial records or other company data to a free
cloud AI API. Obtain the necessary organizational approval before any
real-data integration.

## 6. Proposed technology stack

  -----------------------------------------------------------------------
  Layer                   Proposed technology     Responsibility
  ----------------------- ----------------------- -----------------------
  Frontend                React + TypeScript      Application interface

  Styling                 Tailwind CSS            Layout and visual
                                                  design

  Backend                 Python + FastAPI        API and application
                                                  logic

  Database connectivity   SQLAlchemy / supported  Connect to configured
                          drivers                 databases

  SQL parsing             SQLGlot                 Parse SQL and inspect
                                                  dialect

  AI                      Cloud LLM API,          Text and image
                          provider-agnostic       understanding; SQL
                          integration             generation

  Charts                  Recharts                Reporting
                                                  visualizations

  Export                  Pandas + OpenPyXL       CSV and Excel output

  Development database    MySQL Community Server  Synthetic test database
  -----------------------------------------------------------------------

Use only the libraries and drivers needed for the selected database
types. Confirm license terms and compatibility before adopting
dependencies.

## 7. High-level architecture

``` text
React + TypeScript frontend
        |
        | HTTPS API requests
        v
FastAPI backend
        |
        +---- Connection Manager
        |       +---- MySQL connector
        |       +---- PostgreSQL connector
        |       +---- SQL Server connector
        |
        +---- Schema Inspector
        |
        +---- AI Provider Service
        |       +---- Text prompt handling
        |       +---- Image understanding
        |       +---- SQL generation
        |
        +---- SQL Validation Service
        |
        +---- Query Execution Service
        |
        +---- Reporting / Export Service
```

The frontend must never connect directly to a database or call the AI
provider using a secret API key. Database and AI credentials belong on
the backend.

## 8. Proposed repository structure

``` text
querypilot/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── hooks/
│   │   ├── types/
│   │   └── App.tsx
│   └── package.json
│
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   └── routes/
│   │   ├── core/
│   │   ├── database/
│   │   ├── schemas/
│   │   ├── services/
│   │   └── main.py
│   ├── requirements.txt
│   └── .env.example
│
├── docs/
├── .gitignore
└── README.md
```

The structure can evolve as the project grows. Keep database connectors,
AI-provider code, SQL validation and query execution separated so each
part can be tested independently.

## 9. Security and privacy requirements

Read-only credentials reduce the risk of database modification, but they
do **not** prevent data from being viewed, copied or exported. A
read-only account is not, by itself, sufficient authorization to connect
an independent application.

Required safeguards:

1.  **Authorization:** Use only databases and data sources for which the
    owner has explicitly authorized this application and its intended
    use.
2.  **Least privilege:** Use a dedicated account restricted to approved
    reporting views or tables. Avoid broad access where possible.
3.  **Backend-only secrets:** Never expose database passwords or AI API
    keys in frontend code, browser storage, source control or prompts.
4.  **Secret storage:** Use environment variables for local development
    and an appropriate secrets manager for deployed environments. Do not
    commit `.env` files.
5.  **Encrypted transport:** Require TLS for remote database connections
    where supported and use secure HTTPS for the application.
6.  **SQL validation:** Parse generated SQL using a dialect-aware
    parser. Permit only explicitly approved read-only query forms. Do
    not rely on keyword matching alone.
7.  **Execution restrictions:** Apply statement timeouts, row limits,
    connection limits and other resource controls.
8.  **Object restrictions:** Restrict accessible schemas, tables and
    columns. Block access to sensitive objects unless explicitly
    approved.
9.  **User approval:** Show SQL and require explicit user approval
    before execution. Never silently execute model-generated SQL.
10. **No arbitrary multi-statement execution:** Reject multiple
    statements and unsupported SQL constructs.
11. **Logging:** Avoid logging passwords, API keys, full connection
    strings or sensitive result data. Record only the operational
    details necessary for troubleshooting and auditing.
12. **Image handling:** Treat uploaded screenshots as potentially
    confidential. Validate file type and size, restrict storage and
    retention, and do not send them to an external vision model without
    approval.
13. **Exports:** Treat downloaded CSV and Excel files as sensitive data.
    Apply access controls and avoid unnecessary retention.
14. **Testing:** Test the validator against destructive statements,
    comments, stacked statements, stored procedures, database-specific
    syntax and attempts to access disallowed objects.

A parser is one layer of defense, not a complete security boundary.
Database permissions, restricted views, network controls and execution
limits remain essential.

## 10. Development roadmap

### Phase 1 --- Foundation and connection manager

**Goal:** Create the application skeleton and connect it to a local
sample MySQL database.

Deliverables: - React + TypeScript frontend. - FastAPI backend. - Local
MySQL development database with fictional data. - Database connection
configuration form. - Backend connection test endpoint. - Secure local
configuration using environment variables. - Basic dashboard and
connection status. - Initial schema explorer for MySQL.

Completion criteria: - Frontend and backend start successfully. -
Application connects to the sample database. - User can test the
connection. - Application lists permitted tables and columns. - No
credentials are exposed to the browser or committed to Git.

### Phase 2 --- Multi-database support and schema explorer

**Goal:** Add PostgreSQL and SQL Server connectors and provide a
consistent schema view.

Deliverables: - Database-specific connection adapters. - Connection
testing for each supported type. - Schema metadata retrieval. - Table
and column browser. - Relationship information where available. -
Database dialect selection and metadata handling.

### Phase 3 --- AI text-to-SQL generation

**Goal:** Convert natural-language reporting requests into
database-specific SQL.

Deliverables: - AI provider service abstraction. - Prompt construction
using schema context. - Dialect-aware SQL generation. - SQL explanation
and assumptions. - Clarification handling. - Error and quota handling.

Use synthetic data and schema for initial AI testing.

### Phase 4 --- Image input and screenshot understanding

**Goal:** Allow users to upload screenshots as context for report
generation.

Deliverables: - Image upload component. - File type and size
validation. - Vision-capable AI integration. - Extraction of visible
columns, measures, filters and groupings. - Comparison of inferred
requirements against the database schema. - Clarification flow for
ambiguous screenshots.

### Phase 5 --- SQL validation and execution

**Goal:** Safely execute user-approved reporting queries.

Deliverables: - Dialect-aware SQL parsing. - Read-only query policy. -
Allowed schema/table restrictions. - Explicit execution confirmation. -
Query timeout and row limit. - Results table and useful error messages.

### Phase 6 --- Reporting and product polish

**Goal:** Turn query results into reusable reports.

Deliverables: - Charts and visualizations. - CSV and Excel exports. -
Query history. - Saved queries and reports. - Multiple saved database
connections. - Improved loading, empty and error states. - Documentation
and portfolio-ready screenshots.

## 11. Phase 1 task checklist

-   [ ] Check approved development tools and installation permissions on
    the development machine.
-   [ ] Set up the project repository.
-   [ ] Create the React + TypeScript frontend.
-   [ ] Create the FastAPI backend.
-   [ ] Install and configure local MySQL Community Server.
-   [ ] Create a fictional `querypilot_demo` database.
-   [ ] Add sample `vendors`, `invoices`, `bookings` and `payments`
    tables.
-   [ ] Create a backend database connection module.
-   [ ] Add a connection test API endpoint.
-   [ ] Build the Add Database Connection interface.
-   [ ] Build the dashboard connection status.
-   [ ] Build the initial MySQL schema explorer.
-   [ ] Add `.env.example` and `.gitignore`.
-   [ ] Verify that secrets are not exposed or committed.
-   [ ] Document how to run the frontend, backend and sample database.

## 12. Synthetic sample database

Use a fictional database named `querypilot_demo`.

  Table      Example columns
  ---------- ------------------------------------------------------
  vendors    vendor_id, vendor_name, city
  invoices   invoice_id, vendor_id, invoice_date, amount
  bookings   booking_id, vendor_id, booking_date, status
  payments   payment_id, invoice_id, payment_amount, payment_date

These tables are only an initial test model. Their relationships, data
types and business rules must be explicitly defined in the sample
database rather than assumed by the AI.

Example future request:

> Show monthly invoice totals grouped by vendor for the last six months.

The generated SQL must use the actual sample schema and the selected
database dialect.

## 13. Initial user interface

Planned main navigation:

-   **Dashboard:** Connection status, recent activity and quick actions.
-   **Connections:** Add, test, edit and remove saved database
    connections.
-   **Schema Explorer:** Browse permitted databases, tables, columns and
    relationships.
-   **SQL Assistant:** Enter text prompts and upload screenshots.
-   **Query History:** Review previously generated and executed queries.
-   **Saved Reports:** Reuse report definitions.
-   **Settings:** AI provider configuration, application preferences and
    security controls.

The first release should keep the interface clean and straightforward.
Avoid building every screen before the core connection and schema
workflow works.

## 14. Project principles and scope boundaries

-   Build and test independently using synthetic data first.
-   Do not secretly connect to an employer's database.
-   Obtain explicit authorization before using company credentials or
    data in QueryPilot.
-   Do not submit confidential schemas, records, screenshots or
    credentials to a free cloud AI API.
-   Keep the AI provider replaceable.
-   Keep database connectors modular.
-   Prefer simple, understandable code over premature complexity.
-   Require human review before query execution.
-   Treat generated SQL as untrusted until validated.
-   Build the personal version first; consider multi-user or SaaS
    functionality only after the core application is reliable.

## 15. Definition of a successful first release

The first usable release is complete when a user can:

1.  Open QueryPilot.
2.  Add a permitted local or test database connection.
3.  Test the connection.
4.  Browse its permitted tables and columns.
5.  Enter a reporting request.
6.  Receive a SQL query appropriate for the selected database dialect.
7.  Review the query before any execution.

Image input, execution, charts, exports and multi-user features can be
delivered incrementally after the basic workflow is stable.

------------------------------------------------------------------------

**Working project name:** QueryPilot\
**Initial development target:** Local synthetic MySQL database\
**Initial AI approach:** A replaceable cloud AI provider, tested only
with non-confidential data\
**First milestone:** Phase 1 --- Foundation and MySQL connection manager
