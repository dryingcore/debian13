import { useEffect, useState } from 'react';

/** Current time, re-rendering at every minute boundary (or every `intervalMs`). */
export function useClock(intervalMs?: number): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const schedule = () => {
      const delay = intervalMs ?? 60_000 - (Date.now() % 60_000);
      timer = setTimeout(() => {
        setNow(new Date());
        schedule();
      }, delay);
    };
    schedule();
    return () => {
      clearTimeout(timer);
    };
  }, [intervalMs]);
  return now;
}
