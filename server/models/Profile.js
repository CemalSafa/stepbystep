import mongoose from 'mongoose';
import { toJSONTransform } from './transform.js';

// A Profile is a person the caregiver supports (child, teenager or adult).
// Activities' routines, Focus Mode and mood logs (later steps) belong to a profile.
export const AGE_GROUPS = ['child', 'teen', 'adult'];
// Soft colours from the calm palette; the profile's avatar circle uses one of them.
export const PROFILE_COLORS = ['teal', 'sky', 'sand', 'rose', 'lilac', 'sage'];

const profileSchema = new mongoose.Schema(
  {
    // The caregiver (User) this profile belongs to. Always set by the server from
    // the token, never taken from the request body.
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, 'name is required'],
      trim: true,
      maxlength: [40, 'name must be at most 40 characters'],
    },
    ageGroup: {
      type: String,
      enum: { values: AGE_GROUPS, message: `ageGroup must be one of: ${AGE_GROUPS.join(', ')}` },
      default: 'child',
    },
    color: {
      type: String,
      enum: { values: PROFILE_COLORS, message: `color must be one of: ${PROFILE_COLORS.join(', ')}` },
      default: 'teal',
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [500, 'notes must be at most 500 characters'],
      default: '',
    },
  },
  {
    timestamps: true,
    toJSON: { transform: toJSONTransform },
  }
);

// One caregiver cannot have two profiles with the same name (two different
// caregivers can). The index makes this rule hold even for two requests at once.
profileSchema.index({ owner: 1, name: 1 }, { unique: true, collation: { locale: 'tr', strength: 2 } });

export default mongoose.model('Profile', profileSchema);
