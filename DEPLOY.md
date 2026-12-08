# Deploy PADIPS on your VPS — padips.co.in

**How it runs:** one Node process (PM2 name `padips`) serves **both the website and the API on port 7493**, listening only on `127.0.0.1`.
Nginx forwards `padips.co.in` → `127.0.0.1:7493` and handles HTTPS.

```
Browser ──https──► Nginx :443 (padips.co.in only) ──► 127.0.0.1:7493  PM2 "padips"
                                                         ├── website (dist/)
                                                         ├── /api/*  (Express)
                                                         ├── /uploads/* (images)
                                                         └── MongoDB Atlas
```

**Why other projects are safe**
- Its own folder (`/var/www/padips`), its own PM2 process (`padips`), its own Nginx file (`padips.co.in`, no `default_server`).
- Port 7493 is bound to `127.0.0.1` only, so it is not opened to the internet and needs no firewall change.
- Only ever run `pm2 restart padips`, never `pm2 restart all` / `pm2 delete all` / `pm2 kill`. Always run `sudo nginx -t` before `sudo systemctl reload nginx`.

---

## 1. Push the code to GitHub (on your computer)

The project folder is not a git repository yet. In PowerShell inside the project folder:

```powershell
git init
git add .
git status
```

Check the `git status` list: **`server/.env` must NOT appear** (it holds your database password and API keys; `.gitignore` already excludes it). Then:

```powershell
git commit -m "PADIPS website, API, admin panel and voice assistant"
git branch -M main
git remote add origin https://github.com/Rahulelano/padips.git
git push -u origin main
```

If the GitHub repo already has files (e.g. a README), run `git pull origin main --allow-unrelated-histories` before pushing.

## 2. Point the domain to the VPS

At your domain registrar's DNS settings for **padips.co.in**:

| Type | Name | Value |
|---|---|---|
| A | `@` | your VPS public IP |
| A | `www` | your VPS public IP |

DNS can take from a few minutes up to a few hours. Check with `ping padips.co.in`.

## 3. MongoDB Atlas: allow the VPS

Atlas → **Network Access** → **Add IP Address** → your VPS public IP. (Don't use 0.0.0.0/0.)

## 4. Check the VPS (SSH in)

```bash
ss -ltnp | grep 7493      # must print NOTHING — port 7493 is free
node -v                   # needs v20 or newer
pm2 -v                    # PM2 installed?
nginx -v                  # Nginx installed?
```

Only install what is missing:

```bash
# Node 22 (only if node is missing). If other projects need an older Node, use nvm instead — see the note in ecosystem.config.cjs
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash - && sudo apt install -y nodejs
sudo npm i -g pm2                         # only if pm2 is missing
sudo apt install -y nginx git             # only if missing
```

## 5. Download the code

```bash
sudo mkdir -p /var/www/padips && sudo chown $USER:$USER /var/www/padips
git clone https://github.com/Rahulelano/padips.git /var/www/padips
cd /var/www/padips
```

Private repo? GitHub asks for a username and **personal access token** (GitHub → Settings → Developer settings → Tokens), or add a deploy key.

## 6. Create `server/.env` on the VPS

```bash
cp server/.env.example server/.env
nano server/.env
```

Fill in (copy the values from your computer's `server/.env`):

```ini
PORT=7493
NODE_ENV=production
MONGO_URI=mongodb+srv://...            # same as on your computer
JWT_SECRET=...                          # long random string: openssl rand -hex 48
CLIENT_ORIGIN=https://padips.co.in,https://www.padips.co.in
SITE_URL=https://padips.co.in
ADMIN_EMAIL=...                         # same as on your computer (the admin already exists in Atlas)
ADMIN_PASSWORD=...
ANTHROPIC_API_KEY=...                   # voice assistant (needs credits on platform.claude.com)
SMTP_HOST=smtp.gmail.com                # email — optional, see README
SMTP_PORT=465
SMTP_USER=...
SMTP_PASS=...                           # Gmail App Password
ADMIN_NOTIFY_EMAIL=dineareca@gmail.com
```

Save with `Ctrl+O`, `Enter`, `Ctrl+X`. Then `chmod 600 server/.env`.

## 7. Install and build

```bash
cd /var/www/padips
npm ci                      # website build tools
npm run build               # → dist/
cd server && npm ci --omit=dev && cd ..
```

If the build stops with "memory allocation failed" (1 GB VPS), add swap once and build again:

```bash
sudo fallocate -l 2G /swapfile && sudo chmod 600 /swapfile && sudo mkswap /swapfile && sudo swapon /swapfile
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
```

**Database:** you are using the same Atlas database as on your computer, so products, blog posts and the admin account are already there. Do **not** run the seed. (Only for a brand-new empty database: `cd server && npm run seed`.)

## 8. Start with PM2

```bash
cd /var/www/padips
pm2 start ecosystem.config.cjs
pm2 save
curl -s http://127.0.0.1:7493/api/health      # → {"ok":true,"db":true}
```

Start on reboot: if `pm2 startup` has never been set up on this VPS, run `pm2 startup` and paste the command it prints. If other projects already use PM2, `pm2 save` is enough.

## 9. Nginx site for padips.co.in

```bash
sudo cp deploy/nginx-padips.co.in.conf /etc/nginx/sites-available/padips.co.in
sudo ln -s /etc/nginx/sites-available/padips.co.in /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
```

`nginx -t` must say **syntax is ok** and **test is successful**. If it doesn't, nothing is reloaded and other sites keep running. Fix the message, or remove the link with `sudo rm /etc/nginx/sites-enabled/padips.co.in`.

Open http://padips.co.in. The site should load.

## 10. HTTPS (free SSL)

```bash
sudo apt install -y certbot python3-certbot-nginx     # only if missing
sudo certbot --nginx -d padips.co.in -d www.padips.co.in
```

Choose **redirect HTTP to HTTPS** when asked. Certificates renew automatically. HTTPS is required for the voice assistant's microphone on phones.

## 11. Final checks

- https://padips.co.in loads; refreshing `/shop` or `/blog` works.
- https://padips.co.in/admin: sign in, change the admin password in **Site settings**.
- **Site settings → Email → Send test email** works (if SMTP is set).
- **Ask Padi** answers (needs Anthropic credits).
- https://padips.co.in/sitemap.xml lists your pages. Submit it in Google Search Console.

---

## Updating the site later

On your computer: `git add . && git commit -m "update" && git push`. Then on the VPS:

```bash
cd /var/www/padips
git pull
npm ci && npm run build
cd server && npm ci --omit=dev && cd ..
pm2 restart padips
```

## Useful commands

```bash
pm2 status                  # all apps — padips should be "online"
pm2 logs padips --lines 100 # PADIPS logs only
pm2 restart padips          # restart only PADIPS
sudo tail -f /var/log/nginx/padips.error.log
```

## Back up

- **Database:** Atlas → your cluster → Backup.
- **Uploaded images:** `/var/www/padips/server/uploads/` is not in git. Back it up, e.g. `tar czf ~/padips-uploads-$(date +%F).tgz -C /var/www/padips/server uploads`.

## Troubleshooting

| Problem | Fix |
|---|---|
| `502 Bad Gateway` | `pm2 logs padips`. Usually a wrong `MONGO_URI` or the VPS IP isn't allowed in Atlas Network Access. |
| `EADDRINUSE 7493` | Something else uses 7493: `ss -ltnp \| grep 7493`. Pick another port in `server/.env` and the Nginx file. |
| Site loads but login doesn't stick | `NODE_ENV=production` needs HTTPS. Finish step 10. |
| Image upload fails with 413 | `client_max_body_size` is missing from the Nginx file. |
| Old version still showing | Run `npm run build` again, then `pm2 restart padips`. |
