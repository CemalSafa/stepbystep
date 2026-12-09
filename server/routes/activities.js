import { Router } from 'express';
import Activity from '../models/Activity.js';
import Routine from '../models/Routine.js';
import { asyncRoute } from '../asyncRoute.js';
import { validateId } from '../middleware/validateId.js';

// Mounted behind requireAuth in app.js. Same ownership rule as profiles: every
// query includes { owner: req.user._id }, so another caregiver's activity is 404.
const router = Router();

// The fields a client may set. steps is always sent as the whole list, in order.
const FIELDS = ['title', 'pictogramId', 'durationMinutes', 'steps'];

function pickFields(body) {
  const data = {};
  for (const field of FIELDS) {
    if (body && field in body) data[field] = body[field];
  }
  return data;
}

const notFound = (res) => res.status(404).json({ error: 'Activity not found' });

// GET /api/activities -> the caller's activities, alphabetically
router.get('/', asyncRoute(async (req, res) => {
  const activities = await Activity.find({ owner: req.user._id })
    .collation({ locale: 'tr' })
    .sort({ title: 1 });
  res.status(200).json(activities);
}));

// POST /api/activities { title, durationMinutes, pictogramId?, steps? } -> 201
router.post('/', asyncRoute(async (req, res) => {
  const activity = await Activity.create({ ...pickFields(req.body), owner: req.user._id });
  res.status(201).location(`/api/activities/${activity.id}`).json(activity);
}));

// GET /api/activities/:id
router.get('/:id', validateId, asyncRoute(async (req, res) => {
  const activity = await Activity.findOne({ _id: req.params.id, owner: req.user._id });
  if (!activity) return notFound(res);
  res.status(200).json(activity);
}));

// PATCH /api/activities/:id -> changes only the fields that are sent
router.patch('/:id', validateId, asyncRoute(async (req, res) => {
  const activity = await Activity.findOne({ _id: req.params.id, owner: req.user._id });
  if (!activity) return notFound(res);

  Object.assign(activity, pickFields(req.body));
  await activity.save(); // runs the schema's validation, like create
  res.status(200).json(activity);
}));

// DELETE /api/activities/:id -> 204
// An activity that a routine still uses is not deleted (409): removing it quietly
// would change a person's day without anyone deciding it. The answer names the
// routines, so the caregiver knows where to take it out first.
router.delete('/:id', validateId, asyncRoute(async (req, res) => {
  const activity = await Activity.findOne({ _id: req.params.id, owner: req.user._id });
  if (!activity) return notFound(res);

  const usedIn = await Routine.find({ owner: req.user._id, 'items.activity': activity._id })
    .populate('profile', 'name')
    .collation({ locale: 'tr' })
    .sort({ name: 1 });
  if (usedIn.length > 0) {
    const names = usedIn.map((r) => `${r.name} (${r.profile?.name ?? 'deleted profile'})`);
    return res.status(409).json({
      error: `"${activity.title}" is used in ${usedIn.length === 1 ? 'a routine' : 'routines'}: ${names.join(', ')}. Remove it from ${usedIn.length === 1 ? 'that routine' : 'those routines'} first.`,
      routines: usedIn.map((r) => ({ id: r.id, name: r.name, profile: r.profile?.name ?? null })),
    });
  }

  await activity.deleteOne();
  res.status(204).end();
}));

export default router;
