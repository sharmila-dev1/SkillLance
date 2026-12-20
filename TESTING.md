# SkillLance testing guide

Two layers: **automated** backend tests for the business rules, and a **manual checklist** for the full user experience.

## 1. Automated tests

```bash
cd server
npm test
```

| Suite     | Covers                                                          |
| --------- | --------------------------------------------------------------- |
| auth      | registration, hashing, cookies, login, logout, injection        |
| projects  | create, edit, delete, ownership, search, filters, pagination    |
| proposals | submit, duplicate prevention (including a race), edit, withdraw |
| hiring    | accept (all-or-nothing), reject competitors, rollback, race     |
| contracts | completion workflow, who may do what, privacy                   |
| reviews   | who may review, one per project, rating recalculation           |
| users     | profile, mass assignment, password change                       |
| dashboard | real counts, fixed vs hourly earnings                           |
| security  | route protection, origin check, headers, oversized input        |

## 2. Manual test setup

1. `cd server && npm run seed` (sample data: clearly labelled `[Sample ...]`).
2. Start the backend (`npm run dev` in `server/`) and the frontend (`npm run dev` in `client/`).
3. Register these accounts through the UI (password for all: `Passw0rd1`). Use a normal window for one and private windows for the others, so the sessions don't overwrite each other.

| Name         | Role       |
| ------------ | ---------- |
| Client A     | client     |
| Client B     | client     |
| Freelancer 1 | freelancer |
| Freelancer 2 | freelancer |
| Freelancer 3 | freelancer |

Sample accounts cannot be logged into. Use your own for every step below.

## 3. Manual checklist

### 3.1 Client registration and login

- Register at `/register` as a client. Expected: redirected to the client dashboard, avatar shown in the navbar.
- Refresh the page. Expected: still logged in.
- Log out, then log in again. Expected: back on the dashboard.
- DevTools, Application tab: the `token` cookie is **HttpOnly**, and Local Storage is empty.

### 3.2 Freelancer registration and login

- Register as a freelancer. Expected: redirected to the freelancer dashboard.
- Log out and log in again. Expected: works.
- Register the same email again. Expected: red banner "An account with this email already exists".

### 3.3 Invalid login attempts

- Wrong password. Expected: "Invalid email or password".
- Unknown email. Expected: the **same** message.
- Empty form. Expected: field errors, no request sent.
- 21 wrong attempts within 15 minutes. Expected: "Too many attempts" (429).

### 3.4 Unauthorized route access

- Logged out, open `/client/dashboard`. Expected: sent to `/login`, and back after login.
- As a freelancer, open `/client/projects`. Expected: redirected to the freelancer dashboard.
- As a client, open `/freelancer/proposals`. Expected: redirected to the client dashboard.
- Logged in, open `/login`. Expected: redirected to your dashboard.
- Open `/some/random/path`. Expected: the 404 page.

### 3.5 Project creation (Client A)

- Submit an empty form. Expected: every field shows an error.
- Maximum budget below minimum. Expected: error on the maximum.
- Post a valid project with 3 skills. Expected: appears in **My projects** and on `/projects`.
- Edit it, change the title. Expected: saved.
- Delete a second test project. Expected: confirmation dialog, then gone.

### 3.6 Searching and filtering

- Search `figma` on `/projects`. Expected: matching results, URL has `?search=figma`.
- Filter by category, experience, budget range, budget type and skills. Expected: results narrow, filters combine.
- Minimum budget above maximum. Expected: inline error, no request.
- Change the sort order. Expected: results reorder.
- Go to page 2, then press the browser Back button. Expected: back to page 1.
- Copy the filtered URL into a private window. Expected: same results.
- Click **Clear all**. Expected: all filters reset.
- Search `zzzzzz`. Expected: "No projects match your search".

### 3.7 Proposal submission (Freelancer 1)

- Open Client A's project. Expected: the proposal form is shown.
- Submit with a short cover letter or a zero price. Expected: inline errors.
- Submit a valid proposal. Expected: panel shows **Your proposal** with a Pending badge.
- Edit it. Expected: change saved. Withdraw it. Expected: confirmation, then the form returns.
- Submit again. Expected: allowed after a withdrawal.

### 3.8 Duplicate proposal prevention

- Open the same project in two tabs while you have no active proposal. Submit in tab 1, then tab 2. Expected: tab 2 shows "already submitted".
- After a client declines your proposal, try to apply again. Expected: refused.

### 3.9 Proposal acceptance (Client A)

- Have Freelancers 1, 2 and 3 each apply to one project.
- Open **My projects**, then **View proposals**. Expected: three proposals, no emails visible.
- Decline Freelancer 3. Expected: its badge turns Rejected.
- Accept Freelancer 1. Expected: redirected to the contract page.
- Back on the proposals list. Expected: Freelancer 1 Accepted, Freelancer 2 Rejected, no buttons left.
- Open the proposals page of the same project in two tabs before accepting, accept in one, then try again in the other. Expected: the second shows the server's error.

### 3.10 Contract creation

- Contract page shows status Active, the agreed budget equal to the accepted proposal, and the "tracking only" note.
- The project page shows **In progress** and no longer accepts proposals.
- Freelancer 1 sees the contract under **Active projects**. Freelancer 2 does not.
- Freelancer 2 opens the contract URL. Expected: "You are not part of this contract".

### 3.11 Project completion

- As Freelancer 1, **Mark as delivered**. Expected: status Delivered, buttons disappear.
- As Client A, **Request revision**. Expected: back to Active.
- Deliver again, then **Approve and complete** as Client A. Expected: Completed, completion date shown, project Completed.
- Both users see it under **Completed projects**.
- Hire someone on another project and cancel it. Expected: contract and project Cancelled.

### 3.12 Review submission

- As Client A, **Reviews and ratings** lists the completed project under "Waiting for your review".
- Submit without stars. Expected: error. Use the arrow keys on the stars. Expected: rating changes.
- Submit 4 stars with a comment. Expected: review displayed, form gone.
- Freelancer 1's rating page and public profile show the review and an updated average.
- Open the contract in two tabs and review in both. Expected: the second shows "already reviewed".

### 3.13 Unauthorized project updates

- As Client B, open `/client/projects/<Client A's project id>/edit`. Expected: "You can't edit this project".
- As Client B, open `/client/projects/<id>/proposals`. Expected: error "only view proposals on your own projects".
- Edit page of an in-progress project. Expected: "can't be edited".
- (Postman) `PUT /api/projects/<id>` as Client B. Expected: 403.

### 3.14 Profile and account

- Edit profile, change your name. Expected: the navbar updates immediately.
- Add skills (Enter and comma), a rate and a portfolio item. Expected: visible on the public profile.
- Profile image `javascript:alert(1)`. Expected: rejected.
- Change password with a wrong current password. Expected: error. With a valid one: works, and the old password no longer logs in.

### 3.15 Static pages and error handling

- **About** and **Contact** open from the navbar and footer.
- Contact form: validation errors, then the message that nothing was sent, plus a working email link.
- Each page has its own browser tab title.
- Press Tab on a fresh page load. Expected: a "Skip to main content" link appears first.
- Stop the backend. Expected: lists show "Can't reach the server" with a Try again button, and the app doesn't crash.

### 3.16 Responsive layout

Open DevTools (F12), then device mode (Ctrl+Shift+M). Test widths **320, 375, 768, 1024 and 1440**.

- No horizontal scrolling at any width. Console check: `document.documentElement.scrollWidth > document.documentElement.clientWidth` must be `false`.
- Navbar collapses to a hamburger below 992px. Opening and closing works, and the menu closes after a click.
- Filter panel hides behind a **Filters** button below 992px.
- Cards stack to one column on phones. Stat cards show two per row.
- Dialogs, forms and charts fit the screen. The user menu scrolls on short screens.
- Zoom the browser to 200%. Expected: still usable.
- Run a Lighthouse accessibility audit (DevTools, Lighthouse tab) on the homepage, `/projects`, a dashboard and the register page. Target: 90 or higher.

## 4. Testing the API with Postman

Postman is best for the checks the UI can't produce: wrong roles, other people's resources and malformed input.

**Setup**

1. Create an environment variable `baseUrl` = `http://localhost:5000/api`.
2. Log in with `POST {{baseUrl}}/auth/login` and a JSON body `{"email": "...", "password": "..."}`. Postman stores the cookie.
3. Postman keeps **one cookie jar for localhost**: whoever logged in last is the current user. Log in again before switching roles.
4. If you get `403 Request origin not allowed`, remove any `Origin` header you added.

**Every protected endpoint should give:**

| Situation                                                                      | Status |
| ------------------------------------------------------------------------------ | ------ |
| No cookie                                                                      | 401    |
| Wrong role                                                                     | 403    |
| Someone else's resource                                                        | 403    |
| Malformed id (`abc`)                                                           | 400    |
| Well-formed but unknown id                                                     | 404    |
| Invalid body or query                                                          | 400    |
| Not allowed in the current state (for example, editing an in-progress project) | 409    |

**Endpoints**

| Area      | Method and path                                                                                         | Who                        |
| --------- | ------------------------------------------------------------------------------------------------------- | -------------------------- |
| Auth      | `POST /auth/register`, `POST /auth/login`, `POST /auth/logout`, `GET /auth/me`                          | public, `/me` needs login  |
| Users     | `GET /users/freelancers`, `GET /users/freelancers/:id`                                                  | public                     |
|           | `GET /users/me`, `PUT /users/me`, `PUT /users/me/password`                                              | any logged-in user         |
| Projects  | `GET /projects`, `GET /projects/:id`                                                                    | public                     |
|           | `POST /projects`, `PUT /projects/:id`, `DELETE /projects/:id`, `GET /projects/client/my-projects`       | client (owner)             |
| Proposals | `POST /proposals`, `GET /proposals/my-proposals`, `PUT /proposals/:id`, `PATCH /proposals/:id/withdraw` | freelancer (owner)         |
|           | `GET /proposals/project/:projectId`, `PATCH /proposals/:id/status`                                      | client (project owner)     |
| Contracts | `GET /contracts/my-contracts`, `GET /contracts/:id`, `PATCH /contracts/:id/status`                      | the contract's two parties |
| Reviews   | `GET /reviews/freelancer/:freelancerId`                                                                 | public                     |
|           | `POST /reviews`, `GET /reviews/given`, `GET /reviews/awaiting-review`                                   | client                     |
| Dashboard | `GET /dashboard/client`, `GET /dashboard/freelancer`                                                    | matching role              |
| Other     | `GET /stats`, `GET /health`                                                                             | public                     |

**Security spot checks**

- Send `"status":"completed"` or `"client":"<other id>"` when creating a project. Expected: ignored.
- Log in with `{"email": {"$gt": ""}, "password": "x"}`. Expected: 400.
- Search with `?search=.*`. Expected: 200 and zero results, no error.
- Look at every response body. Expected: no `passwordHash`, and no other user's email.
