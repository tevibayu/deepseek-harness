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

CONTAINER_IP=$(hostname -i 2>/dev/null | awk '{print $1}')
ARGS=()
for arg in "$@"; do
  if [ "$arg" = "0.0.0.0" ]; then
    ARGS+=("$CONTAINER_IP")
  else
    ARGS+=("$arg")
  fi
done

exec "${ARGS[@]}"
