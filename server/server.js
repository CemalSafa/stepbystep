import mongoose from 'mongoose';
import app from './app.js';
import { PORT, MONGODB_URI } from './config.js';
import User from './models/User.js';

// Connect to the database first and only then accept requests,
// so no request arrives while the database is not ready.
try {
  await mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
  // builds the unique index on email before the first registration can arrive
  await User.init();
  console.log('Connected to MongoDB');
} catch (err) {
  console.error('Could not connect to MongoDB:', err.message);
  console.error('Is the database running? Try: docker compose up -d');
  process.exit(1);
}

app.listen(PORT, () => {
  console.log(`StepByStep API listening on http://localhost:${PORT}`);
});
