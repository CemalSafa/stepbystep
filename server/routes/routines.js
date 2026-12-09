import { Router } from 'express';
import mongoose from 'mongoose';
import Routine from '../models/Routine.js';
import Profile from '../models/Profile.js';
import Activity from '../models/Activity.js';
import { asyncRoute } from '../asyncRoute.js';
import { validateId } from '../middleware/validateId.js';

// Mounted behind requireAuth in app.js. Like profiles and activities, every query
// includes { owner: req.user._id }, so another caregiver's routine is 404.
const router = Router();

// profile can be set only when the routine is created; a routine does not move
// to another person later.
const CREATE_FIELDS = ['profile', 'name', 'days', 'items'];
const UPDATE_FIELDS = ['name', 'days', 'items'];

function pickFields(body, fields) {
  const data = {};
  for (const field of fields) {
    if (body && field in body) data[field] = body[field];
  }
  return data;
}

// The activity fields a routine needs to show its items (no owner, no steps).
const ACTIVITY_FIELDS = 'title pictogramId durationMinutes';
const notFound = (res) => res.status(404).json({ error: 'Routine not found' });

// The profile id and the activity ids in the body come from the client. Checking
// that they are valid ids is not enough: each one must belong to the caller.
// Otherwise a caregiver could put another caregiver's activity into a routine and
// read its title and picture back. One message covers "does not exist" and
// "belongs to someone else", so nothing about other accounts is revealed.
async function checkReferences(owner, { profile, items }) {
  if (profile !== undefined) {
    if (!mongoose.isObjectIdOrHexString(profile) || !(await Profile.exists({ _id: profile, owner }))) {
      return 'Profile not found';
    }
  }
  if (Array.isArray(items)) {
    // malformed ids are left to the schema, which reports them per item
    const ids = [...new Set(
      items.map((item) => item?.activity).filter((id) => mongoose.isObjectIdOrHexString(id)).map(String)
    )];
    const found = await Activity.countDocuments({ _id: { $in: ids }, owner });
    if (found !== ids.length) return 'Activity not found: every item must use one of your own activities';
  }
  return null;
}

// GET /api/routines?profile=<id> -> the caller's routines (of one profile), by name
router.get('/', asyncRoute(async (req, res) => {
  const filter = { owner: req.user._id };
  if (req.query.profile !== undefined) {
    if (!mongoose.isObjectIdOrHexString(req.query.profile)) {
      return res.status(400).json({ error: 'Invalid profile id' });
    }
    filter.profile = req.query.profile;
  }
  const routines = await Routine.find(filter)
    .collation({ locale: 'tr' })
    .sort({ name: 1 })
    .populate('items.activity', ACTIVITY_FIELDS);
  res.status(200).json(routines);
}));

// POST /api/routines { profile, name, days, items? } -> 201
router.post('/', asyncRoute(async (req, res) => {
  const data = pickFields(req.body, CREATE_FIELDS);
  if (data.profile === undefined) {
    return res.status(400).json({ error: 'Validation failed', details: ['profile is required'] });
  }
  const problem = await checkReferences(req.user._id, data);
  if (problem) return res.status(400).json({ error: problem });

  const routine = await Routine.create({ ...data, owner: req.user._id });
  await routine.populate('items.activity', ACTIVITY_FIELDS);
  res.status(201).location(`/api/routines/${routine.id}`).json(routine);
}));

// GET /api/routines/:id
router.get('/:id', validateId, asyncRoute(async (req, res) => {
  const routine = await Routine.findOne({ _id: req.params.id, owner: req.user._id })
    .populate('items.activity', ACTIVITY_FIELDS);
  if (!routine) return notFound(res);
  res.status(200).json(routine);
}));

// PATCH /api/routines/:id -> changes only the fields that are sent; items is
// always the whole list
router.patch('/:id', validateId, asyncRoute(async (req, res) => {
  const routine = await Routine.findOne({ _id: req.params.id, owner: req.user._id });
  if (!routine) return notFound(res);

  const data = pickFields(req.body, UPDATE_FIELDS);
  const problem = await checkReferences(req.user._id, data);
  if (problem) return res.status(400).json({ error: problem });

  Object.assign(routine, data);
  await routine.save();
  await routine.populate('items.activity', ACTIVITY_FIELDS);
  res.status(200).json(routine);
}));

// DELETE /api/routines/:id -> 204
router.delete('/:id', validateId, asyncRoute(async (req, res) => {
  const routine = await Routine.findOneAndDelete({ _id: req.params.id, owner: req.user._id });
  if (!routine) return notFound(res);
  res.status(204).end();
}));

export default router;
