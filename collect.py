#!/usr/bin/env python3
"""Server-Sammler: schreibt data/server.json und data/cad.json (alle 5 Min per systemd-Timer)."""
import json, subprocess, time
from pathlib import Path

DATA = Path("/opt/headroom-seite/data")
ENV = "export PATH=/root/.local/bin:$PATH;"
SOURCES = {
    "server": ["bash", "-lc", f"{ENV} headroom savings --json"],
    "cad": ["pct", "exec", "115", "--", "bash", "-lc", f"{ENV} headroom savings --json"],
}


def collect(cmd):
    try:
        out = subprocess.run(cmd, capture_output=True, text=True, timeout=90).stdout
        report = json.loads(out[out.find("{"):])
        return {"ok": True, "fetched_at": int(time.time()), "report": report}
    except Exception as exc:  # Seite zeigt "Fehler" statt alter Zahlen
        return {"ok": False, "fetched_at": int(time.time()), "error": str(exc)[:200]}


for name, cmd in SOURCES.items():
    tmp = DATA / f".{name}.json.tmp"
    tmp.write_text(json.dumps(collect(cmd)))
    tmp.replace(DATA / f"{name}.json")
