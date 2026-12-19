# Zoolander 2.0 — Interactive Mockup

A clickable, frontend-only mockup of the **Zoolander 2.0** online pet store and the **Zwierzakomat** smart pet pickup locker. It is used for live presentations on a projector and by students who open it on their phones from a QR code. All user-facing copy is in Polish.

## Overview & Scope

- **Frontend only.** There is no backend, no database, no external integrations and no user accounts or login.
- **Local browser state.** The cart, the applied promo code, the delivery/payment choices and placed orders are stored in the visitor's browser (`localStorage`, via a Zustand store). Each visitor sees their own copy, starting from pre-seeded demo data (animals, products, orders `#101`, `#91`, `#10`).
- **Demo promo code:** `ZOO2026` gives 10% off the products subtotal (delivery is not discounted).
- **Reset:** the discreet *Resetuj demo* button in the footer restores the cart and orders to the seeded state.
- **Simulated features:** payment processing and the order QR code are mockups. Nothing is charged or sent anywhere. The animal live view shows a real IP camera on *Kamera 01* when one is configured (see [Live Camera](#live-camera)); otherwise it is simulated too.

## Project Structure

A Turborepo monorepo with `pnpm` workspaces:

```
apps/web/          Next.js (App Router) application: pages, mock data, store, Tailwind CSS
  src/app/         Routes: /, /zwierzeta/[slug], /koszyk(/dostawa|/platnosc), /zamowienia(/[id]), /zwierzakomat
  src/components/  App-specific components (catalog, checkout, orders, navigation)
  src/data/        mockData.ts: seeded animals, products, promo codes, delivery options, orders
  src/lib/         Local state (shop-store.ts), checkout math, formatting, search
  public/images/   Local imagery (works offline, no external image hosts)
packages/ui/       @zoolander/ui: reusable typed components (Button, Card, Badge, Input,
                   QuantityStepper, RadioOptionCard, LiveStreamMockup, PriceSummary,
                   Navbar, BottomNav, SectionHeader, ...) and the shared theme tokens
Dockerfile         Multi-stage build (turbo prune + Next.js standalone output)
docker-compose.yml web (Next.js, internal port 3000) behind caddy (ports 80/443, automatic TLS)
Caddyfile          Reverse proxy config; the hostname comes from DOMAIN in .env
```

## Deploying on a Debian Linux VM (Docker Compose + TLS)

The stack runs two containers: `web` (the standalone Next.js server, reachable only inside the Compose network) and `caddy` (a reverse proxy on ports 80/443 that obtains and renews a Let's Encrypt certificate automatically).

### 1. Prerequisites

- Debian 12 or 13 with a public IP address.
- **RAM:** at least 2 GB is recommended, because the Next.js build runs inside Docker. On a **1 GB VM, add swap before building**:

  ```bash
  sudo fallocate -l 2G /swapfile && sudo chmod 600 /swapfile
  sudo mkswap /swapfile && sudo swapon /swapfile
  echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab   # keep it after reboot
  ```

- **Firewall:** inbound **TCP 80, TCP 443 and UDP 443** (HTTP/3) open in the cloud firewall/security group. If `ufw` is enabled on the VM:

  ```bash
  sudo ufw allow 80/tcp && sudo ufw allow 443/tcp && sudo ufw allow 443/udp
  ```

- **DNS:** an **A** record (and optionally **AAAA**) for your domain pointing at the VM's public IP. Check with `dig +short your-domain.pl` before starting, otherwise certificate issuance fails.
- Outbound internet access during the build (it downloads npm packages and Google Fonts).

### 2. Install Docker Engine and the Compose plugin

```bash
sudo apt-get update
sudo apt-get install -y ca-certificates curl git
sudo install -m 0755 -d /etc/apt/keyrings
sudo curl -fsSL https://download.docker.com/linux/debian/gpg -o /etc/apt/keyrings/docker.asc
echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] \
  https://download.docker.com/linux/debian $(. /etc/os-release && echo "$VERSION_CODENAME") stable" \
  | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null
sudo apt-get update
sudo apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
sudo usermod -aG docker "$USER"   # then log out and back in
```

### 3. Get the code and configure the domain

```bash
git clone https://github.com/tomaszmurach/zoolander-app.git zoolander-app
cd zoolander-app
cp .env.example .env
nano .env
```

Set `DOMAIN` to the **bare hostname only**, without `http://`, `https://`, a path or a trailing slash:

```dotenv
DOMAIN=your-domain.pl
```

### 4. Build and start

```bash
docker compose up -d --build
docker compose ps                # wait until "web" is healthy
docker compose logs -f caddy     # watch the certificate being issued
```

Open `https://your-domain.pl`. HTTP requests are redirected to HTTPS automatically.

### Updating after changes

```bash
git pull
docker compose up -d --build
docker image prune -f            # optional: remove old image layers
```

### Preserve the `caddy_data` volume

Caddy stores its certificates and ACME account in the `caddy_data` Docker volume. **Do not delete it** (avoid `docker compose down -v` and `docker volume prune`): every lost volume forces a new certificate request, and repeated requests can hit Let's Encrypt rate limits and leave the site without HTTPS for hours. `docker compose down` / `up` and rebuilds keep it safe.

### Troubleshooting

| Symptom | Check |
| --- | --- |
| Certificate not issued | `dig +short your-domain.pl` must return the VM's IP; ports 80/443 must be reachable from the internet; `DOMAIN` must not contain `http(s)://`. |
| `502 Bad Gateway` | `docker compose logs web`: the Next.js server failed to start. |
| Build killed / very slow | Out of memory: add swap (see Prerequisites). |
| Build fails fetching fonts | The VM needs outbound internet access during `--build` (`next/font` downloads Google Fonts). |
| Browser warning on `localhost` | Expected: with `DOMAIN=localhost` Caddy uses its own local CA. |

## Local Development

Requires Node.js ≥ 20.9 and pnpm 9 (`corepack enable` installs the pinned version).

```bash
pnpm install
pnpm dev            # http://localhost:3000
pnpm check          # lint + typecheck, then production build
```

To test the full production stack with HTTPS locally (Docker Desktop running, `DOMAIN` unset or `localhost` in `.env`):

```bash
docker compose up -d --build
# open https://localhost and accept Caddy's local certificate
docker compose down
```

## Live Camera

*Kamera 01* on every animal page can show a real IP camera (tested with an **Edimax IC-3115W**). Set it in `.env` (Docker) or `apps/web/.env.local` (`pnpm dev`):

```bash
CAMERA_URL=http://192.168.137.149   # camera address as seen from the server
CAMERA_USER=admin                   # the camera's web login
CAMERA_PASSWORD=...
# CAMERA_STREAM_PATH=/mjpg/video.mjpg   # defaults fit the IC-3115W
# CAMERA_SNAPSHOT_PATH=/snapshot.jpg
```

Then `docker compose up -d` (no rebuild needed). With `CAMERA_URL` empty the simulated feed is used.

How it works:

- The Next.js server opens **one** connection to the camera's MJPEG stream (`/api/camera/stream`) and copies each frame to every viewer, so a projector and a class of phones don't overload the camera. The connection closes a few seconds after the last viewer leaves and reconnects automatically if it drops.
- The camera login stays on the server; the browser only talks to the app over HTTPS, which also avoids mixed-content blocking of the camera's plain HTTP.
- `/api/camera/snapshot` returns a single JPEG (used as a reachability check before streaming); `/api/camera/status` reports whether a camera is configured and the relay's health, which the viewer polls to show *Utracono połączenie z kamerą* when frames stop.
- Viewers must reach the **server**, not the camera: only the machine running the app needs to be on the camera's network.

## Future Live-Stream Integration

The animal detail page (`apps/web/src/app/zwierzeta/[slug]/page.tsx`) renders `LiveStreamMockup` from [`packages/ui/src/components/live-stream-mockup.tsx`](packages/ui/src/components/live-stream-mockup.tsx). Without a camera it shows a simulated feed (still frame, live clock, telemetry badges, demo notice); the IP camera above is wired in through `AnimalLiveView` (`apps/web/src/components/animal/`) using `renderStream`. Other camera services can be connected the same way without changing the page layout:

- **`streamUrl?: string`**: a stream URL; when set, a native `<video>` replaces the simulated feed and the demo notice is hidden.
- **`cameras?: LiveCameraSource[]`**: the camera list (`id`, `label`, `posterSrc`, optional per-camera `streamUrl`, `qualityLabel` and `hasAudio`). Defaults to *Kamera 01 — Boks* and *Kamera 02 — Wybieg*.
- **`renderStream?: (ctx: LiveStreamRenderContext) => ReactNode`**: for players that need more than `<video src>` (HLS.js, WebRTC, a vendor SDK). The context provides `camera`, `streamUrl`, `muted`, `reconnectKey`, `className` and the `onReady()` / `onError()` callbacks that drive the connecting and error overlays.
- **`onCameraChange?: (camera: LiveCameraSource) => void`**: called when the viewer switches cameras, e.g. to request a stream token or log analytics.
- **`telemetry?: TelemetryData`**: real box readings (`temperatureC`, `humidityPct`, `freshAir`, `waterOk`, `daylight`) can replace the demo values.
