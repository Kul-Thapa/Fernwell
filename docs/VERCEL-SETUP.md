# Deploying Fernwell to Vercel

Fernwell is split into two folders (`backend` and `frontend`), so deploying to Vercel creates **two Vercel projects** from the same Git repository:

1. **Backend project** (`Root Directory: backend`) — Express API running as a Vercel Serverless Function.
2. **Frontend project** (`Root Directory: frontend`) — React + Vite static SPA.

---

## 1. Set up MongoDB Atlas

Vercel serverless functions cannot connect to `127.0.0.1:27017`, so you need a cloud database:

1. Create a free cluster at [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Under **Database Access**, create a database user with a username and password.
3. Under **Network Access**, allow access from anywhere (`0.0.0.0/0`) so Vercel's dynamic serverless IPs can connect.
4. Click **Connect -> Drivers** and copy your connection string. Add `/fernwell` before the `?`, for example:
   ```text
   mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/fernwell?retryWrites=true&w=majority
   ```

---

## 2. Seed the Database (one time)

From your local machine in the `backend` folder, seed the sample plants and admin account into Atlas:

```bash
cd backend
npm install
DB_URL="mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/fernwell?retryWrites=true&w=majority" \
ADMIN_EMAIL="admin@fernwell.com" \
ADMIN_PASSWORD="your-strong-admin-password" \
npm run seed
```

---

## 3. Deploy the Backend to Vercel

1. Push your changes to GitHub.
2. In the [Vercel Dashboard](https://vercel.com/new), click **Add New -> Project** and import your `Fernwell` repository.
3. Configure the project:
   - **Project Name**: `fernwell-api` (or any name you prefer)
   - **Framework Preset**: `Other`
   - **Root Directory**: click **Edit** and select `backend`
4. Open **Environment Variables** and add:
   | Name | Value |
   | --- | --- |
   | `DB_URL` | Your MongoDB Atlas connection string (with `/fernwell`) |
   | `JWT_SECRET` | A long random string |
   | `CLIENT_URL` | `http://localhost:5173` (you will update this with your frontend Vercel URL after Step 4) |
5. Click **Deploy**.
6. Copy the deployed backend URL (e.g. `https://fernwell-api.vercel.app`) and verify it opens `{"success":true,"message":"Fernwell api is running"}`.

---

## 4. Deploy the Frontend to Vercel

1. In the Vercel Dashboard, click **Add New -> Project** and import the same `Fernwell` repository again.
2. Configure the project:
   - **Project Name**: `fernwell`
   - **Framework Preset**: `Vite` (usually auto-detected once Root Directory is set)
   - **Root Directory**: click **Edit** and select `frontend`
3. Open **Environment Variables** and add:
   | Name | Value |
   | --- | --- |
   | `VITE_API_URL` | Your backend URL from Step 3 (e.g. `https://fernwell-api.vercel.app`) |
4. Click **Deploy**.
5. Copy your deployed frontend URL (e.g. `https://fernwell.vercel.app`).

---

## 5. Update `CLIENT_URL` on the Backend (CORS)

1. Go to your **backend** Vercel project -> **Settings -> Environment Variables**.
2. Edit `CLIENT_URL` and set it to your frontend URL (or comma-separated URLs if you also want local dev or custom domains):
   ```text
   https://fernwell.vercel.app
   ```
3. Go to **Deployments**, open the `...` menu on the latest deployment, and click **Redeploy** so the updated `CLIENT_URL` takes effect.

---

## 6. Verify

1. Open your frontend URL (`https://fernwell.vercel.app`).
2. Browse plants, test refreshing a nested route like `/plant` (handled by `frontend/vercel.json`), register or log in as admin, and place a test order.

---

## Alternative: Deploy via Vercel CLI

If you prefer deploying from your terminal:

```bash
npm i -g vercel
vercel login

# 1. Backend
cd backend
vercel --prod

# 2. Frontend
cd ../frontend
vercel --prod
```

Make sure to add the same environment variables (`DB_URL`, `JWT_SECRET`, `CLIENT_URL` for `backend`; `VITE_API_URL` for `frontend`) via `vercel env add` or the Vercel Dashboard, then redeploy.
