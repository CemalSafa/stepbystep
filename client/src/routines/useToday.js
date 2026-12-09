import { useEffect, useState } from 'react';
import { todayISO } from './time.js';

// Today's date ("YYYY-MM-DD"), checked once a minute: a page left open overnight
// moves to the new day by itself. Setting the same string again does not re-render.
export function useToday() {
  const [today, setToday] = useState(todayISO);
  useEffect(() => {
    const timer = setInterval(() => setToday(todayISO()), 60_000);
    return () => clearInterval(timer);
  }, []);
  return today;
}
