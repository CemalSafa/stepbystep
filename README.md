# StepByStep

A visual routine planner for autistic individuals: caregivers build picture-based activities and daily
routines, and the individual follows them one step at a time in Focus Mode.

CMP309 Web Programming final project — React + Vite client, Node.js + Express REST API, MongoDB.

## Running locally

Requirements: Node.js 20.6 or later, Docker.

```bash
docker compose up -d            # MongoDB 8 on 127.0.0.1:27018

cd server
npm install
cp .env.example .env            # PowerShell: Copy-Item .env.example .env
                                # then set JWT_SECRET (see below)
npm run dev                     # http://localhost:3000

cd ../client
npm install
cp .env.example .env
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

## API

| Method and path | Auth | Success | Errors |
|---|---|---|---|
| `GET /api/health` | none | `200` API and database up | `503` database unreachable |
| `POST /api/auth/register` `{ name, email, password }` | none | `201` the new user (never the password hash) | `400` invalid name, email or password, `409` email taken |
| `POST /api/auth/login` `{ email, password }` | none | `200 { token, user }` | `400` missing fields, `401` wrong email or password (one answer for both) |
| `GET /api/auth/me` | Bearer token | `200` the logged-in user | `401` |
| `GET /api/profiles` | Bearer token | `200` the caller's profiles, by name | `401` |
| `POST /api/profiles` `{ name, ageGroup?, color?, notes? }` | Bearer token | `201` + `Location` | `400` invalid fields, `409` same name twice (case-insensitive) |
| `GET`, `PATCH`, `DELETE /api/profiles/:id` | Bearer token | `200` / `200` / `204` | `400` malformed id, `404` not found **or another caregiver's profile** |

A profile is a person the caregiver supports: `name` (up to 40 characters), `ageGroup` (`child`, `teen`, `adult`), `color` (`teal`, `sky`, `sand`, `rose`, `lilac`, `sage`) and `notes` (up to 500 characters). The server sets `owner` from the token and ignores an `owner` in the body.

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
  middleware/           request logger, requireAuth, validateId, malformed JSON, 404, error handler
  routes/               one router per resource: health, auth, profiles
client/src/
  api/request.js        the only place that calls fetch; adds the Bearer token, reports 401s
  api/health.js, auth.js, profiles.js
  auth/                 AuthProvider (session in localStorage), useAuth, ProtectedRoute
  profiles/             ProfilesProvider: the caregiver's profiles and the selected one
  components/Layout.jsx navigation bar shared by every caregiver page
  components/Profile*   ProfileCard, ProfileAvatar, ProfileForm, ProfileDetails
  pages/                Login, Register, Dashboard (profiles), Settings, placeholders for later steps
  App.jsx               the routes; everything except login and register is protected
```
