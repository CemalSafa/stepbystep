import { useState } from 'react';
import { pictogramUrl } from '../pictograms/arasaac.js';

// One ARASAAC pictogram. `alt` says what it means here (the activity title or the
// step text), because only the id is saved, not ARASAAC's own words.
// Without an id, or when the image cannot be loaded, a calm empty frame is shown.
export default function PictogramCard({ id, alt, label, size = 'md' }) {
  // Remembers which id failed, so a new id gets a fresh try.
  const [failedId, setFailedId] = useState(null);
  const showImage = id != null && failedId !== id;

  return (
    <figure className={`pictogram pictogram-${size}`}>
      {showImage ? (
        <img src={pictogramUrl(id)} alt={alt} loading="lazy" onError={() => setFailedId(id)} />
      ) : (
        <span className="pictogram-empty" role="img" aria-label={id == null ? 'No picture' : `Picture could not be loaded: ${alt}`}>
          {id == null ? 'No picture' : '?'}
        </span>
      )}
      {label && <figcaption>{label}</figcaption>}
    </figure>
  );
}
