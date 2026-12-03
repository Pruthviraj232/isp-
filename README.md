# Retail Genie

AI-powered, personalized shopping application.

## One clear application layout

The repository currently contains one integrated Flask application and one older
React/MongoDB scaffold. The integrated application is the recommended entry point:

```text
retail-genie/
├── index.html, shop.html, order.html, ...   # Browser pages (frontend UI)
├── css/                                     # Styles used by the browser pages
├── js/                                      # Browser page behavior and API calls
├── data/                                    # Seed/sample product data
├── retail-genie-backend/                    # Recommended backend application
│   ├── app.py                               # Flask application and /api routes
│   ├── api/                                 # Auth, products, orders, stylist, AR, verdict APIs
│   ├── services/                            # AI, AR, stylist, and verdict business logic
│   ├── models/                              # SQLAlchemy model modules
│   ├── database/                            # Database connection and shared ORM models
│   ├── instance/                            # Local SQLite database file (created at runtime)
│   ├── config.py                            # Database URL, secrets, and service settings
│   ├── static/                              # Backend-served assets
│   └── templates/                           # Flask templates
├── frontend/                                # Optional React frontend scaffold
│   ├── src/                                 # React components and API client
│   └── package.json                         # React development commands
└── backend/                                 # Legacy Flask + MongoDB scaffold
    ├── app.py                               # Alternative Flask entry point
    ├── auth.py, routes/                     # Alternative API modules
    └── ml/                                  # Alternative recommendation module
```

## How the integrated application works

```text
Browser pages (root HTML/CSS/JS)
              │  HTTP requests to /api/*
              ▼
retail-genie-backend/app.py (Flask)
              │
              ├── api/       request handlers
              ├── services/  business and AI logic
              └── models/    database entities
                              │
                              ▼
              database/db.py -> SQLite by default
                              │
                              ▼
              retail-genie-backend/instance/retail_genie.db
```

The database is not a separate frontend or backend server. It is the persistence
layer used by the Flask backend. `DATABASE_URL` can point to another SQLAlchemy-
compatible database when deploying.

## Run the recommended application

From the repository root in PowerShell:

```powershell
cd retail-genie-backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r equirements.txt
python app.py
```

Open `http://localhost:5000`. Flask serves the root HTML pages and the API from
the same application, so the frontend, backend, and local database work together.

## Optional React scaffold

`frontend/` is a separate React client for the earlier scaffold. Run it only when
working on that client:

```powershell
cd frontend
npm install
npm start
```

It expects the legacy `backend/` API at `http://localhost:5000` and uses MongoDB
(`MONGO_URI`). It is kept separately so it is not confused with the recommended
SQLAlchemy/SQLite application.

