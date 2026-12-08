import mongoose from 'mongoose';
import { toJSONTransform } from './transform.js';

// A User is a caregiver account (parent, teacher, therapist). The people they
// support will be Profiles that belong to this user (step 3).
const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'name is required'],
      trim: true,
      minlength: [1, 'name is required'],
      maxlength: [50, 'name must be at most 50 characters'],
    },
    email: {
      type: String,
      required: [true, 'email is required'],
      trim: true,
      // stored in lower case, so the unique index and the login lookup ignore case
      lowercase: true,
      maxlength: [254, 'email must be at most 254 characters'],
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'email must be a valid email address'],
      unique: true,
    },
    passwordHash: {
      type: String,
      required: true,
      // left out of every query unless asked for with .select('+passwordHash')
      select: false,
    },
  },
  {
    timestamps: true,
    toJSON: { transform: toJSONTransform },
  }
);

export default mongoose.model('User', userSchema);
