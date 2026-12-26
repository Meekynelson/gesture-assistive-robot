import { memo } from 'react';
import type { LogEntry } from '../types/telemetry';

interface ActivityLogProps {
  connected: boolean;
  entries: LogEntry[];
}

export const ActivityLog = memo(function ActivityLog({ connected, entries }: ActivityLogProps) {
  const eventCount = String(entries.length).padStart(2, '0');

  return (
    <section className="card area-log">
      <div className="card-header">
        <span className="card-title">Activity Log</span>
        <span className="card-subtitle mono">TERMINAL</span>
      </div>

      <div className="log-list mono">
        {entries.length === 0 ? (
          <div className="log-empty">No events recorded yet.</div>
        ) : (
          entries.map((entry, index) => (
            <div key={index} className={`log-row log-${entry.level}`}>
              <span className="log-time">[{entry.time}]</span>
              <span className="log-message">{entry.message}</span>
            </div>
          ))
        )}
      </div>

      <div className="log-footer mono">
        <span>{eventCount} EVENTS</span>
        <span className="log-follow-status">
          <span className={`status-dot ${connected ? 'online' : 'offline'}`} />
          {connected ? 'FOLLOWING' : 'PAUSED'}
        </span>
      </div>
    </section>
  );
});