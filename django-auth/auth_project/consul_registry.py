import json
import os
import socket
import threading
import time
import urllib.request
import logging

logger = logging.getLogger(__name__)


def _get_service_address():
    explicit = os.environ.get("SERVICE_ADVERTISE_HOST", "").strip()
    if explicit:
        return explicit
    try:
        return socket.gethostbyname(socket.gethostname())
    except Exception:
        return "127.0.0.1"


def register_service_with_consul(
    service_name: str,
    service_port: int,
    tags=None,
    health_path: str = "/health",
):
    consul_host = os.environ.get("CONSUL_HOST", "").strip()
    consul_port = int(os.environ.get("CONSUL_PORT", "8500"))
    if not consul_host:
        return

    advertise_host = _get_service_address()
    hostname = socket.gethostname()
    service_id = f"{service_name}-{hostname}-{service_port}"

    payload = {
        "ID": service_id,
        "Name": service_name,
        "Tags": tags or [],
        "Address": advertise_host,
        "Port": service_port,
        "Check": {
            "HTTP": f"http://{advertise_host}:{service_port}{health_path}",
            "Interval": "10s",
            "Timeout": "3s",
            "DeregisterCriticalServiceAfter": "1m",
        },
    }

    url = f"http://{consul_host}:{consul_port}/v1/agent/service/register"
    data = json.dumps(payload).encode("utf-8")

    def _register_loop():
        for attempt in range(1, 16):
            try:
                req = urllib.request.Request(
                    url,
                    data=data,
                    headers={"Content-Type": "application/json"},
                    method="PUT",
                )
                with urllib.request.urlopen(req, timeout=3) as resp:
                    if resp.status in (200, 204):
                        print(
                            f"[Consul] Registered {service_id} ({advertise_host}:{service_port}) -> {consul_host}:{consul_port}",
                            flush=True,
                        )
                        return
            except Exception as exc:
                if attempt in (1, 5, 15):
                    print(f"[Consul] Attempt {attempt} failed for {service_id}: {exc}", flush=True)
                time.sleep(2)

    threading.Thread(target=_register_loop, daemon=True).start()
