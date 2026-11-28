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

echo "--- Network Interfaces Diagnostics ---"
node -e '
const os = require("os");
const ifaces = os.networkInterfaces();
for (const [name, list] of Object.entries(ifaces)) {
  for (const net of list) {
    if (net.family === "IPv4" && !net.internal) {
      console.log(`Interface ${name}: ${net.address}`);
    }
  }
}
'

# Find the non-10.0.x IP if available (dokploy-network often uses 172.x) or the first non-internal IPv4
CONTAINER_IP=$(node -e '
const os = require("os");
const ifaces = os.networkInterfaces();
let selected = "";
for (const [name, list] of Object.entries(ifaces)) {
  for (const net of list) {
    if (net.family === "IPv4" && !net.internal) {
      if (!selected) selected = net.address;
      // prefer eth0 or dokploy interface
      if (name === "eth0") selected = net.address;
    }
  }
}
console.log(selected);
')

echo "Selected bind IP: $CONTAINER_IP"

ARGS=()
for arg in "$@"; do
  if [ "$arg" = "0.0.0.0" ]; then
    ARGS+=("$CONTAINER_IP")
  else
    ARGS+=("$arg")
  fi
done

exec "${ARGS[@]}"
