#!/usr/bin/env bash
set -e

export DSH_HOME="${DSH_HOME:-/data/.dsh}"
mkdir -p "$DSH_HOME/profiles/web/node_modules/@islibaodong"
ln -sf /usr/local/lib/node_modules/@islibaodong/dsh-login "$DSH_HOME/profiles/web/node_modules/@islibaodong/dsh-login"

PATCH_FILE="$DSH_HOME/profiles/web/cordis.patch.yml"
if [ ! -f "$PATCH_FILE" ]; then
  cat <<'EOF' > "$PATCH_FILE"
- insert:
    - id: dsh-login
      name: '@islibaodong/dsh-login'
      config:
        password: DSH_LOGIN_PASSWORD
        sessionTtl: 604800
        takeOverWebRuntime: true
        enabled: true
- id: web-runtime
  disabled: true
EOF
fi

# Detect primary interface IP
CONTAINER_IP=$(ip -4 route get 1.1.1.1 2>/dev/null | awk '{print $7}' || hostname -i | awk '{print $1}')
if [ -z "$CONTAINER_IP" ]; then
  CONTAINER_IP=$(hostname -i | awk '{print $1}')
fi

ARGS=()
for arg in "$@"; do
  if [ "$arg" = "0.0.0.0" ]; then
    ARGS+=("$CONTAINER_IP")
  else
    ARGS+=("$arg")
  fi
done

echo "Starting DSH on host IP: $CONTAINER_IP"
exec "${ARGS[@]}"
