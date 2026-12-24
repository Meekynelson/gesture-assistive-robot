import { useState } from 'react';
import { ConnectionBar } from './components/ConnectionBar';
import { HandMovementGraph } from './components/HandMovementGraph';
import { CurrentAction } from './components/CurrentAction';
import { HandTilt } from './components/HandTilt';
import { ControlModePanel } from './components/ControlModePanel';
import { ObstacleDistance } from './components/ObstacleDistance';
import { ActivityLog } from './components/ActivityLog';
import type { ControlMode, GraphPoint, LogEntry, RobotAction } from './types/telemetry';
import './App.css';

const MOCK_GRAPH_DATA: GraphPoint[] = [
  { t: '-10s', x: 0.12, y: -0.1, z: 0.98 },
  { t: '-8s', x: 0.15, y: -0.08, z: 1.01 },
  { t: '-6s', x: 0.52, y: -0.22, z: 0.95 },
  { t: '-4s', x: 0.25, y: -0.25, z: 1.05 },
  { t: '-2s', x: 0.22, y: -0.18, z: 0.99 },
  { t: 'NOW', x: 0.38, y: -0.12, z: 1.02 },
];

const INITIAL_LOGS: LogEntry[] = [
  { time: '15:42:01.12', message: 'WS handshake established (192.168.1.42:80)', level: 'info' },
  { time: '15:42:01.40', message: 'MPU6050 offset calibration complete', level: 'info' },
  { time: '15:42:04.88', message: 'CMD: FORWARD | PWM: 132 | PITCH: +21.4°', level: 'info' },
  { time: '15:42:07.15', message: 'HC-SR04 WARN: 19 cm < 20 cm threshold', level: 'warn' },
  { time: '15:42:07.16', message: 'SAFETY OVERRIDE: Forward PWM halted', level: 'warn' },
  { time: '15:42:09.02', message: 'Watchdog heartbeat OK (delta: 48ms)', level: 'ok' },
];

export function App() {
  const [connected, setConnected] = useState(true);
  const [mode, setMode] = useState<ControlMode>('HAND');
  const [logs, setLogs] = useState<LogEntry[]>(INITIAL_LOGS);

  const action: RobotAction = mode === 'ESTOP' ? 'STOP' : 'STOP';
  const motorSpeed = connected && mode !== 'ESTOP' ? 0 : 0;
  const pitch = 12.4;
  const roll = -3.8;
  const distanceCm = 42;

  const handleToggleConnection = () => {
    setConnected((prev) => !prev);
  };

  const handleModeChange = (newMode: ControlMode) => {
    setMode(newMode);
    const now = new Date();
    const time = now.toTimeString().slice(0, 8) + '.00';
    const message =
      newMode === 'ESTOP'
        ? 'EMERGENCY STOP triggered from dashboard'
        : `Control mode switched to ${newMode}`;
    setLogs((prev) => [
      ...prev,
      { time, message, level: newMode === 'ESTOP' ? 'warn' : 'info' },
    ]);
  };

  return (
    <div className="app-shell">
      <ConnectionBar
        connected={connected}
        onToggleConnection={handleToggleConnection}
        wifiSignal={-54}
        latencyMs={18}
        robotVoltage={11.8}
        robotBattery={82}
        gloveBattery={88}
      />

      <main className="main-content">
        <div className="page-header">
          <div>
            <div className="eyebrow mono">RUN-ASSIST / OPERATIONS</div>
            <h1>Robot Monitor &amp; Control</h1>
          </div>
          <div className="session-info mono">
            LOCAL SESSION &nbsp;|&nbsp; 15:42:09.02
          </div>
        </div>

        <div className="bento-grid">
          {/* Left Column */}
          <div className="bento-left">
            <HandMovementGraph
              connected={connected}
              data={MOCK_GRAPH_DATA}
              pitch={pitch}
              roll={roll}
              xAccel={0.38}
              yAccel={-0.12}
              zAccel={1.02}
            />

            <div className="bento-left-bottom">
              <CurrentAction
                connected={connected}
                mode={mode}
                action={action}
                motorSpeed={motorSpeed}
                safetyButtonPressed={mode !== 'ESTOP'}
              />

              <HandTilt
                connected={connected}
                pitch={pitch}
                roll={roll}
              />
            </div>
          </div>

          {/* Right Column */}
          <div className="bento-right">
            <ControlModePanel
              connected={connected}
              mode={mode}
              onModeChange={handleModeChange}
            />

            <ObstacleDistance
              connected={connected}
              distanceCm={distanceCm}
              stopThresholdCm={20}
            />

            <ActivityLog
              connected={connected}
              entries={connected ? logs : []}
            />
          </div>
        </div>
      </main>

      <footer className="footer-bar mono">
        <span>NODE 01 &nbsp;/&nbsp; MPU6050 · HC-SR04 · MOTOR PWM</span>
        <span>LOCAL NETWORK &nbsp;/&nbsp; 192.168.1.42:80</span>
      </footer>
    </div>
  );
}

export default App;