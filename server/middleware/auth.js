import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import User from '../models/User.js';
import { verifyToken } from '../tokens.js';

// Every authentication failure gets the same generic answer, so the client
// cannot learn whether the token was missing, tampered with, expired or orphaned.
function unauthorized(res) {
  return res
    .status(401)
    .set('WWW-Authenticate', 'Bearer')
    .json({ error: 'Authentication required' });
}

// Who is calling? Reads "Authorization: Bearer <token>", verifies the token,
// loads the user and stores it in req.user for the routes after it.
// Client mistakes are 401; anything else (a database error) goes to the error handler.
export async function requireAuth(req, res, next) {
  const match = /^Bearer ([^\s]+)$/i.exec(req.get('Authorization') ?? '');
  if (!match) return unauthorized(res);

  let payload;
  try {
    payload = verifyToken(match[1]);
  } catch (err) {
    // TokenExpiredError and NotBeforeError are subclasses of JsonWebTokenError
    if (err instanceof jwt.JsonWebTokenError) return unauthorized(res);
    return next(err);
  }

  // a correctly signed token always has a valid id, but check it so that
  // findById can never throw a CastError here
  if (typeof payload.sub !== 'string' || !mongoose.isObjectIdOrHexString(payload.sub)) {
    return unauthorized(res);
  }

  try {
    const user = await User.findById(payload.sub);
    if (!user) return unauthorized(res); // the account was deleted after the token was issued
    req.user = user;
    return next();
  } catch (err) {
    return next(err);
  }
}
