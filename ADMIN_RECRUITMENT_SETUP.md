# GCoEAGymkhana Recruitment Admin System

## Admin accounts (no public signup)
Admins are created directly in MongoDB or with the included secure CLI helper:

1. Configure `.env` with `SESSION_SECRET`.
2. Run `node create-admin.js` and provide the name, email, phone, assigned organisation(s), and password.
3. Passwords are hashed before being saved. Admin accounts can be disabled by setting `active: false`.
4. Login route: `/cc-admin-panel` (not linked from public navigation).

Admin schema: `username`, `email`, `phone`, `clubCommittee` (array), `active`, `password` (scrypt hash).

## Admin workflow
- Create/edit dynamic questions, then publish directly (no approval queue).
- Open recruitments appear at `/recruitment`.
- Pause/reopen recruitment from the dashboard.
- View submissions on the dashboard and export a CSV for interviews.
- Admins are limited to assigned organisations.

## Student workflow
- No account, signup, login or student dashboard.
- Public applicants complete the form at `/recruitment`.
- Submission endpoint rechecks recruitment is open before accepting.

## Environment
The existing MongoDB connection remains `campus_connect_gcoea` at localhost by default. The `.env` file is not included in this ZIP. `SESSION_SECRET` must be set.
