# StepByStep

A visual routine planner for autistic individuals: caregivers build picture-based activities and daily
routines, and the individual follows them one step at a time in Focus Mode.

CMP309 Web Programming final project — React + Vite client, Node.js + Express REST API, MongoDB.

- GitHub repository: https://github.com/CemalSafa/stepbystep
- Live app: https://stepbystep-1xqh.onrender.com (free plan: the first visit may take about a minute)

## Running locally

Requirements: Node.js 22.9 or later, Docker.

```bash
git clone https://github.com/CemalSafa/stepbystep.git
cd stepbystep
docker compose up -d            # MongoDB 8 on 127.0.0.1:27018

cd server
npm install
cp .env.example .env            # PowerShell: Copy-Item .env.example .env
                                # then set JWT_SECRET (see below)
npm run dev                     # http://localhost:3000

cd ../client
npm install
npm run dev                     # http://localhost:5173
```

### Server settings (`server/.env`)

| Variable | Meaning |
|---|---|
| `PORT` | API port, default `3000` |
| `CLIENT_ORIGIN` | The only origin CORS allows, default `http://localhost:5173` |
| `MONGODB_URI` | Default `mongodb://127.0.0.1:27018/stepbystep` |
| `JWT_SECRET` | Token signing secret, at least 32 characters or the server refuses to start. Generate one with `node --input-type=module -e "import { randomBytes } from 'node:crypto'; console.log(randomBytes(48).toString('hex'))"` |
| `JWT_EXPIRES_IN` | How long a login lasts, default `8h` |

## Deployment

Live: https://stepbystep-1xqh.onrender.com. One free [Render](https://render.com) web service (Frankfurt) runs
the API and sends the built React app; the database is a free MongoDB Atlas cluster.

```
browser ──► https://<app>.onrender.com ──► Express
                                            ├─ /api/...      the REST API ──► MongoDB Atlas
                                            ├─ /assets/...   built JS and CSS (cached for a year)
                                            └─ any other GET index.html (React Router draws the page)
```

- `render.yaml` describes the service (Blueprint). Build: `npm run build` (root `package.json`: installs
  the server and the client, builds the client). Start: `npm start`. Health check: `/api/health`.
- `NODE_ENV=production` makes the server send `client/dist`. Browser and API share one origin, so no
  CORS settings and no API address are needed in production.
- Secrets stay out of the repository: Render generates `JWT_SECRET`; `MONGODB_URI` is entered in
  Render's dashboard.
- Atlas network access allows `0.0.0.0/0`, because a free Render service has no fixed outgoing IP
  address; the database user's password protects the data.
- A free Render service sleeps after 15 minutes without requests; the first request then takes about a minute.

To try the production setup locally:

```bash
npm run build
cd server
NODE_ENV=production PORT=3100 npm start      # PowerShell: $env:NODE_ENV='production'; $env:PORT='3100'; npm start
```

## API

| Method and path | Auth | Success | Errors |
|---|---|---|---|
| `GET /api/health` | none | `200` API and database up | `503` database unreachable |
| `POST /api/auth/register` `{ name, email, password }` | none | `201` the new user (never the password hash) | `400` invalid name, email or password, `409` email taken |
| `POST /api/auth/login` `{ email, password }` | none | `200 { token, user }` | `400` missing fields, `401` wrong email or password (one answer for both) |
| `GET /api/auth/me` | Bearer token | `200` the logged-in user | `401` |
| `GET /api/profiles` | Bearer token | `200` the caller's profiles, by name | `401` |
| `POST /api/profiles` `{ name, ageGroup?, color?, notes? }` | Bearer token | `201` + `Location` | `400` invalid fields, `409` same name twice (case-insensitive) |
| `GET`, `PATCH`, `DELETE /api/profiles/:id` | Bearer token | `200` / `200` / `204` (also deletes the profile's routines and daily logs) | `400` malformed id, `404` not found **or another caregiver's profile** |
| `GET /api/activities` | Bearer token | `200` the caller's activities, by title | `401` |
| `POST /api/activities` `{ title, durationMinutes, pictogramId?, steps? }` | Bearer token | `201` + `Location` | `400` invalid fields |
| `GET`, `PATCH`, `DELETE /api/activities/:id` | Bearer token | `200` / `200` / `204` | `400` malformed id, `404` not found **or another caregiver's activity**, `409` delete while a routine uses it |
| `GET /api/routines?profile=<id>` | Bearer token | `200` the caller's routines (of one profile), by name, activities filled in | `400` malformed profile id |
| `POST /api/routines` `{ profile, name, days, items? }` | Bearer token | `201` + `Location` | `400` invalid fields, or a profile / activity that is not the caller's |
| `GET`, `PATCH`, `DELETE /api/routines/:id` | Bearer token | `200` / `200` / `204` | `400`, `404` not found **or another caregiver's routine** |
| `GET /api/logs?profile=<id>&from=<date>&to=<date>` | Bearer token | `200` the days that have a log, by date (at most 62 days) | `400` malformed id or date, `from` after `to` |
| `POST /api/logs/completions` `{ profile, date, routine, time }` | Bearer token | `200` the day's log; marking the same item twice adds nothing | `400` invalid date, a routine that is not the caller's or not this profile's, not planned that weekday, or no activity at that time |
| `DELETE /api/logs/completions?profile=&date=&routine=&time=` | Bearer token | `200` the day's log without that entry | `400` malformed id or date |
| `PUT /api/logs/mood` `{ profile, date, mood }` | Bearer token | `200` the day's log with that mood (creates the log if needed; a new mood replaces the old one) | `400` invalid date, a mood not in happy / okay / tired / sad / scared / angry, a profile that is not the caller's |

A profile is a person the caregiver supports: `name` (up to 40 characters), `ageGroup` (`child`, `teen`, `adult`), `color` (`teal`, `sky`, `sand`, `rose`, `lilac`, `sage`) and `notes` (up to 500 characters). The server sets `owner` from the token and ignores an `owner` in the body.

An activity is one thing to do: `title` (up to 60 characters), `durationMinutes` (whole number, 1 to 240), `pictogramId` (an ARASAAC pictogram id or `null`) and `steps` (up to 20, in order, each `{ text, pictogramId }`; `PATCH` replaces the whole list). Activities belong to the caregiver and can be used in the routines of every profile.

A routine puts activities in time order for one profile: `name` (up to 40 characters), `days` (one or more of `mon` … `sun`) and `items` (up to 30, each `{ time: "HH:MM", activity: <activity id> }`, no two at the same time). The server sorts items by time and days by week order. Every profile and activity id in the body must belong to the caller; the profile cannot change after creation.

A daily log is one person's calendar day (`date` = `"YYYY-MM-DD"`, the browser's own day): the routine items that were done, each named by routine + time (the time is unique inside a routine). There is at most one log per person and day (unique index). The day's plan is built in the browser from the routines planned for that weekday.

Pictures come from [ARASAAC](https://arasaac.org). The browser searches its public API directly (`https://api.arasaac.org/v1/pictograms/{en|tr}/search/{text}`, no key, our token is never sent there) and loads images from `https://static.arasaac.org/pictograms/{id}/{id}_300.png`; the database stores only the id. Pictograms: Sergio Palao. Origin: ARASAAC (https://arasaac.org). License: CC (BY-NC-SA). Owner: Government of Aragón (Spain).

Passwords are stored as bcrypt hashes (cost 12). The token is an HS256 JWT that carries only the user id (`sub`) and expires after `JWT_EXPIRES_IN`; the client sends it as `Authorization: Bearer <token>`.

`GET /api/health` answers `200 {"status":"ok","database":"connected"}`, or `503` when the API cannot reach MongoDB.

## Structure

```
compose.yaml            MongoDB for development
server/
  config.js             settings from the environment
  app.js                the Express app and its middleware order
  server.js             connects to MongoDB, then listens
  asyncRoute.js         forwards errors of async handlers to the error middleware
  tokens.js             signToken / verifyToken (HS256 only)
  passwords.js          bcrypt cost and password rules (8 characters to 72 bytes)
  models/User.js        caregiver account: name, email, passwordHash (never sent)
  models/Profile.js     a person the caregiver supports; unique name per caregiver
  models/Activity.js    title, main pictogram id, duration, ordered steps
  models/Routine.js     one profile's activities by time, on chosen days of the week
  models/DailyLog.js    one profile's calendar day: which routine items were done
  middleware/           request logger, requireAuth, validateId, malformed JSON, 404, error handler
  routes/               one router per resource: health, auth, profiles, activities, routines, logs
client/src/
  api/request.js        the only place that calls fetch; adds the Bearer token, reports 401s
  api/health.js, auth.js, profiles.js, activities.js, routines.js, logs.js
  pictograms/arasaac.js ARASAAC search and image addresses (plain fetch, no token)
  activities/steps.js   step keys in the browser, form values -> API body
  routines/time.js      days of the week, "HH:MM" arithmetic, today's date
  routines/plan.js      a day's plan from the routines, with done / now / later
  routines/week.js      a week of logs next to each day's plan (weekly overview)
  moods/moods.js        the six moods and their ARASAAC faces
  routines/useToday.js  today's date, moving on at midnight
  focus/useCountdown.js       a pausable countdown worked out from the clock
  focus/useHoldToConfirm.js   "hold for 3 seconds" with mouse, touch or keyboard
  auth/                 AuthProvider (session in localStorage), useAuth, ProtectedRoute
  settings/             SettingsProvider (useReducer + localStorage): calm mode, text size, theme
                        of this device, put on <html> as data-calm / data-text / data-theme
  profiles/             ProfilesProvider: the caregiver's profiles and the selected one
  components/Layout.jsx navigation bar shared by every caregiver page
  components/Profile*   ProfileCard, ProfileAvatar, ProfileForm, ProfileDetails
  components/           PictogramCard, PictogramSearch, StepListEditor, ActivityEditor,
                        RoutineEditor, ProfileSwitcher, ConfirmDelete, TodayPlan,
                        NowNextBoard, VisualTimer, StepViewer, HoldToExitButton,
                        MoodPicker
  pages/                Login, Register, Dashboard (profiles, today's plan), Activities, ActivityEditor,
                        Routines, RoutineEditor, Focus (no menu, mood check-in),
                        Overview (weekly), Settings (calm mode, text size, theme)
  App.jsx               the routes; everything except login and register is protected
```
