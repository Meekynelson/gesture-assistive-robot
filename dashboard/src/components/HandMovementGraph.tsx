import { memo } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  ReferenceLine,
} from 'recharts';
import { WifiOff } from 'lucide-react';
import type { GraphPoint } from '../types/telemetry';

interface HandMovementGraphProps {
  connected: boolean;
  data: GraphPoint[];
  pitch: number;
  roll: number;
  xAccel: number;
  yAccel: number;
  zAccel: number;
}

interface EndDotProps {
  cx?: number;
  cy?: number;
  index?: number;
  stroke?: string;
}

export const HandMovementGraph = memo(function HandMovementGraph({
  connected,
  data,
  pitch,
  roll,
  xAccel,
  yAccel,
  zAccel,
}: HandMovementGraphProps) {
  const formatG = (val: number) => `${val >= 0 ? '+' : ''}${val.toFixed(2)} g`;
  const formatDeg = (val: number) => `${val >= 0 ? '+' : ''}${val.toFixed(1)}°`;

  const chartData = connected ? data : data.map((d) => ({ t: d.t }));
  const lastIndex = chartData.length - 1;

  const renderEndDot = ({ cx, cy, index, stroke }: EndDotProps) => {
    if (!connected || index !== lastIndex || cx === undefined || cy === undefined) {
      return <g key={index} />;
    }
    return <circle key={index} cx={cx} cy={cy} r={2.8} fill={stroke} />;
  };

  return (
    <section className="card area-graph">
      <div className="card-header">
        <div className="graph-header-left">
          <span className="card-title">Hand Movement Graph</span>
          <span className="card-subtitle mono">MPU6050 / 3-AXIS ACCELERATION</span>
        </div>
        <span className="status-pill mono">
          <span className={`status-dot ${connected ? 'online' : 'offline'}`} />
          {connected ? 'LIVE · 20 Hz' : 'OFFLINE'}
        </span>
      </div>

      <div className="graph-wrapper">
        <ResponsiveContainer width="100%" height="100%" minWidth={0}>
          <LineChart
            data={chartData}
            margin={{ top: 18, right: 12, left: -12, bottom: 0 }}
          >
            <CartesianGrid stroke="#222222" vertical={true} horizontal={true} />
            <XAxis
              dataKey="t"
              stroke="#52525b"
              tick={{ fontSize: 12, fill: '#71717a', fontFamily: 'monospace' }}
              axisLine={{ stroke: '#262626' }}
              tickLine={false}
            />
            <YAxis
              domain={[-1, 1.5]}
              ticks={[-1, -0.5, 0, 0.5, 1, 1.5]}
              tickFormatter={(v) => (v > 0 ? `+${v.toFixed(1)}` : v.toFixed(1))}
              stroke="#52525b"
              tick={{ fontSize: 12, fill: '#71717a', fontFamily: 'monospace' }}
              axisLine={false}
              tickLine={false}
              label={{
                value: 'g',
                position: 'top',
                offset: 11,
                dx: -10,
                fill: '#71717a',
                fontSize: 12,
                fontFamily: 'monospace',
              }}
            />
            <ReferenceLine y={0} stroke="#52525b" strokeDasharray="3 3" />
            <Line
              type="monotone"
              dataKey="x"
              stroke="#ea580c"
              strokeWidth={1.6}
              dot={renderEndDot}
              isAnimationActive={false}
            />
            <Line
              type="monotone"
              dataKey="y"
              stroke="#71717a"
              strokeWidth={1.4}
              dot={renderEndDot}
              isAnimationActive={false}
            />
            <Line
              type="monotone"
              dataKey="z"
              stroke="#f4f4f5"
              strokeWidth={1.5}
              dot={renderEndDot}
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>

        {!connected && (
          <div className="graph-offline-overlay">
            <WifiOff size={20} color="#71717a" />
            <div className="graph-offline-title">Waiting for telemetry</div>
            <div className="graph-offline-sub mono">
              WebSocket offline · no live readings
            </div>
          </div>
        )}
      </div>

      <div className="graph-legend mono">
        <div className="legend-items">
          <span className="legend-item">
            <span className="legend-line" style={{ background: '#ea580c' }} />
            X-accel <span className="legend-val">{connected ? formatG(xAccel) : '— g'}</span>
          </span>
          <span className="legend-item">
            <span className="legend-line" style={{ background: '#71717a' }} />
            Y-accel <span className="legend-val">{connected ? formatG(yAccel) : '— g'}</span>
          </span>
          <span className="legend-item">
            <span className="legend-line" style={{ background: '#f4f4f5' }} />
            Z-accel <span className="legend-val">{connected ? formatG(zAccel) : '— g'}</span>
          </span>
        </div>
        <span>
          WINDOW <span className="legend-val">10.0 s</span>
        </span>
      </div>

      <div className="graph-footer mono">
        <span>
          PITCH <span className="graph-footer-val">{connected ? formatDeg(pitch) : '—°'}</span>
          &nbsp;&nbsp;|&nbsp;&nbsp;
          ROLL <span className="graph-footer-val">{connected ? formatDeg(roll) : '—°'}</span>
          &nbsp;&nbsp;|&nbsp;&nbsp;
          ---- DEADZONE <span className="graph-footer-val">±15°</span>
        </span>
        <span>{connected ? '200 SAMPLES / CHANNEL' : 'NO INCOMING SAMPLES'}</span>
      </div>
    </section>
  );
});