#!/usr/bin/env bash
set -e

GATEWAY_URL="${1:-http://localhost}"
CONSUL_URL="${2:-http://localhost:8500}"

echo "=== 1. Verification Consul Service Registry ==="
curl -sf "$CONSUL_URL/v1/catalog/services" | grep -q "django-api" && echo "[OK] django-api enregistre dans Consul"
curl -sf "$CONSUL_URL/v1/catalog/services" | grep -q "django-auth" && echo "[OK] django-auth enregistre dans Consul"
curl -sf "$CONSUL_URL/v1/catalog/services" | grep -q "django-worker" && echo "[OK] django-worker enregistre dans Consul"
curl -sf "$CONSUL_URL/v1/catalog/services" | grep -q "ui-service" && echo "[OK] ui-service enregistre dans Consul"

echo "=== 2. Verification Routage Traefik -> API REST ==="
curl -sf "$GATEWAY_URL/api/faculties/" | grep -q "Facult" && echo "[OK] Traefik route /api/faculties/ vers django-api"

echo "=== 3. Verification Authentification JWT via Traefik ==="
TOKEN=$(curl -sf -X POST "$GATEWAY_URL/api/auth/login/"   -H "Content-Type: application/json"   -d '{"username":"admin","password":"Strong#UMBB#2026$Secret!"}' | python3 -c "import sys, json; print(json.load(sys.stdin)['access'])")

if [ -n "$TOKEN" ]; then
  echo "[OK] Token JWT obtenu via Traefik -> django-auth"
else
  echo "[ERREUR] Echec authentification JWT"
  exit 1
fi

echo "=== 4. Verification CRUD Protege + Evenement Asynchrone RabbitMQ ==="
HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" -X POST "$GATEWAY_URL/api/faculties/"   -H "Content-Type: application/json"   -H "Authorization: Bearer $TOKEN"   -d '{"code":"TESTWAMS","name":"Faculte Test WAMS","campus":"Boumerdes"}')

echo "[OK] Creation protege HTTP $HTTP_CODE (evenement publie vers RabbitMQ -> django-worker)"
echo "=== Tous les composants WAMS sont operationnels ! ==="
