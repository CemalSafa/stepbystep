import mongoose from 'mongoose';

// The error-related middleware of the app, in the order app.js registers them.

// Right after express.json(): a body that is not valid JSON becomes a JSON 400
// instead of Express's default HTML error page.
export function malformedJson(err, req, res, next) {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ error: 'Malformed JSON in request body' });
  }
  return next(err);
}

// After all routes: an /api path that no route answered.
export function notFound(req, res) {
  res.status(404).json({ error: 'Not found' });
}

// Last. Express recognises error middleware by its four parameters.
// Database errors caused by the client's data become 400 or 409; everything else
// is a real server error: the details stay in the server log, the client gets 500.
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  if (err instanceof mongoose.Error.ValidationError) {
    return res.status(400).json({
      error: 'Validation failed',
      details: Object.values(err.errors).map((e) => e.message),
    });
  }
  if (err instanceof mongoose.Error.CastError) {
    return res.status(400).json({ error: `Invalid value for ${err.path}` });
  }
  if (err.code === 11000) {
    const key = err.keyPattern ?? {};
    let message = 'This item already exists';
    if ('email' in key) message = 'An account with this email already exists';
    else if ('owner' in key && 'name' in key) message = 'You already have a profile with this name';
    return res.status(409).json({ error: message });
  }

  console.error(err);
  res.status(500).json({ error: 'Something went wrong' });
}
