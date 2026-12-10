import express from 'express';
import cors from 'cors';
import { join } from 'node:path';
import { CLIENT_DIST, CLIENT_ORIGIN, SERVE_CLIENT } from './config.js';
import { requestLogger } from './middleware/logger.js';
import { malformedJson, notFound, errorHandler } from './middleware/errors.js';
import healthRouter from './routes/health.js';
import authRouter from './routes/auth.js';
import profilesRouter from './routes/profiles.js';
import activitiesRouter from './routes/activities.js';
import routinesRouter from './routes/routines.js';
import logsRouter from './routes/logs.js';
import { requireAuth } from './middleware/auth.js';

// Builds the Express app. Kept apart from server.js (which connects to the
// database and listens), so the order of the middleware is visible in one place.
const app = express();
// Express adds "X-Powered-By: Express" to every response. It helps no browser,
// it only tells an attacker which software to look up, so it is switched off.
app.disable('x-powered-by');

// 1. Log every request, also the ones rejected later.
app.use(requestLogger);
// 2. CORS before anything that can reject a request: a browser preflight (OPTIONS)
//    must get CORS headers, otherwise the browser blocks the real request.
app.use(cors({ origin: CLIENT_ORIGIN }));
// 3. Parse JSON bodies, 4. and turn a broken body into a JSON 400.
app.use(express.json());
app.use(malformedJson);

// 5. Routes, one router per resource. Public ones first, then the routers for the
//    user's own data, each mounted behind requireAuth: every path under the prefix
//    is protected, so a route added there later cannot be left open by mistake.
app.use('/api/health', healthRouter);
app.use('/api/auth', authRouter);
app.use('/api/profiles', requireAuth, profilesRouter);
app.use('/api/activities', requireAuth, activitiesRouter);
app.use('/api/routines', requireAuth, routinesRouter);
app.use('/api/logs', requireAuth, logsRouter);

// 6. Unknown /api paths get a JSON 404, never the React page.
app.use('/api', notFound);

// 7. Production only: the built React app.
if (SERVE_CLIENT) {
  // Vite puts a hash of the content in every file name under /assets, so a
  // changed file gets a new name: the browser may keep these for a year.
  app.use('/assets', express.static(join(CLIENT_DIST, 'assets'), { immutable: true, maxAge: '1y' }));
  app.use(express.static(CLIENT_DIST, { index: false })); // favicon.svg and the like
  // Every other GET is a page of the React app (/routines, /focus...). React Router
  // draws it in the browser, so the server answers index.html. Without this a
  // reload on /routines would be a 404. no-cache: after a new deploy the browser
  // asks again and gets the index.html that names the new assets.
  app.get('/{*page}', (req, res) => {
    res.set('Cache-Control', 'no-cache');
    res.sendFile(join(CLIENT_DIST, 'index.html'));
  });
}

// 8. The error handler, always last.
app.use(errorHandler);

export default app;
