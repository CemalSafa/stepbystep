import mongoose from 'mongoose';
import app from './app.js';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { PORT, MONGODB_URI, SERVE_CLIENT, CLIENT_DIST } from './config.js';
import User from './models/User.js';
import Profile from './models/Profile.js';
import Activity from './models/Activity.js';
import Routine from './models/Routine.js';
import DailyLog from './models/DailyLog.js';

// In production the server also sends the React app: without a build it would
// answer every page with an error, so it refuses to start instead.
if (SERVE_CLIENT && !existsSync(join(CLIENT_DIST, 'index.html'))) {
  console.error(`NODE_ENV is production but there is no React build in ${CLIENT_DIST}.`);
  console.error('Build it first: npm run build (in the project folder).');
  process.exit(1);
}

// Connect to the database first and only then accept requests,
// so no request arrives while the database is not ready.
try {
  await mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 10000 });
  // builds the indexes (unique email; unique owner + profile name; one log per person and day; owner lookups) before requests arrive
  await Promise.all([User.init(), Profile.init(), Activity.init(), Routine.init(), DailyLog.init()]);
  console.log('Connected to MongoDB');
} catch (err) {
  console.error('Could not connect to MongoDB:', err.message);
  console.error('Locally: is the database running? Try: docker compose up -d');
  console.error('Online: check MONGODB_URI and the Atlas network access list.');
  process.exit(1);
}

app.listen(PORT, () => {
  console.log(`StepByStep ${SERVE_CLIENT ? 'app' : 'API'} listening on port ${PORT}`);
});
