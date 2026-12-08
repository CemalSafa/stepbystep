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
npm run dev                     # http://localhost:3000

cd ../client
npm install
cp .env.example .env
npm run dev                     # http://localhost:5173
```

`GET /api/health` answers `200 {"status":"ok","database":"connected"}`, or `503` when the API cannot reach MongoDB.

## Structure

```
compose.yaml            MongoDB for development
server/
  config.js             settings from the environment
  app.js                the Express app and its middleware order
  server.js             connects to MongoDB, then listens
  asyncRoute.js         forwards errors of async handlers to the error middleware
  middleware/           request logger, malformed JSON, 404, error handler
  routes/               one router per resource
client/
  src/api/request.js    the only place that calls fetch
  src/api/health.js     GET /api/health
  src/App.jsx           start page with the system status
```
