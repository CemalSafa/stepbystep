import mongoose from 'mongoose';
import { toJSONTransform } from './transform.js';
import { DAYS } from './Routine.js';

// One document per person per calendar day: what was done that day (Focus Mode's
// "I'm done", or the caregiver on the dashboard) and how the person felt (the mood
// check-in at the end of the day). The proposal's architecture calls this
// collection dailyLogs.

const DATE = /^\d{4}-\d{2}-\d{2}$/;

// The moods a person can choose, from good to hard. The client shows each one
// with its own ARASAAC face; the database keeps only the word.
export const MOODS = ['happy', 'okay', 'tired', 'sad', 'scared', 'angry'];

// "2026-12-10" -> true; "2026-02-30" and "10.12.2026" -> false
export function isCalendarDate(value) {
  if (typeof value !== 'string' || !DATE.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

// "2026-12-10" -> 'thu'. The date is read as a plain calendar day (UTC midnight),
// so the server's own time zone cannot move it to another day.
export function weekdayOf(value) {
  const sundayFirst = new Date(`${value}T00:00:00Z`).getUTCDay(); // 0 = Sunday
  return DAYS[(sundayFirst + 6) % 7];
}

// "This item of this routine was done": a routine item has no id of its own, but
// its time is unique inside the routine (models/Routine.js), so routine + time
// names it. The activity is copied from the routine by the server, for history.
const completionSchema = new mongoose.Schema(
  {
    routine: { type: mongoose.Schema.Types.ObjectId, ref: 'Routine', required: true },
    time: { type: String, required: true },
    activity: { type: mongoose.Schema.Types.ObjectId, ref: 'Activity', required: true },
    doneAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const dailyLogSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    profile: { type: mongoose.Schema.Types.ObjectId, ref: 'Profile', required: true },
    // The person's own calendar day, as the browser sees it ("YYYY-MM-DD").
    date: {
      type: String,
      required: true,
      validate: { validator: isCalendarDate, message: 'date must be a calendar date in YYYY-MM-DD form' },
    },
    completed: { type: [completionSchema], default: [] },
    // How the person felt that day; null until they choose. Choosing again replaces it.
    mood: {
      type: String,
      enum: { values: MOODS, message: `mood must be one of: ${MOODS.join(', ')}` },
      default: null,
    },
    moodAt: { type: Date, default: null },
  },
  { timestamps: true, toJSON: { transform: toJSONTransform } }
);

// At most one log per person per day, even for two requests at the same moment.
dailyLogSchema.index({ owner: 1, profile: 1, date: 1 }, { unique: true });

export default mongoose.model('DailyLog', dailyLogSchema);
