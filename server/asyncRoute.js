// Wraps an async route handler so that a rejected promise (for example a database
// error) is passed to next(err) and reaches the error-handling middleware.
// Every handler sends exactly one response or forwards exactly one error.
export const asyncRoute = (handler) => async (req, res, next) => {
  try {
    await handler(req, res, next);
  } catch (err) {
    next(err);
  }
};
