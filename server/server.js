import mongoose from 'mongoose';
import app from './app.js';
import { PORT, MONGODB_URI } from './config.js';
import User from './models/User.js';
import Profile from './models/Profile.js';
import Activity from './models/Activity.js';
import Routine from './models/Routine.js';
import DailyLog from './models/DailyLog.js';

// Connect to the database first and only then accept requests,
// so no request arrives while the database is not ready.
try {
  await mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
  // builds the indexes (unique email; unique owner + profile name; one log per person and day; owner lookups) before requests arrive
  await Promise.all([User.init(), Profile.init(), Activity.init(), Routine.init(), DailyLog.init()]);
  console.log('Connected to MongoDB');
} catch (err) {
  console.error('Could not connect to MongoDB:', err.message);
  console.error('Is the database running? Try: docker compose up -d');
  process.exit(1);
}

app.listen(PORT, () => {
  console.log(`StepByStep API listening on http://localhost:${PORT}`);
});
