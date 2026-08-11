# Deploy MerilDashboard (Netlify + Vercel)

Deploy the **Next.js client** on Netlify and the **Express API** on Vercel. Both have free tiers.

You need **two separate projects** and a **MongoDB Atlas** database (free M0 cluster).

---

## 1. MongoDB Atlas (free)

1. Go to [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas) and create a free cluster.
2. **Database Access** → create a DB user with password.
3. **Network Access** → add `0.0.0.0/0` (allow from anywhere — required for Vercel).
4. **Connect** → Drivers → copy the connection string, e.g.  
   `mongodb+srv://user:pass@cluster0.xxxxx.mongodb.net/meril`
5. Replace `<password>` with your real password.

---

## 2. Backend on Vercel (free)

### Push code to GitHub

Ensure your repo is on GitHub (Netlify and Vercel both connect via Git).

### Create Vercel project

1. Go to [vercel.com](https://vercel.com) → **Add New Project**.
2. Import your GitHub repo.
3. **Root Directory** → set to **`server`** (important).
4. Framework Preset: **Other**.
5. Build Command: leave empty (Vercel uses `vercel.json`).
6. Output Directory: leave default.

### Environment variables (Vercel → Settings → Environment Variables)

| Variable | Example |
|----------|---------|
| `MONGO_URL` | `mongodb+srv://...` from Atlas |
| `CLIENT_URL` | `https://your-site.netlify.app` (set after Netlify deploy) |
| `JWT_SECRET` | long random string |
| `PASSWORD_PEPPER` | random string |
| `OTP_PEPPER` | random string |
| `BCRYPT_SALT_ROUNDS` | `12` |
| `JWT_EXPIRES_IN` | `5d` |
| `NODE_ENV` | `production` |
| `SMTP_HOST` | `smtp.gmail.com` |
| `SMTP_PORT` | `587` |
| `SMTP_USER` | your Gmail |
| `SMTP_PASS` | Gmail app password |
| `SMTP_FROM` | your Gmail |

7. Deploy. Your API URL will be like:  
   `https://meril-dashboard-api.vercel.app`

8. Test: open `https://YOUR-API.vercel.app/` — should return JSON `{ success: true, message: "Meril API is running" }`.

---

## 3. Frontend on Netlify (free)

1. Go to [netlify.com](https://netlify.com) → **Add new site** → **Import from Git**.
2. Select the same repo.
3. **Base directory**: `client`
4. **Build command**: `npm run build` (auto-detected from `netlify.toml`)
5. **Publish directory**: handled by `@netlify/plugin-nextjs` (do not override manually).

### Environment variables (Netlify → Site configuration → Environment variables)

| Variable | Value |
|----------|--------|
| `NEXT_PUBLIC_API_URL` | `https://YOUR-VERCEL-API.vercel.app` |

No trailing slash. Example: `https://meril-dashboard-api.vercel.app`

6. Deploy.

7. Copy your Netlify URL (e.g. `https://meril-dashboard.netlify.app`).

---

## 4. Link frontend and backend

1. **Vercel** → your API project → **Settings → Environment Variables**  
   Set `CLIENT_URL` to your **Netlify URL** (exact, with `https://`).
2. **Redeploy** the Vercel project (Deployments → ⋮ → Redeploy).

CORS and auth cookies are configured for cross-origin:
- Netlify = frontend
- Vercel = API + cookies (`SameSite=None`, `Secure`)

---

## 5. Verify

1. Open your Netlify URL → `/signup` → create an account.
2. If SMTP is not set, check **Vercel → Functions → Logs** for `[DEV] Signup OTP for ...`.
3. Log in and confirm dashboard / heatmap / doctors pages load data.

---

## Troubleshooting

| Issue | Fix |
|-------|-----|
| CORS error in browser | `CLIENT_URL` on Vercel must exactly match Netlify URL |
| 401 on every request | Redeploy Vercel after fixing `CLIENT_URL`; clear cookies |
| MongoDB connection failed | Check Atlas IP allowlist (`0.0.0.0/0`) and `MONGO_URL` |
| OTP email not sent | Use Gmail **App Password**; set `SMTP_HOST=smtp.gmail.com` |
| Netlify build fails | Node 20 is set in `netlify.toml`; run `npm run build` locally in `client/` |

---

## Local development (unchanged)

```bash
# Terminal 1 — API
cd server
npm install
npm start

# Terminal 2 — client
cd client
npm install
npm run dev
```

`client/.env.local`:
```
NEXT_PUBLIC_API_URL=http://localhost:3000
```

`server/.env`:
```
CLIENT_URL=http://localhost:3001
MONGO_URL=mongodb://localhost:27017/meril
```
