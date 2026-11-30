# 🐍 Serverless Cloud Snake Game on Azure

A browser-based arcade game deployed on a 100% serverless, free-tier **Microsoft Azure** architecture featuring automated CI/CD, NoSQL score persistence, secret management, and real-time observability.

🔗 **Live Demo:** https://orange-mushroom-020150c10.6.azurestaticapps.net

---

## 🏗️ Cloud Architecture

    [Player Browser] ──HTTPS──▶ [Azure Static Web Apps (Global CDN)]
                                       │
                                /api/scores (POST)
                                       ▼
                          [Azure Functions (Managed Node.js API)]
                                       │
                             COSMOS_CONNECTION_STRING
                                       ▼
                          [Azure Cosmos DB (NoSQL Free Tier)]
                                       │
                                Telemetry & Alerts
                                       ▼
                          [Azure Application Insights]
---

## 🛠️ Azure Services & Engineering Decisions

| Layer | Azure Service | Cost Tier | Architectural Purpose |
| :--- | :--- | :--- | :--- |
| **Frontend Hosting** | Azure Static Web Apps | Free Tier | Delivers static HTML5 Canvas assets over HTTPS via global CDN with automated GitHub Actions CI/CD. |
| **Serverless API** | Azure Functions (Managed) | Free Grant | Exposes a `POST /api/scores` REST endpoint to validate input and decouple frontend clients from the database. |
| **Database** | Azure Cosmos DB (NoSQL) | Always Free | Persists JSON scorecards (`id`, `gameType`, `score`, `completedAt`) partitioned by `/gameType` to minimize Request Units (RUs). |
| **Security** | Environment Variables | Included | Stores database connection strings encrypted in Azure Application Settings rather than exposing secrets in source code. |
| **Observability** | Application Insights | Free (5 GB/mo) | Monitors end-to-end API latency, Cosmos DB dependency performance, and triggers email alerts on failed HTTP requests. |

---

## 🔒 Security & Cost Optimization Highlights
* **Zero Hardcoded Secrets:** Database credentials are injected at runtime via `process.env.COSMOS_CONNECTION_STRING` inside Azure Static Web Apps configuration.
* **Input Validation:** The serverless API validates score payloads (`Number.isFinite(score) && score > 0`) before writing to Cosmos DB.
* **Single-Partition Query Design:** Using a consistent `/gameType` partition key prevents cross-partition fan-out queries and keeps throughput well within the `1000 RU/s` Always-Free limit ($0/month).

---

## 🚀 Troubleshooting & Lessons Learned
* **API Routing & Managed Functions:** Configured `api_location: "api"` in the GitHub Actions workflow so Azure Static Web Apps automatically builds and routes `/api/*` requests to the Node.js v4 programming model.
* **HTTP 500 Diagnostics:** Used browser DevTools Network inspection and Azure Data Explorer to diagnose and resolve a container mismatch (`SnakeGameDB` vs. `HighScores`), restoring end-to-end persistence.

---

## 📸 Proof of Deployment & Cloud Telemetry

### 1. Live HTTPS Game & Cloud Score Sync (Azure Static Web Apps)
![Live Snake Game](live-game.png)

### 2. NoSQL Score Persistence (Azure Cosmos DB Data Explorer)
![Cosmos DB HighScores](cosmos-db.png)

### 3. End-to-End API & Dependency Telemetry (Application Insights)
![Application Insights Telemetry](app-insights.png)
