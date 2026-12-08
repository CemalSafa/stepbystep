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
// The details stay in the server log; the client only gets a generic message.
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  console.error(err);
  res.status(500).json({ error: 'Something went wrong' });
}
