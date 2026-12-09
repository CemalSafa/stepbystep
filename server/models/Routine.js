import mongoose from 'mongoose';
import { toJSONTransform } from './transform.js';

// A Routine puts activities in time order for ONE person (profile) on some days
// of the week: "Morning routine, Monday to Friday: 07:00 Get dressed, 07:15
// Breakfast, 07:40 Brush teeth". A person can have several routines; the day's
// plan is every routine of that person that includes the day (step 6).
export const DAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
export const MAX_ITEMS = 30;
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/; // 24-hour "HH:MM"

// One activity at a time of day. Only the activity's id is stored: when the
// activity changes (a new picture, a new step), every routine shows the change.
const itemSchema = new mongoose.Schema(
  {
    time: {
      type: String,
      required: [true, 'each item needs a time'],
      match: [TIME, 'time must be in 24-hour HH:MM form, for example 07:30'],
    },
    activity: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Activity',
      required: [true, 'each item needs an activity'],
      cast: 'activity must be an activity id',
    },
  },
  { _id: false }
);

const routineSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    // The person this routine is for. The route checks that it is one of the
    // caller's own profiles before saving.
    profile: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Profile',
      required: [true, 'profile is required'],
    },
    name: {
      type: String,
      required: [true, 'name is required'],
      trim: true,
      maxlength: [40, 'name must be at most 40 characters'],
    },
    days: {
      type: [{ type: String, enum: { values: DAYS, message: `days must be from: ${DAYS.join(', ')}` } }],
      validate: [
        { validator: (days) => days.length > 0, message: 'choose at least one day' },
        { validator: (days) => new Set(days).size === days.length, message: 'a day is listed twice' },
      ],
    },
    items: {
      type: [itemSchema],
      default: [],
      validate: [
        { validator: (items) => items.length <= MAX_ITEMS, message: `a routine can have at most ${MAX_ITEMS} activities` },
        {
          validator: (items) => new Set(items.map((i) => i.time)).size === items.length,
          message: 'two activities cannot start at the same time',
        },
      ],
    },
  },
  {
    timestamps: true,
    toJSON: { transform: toJSONTransform },
  }
);

// The list of a person's routines is the most common query.
routineSchema.index({ owner: 1, profile: 1 });

// Items are always kept in time order, and days in week order, whatever order
// the client sent them in. "HH:MM" strings sort correctly as text.
routineSchema.pre('validate', function sortRoutine() {
  // (a missing time is reported by validation; ?? '' only keeps the sort from failing first)
  this.items.sort((a, b) => (a.time ?? '').localeCompare(b.time ?? ''));
  this.days.sort((a, b) => DAYS.indexOf(a) - DAYS.indexOf(b));
});

export default mongoose.model('Routine', routineSchema);
