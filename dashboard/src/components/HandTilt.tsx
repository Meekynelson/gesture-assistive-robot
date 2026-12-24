interface HandTiltProps {
  connected: boolean;
  pitch: number;
  roll: number;
}

export function HandTilt({ connected, pitch, roll }: HandTiltProps) {
  const formatDeg = (val: number) => `${val >= 0 ? '+' : ''}${val.toFixed(1)}°`;

  return (
    <section className="card area-tilt">
      <div className="card-header">
        <span className="card-title">Hand Tilt</span>
        <span className="card-subtitle mono">FUSED IMU</span>
      </div>

      <div className="tilt-body">
        <svg className="horizon-svg" viewBox="0 0 160 160">
          <defs>
            <clipPath id="horizon-clip">
              <circle cx="80" cy="80" r="62" />
            </clipPath>
          </defs>

          <circle cx="80" cy="80" r="62" fill="#111111" stroke="#2d2d2d" strokeWidth="1.2" />
          <text x="36" y="20" fill="#71717a" fontSize="9" className="mono">-30</text>
          <text x="108" y="20" fill="#71717a" fontSize="9" className="mono">+30</text>

          {/* Outer ring tick marks */}
          <line x1="80" y1="14" x2="80" y2="21" stroke={connected ? '#ea580c' : '#3f3f46'} strokeWidth="1.5" />
          <line x1="48" y1="24" x2="52" y2="30" stroke="#3f3f46" strokeWidth="1.2" />
          <line x1="112" y1="24" x2="108" y2="30" stroke="#3f3f46" strokeWidth="1.2" />
          <line x1="18" y1="80" x2="25" y2="80" stroke="#3f3f46" strokeWidth="1.2" />
          <line x1="135" y1="80" x2="142" y2="80" stroke="#3f3f46" strokeWidth="1.2" />
          <line x1="80" y1="138" x2="80" y2="146" stroke="#3f3f46" strokeWidth="1.2" />

          {connected ? (
            <>
              {/* Rotating horizon & pitch ladder */}
              <g clipPath="url(#horizon-clip)">
                <g transform={`rotate(${roll} 80 80) translate(0 ${pitch * 0.7})`}>
                  <line x1="10" y1="80" x2="150" y2="80" stroke="#d4d4d8" strokeWidth="1.2" />
                  <line x1="60" y1="62" x2="100" y2="62" stroke="#52525b" strokeWidth="1" />
                  <line x1="68" y1="50" x2="92" y2="50" stroke="#3f3f46" strokeWidth="1" />
                  <line x1="60" y1="98" x2="100" y2="98" stroke="#52525b" strokeWidth="1" />
                  <line x1="68" y1="110" x2="92" y2="110" stroke="#3f3f46" strokeWidth="1" />
                </g>
              </g>

              {/* Top orange pointer triangle */}
              <polygon points="80,26 76,19 84,19" fill="#ea580c" />

              {/* Fixed center wings reticle */}
              <polyline points="44,80 65,80 71,86 76,80" fill="none" stroke="#f4f4f5" strokeWidth="1.6" />
              <polyline points="116,80 95,80 89,86 84,80" fill="none" stroke="#f4f4f5" strokeWidth="1.6" />
              <circle cx="80" cy="80" r="2.2" fill="#f4f4f5" />
            </>
          ) : (
            <>
              <line x1="28" y1="80" x2="132" y2="80" stroke="#3f3f46" strokeDasharray="3 4" />
              <line x1="80" y1="28" x2="80" y2="132" stroke="#3f3f46" strokeDasharray="3 4" />
              <rect x="52" y="70" width="56" height="20" fill="#111111" />
              <text x="80" y="84" textAnchor="middle" fill="#71717a" fontSize="10" className="mono">
                NO IMU
              </text>
            </>
          )}
        </svg>

        <div className="tilt-readouts mono">
          <div className="tilt-metric-block">
            <div className="tilt-metric-label">PITCH</div>
            <div className="tilt-metric-value">{connected ? formatDeg(pitch) : '—°'}</div>
          </div>
          <div className="tilt-metric-block">
            <div className="tilt-metric-label">ROLL</div>
            <div className="tilt-metric-value">{connected ? formatDeg(roll) : '—°'}</div>
          </div>
        </div>
      </div>
    </section>
  );
}