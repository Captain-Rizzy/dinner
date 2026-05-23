# Deployment Guide — Gala Dinner Event Website

This guide covers pushing the project to GitHub and deploying it.

---

## 1. Push to GitHub

### Steps

```bash
# Navigate to the project directory
cd /home/ubuntu/gala-dinner

# Initialize git (if not already done)
git init

# Add your GitHub remote (replace with your repo URL)
git remote add origin https://github.com/YOUR_USERNAME/gala-dinner.git

# Stage all files
git add .

# Commit
git commit -m "Initial commit: Gala Dinner Event Website"

# Push using your personal access token (PAT)
# Option A: enter token as password when prompted
git push -u origin main

# Option B: embed token in URL (no prompt)
git remote set-url origin https://YOUR_PAT_TOKEN@github.com/YOUR_USERNAME/gala-dinner.git
git push -u origin main
```

---

## 2. Deploy to Vercel

This project is a full-stack Express + tRPC server. Vercel supports it via the **Node.js** runtime.

### Steps

1. Go to [vercel.com/new](https://vercel.com/new) and import your GitHub repo.
2. **Framework Preset**: Select **Other**.
3. **Build Settings**:
   - Build Command: `pnpm build`
   - Output Directory: *(leave blank)*
   - Install Command: `pnpm install`
4. **Environment Variables**: Add all variables listed below.
5. Click **Deploy**.

### Required Environment Variables

| Variable | Value / Description |
|---|---|
| `DATABASE_URL` | MySQL connection string: `mysql://user:pass@host:3306/dbname` |
| `JWT_SECRET` | Random 64-char string (run: `openssl rand -hex 32`) |
| `SMTP_HOST` | SMTP server host (e.g. `smtp.gmail.com`) |
| `SMTP_PORT` | SMTP port (e.g. `587`) |
| `SMTP_USER` | SMTP username / email |
| `SMTP_PASS` | SMTP password or app password |
| `SMTP_FROM` | From address: `"Gala Dinner <noreply@yourdomain.com>"` |
| `VITE_APP_ID` | Manus OAuth App ID |
| `OAUTH_SERVER_URL` | `https://api.manus.im` |
| `VITE_OAUTH_PORTAL_URL` | `https://manus.im` |
| `OWNER_OPEN_ID` | Your Manus OpenID (auto-promotes you to admin) |
| `OWNER_NAME` | Your display name |

### Database Providers (MySQL)

Choose any MySQL 8 provider:
- **PlanetScale** (free tier): [planetscale.com](https://planetscale.com)
- **TiDB Cloud** (free tier): [tidbcloud.com](https://tidbcloud.com)
- **Railway MySQL**: [railway.app](https://railway.app)
- **Aiven MySQL**: [aiven.io](https://aiven.io)

### Database Migration

After setting `DATABASE_URL`, apply the migrations. You can run the SQL files in `drizzle/migrations/` directly in your database console, or run locally:

```bash
# With DATABASE_URL set in your .env file
pnpm drizzle-kit migrate
```

The initial event content and 6 ticket packages are seeded automatically via the migration SQL — no separate seed step needed.

---

## 3. Alternative: Deploy to Railway (Easier)

Railway is simpler for full-stack Node.js apps:

1. Go to [railway.app](https://railway.app) → New Project → Deploy from GitHub.
2. Select your repo.
3. Railway auto-detects Node.js and runs `pnpm build && pnpm start`.
4. Add a **MySQL** plugin from the Railway dashboard — it auto-injects `DATABASE_URL`.
5. Add the remaining environment variables in Railway → Variables.

---

## 4. Make Yourself Admin

After your first login via `/admin`, run this SQL in your database:

```sql
UPDATE users SET role = 'admin' WHERE email = 'your@email.com';
```

---

## 5. Configure SMTP for Emails

The payment confirmation emails use these environment variables:
`SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`

**Gmail** (free):
- Host: `smtp.gmail.com`, Port: `587`
- User: your Gmail address
- Pass: [App Password](https://myaccount.google.com/apppasswords) (requires 2FA enabled)

**SendGrid** (free tier — 100 emails/day):
- Host: `smtp.sendgrid.net`, Port: `587`
- User: `apikey`
- Pass: Your SendGrid API key

---

## 6. Custom Domain

In Vercel → Project → Settings → Domains, add your domain and follow the DNS instructions.
In Railway → Settings → Domains, click "Generate Domain" or add a custom domain.
