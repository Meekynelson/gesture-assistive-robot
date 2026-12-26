import { useEffect, useState } from 'react';

function formatClock(date = new Date()): string {
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  const ss = String(date.getSeconds()).padStart(2, '0');
  const cs = String(Math.floor(date.getMilliseconds() / 10)).padStart(2, '0');
  return `${hh}:${mm}:${ss}.${cs}`;
}

export function SessionClock() {
  const [clock, setClock] = useState(() => formatClock());

  useEffect(() => {
    const id = window.setInterval(() => setClock(formatClock()), 100);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="session-info mono">
      LOCAL SESSION &nbsp;|&nbsp; {clock}
    </div>
  );
}