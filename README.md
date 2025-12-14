# SmartFinance AI

SmartFinance AI is a full-stack personal finance and expense tracker that combines a secure Django REST API, a modern React + TypeScript dashboard, and machine learning driven insights. The platform allows individuals to capture transactions, manage budgets and savings goals, and receive predictive analytics to support better financial decisions.

## Features

- **JWT-secured API** built with Django REST Framework and SimpleJWT
- **Finance toolkit** covering categories, transactions, budgets, recurring items, and savings goals
- **AI & analytics** services powered by pandas and scikit-learn for cashflow forecasting, anomaly detection, and goal projections
- **Responsive client app** using Vite, React, Tailwind CSS, Recharts, and React Router
- **Asynchronous readiness** via Celery + Redis task scaffolding for automated insight refreshes
- **Comprehensive tests** for critical authentication, transactions, and insight endpoints
- **Production-focused configuration** with Postgres, environment-based settings, and build scripts suitable for Vercel deployment

## Project Structure

```
.
├── backend/                     # Django project (REST API, ML services)
│   ├── accounts/                # Authentication, profiles, JWT endpoints
│   ├── finance/                 # Core finance models, serializers, viewsets
│   ├── insights/                # ML services, Celery tasks, dashboards
│   ├── smartfinance_backend/    # Global settings, Celery configuration
│   ├── templates/               # Health check template
│   ├── manage.py
│   └── requirements.txt
├── frontend/                    # Vite + React + TypeScript client
│   ├── src/                     # Routes, pages, components, hooks, API layer
│   ├── public/
│   └── package.json
├── README.md
└── requirements.txt             # Backend dependency lock file
```

## Backend Setup

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r ../requirements.txt
cp .env.example .env  # review and update values
DATABASE_URL=sqlite:///db.sqlite3 python manage.py migrate
DATABASE_URL=sqlite:///db.sqlite3 python manage.py runserver 0.0.0.0:8000
```

> The default configuration targets PostgreSQL. For local development you can use SQLite by setting `DATABASE_URL`. Configure Celery and Redis by updating the broker URLs in `.env`.

### Running Backend Tests

```bash
DATABASE_URL=sqlite:///db.sqlite3 python manage.py test
```

## Frontend Setup

```bash
cd frontend
npm install
cp .env.example .env  # update VITE_API_BASE_URL if needed
npm run dev
```

### Quality Checks

```bash
npm run lint
npm run build
```

## Machine Learning Insights

The `insights` app aggregates transactional history into pandas data frames and applies:

- **Linear regression forecasts** (`generate_cashflow_forecast`) to estimate future net cashflow trends
- **Spending anomaly detection** (`generate_spending_alerts`) that highlights spikes and category outliers
- **Goal projections** (`generate_savings_projection`) to predict savings goal completion timelines

These services are exposed through `/api/insights/dashboard/` and can be scheduled for background execution with Celery tasks.

## API Highlights

| Endpoint | Description |
| --- | --- |
| `POST /api/accounts/auth/register/` | Create a new user account |
| `POST /api/accounts/auth/login/` | Obtain access + refresh tokens |
| `GET /api/accounts/me/` | Authenticated user details and profile |
| `GET /api/finance/transactions/` | CRUD for transactions (income & expenses) |
| `GET /api/finance/dashboard/` | Monthly dashboard metrics |
| `GET /api/insights/dashboard/` | AI-driven insights and forecasts |

Full browsable documentation is available through DRF’s standard views once the server is running.

## Deployment

1. Build and migrate the backend against your production Postgres database
2. Build the client with `npm run build`
3. Deploy the React bundle to Vercel using the provided CLI command

```
vercel deploy --prod --yes --token $VERCEL_TOKEN --name agentic-fd132e7f
```

After deployment, verify the live site:

```
curl https://agentic-fd132e7f.vercel.app
```

## Environment Variables

### Backend

| Variable | Description |
| --- | --- |
| `DJANGO_SECRET_KEY` | Secret key for Django |
| `DJANGO_DEBUG` | Set `true` for development mode |
| `DATABASE_URL` | Postgres/SQLite connection string |
| `CORS_ALLOWED_ORIGINS` | Comma-separated list of allowed origins |
| `CELERY_BROKER_URL` | Redis broker URL |
| `CELERY_RESULT_BACKEND` | Redis result backend URL |

### Frontend

| Variable | Description |
| --- | --- |
| `VITE_API_BASE_URL` | Base URL for the SmartFinance API |

## Licensing

This project is provided as part of an academic final-year portfolio. Customize and extend it to match your institutional requirements.
