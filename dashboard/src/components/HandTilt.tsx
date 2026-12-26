import { memo } from 'react';

interface HandTiltProps {
  connected: boolean;
  pitch: number;
  roll: number;
}

export const HandTilt = memo(function HandTilt({ connected, pitch, roll }: HandTiltProps) {
  const formatDeg = (val: number) => `${val >= 0 ? '+' : ''}${val.toFixed(1)}°`;

  // Clamp visual pitch so extreme tilts never pull the horizon out of the circle
  const clampedPitch = Math.max(-45, Math.min(45, pitch));
  const pitchOffsetPx = -clampedPitch * 1.1; // matches glove physical pitch direction

  return (
    <section className="card area-tilt">
      <div className="card-header tilt-card-header">
        <span className="card-title">Hand Tilt</span>
        <span className="card-subtitle mono">FUSED IMU</span>
      </div>

      <div className="tilt-body">
        <svg className="horizon-svg" viewBox="0 0 180 180">
          <defs>
            <clipPath id="horizon-clip">
              <circle cx="90" cy="90" r="64" />
            </clipPath>
          </defs>

          {/* Subtle outer dotted ring */}
          <circle
            cx="90"
            cy="90"
            r="72"
            fill="none"
            stroke="#3f3f46"
            strokeWidth="1"
            strokeDasharray="1 5"
          />

          {/* Main dark circle background (sky) */}
          <circle
            cx="90"
            cy="90"
            r="64"
            fill="#121212"
            stroke="#52525b"
            strokeWidth="1.2"
          />

          {/* Outer scale labels */}
          <text x="41" y="21" fill="#71717a" fontSize="9.5" className="mono">
            -30
          </text>
          <text x="120" y="21" fill="#71717a" fontSize="9.5" className="mono">
            +30
          </text>

          {/* Fixed outer ring tick marks (-30°, 0°, +30°, sides, bottom) */}
          <line x1="90" y1="12" x2="90" y2="19" stroke="#a1a1aa" strokeWidth="1.3" />
          <line x1="54" y1="25" x2="57" y2="30" stroke="#71717a" strokeWidth="1.2" />
          <line x1="126" y1="25" x2="123" y2="30" stroke="#71717a" strokeWidth="1.2" />
          <line x1="26" y1="90" x2="32" y2="90" stroke="#71717a" strokeWidth="1.3" />
          <line x1="148" y1="90" x2="154" y2="90" stroke="#71717a" strokeWidth="1.3" />
          <line x1="90" y1="158" x2="90" y2="165" stroke="#71717a" strokeWidth="1.3" />

          {connected ? (
            <>
              {/* Rotating sky/ground split, horizon line & pitch ladder */}
              <g clipPath="url(#horizon-clip)">
                <g
                  style={{
                    transformOrigin: '90px 90px',
                    transform: `rotate(${roll}deg) translateY(${pitchOffsetPx}px)`,
                    transition: 'transform 180ms linear',
                    willChange: 'transform',
                  }}
                >
                  {/* Shaded ground half (oversized so it never leaves a gap) */}
                  <rect x="-60" y="90" width="300" height="220" fill="#1e1e20" />
                  {/* Horizon line */}
                  <line x1="-60" y1="90" x2="240" y2="90" stroke="#a1a1aa" strokeWidth="1.4" />

                  {/* Upper pitch ladder (+10°, +20°, +30°) */}
                  <line x1="78" y1="79" x2="102" y2="79" stroke="#6b7280" strokeWidth="1.1" />
                  <line x1="69" y1="68" x2="111" y2="68" stroke="#6b7280" strokeWidth="1.1" />
                  <line x1="78" y1="57" x2="102" y2="57" stroke="#6b7280" strokeWidth="1.1" />

                  {/* Lower pitch ladder (-10°, -20°, -30°) */}
                  <line x1="78" y1="101" x2="102" y2="101" stroke="#6b7280" strokeWidth="1.1" />
                  <line x1="69" y1="112" x2="111" y2="112" stroke="#6b7280" strokeWidth="1.1" />
                  <line x1="78" y1="123" x2="102" y2="123" stroke="#6b7280" strokeWidth="1.1" />
                  <line x1="69" y1="134" x2="111" y2="134" stroke="#6b7280" strokeWidth="1.1" />
                </g>
              </g>

              {/* Rotating orange sky pointer triangle (matches glove physical roll) */}
              <g
                style={{
                  transformOrigin: '90px 90px',
                  transform: `rotate(${roll}deg)`,
                  transition: 'transform 180ms linear',
                  willChange: 'transform',
                }}
              >
                <polygon points="90,31 85,24 95,24" fill="#ea580c" />
              </g>

              {/* Fixed center wings reticle (represents your hand) */}
              <polyline
                points="44,90 70,90 75,96 81,96"
                fill="none"
                stroke="#f4f4f5"
                strokeWidth="1.8"
                strokeLinejoin="miter"
              />
              <polyline
                points="136,90 110,90 105,96 99,96"
                fill="none"
                stroke="#f4f4f5"
                strokeWidth="1.8"
                strokeLinejoin="miter"
              />
              <circle cx="90" cy="90" r="2.2" fill="#f4f4f5" />
            </>
          ) : (
            <>
              <line x1="34" y1="90" x2="146" y2="90" stroke="#3f3f46" strokeDasharray="3 4" />
              <line x1="90" y1="34" x2="90" y2="146" stroke="#3f3f46" strokeDasharray="3 4" />
              <rect x="62" y="80" width="56" height="20" fill="#121212" />
              <text
                x="90"
                y="94"
                textAnchor="middle"
                fill="#71717a"
                fontSize="10"
                className="mono"
              >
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
});