# NeoVaccineMate

[Live site](https://neovaccinemate.vercel.app) · [Interactive demo](https://neovaccinemate.vercel.app/demo/) · [Account](https://neovaccinemate.vercel.app/account/)

The public demo reads fictional samples. Schedule fictional visits, mark them complete and export a calendar event. The daily job flags due visits in the app. Email reminders are off.

A vaccination tracker for families managing records for multiple children. Parents can keep each child's vaccination history and documents together. Administrators manage the vaccine list and export reports.

## Run locally

Use Node.js 20 and a local development database. Copy `server/.env.example` to `server/.env`, set a unique JWT secret and configure test email credentials for OTP delivery.

1. In [server](./server), run `npm ci` followed by `npm start`.
2. In a second terminal, open [client](./client) and run `npm ci` followed by `npm start`.
3. Use fictional profiles for testing. Review the seed script before using it on a disposable database.

This is a student prototype. Vaccine schedules are illustrative and require professional review.

## How a family uses it

1. A parent verifies their email with a one-time code and signs in.
2. They add a separate profile for each child.
3. After an appointment, they select the child, record the vaccination and attach proof.
4. At the next visit, they can review that child's history without searching through unrelated documents.

## Application design

| Component | Responsibility |
| --- | --- |
| React and Tailwind CSS | Parent dashboard, child profiles and admin screens |
| Node.js and Express | Account verification, login and record management |
| MongoDB | User accounts, child profiles and vaccine data |
| Nodemailer | Email verification and password reset codes |

## Design decision

A parent account can manage multiple children, so each vaccination record belongs to a specific child. This keeps siblings' histories separate while allowing a parent to use one login.

[More projects by Naynish Soni](https://github.com/naynishsoni)

## Vercel deployment

Import the repository root. The React build uses the same origin as the Express API. For the demo, set MONGO_URI to a read-only database containing the `portfolio_samples` collection with `demo-a` and `demo-b` as document IDs. Each document needs a `label` and a `visits` array of month names. For a separate full development instance, use a dedicated writable test database, a new JWT_SECRET and ENABLE_ACCOUNTS=true. Set EMAIL_USER and EMAIL_PASS privately to enable email delivery, then verify OTP delivery before sharing the link.

### Portfolio accounts

The account page uses Neon Auth email codes for registration and sign-in. Use fictional records only. For a separate deployment, replace the origin and auth URL in  `server/member.js` and register the origin with your own Neon Auth instance. Set a unique random `MEMBER_SIGNING_KEY` and a separate `MEMBER_DATABASE_URL` as sensitive server variables. Use a MongoDB user with read/write permissions on the member database only. Set `CRON_SECRET` for the daily Vercel job.
