import { useCallback, useState } from 'react';
import { ConnectionBar } from './components/ConnectionBar';
import { HandMovementGraph } from './components/HandMovementGraph';
import { CurrentAction } from './components/CurrentAction';
import { HandTilt } from './components/HandTilt';
import { ControlModePanel } from './components/ControlModePanel';
import { ObstacleDistance } from './components/ObstacleDistance';
import { ActivityLog } from './components/ActivityLog';
import { SessionClock } from './components/SessionClock';
import { useMockTelemetry } from './hooks/useMockTelemetry';
import type { ControlMode } from './types/telemetry';
import './App.css';

const EMPTY_LOGS: never[] = [];

export function App() {
  const [connected, setConnected] = useState(true);
  const [mode, setMode] = useState<ControlMode>('HAND');

  const telemetry = useMockTelemetry(connected, mode);

  const handleToggleConnection = useCallback(() => {
    setConnected((prev) => {
      const next = !prev;
      telemetry.addLog(
        next ? 'ok' : 'warn',
        next ? 'Connected to simulator stream' : 'Connection paused by user'
      );
      return next;
    });
  }, [telemetry.addLog]);

  const handleModeChange = useCallback(
    (newMode: ControlMode) => {
      setMode(newMode);
      telemetry.addLog(
        newMode === 'ESTOP' ? 'warn' : 'info',
        newMode === 'ESTOP'
          ? 'EMERGENCY STOP triggered from dashboard'
          : `Control mode switched to ${newMode}`
      );
    },
    [telemetry.addLog]
  );

  return (
    <div className="app-shell">
      <ConnectionBar
        connected={connected}
        onToggleConnection={handleToggleConnection}
        wifiSignal={telemetry.wifiSignal}
        latencyMs={telemetry.latencyMs}
        robotVoltage={telemetry.robotVoltage}
        robotBattery={telemetry.robotBattery}
        gloveBattery={telemetry.gloveBattery}
      />

      <main className="main-content">
        <div className="page-header">
          <div>
            <div className="eyebrow mono">RUN-ASSIST / OPERATIONS</div>
            <h1>Robot Monitor &amp; Control</h1>
          </div>
          <SessionClock />
        </div>

        <div className="bento-grid">
          {/* TOP ROW — Left: Hand Movement Graph */}
          <HandMovementGraph
            connected={connected}
            data={telemetry.graphData}
            pitch={telemetry.pitch}
            roll={telemetry.roll}
            xAccel={telemetry.xAccel}
            yAccel={telemetry.yAccel}
            zAccel={telemetry.zAccel}
          />

          {/* TOP ROW — Right: Control Mode + Obstacle Distance stacked */}
          <div className="bento-top-right">
            <ControlModePanel
              connected={connected}
              mode={mode}
              onModeChange={handleModeChange}
            />
            <ObstacleDistance
              connected={connected}
              distanceCm={telemetry.distanceCm}
              stopThresholdCm={20}
            />
          </div>

          {/* BOTTOM ROW — Left: Current Action + Hand Tilt side-by-side */}
          <div className="bento-bottom-left">
            <CurrentAction
              connected={connected}
              mode={mode}
              action={telemetry.action}
              motorSpeed={telemetry.motorSpeed}
              safetyButtonPressed={telemetry.safetyPressed}
            />
            <HandTilt
              connected={connected}
              pitch={telemetry.pitch}
              roll={telemetry.roll}
            />
          </div>

          {/* BOTTOM ROW — Right: Activity Log (locked to same row!) */}
          <ActivityLog
            connected={connected}
            entries={connected ? telemetry.logs : EMPTY_LOGS}
          />
        </div>
      </main>

      <footer className="footer-bar mono">
        <span>NODE 01 &nbsp;/&nbsp; MPU6050 · HC-SR04 · MOTOR PWM</span>
        <span>LOCAL NETWORK &nbsp;/&nbsp; SIMULATOR MODE</span>
      </footer>
    </div>
  );
}

export default App;