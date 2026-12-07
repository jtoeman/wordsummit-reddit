import { useEffect, useState } from "react";
import { formatCountdown, secondsUntilMidnightET } from "../../shared/game/dates";

// "New board in 5h 12m, at midnight ET". Ticks every 15 seconds.
export function MidnightCountdown() {
  const [seconds, setSeconds] = useState(() => secondsUntilMidnightET());

  useEffect(() => {
    const id = window.setInterval(() => setSeconds(secondsUntilMidnightET()), 15_000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <p className="text-center text-sm text-stone-200" role="timer" aria-live="off">
      New board in <strong className="text-amber-200 tabular-nums">{formatCountdown(seconds)}</strong>, at midnight ET
    </p>
  );
}
