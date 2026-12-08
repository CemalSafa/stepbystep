import { Router } from 'express';
import bcrypt from 'bcrypt';
import { randomBytes } from 'node:crypto';
import User from '../models/User.js';
import { signToken } from '../tokens.js';
import { BCRYPT_COST, passwordProblem } from '../passwords.js';
import { requireAuth } from '../middleware/auth.js';
import { asyncRoute } from '../asyncRoute.js';

const router = Router();

// POST /api/auth/register  { name, email, password } -> 201 the new user
router.post('/register', asyncRoute(async (req, res) => {
  const { name, email, password } = req.body ?? {};
  if (typeof email !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ error: 'email and password are required and must be strings' });
  }
  const problem = passwordProblem(password);
  if (problem) return res.status(400).json({ error: problem });

  const passwordHash = await bcrypt.hash(password, BCRYPT_COST);

  // Only these three fields are saved; anything else in the body is ignored.
  // The schema checks name and email (400), the unique index a taken email (409).
  const user = await User.create({ name, email, passwordHash });
  res.status(201).json(user);
}));

// A real bcrypt hash of a random value that nobody knows. When the email is unknown,
// the password is still compared against it, so an unknown email and a wrong password
// take about the same time and cannot be told apart by measuring the response.
const DUMMY_HASH = await bcrypt.hash(randomBytes(32).toString('hex'), BCRYPT_COST);

// POST /api/auth/login  { email, password } -> 200 { token, user }
router.post('/login', asyncRoute(async (req, res) => {
  const { email, password } = req.body ?? {};
  if (typeof email !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ error: 'email and password are required and must be strings' });
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+passwordHash');
  const passwordMatches = await bcrypt.compare(password, user ? user.passwordHash : DUMMY_HASH);

  // the same status and message for an unknown email and a wrong password
  if (!user || !passwordMatches) {
    return res.status(401).set('WWW-Authenticate', 'Bearer')
      .json({ error: 'Invalid email or password' });
  }

  res.status(200).json({ token: signToken(user), user });
}));

// GET /api/auth/me -> 200 the logged-in user (the client checks a saved token with it)
router.get('/me', requireAuth, (req, res) => {
  res.status(200).json(req.user);
});

export default router;
