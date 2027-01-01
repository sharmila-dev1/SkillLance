# SkillLance

A full-stack freelancer marketplace built with the MERN stack. Clients post projects and hire freelancers. Freelancers build profiles, send proposals and track their work, and both sides follow each project from hiring to a completed, reviewed contract.

> **Portfolio project.** No real payments are processed, no email is sent, and demo data is clearly labelled. See [Known limitations](#known-limitations).

**Live demo:** https://skill-lance-six.vercel.app/

## Table of contents

- [Features](#features)
- [Tech stack](#tech-stack)
- [Architecture highlights](#architecture-highlights)
- [Folder structure](#folder-structure)
- [Getting started](#getting-started)
- [Environment variables](#environment-variables)
- [API documentation](#api-documentation)
- [Testing](#testing)
- [Deployment](#deployment)
- [Screenshots](#screenshots)
- [Known limitations](#known-limitations)
- [License](#license)

## Features

**Clients**

- Register, log in, edit a profile
- Post, edit and delete projects (while still open)
- Review proposals with freelancer ratings and skills
- Accept one proposal (hires the freelancer) or decline others
- Follow contracts: approve delivered work, request revisions, or cancel
- Review the freelancer after completion
- Dashboard with project, proposal and contract statistics

**Freelancers**

- Register, log in, edit a profile with skills, rate and experience level
- Manage a portfolio (up to 10 projects)
- Search and filter open projects by keyword, category, budget, skills and experience
- Send proposals with a cover letter, price and delivery time, and edit or withdraw them
- Deliver work and track active and completed contracts
- Dashboard with proposal stats, rating and an earnings overview from recorded budgets

**Platform**

- Role-based access control enforced on the server
- Public freelancer directory and profiles with reviews and a star breakdown
- Server-side search, filtering, sorting and pagination
- Filters stored in the URL (shareable links, working back button)
- Responsive layout, loading, empty and error states, keyboard and screen reader support

## Tech stack

| Layer             | Technology                                                                                                                          |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| Frontend          | React 19, Vite, React Router, Bootstrap 5, custom CSS, Axios, Chart.js (react-chartjs-2), React Icons, react-hot-toast              |
| Backend           | Node.js, Express 4, REST API                                                                                                        |
| Database          | MongoDB Atlas, Mongoose                                                                                                             |
| Auth and security | JWT in HTTP-only cookies, bcrypt (bcryptjs), helmet, CORS allow-list, express-rate-limit, express-validator, express-mongo-sanitize |
| Testing           | Jest, Supertest, mongodb-memory-server (replica set)                                                                                |
| Tooling           | Git and GitHub, Postman, Vercel (frontend), Render (backend)                                                                        |

## Architecture highlights

- **Layered backend:** routes → validators → controllers → services → models. Business rules live in services, not controllers.
- **Hiring is a transaction.** Accepting a proposal marks it accepted, rejects the other pending ones, creates the contract and starts the project, all or nothing.
- **Database-level guarantees.** A partial unique index prevents duplicate active proposals, and a unique index on `contracts.project` prevents hiring two people for one project, even under concurrent requests.
- **Conditional updates** (`status: "pending"` inside the write) stop two simultaneous requests from overwriting each other.
- **Mass assignment protection.** Every write copies fields from an explicit whitelist. Owners, statuses and ratings never come from the request body.
- **Ratings are recalculated** from the review records in the same transaction that creates a review, so they cannot drift.
- **Earnings count fixed-price contracts only.** An hourly contract stores a rate, which is not a total, so it is counted separately.
- **Public responses use field whitelists,** so emails and password hashes never leak.
- **Cookies, not localStorage:** the JWT is HTTP-only. An origin check adds CSRF defence on top of CORS.

## Folder structure

```
SkillLance/
├── client/
│   ├── public/
│   └── src/
│       ├── components/    common, forms, cards, layout, home, browse,
│       │                  proposals, contracts, reviews, dashboard
│       ├── context/       AuthProvider
│       ├── hooks/         useAuth, useFetch, useListParams
│       ├── layouts/       PublicLayout
│       ├── pages/         public, client, freelancer, shared pages
│       ├── routes/        ProtectedRoute, GuestRoute
│       ├── services/      all Axios API calls
│       ├── utils/         constants, formatting, validators
│       ├── App.jsx
│       └── main.jsx
├── server/
│   ├── config/            env and database connection
│   ├── controllers/
│   ├── middleware/        auth, validation, rate limits, errors
│   ├── models/            User, Project, Proposal, Contract, Review
│   ├── routes/
│   ├── scripts/           seed.js (sample data)
│   ├── services/          hiring, contracts, reviews, dashboards, search
│   ├── tests/             Jest and Supertest suites
│   ├── utils/
│   ├── validators/
│   ├── app.js
│   └── server.js
├── docs/screenshots/
├── TESTING.md
├── LICENSE
└── README.md
```

## Getting started

### Prerequisites

- Node.js 20.19+ or 22.12+ (`node -v`)
- npm, and Git
- A free [MongoDB Atlas](https://www.mongodb.com/atlas) account

### 1. Clone and install

```bash
# git clone https://github.com/shar/skil.git
cd SkillLance

cd server && npm install
cd ../client && npm install
```

### 2. Set up MongoDB Atlas

1. Create a free **M0** cluster in the region closest to you.
2. **Database Access:** add a user with a password made of letters and digits. Role: read and write to any database.
3. **Network Access:** add your current IP address.
4. **Database, Connect, Drivers:** copy the connection string. Replace `<password>` and add the database name `<username>` before the `?`:

```
mongodb+srv://USER:PASSWORD@cluster0.xxxxx.mongodb.net/freelancehub?retryWrites=true&w=majority
```

### 3. Configure environment variables

```bash
cp server/.env
cp client/.env.example client/.env
```

### 4. Run

Use two terminals.

```bash
# Terminal 1: API on http://localhost:5000
cd server
npm run dev

# Terminal 2: React app on http://localhost:5173
cd client
npm run dev
```

The API prints `Database indexes ready` when it is up. Check `http://localhost:5000/api/health`.

### 5. Optional: load sample data

```bash
cd server
npm run seed          # creates sample clients, freelancers and projects
npm run seed:clear    # removes only the sample data
```

Sample accounts use the `@seed.skilllance.example` domain and have unusable passwords, so you cannot log in as them. Register your own accounts to try the full workflow. The seed script refuses to run when `NODE_ENV=production`.

## Environment variables

**`server/.env`**

| Variable           | Required | Description                                                          |
| ------------------ | -------- | -------------------------------------------------------------------- |
| `NODE_ENV`         | no       | `development` (default) or `production`                              |
| `PORT`             | no       | API port, default `5000`                                             |
| `MONGODB_URI`      | yes      | Atlas connection string                                              |
| `JWT_SECRET`       | yes      | At least 32 random characters. The server refuses to start otherwise |
| `JWT_EXPIRES_DAYS` | no       | Session length in days, default `7`                                  |
| `CLIENT_URL`       | yes      | Allowed frontend origin(s), comma-separated, no trailing slash       |

**`client/.env`**

| Variable       | Required | Description                                                                          |
| -------------- | -------- | ------------------------------------------------------------------------------------ |
| `VITE_API_URL` | yes      | Backend base URL including `/api`. Visible in the browser, so never put secrets here |

## API documentation

Base URL: `http://localhost:5000/api`. Authentication is a cookie set by login or register, so browsers and Postman send it automatically.

**Response format**

```json
{ "success": true, "message": "optional", "data": {}, "pagination": {} }
```

```json
{
  "success": false,
  "message": "Readable message",
  "errors": [{ "field": "email", "message": "..." }]
}
```

**Status codes**

| Code | Meaning                                                                |
| ---- | ---------------------------------------------------------------------- |
| 400  | Invalid input, malformed id or bad query string                        |
| 401  | Not logged in                                                          |
| 403  | Wrong role, someone else's resource, or untrusted origin               |
| 404  | Not found                                                              |
| 409  | Conflict with the current state (duplicate, not open, already decided) |
| 413  | Request body too large                                                 |
| 429  | Too many requests                                                      |

### Auth

| Method | Path             | Access    | Purpose                                                 |
| ------ | ---------------- | --------- | ------------------------------------------------------- |
| POST   | `/auth/register` | public    | Create an account (`name`, `email`, `password`, `role`) |
| POST   | `/auth/login`    | public    | Log in                                                  |
| POST   | `/auth/logout`   | public    | Clear the session cookie                                |
| GET    | `/auth/me`       | logged in | Current user                                            |

### Users

| Method | Path                     | Access    | Purpose                                                                                                                                              |
| ------ | ------------------------ | --------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| GET    | `/users/freelancers`     | public    | Directory. Query: `search`, `skills`, `experienceLevel`, `minRate`, `maxRate`, `sort` (`rating`, `newest`, `rate_low`, `rate_high`), `page`, `limit` |
| GET    | `/users/freelancers/:id` | public    | Public profile with portfolio                                                                                                                        |
| GET    | `/users/me`              | logged in | Your full profile                                                                                                                                    |
| PUT    | `/users/me`              | logged in | Update your profile (role-specific whitelist)                                                                                                        |
| PUT    | `/users/me/password`     | logged in | Change password (needs the current one)                                                                                                              |

### Projects

| Method | Path                           | Access | Purpose                                                                                                                                                                                                                |
| ------ | ------------------------------ | ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| GET    | `/projects`                    | public | Open projects. Query: `search`, `category`, `experienceLevel`, `budgetType`, `minBudget`, `maxBudget`, `skills` (comma-separated), `sort` (`newest`, `oldest`, `budget_high`, `budget_low`), `page`, `limit` (1 to 50) |
| GET    | `/projects/:id`                | public | Project details                                                                                                                                                                                                        |
| POST   | `/projects`                    | client | Create                                                                                                                                                                                                                 |
| PUT    | `/projects/:id`                | owner  | Edit (open projects only)                                                                                                                                                                                              |
| DELETE | `/projects/:id`                | owner  | Delete (open only; removes its proposals)                                                                                                                                                                              |
| GET    | `/projects/client/my-projects` | client | Your projects. Query: `status`, `page`, `limit`                                                                                                                                                                        |

### Proposals

| Method | Path                            | Access                 | Purpose                                                                                         |
| ------ | ------------------------------- | ---------------------- | ----------------------------------------------------------------------------------------------- |
| POST   | `/proposals`                    | freelancer             | Submit (`project`, `coverLetter`, `proposedBudget`, `estimatedDuration`)                        |
| GET    | `/proposals/my-proposals`       | freelancer             | Your proposals. Query: `status`, `project`, `page`, `limit`                                     |
| PUT    | `/proposals/:id`                | freelancer (owner)     | Edit a pending proposal                                                                         |
| PATCH  | `/proposals/:id/withdraw`       | freelancer (owner)     | Withdraw a pending proposal                                                                     |
| GET    | `/proposals/project/:projectId` | client (project owner) | Proposals on a project                                                                          |
| PATCH  | `/proposals/:id/status`         | client (project owner) | `{"status": "accepted" \| "rejected"}`. Accepting hires the freelancer and creates the contract |

### Contracts

| Method | Path                      | Access               | Purpose                                          |
| ------ | ------------------------- | -------------------- | ------------------------------------------------ |
| GET    | `/contracts/my-contracts` | client or freelancer | Your contracts. Query: `status`, `page`, `limit` |
| GET    | `/contracts/:id`          | the two parties      | Details, accepted proposal and review            |
| PATCH  | `/contracts/:id/status`   | the two parties      | Move the workflow forward (rules below)          |

| New status          | Who                  | Allowed from |
| ------------------- | -------------------- | ------------ |
| `delivered`         | freelancer           | `active`     |
| `completed`         | client               | `delivered`  |
| `active` (revision) | client               | `delivered`  |
| `cancelled`         | client or freelancer | `active`     |

Completing or cancelling a contract also completes or cancels its project.

### Reviews

| Method | Path                                | Access | Purpose                                                                          |
| ------ | ----------------------------------- | ------ | -------------------------------------------------------------------------------- |
| POST   | `/reviews`                          | client | `{contract, rating (1-5), comment?}`. Completed contracts only, once per project |
| GET    | `/reviews/freelancer/:freelancerId` | public | Reviews, average and star breakdown                                              |
| GET    | `/reviews/given`                    | client | Reviews you wrote                                                                |
| GET    | `/reviews/awaiting-review`          | client | Completed contracts you haven't reviewed                                         |

### Dashboards and other

| Method | Path                    | Access     | Purpose                                            |
| ------ | ----------------------- | ---------- | -------------------------------------------------- |
| GET    | `/dashboard/client`     | client     | Stats, status breakdowns, recent activity          |
| GET    | `/dashboard/freelancer` | freelancer | Stats, earnings, monthly earnings, recent activity |
| GET    | `/stats`                | public     | Platform counts for the homepage                   |
| GET    | `/health`               | public     | Health check                                       |

## Testing

```bash
cd server
npm test
```

Nine suites test the critical business rules against an in-memory MongoDB replica set, so the real database is never touched. They cover duplicate proposals (including races), hiring and rollback, the completion workflow, review rules and rating recalculation, authorization, mass assignment and injection attempts.

The full manual checklist (UI workflows, responsive layout and Postman checks) is in [TESTING.md](TESTING.md).

## Deployment

Frontend on Vercel, backend on Render, database on MongoDB Atlas.

**Why the frontend proxies the API:** the browser would otherwise treat the login cookie as a third-party cookie, which Safari and many Chrome settings block. `client/vercel.json` forwards `/api/*` to the backend, so the browser
only talks to one domain and the HTTP-only cookie stays first-party.

1. **Atlas:** use a separate database (`freelancehub_prod`) and allow network access from `0.0.0.0/0` (Render's free tier has no fixed IP). The password protects the database.
2. **Backend (Render Web Service):** root directory `server`, build `npm install`, start `npm start`, health check `/api/health`. Environment variables: `NODE_VERSION=22`, `NODE_ENV=production`, `MONGODB_URI`, a new `JWT_SECRET`, and `CLIENT_URL` set to the exact Vercel URL.
3. **Frontend (Vercel):** root directory `client`, framework Vite, environment variable `VITE_API_URL=/api`. Set the Render address in `client/vercel.json`.
4. **After changing `VITE_API_URL`,** redeploy the frontend, because Vite reads it at build time.
5. **Optional demo data:** run `npm run seed` locally with `MONGODB_URI`pointing at the production database.

The free Render tier sleeps when idle, so the first request after a quiet period can take up to a minute.

## Screenshots

| ![Homepage](screenshots/home.png) | ![Browse projects](screenshots/projects.png) |
| ![Project details](screenshots/project-details.png) | ![Client dashboard](screenshots/client-dashboard.png) | ![Freelancer dashboard](screenshots/freelancer-dashboard.png) |

## Known limitations

- **No real payments.** Budgets and earnings are recorded for tracking only.
- **Hourly contracts are excluded from earnings totals,** because an hourly budget is a rate, not a total. Budget sorting compares raw numbers, so use the budget type filter to compare fairly.
- **No email.** There is no email verification, password reset or notification mail, and the contact form sends nothing (it opens your own email app).
- **No file uploads.** Profile images and portfolio entries are links.
- **Reviews cannot be edited or deleted,** to prevent rating manipulation.
- **Sessions are not revoked on password change.** An existing session cookie stays valid until it expires.
- **No admin role or moderation tools.**
- **No in-app messaging.** Clients and freelancers cannot chat on the platform.
- **Registration reveals whether an email is already registered.**
- **Rate limiting is in memory.** Counters reset when the server restarts and aren't shared between instances.
- **Monthly earnings use UTC months.**
- **Navigation uses a user menu and dashboard cards** rather than a persistent sidebar, and earnings appear on the freelancer dashboard rather than a separate page.
- **Demo content is sample data.** Seeded profiles, their ratings and the homepage testimonials are not real.
- **No automated frontend tests.** The UI is covered by the manual checklist.
- **Free hosting tiers** can be slow on the first request after idle time.

## 📬 Contact

**Sharmila P**
📧 sharmilapalani38@gmail.com
🔗 [Linledln] (https://linkedin.com/in/sharmila-p-b82854378) | [GitHub] (https://github.com/sharmila-dev1)
