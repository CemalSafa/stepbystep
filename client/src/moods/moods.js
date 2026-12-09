// The moods of the end-of-day check-in, from good to hard. The server keeps only
// the value (models/DailyLog.js has the same list); the face is an ARASAAC
// pictogram from one matching set, so the six faces look alike apart from the feeling.
export const MOODS = [
  { value: 'happy', label: 'Happy', pictogramId: 35547 },
  { value: 'okay', label: 'Okay', pictogramId: 35533 },
  { value: 'tired', label: 'Tired', pictogramId: 35537 },
  { value: 'sad', label: 'Sad', pictogramId: 35545 },
  { value: 'scared', label: 'Scared', pictogramId: 35535 },
  { value: 'angry', label: 'Angry', pictogramId: 35539 },
];

// 'happy' -> { value, label, pictogramId }; null or an unknown value -> null
export const moodOf = (value) => MOODS.find((m) => m.value === value) ?? null;
