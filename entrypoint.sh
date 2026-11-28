#!/usr/bin/env bash
set -e

export DSH_HOME="${DSH_HOME:-/data/.dsh}"
mkdir -p "$DSH_HOME/profiles/web/node_modules/@islibaodong"
ln -sf /usr/local/lib/node_modules/@islibaodong/dsh-login "$DSH_HOME/profiles/web/node_modules/@islibaodong/dsh-login"
node /app/patch-en.js || true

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

# Prefer eth1 (dokploy-network) over eth0
CONTAINER_IP=$(node -e '
const os = require("os");
const ifaces = os.networkInterfaces();
let selected = "";
// Check eth1 first (dokploy-network), then eth0
for (const ifaceName of ["eth1", "eth0"]) {
  if (ifaces[ifaceName]) {
    const v4 = ifaces[ifaceName].find(n => n.family === "IPv4" && !n.internal);
    if (v4) {
      selected = v4.address;
      break;
    }
  }
}
if (!selected) {
  for (const [name, list] of Object.entries(ifaces)) {
    const v4 = list.find(n => n.family === "IPv4" && !n.internal);
    if (v4) { selected = v4.address; break; }
  }
}
console.log(selected);
')

echo "Selected bind IP on dokploy-network: $CONTAINER_IP"

ARGS=()
for arg in "$@"; do
  if [ "$arg" = "0.0.0.0" ]; then
    ARGS+=("$CONTAINER_IP")
  else
    ARGS+=("$arg")
  fi
done

exec "${ARGS[@]}"
