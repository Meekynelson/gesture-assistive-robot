interface ConnectionBarProps {
  connected: boolean;
  onToggleConnection: () => void;
  wifiSignal: number;
  latencyMs: number;
  robotVoltage: number;
  robotBattery: number;
  gloveBattery: number;
}

export function ConnectionBar({
  connected,
  onToggleConnection,
  wifiSignal,
  latencyMs,
  robotVoltage,
  robotBattery,
  gloveBattery,
}: ConnectionBarProps) {
  return (
    <header className="top-bar mono">
      <div className="top-bar-row-1">
        <div className="top-bar-brand">
          <span className="brand-title">ROBOT // MONITOR</span>
          <span className="muted">ESP32-NODE-01 · LOCAL WS:80</span>
        </div>

        <div className="top-bar-actions">
          <button className="toggle-btn mono" onClick={onToggleConnection}>
            {connected ? 'Go Offline' : 'Go Online'}
          </button>
          <span className="status-pill">
            <span className={`status-dot ${connected ? 'online' : 'offline'}`} />
            {connected ? 'CONNECTED · 20Hz' : 'DISCONNECTED'}
          </span>
        </div>
      </div>

      <div className="top-bar-metrics">
        <div className="metric-cell">
          <span className="metric-label">WI-FI / LATENCY</span>
          <span className="metric-value">
            {connected ? `${wifiSignal} dBm · ${latencyMs}ms` : '-- dBm · -- ms'}
          </span>
        </div>
        <div className="metric-cell">
          <span className="metric-label">ROBOT</span>
          <span className="metric-value">
            {connected ? `${robotVoltage.toFixed(1)}V / ${robotBattery}%` : '-- V / --%'}
          </span>
        </div>
        <div className="metric-cell">
          <span className="metric-label">GLOVE</span>
          <span className="metric-value">
            {connected ? `${gloveBattery}%` : '--%'}
          </span>
        </div>
      </div>
    </header>
  );
}