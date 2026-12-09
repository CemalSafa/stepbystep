// A soft coloured circle with the first letter of the name. Step 4 can replace
// the letter with a pictogram.
export default function ProfileAvatar({ profile, size = 'md' }) {
  const initial = profile.name.trim().charAt(0).toLocaleUpperCase('tr') || '?';
  return (
    <span className={`avatar avatar-${size} color-${profile.color}`} aria-hidden="true">
      {initial}
    </span>
  );
}
