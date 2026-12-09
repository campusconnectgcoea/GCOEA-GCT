# GCoEAGymkhana Recruitment Admin Authentication

- There is no student signup/login/dashboard and no Super Admin/approval workflow.
- Admin records are created directly in MongoDB through the secure CLI helper (`node create-admin.js`).
- Admin passwords are stored as scrypt hashes. Accounts can be disabled using `active: false`.
- Admin login is intentionally not linked from the public website: `/cc-admin-panel`.
- Add `SESSION_SECRET` to your `.env` file before starting the server.
- Admin accounts can be assigned to one or more organisation names in the `clubCommittee` array.
