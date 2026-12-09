import { useEffect, useRef, useState } from 'react';
import PictogramCard from './PictogramCard.jsx';
import { SEARCH_LANGUAGES, searchPictograms } from '../pictograms/arasaac.js';

// Searches ARASAAC and shows the results as a grid (proposal, Figure 3).
// The search runs when the form is sent, not on every key press, so ARASAAC
// gets one request per search. Loading, empty and error states are shown here.
export default function PictogramSearch({ selectedId, onSelect, onClear, heading }) {
  const [query, setQuery] = useState('');
  const [language, setLanguage] = useState('en');
  const [status, setStatus] = useState('idle'); // 'idle' | 'loading' | 'done' | 'error'
  const [results, setResults] = useState([]);
  const [searched, setSearched] = useState('');
  const [error, setError] = useState(null);
  const controllerRef = useRef(null);

  // Leaving the page cancels a search that is still running.
  useEffect(() => () => controllerRef.current?.abort(), []);

  async function runSearch(e) {
    e.preventDefault();
    const text = query.trim();
    if (!text) return;

    controllerRef.current?.abort(); // a newer search replaces an older one
    const controller = new AbortController();
    controllerRef.current = controller;

    setStatus('loading');
    setError(null);
    try {
      const found = await searchPictograms(text, language, controller.signal);
      setResults(found);
      setSearched(text);
      setStatus('done');
    } catch (err) {
      if (err.name === 'AbortError') return;
      setError(err);
      setStatus('error');
    }
  }

  return (
    <section className="card pictogram-search" aria-labelledby="pictogram-search-title">
      <h2 id="pictogram-search-title">Find a picture</h2>
      {heading && (
        <div className="search-target">
          <p>{heading}</p>
          {onClear && selectedId != null && (
            <button className="button" type="button" onClick={onClear}>Use no picture</button>
          )}
        </div>
      )}

      <form className="search-form" onSubmit={runSearch} role="search">
        <label htmlFor="pictogram-query" className="visually-hidden">Search word</label>
        <input id="pictogram-query" type="search" value={query}
          onChange={(e) => setQuery(e.target.value)} placeholder="For example: brush teeth" />
        <label htmlFor="pictogram-language" className="visually-hidden">Search language</label>
        <select id="pictogram-language" value={language} onChange={(e) => setLanguage(e.target.value)}>
          {SEARCH_LANGUAGES.map((l) => <option key={l.value} value={l.value}>{l.label}</option>)}
        </select>
        <button className="button primary" type="submit" disabled={status === 'loading'}>Search</button>
      </form>

      <div aria-live="polite">
        {status === 'idle' && <p className="muted">Type a word and press Search.</p>}
        {status === 'loading' && <p className="muted" role="status">Searching ARASAAC...</p>}
        {status === 'error' && (
          <div className="alert" role="alert">
            <p>{error.message}</p>
            <button className="button" type="button" onClick={runSearch}>Try again</button>
          </div>
        )}
        {status === 'done' && results.length === 0 && (
          <p className="muted">No pictures found for &ldquo;{searched}&rdquo;. Try another word or language.</p>
        )}
        {status === 'done' && results.length > 0 && (
          <p className="visually-hidden">{results.length} pictures found for {searched}.</p>
        )}
      </div>

      {status === 'done' && results.length > 0 && (
        <ul className="pictogram-grid">
          {results.map((p) => (
            <li key={p.id}>
              <button type="button" className="pictogram-option" aria-pressed={p.id === selectedId}
                onClick={() => onSelect(p)}>
                <PictogramCard id={p.id} alt="" label={p.label} size="sm" />
              </button>
            </li>
          ))}
        </ul>
      )}

      <p className="hint">Pictograms by Sergio Palao, from ARASAAC (CC BY-NC-SA).</p>
    </section>
  );
}
