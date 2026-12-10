
#  ☄️ RiskAI — Supply Chain Risk & Signal Intelligence Platform

**Turning supply chain disruptions into actionable intelligence.**

RiskAI is a full-stack supply chain risk intelligence platform designed to monitor supplier vulnerabilities, analyze real-world disruption signals, and deliver actionable risk insights through an interactive dashboard and AI-powered agent service.

Built with **React, Node.js, MongoDB, and Python FastAPI**, RiskAI combines signal ingestion, supplier risk scoring, interactive telemetry, and cloud-ready AI integrations into a unified platform.

---

## ✨ Key Features

| Feature | Description |
|---|---|
| 📊 Supplier Risk Intelligence | Monitor supplier risk scores, vulnerabilities, and performance metrics. |
| 🔎 Advanced Supplier Matrix | Search and filter suppliers by name, region, country, category, and risk threshold. |
| 📈 Interactive Risk Analytics | Explore risk trends and supplier comparisons through interactive charts. |
| 🚨 Disruption Signal Monitoring | Ingest logistics, geopolitical, weather, financial, and operational signals. |
| 🧠 AI-Powered Risk Agent | Python-based agent service for risk extraction, scoring, and intelligence processing. |
| 🔔 Dynamic Alert Feed | Track disruption events and alerts associated with individual suppliers. |
| 🌗 Adaptive UI | Switch between light and dark themes with persistent preferences. |
| ☁️ Cloud-Ready Architecture | Designed for integration with Google Gemini, Pub/Sub, and BigQuery. |

---

## 🏗️ System Architecture

RiskAI follows a modular architecture consisting of three primary components.

```text
                    ┌─────────────────────────┐
                    │     React Dashboard     │
                    │       (Vite + UI)       │
                    └────────────┬────────────┘
                                 │
                                 ▼
                    ┌─────────────────────────┐
                    │    Node.js / Express    │
                    │        REST API         │
                    └────────────┬────────────┘
                                 │
                    ┌────────────┴────────────┐
                    ▼                         ▼
          ┌──────────────────┐      ┌──────────────────┐
          │   MongoDB Atlas  │      │  Python FastAPI  │
          │ Supplier & Alert │      │    AI Agent      │
          │      Data        │      │ Risk Intelligence│
          └──────────────────┘      └────────┬─────────┘
                                             │
                                  ┌──────────┴──────────┐
                                  ▼                     ▼
                           Google Pub/Sub        BigQuery
                           Event Streaming        Analytics
```

### 📁 Project Structure

```text
riskAI/
│
├── app/                     # Python FastAPI agent service
│   ├── main.py              # Agent service entry point
│   └── ...                  # Risk extraction and scoring modules
│
├── client/                  # React + Vite frontend
│   ├── src/
│   ├── public/
│   └── ...
│
├── server/                  # Node.js + Express backend
│   ├── models/              # Mongoose data models
│   ├── routes/              # REST API routes
│   ├── scripts/             # Database seeding scripts
│   └── ...
│
├── requirements.txt         # Python dependencies
└── README.md
```

---

## 🛠️ Technology Stack

### Frontend
- **React** — Component-based user interface.
- **Vite** — Fast development and build tooling.
- **Tailwind CSS** — Utility-first styling.
- **Lucide React** — Modern icon library.
- **Interactive Charts** — Risk visualization and telemetry.

### Backend
- **Node.js** — JavaScript runtime.
- **Express.js** — REST API framework.
- **MongoDB Atlas** — Cloud-hosted database.
- **Mongoose** — MongoDB object modeling.

### AI & Cloud Infrastructure
- **Python** — Agent service runtime.
- **FastAPI** — High-performance API framework.
- **Pydantic** — Data validation and schema management.
- **Google Gemini** — AI-powered intelligence processing.
- **Google Cloud Pub/Sub** — Event-driven messaging.
- **Google BigQuery** — Historical analytics and telemetry.

---

## ⚙️ Getting Started

Follow these instructions to set up RiskAI locally.

### Prerequisites

Ensure the following dependencies are installed:

- [Node.js](https://nodejs.org/) — v18+ or v20+ recommended.
- [npm](https://www.npmjs.com/) — Node package manager.
- [Python](https://www.python.org/) — 3.11+.
- [MongoDB Atlas](https://www.mongodb.com/atlas) — Cloud database or a local MongoDB instance.
- [Git](https://git-scm.com/) — Version control.

### 1. Clone the Repository

```bash
git clone https://github.com/SUYASHADITYA919/riskAI.git

cd riskAI
```

### 2. Configure the Backend

Navigate to the server directory:

```bash
cd server
npm install
```

Create a `.env` file inside `server/`:

```env
PORT=5000

MONGODB_URI=mongodb://<db_username>:<db_password>@<shard1>:27017,<shard2>:27017,<shard3>:27017/riskai?ssl=true&authSource=admin&retryWrites=true&w=majority

AGENT_SERVICE_URL=http://localhost:8000

AGENT_SHARED_SECRET=replace_with_a_strong_secret
```

**Database Initialization**

Seed the database and start the Express server:

```bash
npm run seed
npm run dev
```

The backend API will be available at:

`http://localhost:5000`

> **Note:** If your network blocks MongoDB DNS SRV (`_mongodb._tcp`) lookups, use a standard `mongodb://` shard connection URI instead of `mongodb+srv://`.

### 3. Configure the Frontend

Open a new terminal and navigate to the client directory:

```bash
cd client
npm install
```

Create a `.env` file inside `client/`:

```env
VITE_API_BASE_URL=http://localhost:5000
VITE_AGENT_BASE_URL=http://localhost:8000
```

Start the frontend:

```bash
npm run dev
```

The React dashboard will be available at the local Vite URL displayed in your terminal (typically `http://localhost:5173`).

### 4. Configure the AI Agent Service

From the project root, create a Python virtual environment:

```bash
python -m venv .venv
```

Activate the environment on Windows PowerShell:

```powershell
.venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

**Enable Local Mock Mode**

For offline development without external Gemini or Google Cloud API calls, configure:

```powershell
$env:MOCK_GEMINI="true"
$env:MOCK_GCP="true"
$env:SKIP_NODE_SYNC="true"
```

Start the FastAPI service:

```bash
uvicorn app.main:app --reload --port 8000
```

The agent service will be available at:

`http://localhost:8000`

FastAPI interactive documentation:

`http://localhost:8000/docs`

---

## 🔌 API Reference

The Express backend exposes the following REST endpoints:

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/suppliers` | Retrieve tracked suppliers and their risk scores. |
| `GET` | `/api/alerts` | Retrieve disruption alerts and signal logs. |
| `POST` | `/api/alerts/signals` | Ingest a supply chain signal and create or update alerts. |
| `POST` | `/api/internal/risk-update` | Apply or synchronize updated supplier risk scores. |

---

## 🧠 How RiskAI Works

The platform is designed around an event-driven supply chain intelligence workflow:

1. **Signal Ingestion** — Collect disruption signals across logistics, geopolitical, weather, financial, and operational domains.
2. **Risk Extraction** — Process incoming signals through the Python FastAPI agent service.
3. **Risk Assessment** — Extract relevant supplier context and evaluate risk factors.
4. **Risk Synchronization** — Communicate updated risk information to the Express backend.
5. **Dashboard Visualization** — Present supplier risk scores, trends, and alerts through the React dashboard.
6. **Cloud Analytics** — Prepare validated risk events for Google Cloud Pub/Sub and BigQuery integration.

---

## 🗺️ Roadmap

RiskAI is designed to evolve into a comprehensive AI-driven supply chain intelligence ecosystem.

- [ ] **Advanced AI Agent Orchestration**
  - [ ] Integrate multi-step Gemini function/tool calling.
  - [ ] Retrieve supplier context and evaluate multiple risk factors.
  - [ ] Automate risk assessment and backend synchronization.

- [ ] **Google Cloud Integration**
  - [ ] Implement Pub/Sub event streaming.
  - [ ] Store historical supplier telemetry in BigQuery.
  - [ ] Enable event-driven risk intelligence pipelines.

- [ ] **Security & Reliability**
  - [ ] Implement authentication and role-based access control (RBAC).
  - [ ] Strengthen CORS policies and rate limiting.
  - [ ] Add request validation and idempotency mechanisms.

- [ ] **Testing & Deployment**
  - [ ] Add automated unit and integration tests.
  - [ ] Implement CI/CD pipelines.
  - [ ] Prepare production deployment infrastructure.

---

## 🔐 Development Modes

RiskAI supports local mock configurations to simplify development without requiring external cloud credentials.

| Environment Variable | Purpose |
|---|---|
| `MOCK_GEMINI` | Enables mock Gemini responses. |
| `MOCK_GCP` | Enables mock Google Cloud integrations. |
| `SKIP_NODE_SYNC` | Disables synchronization with the Node.js backend. |

These configurations allow developers to work on the agent service independently before enabling live integrations.

---

## 🤝 Contributing

Contributions, feature suggestions, and bug reports are welcome!

1. Fork the repository.
2. Create a feature branch:

   ```bash
   git checkout -b feature/your-feature-name
   ```

3. Commit your changes:

   ```bash
   git commit -m "Add: your feature description"
   ```

4. Push your branch:

   ```bash
   git push origin feature/your-feature-name
   ```

5. Open a Pull Request.

---

## 📄 License

This project is licensed under the **MIT License**.

See the [LICENSE](LICENSE) file for details.

---

## 👨‍💻 Author

**Suyash Aditya**

GitHub: [@SUYASHADITYA919](https://github.com/SUYASHADITYA919)

---

<p align="center">
  <b>RiskAI — Building a Smarter, More Resilient Supply Chain.</b>
  <br/>
  <i>Detect. Analyze. Predict. Respond.</i>
</p>
