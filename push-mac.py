#!/usr/bin/env python3
"""Mac -> Server: schiebt den eigenen Headroom-Stand nach /opt/headroom-seite/data/mac.json."""
import json, os, subprocess, time
from pathlib import Path

# Ziel per Umgebungsvariable, z. B. HEADROOM_SERVER=root@server.example
SERVER = os.environ["HEADROOM_SERVER"]
HEADROOM = Path.home() / ".local" / "bin" / "headroom"
try:
    out = subprocess.run([str(HEADROOM), "savings", "--json"], capture_output=True, text=True, timeout=60).stdout
    payload = {"ok": True, "fetched_at": int(time.time()), "report": json.loads(out[out.find("{"):])}
except Exception as exc:
    payload = {"ok": False, "fetched_at": int(time.time()), "error": str(exc)[:200]}

subprocess.run(
    ["ssh", "-o", "ConnectTimeout=8", "-o", "BatchMode=yes", SERVER,
     "cat > /opt/headroom-seite/data/.mac.tmp && mv /opt/headroom-seite/data/.mac.tmp /opt/headroom-seite/data/mac.json"],
    input=json.dumps(payload), text=True, timeout=60, check=True,
)
