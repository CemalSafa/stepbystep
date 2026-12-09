import { useEffect, useRef, useState } from 'react';

const HOLD_KEYS = [' ', 'Enter'];

// "Hold to exit": onConfirm runs only after the button is held down for holdMs
// (proposal: 3 seconds, so a child does not leave Focus Mode by accident).
// Letting go, or sliding off the button, starts again from zero.
// Works with a mouse, a finger and the keyboard (hold Space or Enter).
export function useHoldToConfirm(onConfirm, holdMs = 3000) {
  const [heldSince, setHeldSince] = useState(null);
  const [progress, setProgress] = useState(0); // 0 ... 1, drawn as the filling bar

  // The latest onConfirm, without restarting the timer when the parent re-renders.
  const confirmRef = useRef(onConfirm);
  useEffect(() => {
    confirmRef.current = onConfirm;
  });

  useEffect(() => {
    if (heldSince === null) return undefined;
    const timer = setInterval(() => {
      const p = Math.min(1, (Date.now() - heldSince) / holdMs);
      setProgress(p);
      if (p >= 1) {
        clearInterval(timer);
        confirmRef.current();
      }
    }, 50);
    return () => clearInterval(timer);
  }, [heldSince, holdMs]);

  const start = () => setHeldSince(Date.now());
  const cancel = () => {
    setHeldSince(null);
    setProgress(0);
  };

  const handlers = {
    onPointerDown: (e) => {
      e.preventDefault(); // no text selection or focus jump while holding
      start();
    },
    onPointerUp: cancel,
    onPointerLeave: cancel,
    onPointerCancel: cancel,
    onContextMenu: (e) => e.preventDefault(), // a long press on a touch screen opens this menu
    onKeyDown: (e) => {
      if (HOLD_KEYS.includes(e.key)) {
        e.preventDefault(); // stops the normal "click" of Space / Enter
        if (!e.repeat) start(); // a held key repeats keydown; only the first one starts
      }
    },
    onKeyUp: (e) => {
      if (HOLD_KEYS.includes(e.key)) cancel();
    },
    onBlur: cancel,
  };

  return { progress, holding: heldSince !== null, handlers };
}
