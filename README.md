# Mini Morning Brief

A full-stack application that generates concise, factual daily stock market briefs using historical market data. Users can maintain a watchlist and view important stock movements, volume changes, and 20-day price ranges.

The project focuses on reliable data ingestion, validation, database design, API development, and deployment.

## Live Application

- **Frontend:** https://mini-morning-brief-opal.vercel.app/
- **Backend API:** https://mini-morning-brief-2pna.onrender.com/
- **Database:** PostgreSQL hosted on Neon
- **GitHub:** https://github.com/PUSHPAMUNGASE/mini-morning-brief

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React, TypeScript, Vite |
| Backend | Node.js, Express.js, TypeScript |
| Database | PostgreSQL, Neon |
| Data Importer | Python |
| Database Migrations | node-pg-migrate |
| Containerization | Docker, Docker Compose |
| Frontend Deployment | Vercel |
| Backend Deployment | Render |

## Key Features

- View available stock instruments.
- Add stocks to a personal watchlist.
- Remove stocks from the watchlist.
- Generate daily factual market briefs.
- Display daily price changes and trading volume comparisons.
- Identify notable price movements.
- Track 20-day high and low prices.
- Detect volume spikes and new price highs.
- Retrieve the latest available market data date.

The application provides factual market information and does not generate buy, sell, or hold recommendations.

## Architecture

```text
             User
              |
              v
       React + Vite
       (Vercel)
              |
              | REST API
              v
       Express + Node.js
         (Render)
              |
              v
       PostgreSQL
          (Neon)

              ^
              |
       Python Importer
              |
              v
       Market CSV Dataset
```

## Project Structure

```text
mini-morning-brief/
|
|-- backend/
|   |-- src/
|   |   |-- config/
|   |   |-- routes/
|   |   |-- services/
|   |   |-- server.ts
|   |-- package.json
|   |-- Dockerfile
|
|-- frontend/
|   |-- src/
|   |-- package.json
|
|-- database/
|   |-- migrations/
|
|-- importer/
|   |-- import_data.py
|   |-- logs/
|
|-- docker-compose.yml
|-- .env.example
|-- README.md
```

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/instruments` | Retrieve available stocks |
| GET | `/watchlist` | Retrieve watchlist |
| POST | `/watchlist` | Add a stock |
| DELETE | `/watchlist/:symbol` | Remove a stock |
| GET | `/brief?date=YYYY-MM-DD` | Generate market brief |
| GET | `/market/latest-date` | Retrieve latest market date |

## Local Setup

### Prerequisites

Install the following:

- Node.js
- Python
- Docker Desktop
- Git

### 1. Clone the repository

```bash
git clone https://github.com/PUSHPAMUNGASE/mini-morning-brief.git

cd mini-morning-brief
```

### 2. Configure environment variables

Create your local environment configuration using `.env.example`.

Configure the required PostgreSQL connection details and application settings.

For local Docker development, use the database configuration expected by the Docker Compose setup.

Never commit real database passwords, API secrets, or production credentials.

### 3. Start the application

From the project root:

```bash
docker compose up --build
```

This starts the application services using Docker Compose.

Open the frontend at:

```text
http://localhost:5174/
```

The backend runs on port `5000` in the local development setup.

### 4. Stop the application

```bash
docker compose down
```

## Data Import and Validation

A Python importer loads market data from the supplied CSV dataset into PostgreSQL.

The importer handles:

- Duplicate record detection.
- Exact duplicate removal.
- Conflicting records for the same stock and date.
- Invalid date and numeric value validation.
- Database insertion and conflict handling.
- Import logging.

### Import validation results

During the tested import:

| Metric | Result |
|---|---:|
| Total CSV records | 445 |
| Exact duplicates removed | 1 |
| Conflicting groups skipped | 2 |
| Invalid records | 1 |
| Records ready for import | 439 |
| Instruments processed | 8 |
| Stock price records imported | 439 |

## Database Design

The PostgreSQL database contains the following primary tables:

- **instruments:** Stores stock instrument information.
- **stock_prices:** Stores historical stock market data.
- **watchlist:** Stores stocks selected by users.

Database schema changes are managed through migrations.

## Key Technical Decisions

1. **PostgreSQL:** Selected for structured relational market data and reliable querying.
2. **Python importer:** Used to separate data ingestion and validation from the API application.
3. **Express and TypeScript:** Used to build a structured REST API with type safety.
4. **React and Vite:** Used to create a responsive frontend.
5. **Docker Compose:** Used to simplify local development and service orchestration.
6. **Neon PostgreSQL:** Used for the production database.
7. **Vercel and Render:** Used to deploy the frontend and backend independently.
8. **Data quality:** Duplicate, conflicting, and invalid records are handled before insertion.

## Testing

The brief calculation logic was tested independently.

**Test results:** 19 tests passed.

Testing covered market calculations and generated brief flags.

## Deployment

| Component | Platform |
|---|---|
| Frontend | Vercel |
| Backend | Render |
| Production Database | Neon PostgreSQL |

The frontend communicates with the backend through the `VITE_API_BASE_URL` environment variable.

The backend uses `DATABASE_URL` to connect to the production PostgreSQL database.

## Development Time

Approximate development time: **[Enter your actual total development time]**.

The development included database design, data ingestion, backend APIs, brief generation, frontend implementation, testing, Docker configuration, and cloud deployment.

## Future Improvements

- Add automated scheduled market data imports.
- Improve automated integration testing.
- Add more historical market analysis.
- Introduce monitoring and structured application logging.
- Improve error reporting and API observability.

---

**Project:** Mini Morning Brief  
**Purpose:** Factual stock market information and daily market summaries.
