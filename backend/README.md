# ✨ Robot Hub Backend

REST API for real-time ROS robot management and control.

## Technologies

* **FastAPI** - web framework with automatic API documentation (`/docs`)
* **SQLAlchemy + Alembic** - ORM and database migrations
* **PostgreSQL** - robot persistence layer
* **websocket-client** - communication with robot rosbridge instances
* **Uvicorn** - ASGI server

## Features

| Module              | Description                                                                                                                                                 |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Robots**          | PostgreSQL-backed robot CRUD. Each robot stores name, IP address, `cmd_vel` topic, color, and optional SSH configuration.                                   |
| **Control / Lease** | Session-based lease system: clients claim a robot (`claim`), send commands, and release it (`release`). Leases expire after 12 seconds without a heartbeat. |
| **cmd_vel**         | Sends velocity commands (`geometry_msgs/Twist`) to robots through rosbridge WebSockets.                                                                     |
| **Algorithms**      | Starts and stops autonomous behaviors (*Square Path*, *Explore*) on selected robots using dedicated worker threads.                                         |
| **Emergency Stop**  | Immediately stops specified robots and terminates any running autonomous behavior.                                                                          |
| **Rosbridge SSH**   | Remotely restarts the rosbridge service through SSH and `systemctl`.                                                                                        |

## Architecture

```text
app/
├── main.py                              # FastAPI entrypoint and default robot seeding
├── api/routes/
│   ├── robots.py                        # GET/POST/PUT/DELETE /api/robots
│   ├── control.py                       # claim, release, heartbeat, cmd_vel, algorithms
│   ├── emergency.py                     # /api/control/emergency_stop
│   ├── connect.py                       # /api/connect_info, /api/qr
│   └── session.py                       # Cookie-based session management
├── core/
│   ├── entities/                        # Domain entities (Robot, Lease, Session)
│   ├── services/
│   │   ├── state.py                     # Global in-memory state (leases, sessions)
│   │   ├── lease_service.py             # Claim/release/heartbeat/expiration logic
│   │   ├── robot_service.py             # cmd_vel and algorithm orchestration
│   │   ├── session_service.py           # Session creation and lookup
│   │   └── emergency_service.py         # Emergency stop latch
│   └── algorithms/
│       ├── base.py                      # Algorithm interface (start/stop)
│       ├── registry.py                  # Algorithm registration and dispatch
│       ├── square.py                    # Square trajectory behavior
│       └── explore.py                   # Autonomous exploration behavior
├── infrastructure/
│   ├── database/                        # SQLAlchemy engine, sessions, models
│   └── ros/
│       └── rosbridge_client.py          # Persistent rosbridge v2 WebSocket client
└── models/
    └── schemas.py                       # Pydantic request/response schemas
```

## Running the Backend

### Docker (Recommended)

```bash
# from the repository root
docker compose up
```

The backend will be available at:

```text
http://localhost:8000
```

Database migrations are applied automatically during startup.

### Local Development

```bash
cd backend

python -m venv .venv
source .venv/bin/activate

pip install -r requirements.txt

export DATABASE_URL=postgresql+psycopg2://rcps:rcps@localhost:5432/rcps

alembic upgrade head

uvicorn app.main:app --reload --port 8000
```

> Requires Python 3.11+ and a running PostgreSQL instance.

## Main Endpoints

| Method   | Route                          | Description                                |
| -------- | ------------------------------ | ------------------------------------------ |
| `GET`    | `/api/robots`                  | List all robots                            |
| `POST`   | `/api/robots`                  | Create a robot                             |
| `DELETE` | `/api/robots/{id}`             | Delete a robot                             |
| `POST`   | `/api/control/claim`           | Claim control of a robot                   |
| `POST`   | `/api/control/release`         | Release robot control                      |
| `POST`   | `/api/control/heartbeat`       | Renew an active lease                      |
| `POST`   | `/api/control/cmd_vel`         | Send linear/angular velocity commands      |
| `POST`   | `/api/control/start_algorithm` | Start an autonomous behavior               |
| `POST`   | `/api/control/stop_algorithm`  | Stop an autonomous behavior                |
| `POST`   | `/api/control/emergency_stop`  | Trigger an emergency stop                  |
| `POST`   | `/api/control/start_rosbridge` | Restart rosbridge via SSH                  |
| `GET`    | `/api/connect_info`            | Retrieve LAN URL and QR availability       |
| `GET`    | `/api/qr?url=...`              | Generate a QR code image                   |
| `GET`    | `/docs`                        | Interactive API documentation (Swagger UI) |

## Runtime Dependencies

* **PostgreSQL** (`localhost:5432`) - stores robot information and configuration.
* **rosbridge_server** (`{robot_ip}:9090`) - ROS WebSocket bridge running on each robot; required for `cmd_vel` commands and autonomous behavior execution.
* **SSH access** - required for remotely restarting rosbridge services. Public key authentication must be configured on the robots.
