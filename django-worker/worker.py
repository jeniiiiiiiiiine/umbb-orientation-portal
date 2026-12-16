import os
import time
import json
import socket
import threading
import urllib.request
from http.server import BaseHTTPRequestHandler, HTTPServer
import pika

RABBITMQ_HOST = os.environ.get("RABBITMQ_HOST", "localhost")
CONSUL_HOST = os.environ.get("CONSUL_HOST", "").strip()
CONSUL_PORT = int(os.environ.get("CONSUL_PORT", "8500"))
WORKER_PORT = int(os.environ.get("SERVICE_PORT", "4002"))
QUEUE_NAME = "umbb_catalog_events"


class HealthHandler(BaseHTTPRequestHandler):
    def do_GET(self):
        if self.path in ("/health", "/health/"):
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.end_headers()
            self.wfile.write(b'{"status":"ok","service":"django-worker"}')
        else:
            self.send_response(404)
            self.end_headers()

    def log_message(self, format, *args):
        return


def start_health_server():
    server = HTTPServer(("0.0.0.0", WORKER_PORT), HealthHandler)
    server.serve_forever()


def register_worker_consul():
    if not CONSUL_HOST:
        return
    advertise_host = os.environ.get("SERVICE_ADVERTISE_HOST", "").strip() or socket.gethostbyname(socket.gethostname())
    service_id = f"django-worker-{socket.gethostname()}-{WORKER_PORT}"
    payload = {
        "ID": service_id,
        "Name": "django-worker",
        "Tags": ["async-worker", "rabbitmq-consumer"],
        "Address": advertise_host,
        "Port": WORKER_PORT,
        "Check": {
            "HTTP": f"http://{advertise_host}:{WORKER_PORT}/health",
            "Interval": "10s",
            "Timeout": "3s",
            "DeregisterCriticalServiceAfter": "1m",
        },
    }
    url = f"http://{CONSUL_HOST}:{CONSUL_PORT}/v1/agent/service/register"
    for _ in range(15):
        try:
            req = urllib.request.Request(
                url,
                data=json.dumps(payload).encode("utf-8"),
                headers={"Content-Type": "application/json"},
                method="PUT",
            )
            with urllib.request.urlopen(req, timeout=3) as resp:
                if resp.status in (200, 204):
                    print(f"[Consul] Registered {service_id}", flush=True)
                    return
        except Exception:
            time.sleep(2)


def callback(ch, method, properties, body):
    try:
        payload = json.loads(body.decode("utf-8"))
        print(f"[UMBB-Worker] Event processed asynchronously: {payload}", flush=True)
    except Exception as exc:
        print(f"[UMBB-Worker] Malformed message: {exc}", flush=True)
    ch.basic_ack(delivery_tag=method.delivery_tag)


def run():
    threading.Thread(target=start_health_server, daemon=True).start()
    threading.Thread(target=register_worker_consul, daemon=True).start()

    while True:
        try:
            connection = pika.BlockingConnection(
                pika.ConnectionParameters(host=RABBITMQ_HOST)
            )
            channel = connection.channel()
            channel.queue_declare(queue=QUEUE_NAME, durable=True)
            channel.basic_qos(prefetch_count=1)
            channel.basic_consume(queue=QUEUE_NAME, on_message_callback=callback)
            print(f"[UMBB-Worker] Listening on {RABBITMQ_HOST} ({QUEUE_NAME})...", flush=True)
            channel.start_consuming()
        except Exception as exc:
            print(f"[UMBB-Worker] Connection error ({exc}), retrying in 5s...", flush=True)
            time.sleep(5)


if __name__ == "__main__":
    run()
