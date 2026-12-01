# Deploying Fernwell to Vercel (Single Project)

Both the React + Vite frontend and the Express API deploy together as **one Vercel project** from the repository root (`/`):

- `/` and all client-side routes serve the built frontend (`frontend/dist`)
- `/api` and `/api/*` route to the Express serverless function (`api/index.js` -> `backend/index.js`)

Because both live on the same domain, requests are same-origin and require no cross-origin setup.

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

## 3. Deploy to Vercel

1. Push your changes to GitHub.
2. In the [Vercel Dashboard](https://vercel.com/new), click **Add New -> Project** and import your `Fernwell` repository.
3. Keep the defaults at the repository root:
   - **Root Directory**: `.` (leave as root)
   - **Build / Output / Install settings**: automatically read from `vercel.json`
4. Open **Environment Variables** and add:
   | Name | Value |
   | --- | --- |
   | `DB_URL` | Your MongoDB Atlas connection string (with `/fernwell`) |
   | `JWT_SECRET` | A long random string |
5. Click **Deploy**.

---

## 4. Verify

1. Open your deployed URL (e.g. `https://fernwell.vercel.app`) — the storefront should load.
2. Open `https://fernwell.vercel.app/api` — you should see `{"success":true,"message":"Fernwell api is running"}`.
3. Browse `/plant`, refresh the page directly on `/plant`, log in as admin, and place a test order.

---

## Alternative: Deploy via Vercel CLI

```bash
npm i -g vercel
vercel login
vercel --prod
```

Add `DB_URL` and `JWT_SECRET` in the Vercel Dashboard (or via `vercel env add`) and redeploy (`vercel --prod`).
