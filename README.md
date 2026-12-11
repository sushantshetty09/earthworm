# EARTHWORM

AI-powered plant and fruit disease detection for farmers. You take or upload a photo of a leaf or fruit. EARTHWORM tells you whether it is healthy or diseased, the disease name, how sure it is, and simple steps to prevent and treat the problem. Every scan is saved to your history and dashboard.

| Part | Tech | Deploy to |
| --- | --- | --- |
| `client/` | React (Vite), Tailwind CSS, React Router, Axios, Recharts | Vercel |
| `server/` | Node.js, Express, Mongoose, Zod, Multer | Render |
| Database | MongoDB Atlas | Atlas free tier |
| Images | Cloudinary | Cloudinary free tier |
| AI | Google Gemini (free API key); OpenRouter free models as optional fallback | — |

**Every service used has a free tier. You don't need a paid AI key.**

## How a scan works

```
Browser ──photo──▶ Express API ──┬─▶ Gemini (free) : crop, disease, confidence, advice
                                 └─▶ Cloudinary     : stores the photo
                    ▼
               MongoDB Atlas (Scan saved) ──▶ result shown to the user
```

The server checks the photo's type (JPG/PNG/WEBP, by its first bytes) and size (max 5 MB). It then sends the photo to the AI and Cloudinary in parallel and validates the AI's answer before saving it. If the AI is less than 60% sure, or the photo isn't a plant, the result is marked **Not sure** and the user gets tips for a better photo.

---

## 1. Get your free keys (about 10 minutes)

1. **MongoDB Atlas** (https://cloud.mongodb.com)
   - Create a free M0 cluster.
   - *Database Access* → add a user with a password.
   - *Network Access* → **Add IP Address → Allow access from anywhere (`0.0.0.0/0`)**. Render's free tier has no fixed IP, so this is required.
   - *Connect → Drivers* → copy the connection string. Add the database name `earthworm` before the `?`:
     `mongodb+srv://USER:PASS@cluster0.xxxx.mongodb.net/earthworm?retryWrites=true&w=majority`
2. **Cloudinary** (https://cloudinary.com/console) → copy the *Cloud name*, *API Key* and *API Secret*.
3. **Gemini** (https://aistudio.google.com/apikey) → *Create API key*. The free tier is enough for normal use.
4. *(Optional)* **OpenRouter** (https://openrouter.ai/keys). This is used only if Gemini is busy. Any free vision model works; set it in `OPENROUTER_MODEL`.

## 2. Run locally

You need Node.js 20 or newer.

```powershell
cd server
copy .env.example .env      # then fill in the values
npm install
npm run dev                 # http://localhost:5000/api/health
```

```powershell
cd client
copy .env.example .env      # VITE_API_URL=http://localhost:5000/api
npm install
npm run dev                 # http://localhost:5173
```

Run the server tests (they use an in-memory MongoDB and fake AI/Cloudinary, so no keys are needed):

```powershell
cd server
npm test
```

### Environment variables

**server/.env**

| Name | Required | Notes |
| --- | --- | --- |
| `MONGODB_URI` | yes | Atlas connection string |
| `JWT_SECRET` | yes | 32+ random characters. Generate: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` |
| `CLIENT_URL` | yes | Frontend URL(s) for CORS, comma separated, no trailing slash |
| `CLOUDINARY_CLOUD_NAME` / `CLOUDINARY_API_KEY` / `CLOUDINARY_API_SECRET` | yes | From the Cloudinary console |
| `GEMINI_API_KEY` | one AI key required | Free |
| `OPENROUTER_API_KEY` | optional | Free fallback |
| `AI_PROVIDER` | no | `gemini` (default) or `openrouter`: which one to try first |
| `GEMINI_MODEL` | no | Default `gemini-3.5-flash-lite`. Change it if Google renames models. |
| `OPENROUTER_MODEL` | no | Default `meta/muse-ember-1.1:free` |
| `AI_TIMEOUT_MS` | no | Default 45000 |
| `PORT`, `NODE_ENV` | no | Render sets `PORT` automatically |

The server refuses to start, with a clear message, if a required variable is missing.

**client/.env**

| Name | Notes |
| --- | --- |
| `VITE_API_URL` | Backend URL, e.g. `https://earthworm-api.onrender.com` (adding `/api` at the end is optional) |

---

## 3. Deploy

### Backend on Render
1. Push this repo to GitHub.
2. Render → **New → Web Service** → pick the repo. Alternatively, use **New → Blueprint**, which reads `render.yaml`.
3. Settings:
   - **Root Directory:** `server`
   - **Runtime:** Node
   - **Build Command:** `npm ci --omit=dev`
   - **Start Command:** `node server.js`
   - **Health Check Path:** `/api/health`
4. **Environment:** add every variable from the table above, with `NODE_ENV=production`. Leave `CLIENT_URL` as a placeholder for now.
5. Deploy, then open `https://<your-service>.onrender.com/api/health`. You should see `"status":"ok","db":"connected"`.

### Frontend on Vercel
1. Vercel → **Add New → Project** → import the repo.
2. **Root Directory:** `client`. Framework: **Vite** (auto-detected). Build command: `npm run build`. Output directory: `dist`.
3. **Environment Variables:** `VITE_API_URL=https://<your-service>.onrender.com/api`
4. Deploy. `client/vercel.json` already rewrites all routes to `index.html`, so refreshing on `/history` works.

### Connect them
Go back to Render and set `CLIENT_URL` to your Vercel URL, e.g. `https://earthworm.vercel.app` (no trailing slash). To allow more domains, separate them with commas. Save; Render redeploys.

### About Render's free tier
The server sleeps after 15 minutes without traffic, and the first request then takes up to about a minute. The app handles this: it pings the server when the page opens and shows *"Waking up the server, this can take up to a minute"* instead of an error.

---

## 4. Post-deploy checklist

- [ ] `https://<render-url>/api/health` shows `status: ok` and `db: connected`
- [ ] The Vercel site loads, and refreshing on `/dashboard` doesn't give a 404
- [ ] Register a new account → you land on **New Scan**
- [ ] Upload a leaf photo → you see a result with disease name, confidence, top 3, and Symptoms / Prevention / Treatment tabs
- [ ] **Camera** tab works on your phone (it needs the https Vercel URL; allow camera permission)
- [ ] **History** shows the scan; filters and delete work, and the image is removed from Cloudinary
- [ ] **Dashboard** shows the counts and charts
- [ ] Log out → log back in → the history is still there
- [ ] If the browser console shows a CORS error: `CLIENT_URL` on Render must exactly match the Vercel URL (no trailing slash)

## API reference

All responses look like `{ success, data, meta? }` or `{ success: false, error: { message } }`.

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | – | `{ name, email, password }` → `{ token, user }` |
| POST | `/api/auth/login` | – | `{ email, password }` → `{ token, user }` |
| GET | `/api/auth/me` | Bearer | Current user |
| POST | `/api/scans` | Bearer | multipart field `image` → new scan |
| GET | `/api/scans?page&limit&crop&status` | Bearer | History (status: `healthy`, `diseased`, `uncertain`) |
| GET | `/api/scans/:id` | Bearer | One scan (owner only) |
| DELETE | `/api/scans/:id` | Bearer | Delete scan and its image |
| GET | `/api/dashboard/stats?days=7\|30&tz` | Bearer | Totals, most common disease, by crop, trend, recent 5 |
| GET | `/api/health` | – | Health check |

Security: bcrypt password hashing, JWT that expires after 7 days, Zod validation on all inputs, Helmet, CORS limited to `CLIENT_URL`, rate limits (stricter on login and scanning), a 5 MB upload limit with real file-type checks, and no stack traces in production errors.

> AI guidance is general. For severe cases, farmers should consult their local agricultural officer.
