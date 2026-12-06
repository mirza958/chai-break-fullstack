# Chai Break ☕ — full-stack edition

CS4032 Web Programming, Semester Project (built on our Assignment 3)

**Group:** G23
**Topic:** 44, Pomodoro and to-do

| Name | Roll No |
|---|---|
| Irum Fatima | 24I-2105 |
| Tooba | 24I-2078 |
| Asma | 24I-2109 |

## What is it

Chai Break is a pomodoro timer with a to-do list. You pick a "focus room" (a mood with its own timer lengths), pick a task, and work in 25 minute blocks with chai breaks in between. In this version everything is saved in MongoDB: your tasks, every finished pomodoro, your reviews and saved rooms. There are three roles: **users** focus and manage their own tasks, **curators** create their own focus rooms, and **admins** approve rooms and manage users.

## Setup

You need Node.js 20+ and a MongoDB database. Prisma needs MongoDB to run as a **replica set**, so the easiest option is a free **MongoDB Atlas** cluster (a local MongoDB also works if it's started as a replica set).

```bash
npm install                 # also runs "prisma generate"
cp .env.example .env        # then put your real DATABASE_URL and AUTH_SECRET in .env
npx prisma db push          # creates the collections and indexes (see note below)
npx prisma db seed          # test accounts + 20 rooms, tasks, sessions, reviews
npm run dev                 # http://localhost:3000
```

Make an `AUTH_SECRET` with `npx auth secret` (or any long random string).

**Note about migrations:** the brief says `npx prisma migrate dev` and a `prisma/migrations` folder. Prisma Migrate doesn't support MongoDB (it only works with SQL databases), so with MongoDB the command is `npx prisma db push`, and there is no migrations folder to commit. Our schema is in `prisma/schema.prisma`.

**Note about Prisma Studio:** Prisma Studio doesn't support MongoDB yet, so to look at the data (and see that passwords are hashed) we use **MongoDB Compass** or the Atlas "Browse Collections" page.

**Note about versions:** Prisma 7 doesn't support MongoDB yet, so we use Prisma 6.19, the latest version that does.

## Test logins

| Role | Email | Password |
|---|---|---|
| Admin | admin@test.com | Admin@123 |
| Curator | curator@test.com | Curator@123 |
| User | user@test.com | User@123 |
| User (second one, for the ownership test) | sara@test.com | User@123 |

## Roles

| Role | Can do |
|---|---|
| USER | Use the timer, save finished pomodoros, add/edit/delete **their own** tasks, see **their own** history, save rooms, review rooms |
| CURATOR | Everything a user can, plus create rooms and edit/delete **only the rooms they created**. Their new rooms (and edits) wait for admin approval |
| ADMIN | Everything, plus approve/reject/edit/delete **any** room and change users' roles |

Everyone who registers is a USER. Only an admin can make someone a CURATOR or ADMIN.

## Pages

| Route | Access | What it shows |
|---|---|---|
| `/` | Public | Home, live room and pomodoro counts, featured rooms |
| `/rooms` | Public | All approved rooms with search, category filter and sort |
| `/rooms/[slug]` | Public | One room: details, reviews. Logged in: save it, review it |
| `/about` | Public | About the pomodoro technique and our team |
| `/login`, `/register` | Logged out only | Logged-in users are sent to their dashboard |
| `/dashboard` | Logged in | My stats and recent pomodoros |
| `/dashboard/focus` | Logged in | The timer. A finished pomodoro is saved to the database |
| `/dashboard/tasks` | Logged in | Add tasks (Server Action), tick, delete, search |
| `/dashboard/tasks/[id]` | Logged in, owner only | Edit one task. Someone else's id gives a 404 |
| `/dashboard/history` | Logged in | All my finished pomodoros and a weekly chart |
| `/dashboard/saved` | Logged in | Rooms I saved (many-to-many) |
| `/curator` | CURATOR or ADMIN | Rooms I created, their status and stats |
| `/curator/rooms/new` | CURATOR or ADMIN | Create a room |
| `/curator/rooms/[id]/edit` | Room's curator or ADMIN | Edit a room. Another curator's room gives a 404 |
| `/admin` | ADMIN | Site stats and rooms waiting for approval |
| `/admin/rooms` | ADMIN | Every room, filter by status, approve/reject/delete |
| `/admin/users` | ADMIN | All users (no password hashes), change roles |
| `/forbidden` | Anyone | 403 page for logged-in users with the wrong role |

## API endpoints

All errors look the same: `{ "error": "message" }` (validation errors also have `details` per field). The Postman collection is in `docs/chai-break.postman_collection.json`.

| Method | Path | Login | Role | Body | Success response |
|---|---|---|---|---|---|
| GET | `/api/rooms?q=&category=&page=&limit=` | No | — | — | 200 `{ rooms, page, limit, total, totalPages }` |
| POST | `/api/rooms` | Yes | CURATOR, ADMIN | room fields (name, emoji, tagline, description, category, focusMinutes, breakMinutes, longBreakMinutes, intensity, sounds[], bestFor[], image) | 201 `{ room }` |
| GET | `/api/rooms/[id]` | No | — (pending rooms: owner/admin) | — | 200 `{ room }` |
| PATCH | `/api/rooms/[id]` | Yes | room's CURATOR, ADMIN (only admin may send `status`) | any room fields, `status` | 200 `{ room }` |
| DELETE | `/api/rooms/[id]` | Yes | room's CURATOR, ADMIN | — | 200 `{ message }` |
| GET | `/api/tasks?done=` | Yes | any (own tasks only) | — | 200 `{ tasks }` |
| POST | `/api/tasks` | Yes | any | `{ title, tag, priority, estimatedPomodoros, dueDate? }` | 201 `{ task }` |
| GET | `/api/tasks/[id]` | Yes | owner | — | 200 `{ task }` |
| PATCH | `/api/tasks/[id]` | Yes | owner | any task fields, `done` | 200 `{ task }` |
| DELETE | `/api/tasks/[id]` | Yes | owner | — | 200 `{ message }` |
| GET | `/api/sessions` | Yes | any (own sessions only) | — | 200 `{ sessions }` |
| POST | `/api/sessions` | Yes | any | `{ roomSlug, taskId? }` | 201 `{ session }` |
| GET | `/api/admin/users` | Yes | ADMIN | — | 200 `{ users }` (no passwordHash) |
| PATCH | `/api/admin/users/[id]` | Yes | ADMIN | `{ role }` | 200 `{ user }` |

Status codes: 200/201 success, 400 invalid input or bad JSON, 401 not logged in, 403 logged in but not allowed (wrong role, or someone else's task), 404 not found, 500 server error (the real error is only logged on the server).

## How security works

1. **`proxy.ts`** runs first: logged-out users on `/dashboard`, `/curator` or `/admin` go to `/login?callbackUrl=...`; logged-in users on `/login` go to their dashboard; wrong role goes to `/forbidden`.
2. **Every page, Server Action and API route checks again** with the helpers in `lib/authz.ts` (`requireUser`, `requireRole`, `actionUser`, `apiUser`). Hiding a button is not security.
3. **Ownership:** tasks are always loaded with `where: { id, userId }`, so changing the id in the URL can't show someone else's task.
4. **Passwords** are hashed with bcrypt. API responses use Prisma `select`, so `passwordHash` is never sent.
5. **All input is validated with zod** (`lib/validation.ts`), both in forms and in the API.
6. **Secrets** live in `.env`, which is in `.gitignore`. `.env.example` has placeholders.

## Project structure

```
app/                 pages, layouts, loading.tsx / error.tsx
app/api/             Route Handlers (the API)
app/actions/         Server Actions ('use server'): auth, tasks, rooms, admin
auth.ts              Auth.js with the Credentials provider (bcrypt check)
auth.config.ts       session callbacks (id + role in the session), shared with the proxy
proxy.ts             the proxy (middleware) with its matcher
lib/prisma.ts        the ONE shared Prisma Client
lib/authz.ts         server-side session/role checks + JSON error helpers
lib/validation.ts    zod schemas
prisma/schema.prisma 5 models: User, Room, Task, FocusSession, Review
prisma/seed.ts       test accounts and starting data
docs/erd.png         ERD
docs/chai-break.postman_collection.json   API collection
```

## Who did what

| Member | Part | Main files |
|---|---|---|
| Irum Fatima | Login, register, logout, the proxy and route protection, layout and navbar, 403 and error pages | `auth.ts`, `auth.config.ts`, `proxy.ts`, `app/actions/auth.ts`, `lib/authz.ts`, `components/AuthForm.tsx`, `components/Navbar.tsx`, `app/login`, `app/register`, `app/forbidden`, `app/error.tsx` |
| Tooba | Database schema and seed, rooms API, rooms pages, reviews and saved rooms, the curator role | `prisma/schema.prisma`, `prisma/seed.ts`, `lib/prisma.ts`, `app/api/rooms/*`, `app/actions/rooms.ts`, `app/rooms/*`, `app/curator/*`, `components/RoomForm.tsx`, `components/ReviewForm.tsx` |
| Asma | Tasks and focus sessions (Server Actions + API), the dashboard, saving pomodoros from the timer, the admin area | `app/actions/tasks.ts`, `app/actions/admin.ts`, `app/api/tasks/*`, `app/api/sessions/*`, `app/api/admin/*`, `app/dashboard/*`, `app/admin/*`, `components/FocusProvider.tsx`, `components/TaskForm.tsx` |

## Bonus

- **Third role (CURATOR)** with its own pages (`/curator`) and permissions: curators can only edit/delete their own rooms, and their rooms need admin approval.

## Links

- GitHub: https://github.com/mirza958/chai-break-fullstack
- Live (Vercel): https://chai-break-fullstack.vercel.app
- Video: https://drive.google.com/drive/folders/1_crbOgge_Ak4pyrKW4biXwISaIw6RQOb?usp=sharing

## AI tools used

We used Claude while building this project. It helped us plan the database schema and the auth setup, write parts of the API routes and Server Actions, write the seed data and this README, and find bugs (for example a missing `trustHost` setting that broke login with `npm start`). We all went through the code we're presenting and can explain it.
