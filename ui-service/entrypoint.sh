#!/bin/sh
set -e

if [ -n "$CONSUL_HOST" ]; then
  CONSUL_PORT="${CONSUL_PORT:-8500}"
  ADVERTISE_HOST="${SERVICE_ADVERTISE_HOST:-$(hostname -i | awk '{print $1}')}"
  SERVICE_ID="ui-service-$(hostname)-80"

  cat <<JSON > /tmp/consul-ui.json
{
  "ID": "$SERVICE_ID",
  "Name": "ui-service",
  "Tags": [
    "traefik.enable=true",
    "traefik.http.routers.umbb-ui.rule=PathPrefix(\`/\`)",
    "traefik.http.routers.umbb-ui.entrypoints=web",
    "traefik.http.routers.umbb-ui.priority=1"
  ],
  "Address": "$ADVERTISE_HOST",
  "Port": 80,
  "Check": {
    "HTTP": "http://$ADVERTISE_HOST:80/health",
    "Interval": "10s",
    "Timeout": "3s",
    "DeregisterCriticalServiceAfter": "1m"
  }
}
JSON

  (
    for i in $(seq 1 15); do
      if wget -qO- --method=PUT --header="Content-Type: application/json" --body-file=/tmp/consul-ui.json "http://${CONSUL_HOST}:${CONSUL_PORT}/v1/agent/service/register" >/dev/null 2>&1; then
        echo "[Consul] Registered $SERVICE_ID ($ADVERTISE_HOST:80)"
        break
      fi
      sleep 2
    done
  ) &
fi

exec gunicorn ui_project.wsgi:application --bind 0.0.0.0:80 --workers 2
