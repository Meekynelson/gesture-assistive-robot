interface ObstacleDistanceProps {
  connected: boolean;
  distanceCm: number;
  stopThresholdCm?: number;
}

export function ObstacleDistance({
  connected,
  distanceCm,
  stopThresholdCm = 20,
}: ObstacleDistanceProps) {
  const clampedDistance = Math.min(100, Math.max(0, distanceCm));
  const isTooClose = connected && distanceCm <= stopThresholdCm;

  const badgeText = !connected ? 'OFFLINE' : isTooClose ? 'STOP' : 'CLEAR';
  const badgeClass = !connected ? 'offline' : isTooClose ? 'warn' : 'clear';

  return (
    <section className="card area-distance">
      <div className="card-header">
        <span className="card-title">Obstacle Distance</span>
        <span className="card-subtitle mono">HC-SR04</span>
      </div>

      <div className="distance-top">
        <div className="distance-readout">
          <span className="distance-value mono">
            {connected ? distanceCm : '—'}
          </span>
          <span className="distance-unit mono">cm</span>
        </div>

        <span className={`distance-badge mono ${badgeClass}`}>
          <span className={`status-dot ${!connected ? 'offline' : isTooClose ? 'warn' : 'online'}`} />
          {badgeText}
        </span>
      </div>

      <div className="distance-threshold-label mono">
        {stopThresholdCm} cm STOP THRESHOLD
      </div>

      <div className="distance-track">
        {connected && (
          <div
            className="distance-marker"
            style={{ left: `${clampedDistance}%` }}
          />
        )}
        <div
          className="distance-threshold-line"
          style={{ left: `${stopThresholdCm}%` }}
        />
        <div className="distance-ticks">
          {Array.from({ length: 11 }).map((_, i) => (
            <span key={i} className="distance-tick" />
          ))}
        </div>
      </div>

      <div className="distance-scale mono">
        <span>0</span>
        <span>50</span>
        <span>100 cm</span>
      </div>

      <div className="distance-footer mono">FORWARD CLEARANCE</div>
    </section>
  );
}