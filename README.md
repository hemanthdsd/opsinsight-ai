# OpsInsight AI

OpsInsight AI is an AI-assisted manufacturing deviation and yield intelligence platform. It demonstrates how a highly controlled, deterministic AI agent can be used in a regulated manufacturing environment (such as medical devices or pharmaceuticals) to assist human analysts in identifying the root cause of production yield drops and process deviations.

## Key Features

- **Synthetic Data Generation**: Simulates realistic manufacturing datasets, including production runs, material lots, quality tests, maintenance events, and deviations.
- **Executive Dashboard**: A global view of plant KPIs (Overall Yield, FPY, Scrap Rate, Cycle Time) and defect distribution Pareto charts.
- **Deviation Workbench**: A management UI to triage and investigate reported manufacturing deviations.
- **Controlled AI Investigation Agent**: An AI investigator that uses the Gemini API (or a deterministic fallback) to orchestrate data aggregation. It runs tools to calculate yields, compare shift data, analyze supplier lots, and identify process excursions, presenting all findings as a structured **Investigation Brief** with citations back to the source data.
- **Responsible AI Controls**: Strict separation of facts from hypotheses, evidence tracking, and a mandated human-in-the-loop review process.

## Technology Stack

- **Frontend**: Angular 18 (Standalone Components, Custom SCSS Design System)
- **Backend**: NestJS, TypeORM
- **Database**: PostgreSQL with `pgvector` for semantic search capabilities
- **AI Integration**: Gemini 2.0 Flash API (with deterministic fallback mode)
- **Tooling**: TypeScript, Jest, Prettier

## Running the Project

### Prerequisites
- Node.js (v20+)
- Docker Desktop (for PostgreSQL)

### Setup Steps
1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Start the Database**:
   ```bash
   docker compose up -d postgres
   ```

3. **Configure Environment**:
   Copy `.env.example` to `.env` and provide your `GEMINI_API_KEY` (if testing the live LLM feature).

4. **Seed the Synthetic Data**:
   ```bash
   npm run db:seed
   ```

5. **Start the Development Servers**:
   In separate terminal windows, run:
   ```bash
   npm run dev:api
   npm run dev:web
   ```

6. Open your browser and navigate to `http://localhost:4200`.

---

### Author & Contact

**Sai Durga Hemanth Davuloori**  
Contact: +353 892086682  
GitHub: [hemanthdavuloori](https://github.com/hemanthdavuloori)
