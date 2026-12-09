import mongoose from 'mongoose';
import { toJSONTransform } from './transform.js';

// An Activity is one thing to do ("Brush teeth"): a title, a main picture, how
// long it takes and its small steps. Activities belong to the caregiver, not to
// one profile: the same "Brush teeth" can be used in the routines of every
// person the caregiver supports (routines come in step 5).
export const MAX_STEPS = 20;

// Only the ARASAAC pictogram id is stored (proposal, Figure 3). The browser builds
// the image address from it, so the database never holds pictures or URLs.
const pictogramId = {
  type: Number,
  cast: 'pictogramId must be a positive whole number',
  default: null,
  min: [1, 'pictogramId must be a positive whole number'],
  validate: {
    validator: (v) => v === null || Number.isInteger(v),
    message: 'pictogramId must be a positive whole number',
  },
};

// A step has no _id of its own: the list is always saved as a whole, in order.
const stepSchema = new mongoose.Schema(
  {
    text: {
      type: String,
      required: [true, 'each step needs a text'],
      trim: true,
      maxlength: [80, 'a step must be at most 80 characters'],
    },
    pictogramId,
  },
  { _id: false }
);

const activitySchema = new mongoose.Schema(
  {
    // Set by the server from the token, never taken from the request body.
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'title is required'],
      trim: true,
      maxlength: [60, 'title must be at most 60 characters'],
    },
    pictogramId,
    durationMinutes: {
      type: Number,
      cast: 'durationMinutes must be a number of minutes',
      required: [true, 'durationMinutes is required'],
      min: [1, 'durationMinutes must be between 1 and 240'],
      max: [240, 'durationMinutes must be between 1 and 240'],
      validate: {
        validator: Number.isInteger,
        message: 'durationMinutes must be a whole number',
      },
    },
    steps: {
      type: [stepSchema],
      default: [],
      validate: {
        validator: (steps) => steps.length <= MAX_STEPS,
        message: `an activity can have at most ${MAX_STEPS} steps`,
      },
    },
  },
  {
    timestamps: true,
    toJSON: { transform: toJSONTransform },
  }
);

export default mongoose.model('Activity', activitySchema);
