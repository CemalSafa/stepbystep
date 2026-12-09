// Helpers for an activity's steps in the browser.

export const MAX_STEPS = 20; // the same limit as the server (models/Activity.js)

// Each step gets a `key` while the page is open, so React can follow it while it
// moves up or down. A counter is enough: keys only need to differ from each other.
// The key is never sent to the server (see toActivityBody).
let lastKey = 0;
export const newStep = (step = {}) => ({ text: '', pictogramId: null, ...step, key: `step-${++lastKey}` });

// Form values -> the body the API expects.
export function toActivityBody(values) {
  return {
    title: values.title,
    durationMinutes: Number(values.durationMinutes),
    pictogramId: values.pictogramId,
    steps: values.steps.map(({ text, pictogramId }) => ({ text, pictogramId })),
  };
}
