# headroom-seite

Kleine Übersichtsseite für die Token-Einsparung von [Headroom](https://github.com/headroomlabs-ai/headroom) auf mehreren Rechnern, im Apple-Glas-Stil (Dark/Light, ohne externe Abhängigkeiten).

## Bestandteile

- `index.html`, `styles.css`, `main.js` – statische Seite, liest `data/<name>.json` und lädt sich jede Minute neu.
- `collect.py` – läuft auf dem Server (z. B. per systemd-Timer alle 5 Minuten) und schreibt `data/server.json` und `data/cad.json` aus `headroom savings --json`.
- `push-mac.py` – läuft auf dem Mac (z. B. per LaunchAgent alle 10 Minuten) und schiebt `data/mac.json` per SSH auf den Server. Ziel über `HEADROOM_SERVER=user@host` setzen.

## Betrieb

```bash
# Server: Seite ausliefern
cd /opt/headroom-seite && python3 -m http.server 8090

# Mac: Stand hochschieben
HEADROOM_SERVER=root@dein-server python3 push-mac.py
```

Die Messdaten (`data/*.json`) sind nicht im Repository.
