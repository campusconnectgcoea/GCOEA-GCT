# GCOEA Gymkhana — MongoDB Atlas + Vercel deployment

## What changed
- MongoDB now connects using `MONGODB_URI` (no hardcoded localhost URL).
- `MONGODB_DB_NAME` defaults to `campus_connect_gcoea`.
- Express is exported for Vercel; `app.listen()` runs only during local development.
- Admin sessions are stored in MongoDB Atlas using the already-installed `connect-mongo` package.
- EJS templates are explicitly included in the Vercel function bundle.
- No frontend pages, styling, routes, or existing models were intentionally redesigned.

## 1. Create/configure MongoDB Atlas
1. Create an Atlas project and cluster (or use your existing Atlas cluster).
2. Create a database user with a strong password and read/write access to the `campus_connect_gcoea` database.
3. Under Network Access, allow connections from Vercel. Vercel functions use dynamic IPs; the usual public-network setup is `0.0.0.0/0`. Use a dedicated least-privilege database user and a strong password. If using the Vercel Atlas integration, follow its managed network-access setup instead.
4. In the cluster, choose Connect > Drivers and copy the Node.js connection string. Replace the username/password placeholders and include `/campus_connect_gcoea` as the database path.

## 2. Migrate existing local MongoDB data (if it contains the live site data)
Do this before switching production traffic:
1. Keep the current local database intact as a backup.
2. From a terminal where MongoDB Database Tools are installed, export the existing database:

   `mongodump --uri="mongodb://127.0.0.1:27017/campus_connect_gcoea" --out="./gcoea-mongodump"`

3. Restore it into Atlas (replace the URI with your real Atlas URI):

   `mongorestore --uri="YOUR_ATLAS_URI" --nsInclude="campus_connect_gcoea.*" "./gcoea-mongodump/campus_connect_gcoea"`

4. In Atlas Data Explorer, verify the collections and records (especially `admins`, `campusitems`, `registrations`, and `kcts`). Do not delete the local database.

If the local database has no production records, you can skip the dump/restore and create the admin account directly against Atlas after setting the Atlas URI locally.

## 3. Configure local development
1. Copy `.env.example` to `.env`.
2. Put the real Atlas connection string in `MONGODB_URI`.
3. Set `SESSION_SECRET` to a long random value (do not use the example text).
4. Run `npm install` and `npm start`.
5. Verify the homepage, `/kct`, `/recruitment`, `/cc-admin-panel`, admin login, and KCT/recruitment writes.
6. If you need to create an admin, run `npm run create-admin` while `.env` points to Atlas.

## 4. Deploy to Vercel
1. Push this project folder to a private GitHub repository. Do not commit `.env`, database dumps, or credentials.
2. In Vercel, choose Add New > Project and import that GitHub repository.
3. Set the project Root Directory to the folder containing this `package.json` (the project root after extracting this ZIP is `gct_final_work`).
4. Add these Environment Variables for **Production**, **Preview**, and **Development** as needed:
   - `MONGODB_URI` = your Atlas connection string
   - `MONGODB_DB_NAME` = `campus_connect_gcoea`
   - `SESSION_SECRET` = a long random secret
   - `NODE_ENV` = `production`
5. Deploy. Vercel detects the Express app from `index.js`. The `public/` folder is served by Vercel's CDN; `express.static()` is retained for local development.
6. Test the Vercel URL, admin login/session persistence, recruitment submissions, CSV export, KCT point updates, match scheduling, and winner updates.

## Security reminders
- Never paste `MONGODB_URI`, database passwords, or `SESSION_SECRET` into chat, source files, screenshots, or Git.
- If a credential is accidentally committed or shared, rotate it in Atlas immediately.
- Keep `.env` out of Git; `.gitignore` already excludes it.
- A Vercel deployment does not migrate local data automatically. Complete the Atlas data migration first if you need existing admins, KCT scores/matches, or recruitment applications.

## Local commands
- `npm install`
- `npm start`
- `npm run create-admin`
