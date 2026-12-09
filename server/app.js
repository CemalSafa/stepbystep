import express from 'express';
import cors from 'cors';
import { CLIENT_ORIGIN } from './config.js';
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

// 6. Unknown /api paths, 7. then the error handler, always last.
app.use('/api', notFound);
app.use(errorHandler);

export default app;
