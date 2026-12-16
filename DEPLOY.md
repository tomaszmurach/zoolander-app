# Deploying Zoolander 2.0 on a Debian VM

The app runs as two containers: `web` (the standalone Next.js server on port 3000, internal only) and `caddy` (a reverse proxy on ports 80/443 that gets TLS certificates automatically).

## 1. Prerequisites

- Debian 12 or 13 with a public IP address and **at least 2 GB RAM** (the Next.js build runs inside Docker; on a 1 GB VM add swap first: `sudo fallocate -l 2G /swapfile && sudo chmod 600 /swapfile && sudo mkswap /swapfile && sudo swapon /swapfile`).
- Inbound **TCP 80, TCP 443 and UDP 443** open in the cloud firewall/security group.
- For HTTPS on a real domain: a DNS **A** (and optionally **AAAA**) record pointing at the VM.

## 2. Install Docker Engine + Compose plugin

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
sudo usermod -aG docker "$USER"   # log out and back in afterwards
```

If `ufw` is enabled on the VM:

```bash
sudo ufw allow 80/tcp && sudo ufw allow 443/tcp && sudo ufw allow 443/udp
```

## 3. Get the code and configure

```bash
git clone <repo-url> zoolander-app   # or copy the project folder with scp/rsync
cd zoolander-app
cp .env.example .env
nano .env                            # set DOMAIN=your-domain.pl
```

## 4. Build and start

```bash
docker compose up -d --build
docker compose ps                    # web should become "healthy"
docker compose logs -f caddy         # watch the certificate being issued
```

Open `https://your-domain.pl`. Caddy renews certificates automatically. They are stored in the `caddy_data` volume, so don't delete it: rebuilding it repeatedly can hit Let's Encrypt rate limits.

## Optional: test the stack locally first

With Docker Desktop running and `DOMAIN` unset (or `localhost`):

```bash
pnpm check                 # lint + typecheck, then production build
docker compose up -d --build
# open https://localhost (accept Caddy's local certificate), then:
docker compose down
```

## Updating

```bash
git pull
docker compose up -d --build
docker image prune -f
```

## Troubleshooting

| Symptom | Check |
| --- | --- |
| Certificate not issued | `dig +short your-domain.pl` must return the VM's IP, and ports 80/443 must be reachable from the internet. |
| 502 Bad Gateway | `docker compose logs web`: the Next.js server failed to start. |
| Browser warning on `localhost` | Expected: Caddy uses its own local CA when `DOMAIN=localhost`. |
| Build fails fetching fonts | The build downloads Google Fonts (`next/font`), so the VM needs outbound internet access during `--build`. |
