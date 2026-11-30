# headroom-savings-dashboard

A small dashboard that shows the token savings of [Headroom](https://github.com/headroomlabs-ai/headroom) across several machines, styled with Apple-like glass morphism (dark/light, no external dependencies).

## Components

- `index.html`, `styles.css`, `main.js` – static page that reads `data/<name>.json` and refreshes itself every minute.
- `collect.py` – runs on the server (e.g. via a systemd timer every 5 minutes) and writes `data/server.json` and `data/cad.json` from `headroom savings --json`.
- `push-mac.py` – runs on the Mac (e.g. via a LaunchAgent every 10 minutes) and pushes `data/mac.json` to the server over SSH. Set the target with `HEADROOM_SERVER=user@host`.

## Usage

```bash
# Server: serve the page
cd /opt/headroom-seite && python3 -m http.server 8090

# Mac: push the current numbers
HEADROOM_SERVER=root@your-server python3 push-mac.py
```

The measurement data (`data/*.json`) is not part of the repository.

## License

MIT, see [LICENSE](LICENSE).
