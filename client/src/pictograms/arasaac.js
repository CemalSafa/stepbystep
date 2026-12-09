// ARASAAC (https://arasaac.org) publishes free pictograms made for augmentative
// and alternative communication. The browser calls its public API directly
// (proposal, Figure 5): it needs no key, and it does NOT go through request(),
// so our login token is never sent to another site.
const API_URL = 'https://api.arasaac.org/v1';
const IMAGE_URL = 'https://static.arasaac.org/pictograms';
const MAX_RESULTS = 40;

export const SEARCH_LANGUAGES = [
  { value: 'en', label: 'English' },
  { value: 'tr', label: 'Türkçe' },
];

// Only the id is saved in our database; the image address is built from it.
export const pictogramUrl = (id, size = 300) => `${IMAGE_URL}/${id}/${id}_${size}.png`;

// Returns [{ id, label }]. An empty list means "nothing found".
export async function searchPictograms(text, language, signal) {
  const url = `${API_URL}/pictograms/${language}/search/${encodeURIComponent(text)}`;

  let response;
  try {
    response = await fetch(url, { signal });
  } catch (err) {
    if (err.name === 'AbortError') throw err;
    throw new Error('Could not reach ARASAAC. Check the internet connection and try again.', { cause: err });
  }

  // ARASAAC answers "no pictogram matches" with 404 and an empty list.
  if (response.status === 404) return [];
  if (!response.ok) throw new Error(`ARASAAC answered with status ${response.status}. Try again later.`);

  const data = await response.json();
  return data.slice(0, MAX_RESULTS).map((p) => ({
    id: p._id,
    label: p.keywords?.[0]?.keyword ?? `Pictogram ${p._id}`,
  }));
}
