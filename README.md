# ✨ Robot Hub

[WIP]

Robot Hub is a web-based platform for managing, monitoring, and controlling multiple robots through a unified interface. Built around ROS2 and the Leo Rover platform, it provides real-time teleoperation, live camera streaming, autonomous behavior execution, lease-based access control, and emergency stop mechanisms.

The project aims to simplify multi-robot experimentation and serve as a foundation for future research in supervisory control, robot orchestration, and heterogeneous robotic fleets.

Detailed documentation: [backend/README.md](backend/README.md) · [frontend/README.md](frontend/README.md)

---

## Getting Started

### Using Docker (Recommended)

```bash
docker compose up --build
```

| Service  | URL                        |
| -------- | -------------------------- |
| Frontend | http://localhost:5173      |
| Backend  | http://localhost:8000      |
| API Docs | http://localhost:8000/docs |

### Running Locally

#### Backend

```bash
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
export DATABASE_URL=postgresql+psycopg2://rcps:rcps@localhost:5432/rcps
alembic upgrade head
uvicorn app.main:app --reload --port 8000
```

#### Frontend

```bash
cd frontend
npm install  # Node.js 20+
npm run dev
```

> Requires a local PostgreSQL instance. Vite automatically proxies `/api/*` requests to `http://localhost:8000`.

---

## Robots

| Name   | IP Address      | SSH         |
| ------ | --------------- | ----------- |
| Purple | 192.168.178.101 | `make ssh1` |
| Green  | 192.168.178.102 | `make ssh2` |
| Red    | 192.168.178.103 | `make ssh3` |
| Blue   | 192.168.178.104 | `make ssh4` |
| Yellow | 192.168.178.105 | `make ssh5` |

Each robot must have the `rosbridge_server` running on port `9090`.

The required systemd services are available in [`robot-setup/`](robot-setup/) and can be installed using:

```bash
cd robot-setup
./deploy-service.sh 1   # installs on jetson-01
```
