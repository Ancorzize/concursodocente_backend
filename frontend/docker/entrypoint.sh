#!/bin/sh
set -e

export PORT="${PORT:-8080}"

if [ -n "${BACKEND_URL:-}" ]; then
    export BACKEND_URL="${BACKEND_URL%/}"
    envsubst '${PORT} ${BACKEND_URL}' < /etc/nginx/custom-templates/default-proxy.conf.template > /etc/nginx/conf.d/default.conf
else
    envsubst '${PORT}' < /etc/nginx/custom-templates/default.conf.template > /etc/nginx/conf.d/default.conf
fi

exec nginx -g "daemon off;"
