// All server settings come from the environment (loaded with node --env-file=.env).
// Every other file imports them from here, so they are read in one place
// and no secret or address is written into the code.

export const PORT = Number(process.env.PORT) || 3000;
export const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173';
export const MONGODB_URI =
  process.env.MONGODB_URI || 'mongodb://127.0.0.1:27018/stepbystep';
