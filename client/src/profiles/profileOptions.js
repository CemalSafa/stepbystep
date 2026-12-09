// Labels for the values the server accepts (models/Profile.js).
export const AGE_GROUPS = [
  { value: 'child', label: 'Child' },
  { value: 'teen', label: 'Teenager' },
  { value: 'adult', label: 'Adult' },
];

export const COLORS = ['teal', 'sky', 'sand', 'rose', 'lilac', 'sage'];

export const ageGroupLabel = (value) =>
  AGE_GROUPS.find((g) => g.value === value)?.label ?? value;
