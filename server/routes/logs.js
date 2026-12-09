import { Router } from 'express';
import mongoose from 'mongoose';
import DailyLog, { MOODS, isCalendarDate, weekdayOf } from '../models/DailyLog.js';
import Profile from '../models/Profile.js';
import Routine from '../models/Routine.js';
import { asyncRoute } from '../asyncRoute.js';

// Mounted behind requireAuth in app.js. Every query includes { owner: req.user._id }.
const router = Router();

const MAX_RANGE_DAYS = 62; // enough for a month view; keeps one answer small
const DAY_MS = 24 * 60 * 60 * 1000;
const isId = (value) => mongoose.isObjectIdOrHexString(value);
const bad = (res, error) => res.status(400).json({ error });

// The day's log, or the same shape with nothing done when there is no log yet.
async function dayLog(owner, profile, date) {
  const log = await DailyLog.findOne({ owner, profile, date });
  return log ?? { profile: String(profile), date, completed: [], mood: null, moodAt: null };
}

// GET /api/logs?profile=<id>&from=YYYY-MM-DD&to=YYYY-MM-DD -> the days that have a log, by date
router.get('/', asyncRoute(async (req, res) => {
  const { profile, from, to } = req.query;
  if (!isId(profile)) return bad(res, 'profile must be a profile id');
  if (!isCalendarDate(from) || !isCalendarDate(to)) return bad(res, 'from and to must be dates in YYYY-MM-DD form');
  const days = (Date.parse(to) - Date.parse(from)) / DAY_MS + 1; // both ends count: Mon..Sun = 7
  if (days < 1) return bad(res, 'from must not be after to');
  if (days > MAX_RANGE_DAYS) return bad(res, `ask for at most ${MAX_RANGE_DAYS} days at once`);

  // "YYYY-MM-DD" strings compare like the dates they name, so $gte/$lte work on them
  const logs = await DailyLog.find({ owner: req.user._id, profile, date: { $gte: from, $lte: to } }).sort({ date: 1 });
  res.status(200).json(logs);
}));

// Checks a { profile, date, routine, time } target. Returns the routine item, or a
// message for a 400. The routine must be the caller's, belong to that profile, be
// planned for that weekday and have an activity at that time.
async function findPlannedItem(owner, { profile, date, routine, time }) {
  if (!isId(profile)) return { problem: 'profile must be a profile id' };
  if (!isCalendarDate(date)) return { problem: 'date must be a calendar date in YYYY-MM-DD form' };
  if (!isId(routine)) return { problem: 'routine must be a routine id' };

  const found = await Routine.findOne({ _id: routine, owner, profile });
  if (!found) return { problem: 'Routine not found for this profile' };
  if (!found.days.includes(weekdayOf(date))) return { problem: 'This routine is not planned for that day' };
  const item = found.items.find((i) => i.time === time);
  if (!item) return { problem: 'The routine has no activity at that time' };
  return { routine: found, item };
}

// POST /api/logs/completions { profile, date, routine, time } -> 200 the day's log
// Marking the same item twice changes nothing (no second entry), so a double tap
// on "I'm done" is harmless.
router.post('/completions', asyncRoute(async (req, res) => {
  const { profile, date, routine: routineId, time } = req.body ?? {};
  const { problem, routine, item } = await findPlannedItem(req.user._id, { profile, date, routine: routineId, time });
  if (problem) return bad(res, problem);

  const day = { owner: req.user._id, profile: routine.profile, date };
  // 1) make sure the day's log exists (upsert = update, or insert when missing)
  await DailyLog.updateOne(day, { $setOnInsert: { completed: [] } }, { upsert: true });
  // 2) add the entry only if it is not there yet; the check and the push are one
  //    database operation, so two taps at once still give one entry
  await DailyLog.updateOne(
    { ...day, completed: { $not: { $elemMatch: { routine: routine._id, time } } } },
    { $push: { completed: { routine: routine._id, time, activity: item.activity, doneAt: new Date() } } }
  );
  res.status(200).json(await dayLog(req.user._id, routine.profile, date));
}));

// DELETE /api/logs/completions?profile=&date=&routine=&time= -> 200 the day's log
// "Undo": removes the entry if there is one.
router.delete('/completions', asyncRoute(async (req, res) => {
  const { profile, date, routine, time } = req.query;
  if (!isId(profile)) return bad(res, 'profile must be a profile id');
  if (!isCalendarDate(date)) return bad(res, 'date must be a calendar date in YYYY-MM-DD form');
  if (!isId(routine)) return bad(res, 'routine must be a routine id');

  await DailyLog.updateOne(
    { owner: req.user._id, profile, date },
    { $pull: { completed: { routine, time } } }
  );
  res.status(200).json(await dayLog(req.user._id, profile, date));
}));

// PUT /api/logs/mood { profile, date, mood } -> 200 the day's log
// The mood check-in at the end of the day (proposal, Figure 4). PUT, because it
// sets the day's one mood: sending the same request again changes nothing, and
// another mood replaces the first one.
router.put('/mood', asyncRoute(async (req, res) => {
  const { profile, date, mood } = req.body ?? {};
  if (!isId(profile)) return bad(res, 'profile must be a profile id');
  if (!isCalendarDate(date)) return bad(res, 'date must be a calendar date in YYYY-MM-DD form');
  if (!MOODS.includes(mood)) return bad(res, `mood must be one of: ${MOODS.join(', ')}`);
  // Someone else's profile gets the same answer as a missing one.
  if (!(await Profile.exists({ _id: profile, owner: req.user._id }))) return bad(res, 'Profile not found');

  // One operation: creates the day's log if there is none yet, otherwise sets its mood.
  const log = await DailyLog.findOneAndUpdate(
    { owner: req.user._id, profile, date },
    { $set: { mood, moodAt: new Date() } },
    { upsert: true, returnDocument: 'after', runValidators: true, setDefaultsOnInsert: true }
  );
  res.status(200).json(log);
}));

export default router;
