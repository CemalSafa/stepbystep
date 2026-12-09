import { useEffect, useState } from 'react';

// A countdown that can be paused. Time left is worked out from the clock
// (Date.now) every time, not by subtracting one second per tick, so a slow or
// sleeping tab never makes the timer drift.
export function useCountdown(totalMs) {
  // elapsedBefore = time counted before the last pause; runningSince = when it last started
  const [clock, setClock] = useState(() => ({ elapsedBefore: 0, runningSince: Date.now() }));
  const [now, setNow] = useState(() => Date.now());
  const running = clock.runningSince !== null;

  useEffect(() => {
    if (!running) return undefined;
    const timer = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(timer);
  }, [running]);

  const elapsed = clock.elapsedBefore + (running ? Math.max(0, now - clock.runningSince) : 0);
  const remainingMs = Math.max(0, totalMs - elapsed);

  const pause = () => setClock((c) => (c.runningSince === null ? c
    : { elapsedBefore: c.elapsedBefore + (Date.now() - c.runningSince), runningSince: null }));
  const resume = () => {
    setNow(Date.now());
    setClock((c) => (c.runningSince !== null ? c : { ...c, runningSince: Date.now() }));
  };

  return { remainingMs, running, finished: remainingMs === 0, pause, resume };
}
