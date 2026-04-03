# LLM Observability Platform

An enterprise-grade, real-time observability and intelligence platform specifically designed for Large Language Model (LLM) applications. Gain deep insights into API health, monitor token usage and costs, debug live request/response payloads, and optimize overall performance.

## 🚀 Features

- **Real-Time Monitoring (Live Traffic)**: WebSocket-driven dashboard streaming live LLM prompts, replies, and latency.
- **Cost Analytics**: Granular tracking of prompt and completion token usage, converting them into real-world dollar costs across different AI models.
- **Deep-Dive Explorer**: Searchable, filterable ledger of every LLM interaction to debug hallucinations, rate limits, and failures.
- **Performance Analytics**: Visualizations of Request Latency (P50, P90, P99), Time-to-First-Token (TTFT), and error rate distributions.
- **Enterprise Ready**: JWT-based authentication, role-based access profiles, and robust configuration settings with dark-mode support.

## 🏗️ Architecture

The platform is split into a scalable, high-performance backend and a modern, responsive frontend:

- **Frontend**: React, Vite, Tailwind CSS
- **Backend**: Python, FastAPI, WebSockets
- **Databases/Caching** (Configurable): PostgreSQL/MongoDB for persistence, Redis for caching and streaming aggregations.

## 🛠️ Getting Started

### Prerequisites

- Node.js (v18+)
- Python (3.9+)

### Running the Backend

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Create and activate a virtual environment:
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows, use `venv\Scripts\activate`
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Run the FastAPI development server:
   ```bash
   uvicorn app.main:app --reload
   ```

### Running the Frontend

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```

## 🔒 Environment Configuration

Both the `frontend` and `backend` directories require `.env` files for configuration. 

**Backend `.env` (Example):**
```env
DATABASE_URL=mongodb://localhost:27017
REDIS_URL=redis://localhost:6379
JWT_SECRET=your_jwt_secret_key
# Other required keys/endpoints
```

**Frontend `.env` (Example):**
```env
VITE_API_URL=http://localhost:8000
VITE_WS_URL=ws://localhost:8000
```
