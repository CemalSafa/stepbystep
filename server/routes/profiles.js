import { Router } from 'express';
import Profile from '../models/Profile.js';
import Routine from '../models/Routine.js';
import DailyLog from '../models/DailyLog.js';
import { asyncRoute } from '../asyncRoute.js';
import { validateId } from '../middleware/validateId.js';

// Mounted behind requireAuth in app.js, so req.user is always set here.
// Every query includes { owner: req.user._id }: a caregiver only ever sees and
// changes their own profiles. Another caregiver's profile is "not found" (404),
// so nobody can even learn that it exists.
const router = Router();

// The fields a client may set. owner, _id and timestamps are never taken from the body.
const FIELDS = ['name', 'ageGroup', 'color', 'notes'];

function pickFields(body) {
  const data = {};
  for (const field of FIELDS) {
    if (body && field in body) data[field] = body[field];
  }
  return data;
}

const notFound = (res) => res.status(404).json({ error: 'Profile not found' });

// GET /api/profiles -> the caller's profiles, alphabetically
router.get('/', asyncRoute(async (req, res) => {
  const profiles = await Profile.find({ owner: req.user._id })
    .collation({ locale: 'tr' })
    .sort({ name: 1 });
  res.status(200).json(profiles);
}));

// POST /api/profiles { name, ageGroup?, color?, notes? } -> 201 the new profile
router.post('/', asyncRoute(async (req, res) => {
  const profile = await Profile.create({ ...pickFields(req.body), owner: req.user._id });
  res.status(201).location(`/api/profiles/${profile.id}`).json(profile);
}));

// GET /api/profiles/:id
router.get('/:id', validateId, asyncRoute(async (req, res) => {
  const profile = await Profile.findOne({ _id: req.params.id, owner: req.user._id });
  if (!profile) return notFound(res);
  res.status(200).json(profile);
}));

// PATCH /api/profiles/:id -> changes only the fields that are sent
router.patch('/:id', validateId, asyncRoute(async (req, res) => {
  const profile = await Profile.findOne({ _id: req.params.id, owner: req.user._id });
  if (!profile) return notFound(res);

  Object.assign(profile, pickFields(req.body));
  await profile.save(); // runs the schema's validation, like create
  res.status(200).json(profile);
}));

// DELETE /api/profiles/:id -> 204
// The person's routines and daily logs are deleted with them.
// The profile goes first: if deleting the rest then failed, it would only be
// left over unseen, while the other order could lose data of a profile that stays.
router.delete('/:id', validateId, asyncRoute(async (req, res) => {
  const profile = await Profile.findOneAndDelete({ _id: req.params.id, owner: req.user._id });
  if (!profile) return notFound(res);
  await Promise.all([
    Routine.deleteMany({ owner: req.user._id, profile: profile._id }),
    DailyLog.deleteMany({ owner: req.user._id, profile: profile._id }),
  ]);
  res.status(204).end();
}));

export default router;
