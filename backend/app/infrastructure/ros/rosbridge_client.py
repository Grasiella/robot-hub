import json
import threading

from websocket import WebSocket


class _RobotConnection:
    def __init__(self, robot_id: str, ws_url: str):
        self._robot_id = robot_id
        self._ws_url = ws_url
        self._ws: WebSocket | None = None
        self._lock = threading.Lock()
        self._advertised: set[str] = set()

    def _connect(self):
        import socket as _socket

        host = self._ws_url.split("//")[1].split(":")[0]
        port = int(self._ws_url.split(":")[-1].split("/")[0])

        tcp_sock = _socket.socket(_socket.AF_INET, _socket.SOCK_STREAM)
        try:
            en0_index = _socket.if_nametoindex("en0")
            tcp_sock.setsockopt(
                _socket.IPPROTO_IP, 25, en0_index
            )
        except Exception:
            pass

        tcp_sock.connect((host, port))
        tcp_sock.settimeout(10)

        ws = WebSocket()
        ws.connect(self._ws_url, socket=tcp_sock)
        self._ws = ws
        self._advertised.clear()
        print(f"[ROS] Connected to {self._ws_url}")

    def _ensure_connected(self):
        if self._ws is None or not self._ws.connected:
            self._connect()

    def _send(self, payload: dict):
        self._ensure_connected()
        self._ws.send(json.dumps(payload))

    def _advertise(self, topic: str, msg_type: str):
        if topic not in self._advertised:
            self._send({"op": "advertise", "topic": topic, "type": msg_type})
            self._advertised.add(topic)

    def publish(self, topic: str, msg: dict, msg_type: str):
        with self._lock:
            try:
                self._advertise(topic, msg_type)
                self._send({"op": "publish", "topic": topic, "msg": msg})
            except Exception:
                self._ws = None
                raise

    def call_service(self, service: str, service_type: str, args: dict):
        with self._lock:
            try:
                self._send(
                    {
                        "op": "call_service",
                        "service": service,
                        "type": service_type,
                        "args": args,
                    }
                )
            except Exception:
                self._ws = None
                raise


class RosbridgeClient:

    def __init__(self):
        self._connections: dict[str, _RobotConnection] = {}

    def _get(self, robot_id: str, ws_url: str) -> _RobotConnection:
        conn = self._connections.get(robot_id)
        if conn is None or conn._ws_url != ws_url:
            self._connections[robot_id] = _RobotConnection(robot_id, ws_url)
        return self._connections[robot_id]

    def publish(self, robot_id: str, ws_url: str, topic: str, msg: dict, msg_type: str):
        self._get(robot_id, ws_url).publish(topic, msg, msg_type)

    def call_service(
        self, robot_id: str, ws_url: str, service: str, service_type: str, args: dict
    ):
        self._get(robot_id, ws_url).call_service(service, service_type, args)
