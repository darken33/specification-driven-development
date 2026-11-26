#!/bin/sh
# Alimente MongoDB (conteneur du docker-compose env-tests) avec le jeu de démo DevFest.
# Usage : ./seed.sh            -> ajoute/met à jour les 8 fiches (idempotent)
#         ./seed.sh --reset    -> vide la collection puis recrée les 8 fiches
# Variables : CONTAINER (défaut local-mongodb), MONGO_USER/MONGO_PASSWORD (défaut mongoadmin/secret)
set -eu
DIR="$(cd "$(dirname "$0")" && pwd)"
CONTAINER="${CONTAINER:-local-mongodb}"
MONGO_USER="${MONGO_USER:-mongoadmin}"
MONGO_PASSWORD="${MONGO_PASSWORD:-secret}"
RESET=0
[ "${1:-}" = "--reset" ] && RESET=1

if ! docker ps --format '{{.Names}}' | grep -qx "$CONTAINER"; then
  echo "Conteneur '$CONTAINER' introuvable : lancer d'abord env-tests/docker/start.sh" >&2
  exit 1
fi

{ echo "const RESET = '$RESET';"; cat "$DIR/seed-clients.js"; } | \
  docker exec -i "$CONTAINER" mongosh --quiet \
    -u "$MONGO_USER" -p "$MONGO_PASSWORD" --authenticationDatabase admin admin --file /dev/stdin

if command -v curl >/dev/null 2>&1; then
  echo "--- Vérification de l'API (si le backend tourne sur :8080) ---"
  if BODY="$(curl -fsS --max-time 3 http://localhost:8080/v1/connaissance-clients 2>/dev/null)"; then
    echo "API OK : $(printf '%s' "$BODY" | head -c 300)..."
  else
    echo "Backend non joignable sur :8080 (normal s'il n'est pas encore démarré)."
  fi
fi
