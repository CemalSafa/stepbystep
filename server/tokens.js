import jwt from 'jsonwebtoken';
import { JWT_SECRET, JWT_EXPIRES_IN } from './config.js';

const ALGORITHM = 'HS256';

// The token carries only the user's id, as the standard "sub" (subject) claim.
// jsonwebtoken adds "iat" (issued at) and "exp" (expiry) itself.
// Everything else about the user is loaded from the database on each request.
export function signToken(user) {
  return jwt.sign({}, JWT_SECRET, {
    algorithm: ALGORITHM,
    subject: user.id,
    expiresIn: JWT_EXPIRES_IN,
  });
}

// Checks the signature and the expiry and returns the payload.
// The algorithm is pinned, so a token that claims another algorithm (for example "none")
// is rejected. Throws TokenExpiredError or JsonWebTokenError when the token is not valid.
export function verifyToken(token) {
  return jwt.verify(token, JWT_SECRET, { algorithms: [ALGORITHM] });
}
