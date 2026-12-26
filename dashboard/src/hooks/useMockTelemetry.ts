import { useEffect, useRef, useState } from 'react';
import type {
  ControlMode,
  GraphPoint,
  LogEntry,
  RobotAction,
} from '../types/telemetry';

const WINDOW_POINTS = 50; // 10 seconds at 5 visual points/sec (or bump to 200 for full 20 Hz)
const TICK_MS = 200;      // smooth 5 Hz UI update (change to 50 for full 20 Hz)

function formatTime(date = new Date()): string {
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  const ss = String(date.getSeconds()).padStart(2, '0');
  const cs = String(Math.floor(date.getMilliseconds() / 10)).padStart(2, '0');
  return `${hh}:${mm}:${ss}.${cs}`;
}

function buildInitialGraph(): GraphPoint[] {
  return Array.from({ length: WINDOW_POINTS }, (_, i) => {
    const secsAgo = ((WINDOW_POINTS - 1 - i) * TICK_MS) / 1000;
    const label = i === WINDOW_POINTS - 1 ? 'NOW' : secsAgo % 2 === 0 ? `-${secsAgo}s` : '';
    return { t: label, x: 0.12, y: -0.08, z: 1.0 };
  });
}

export function useMockTelemetry(connected: boolean, mode: ControlMode) {
  const tickRef = useRef(0);
  const lastActionRef = useRef<RobotAction>('STOP');
  const lastWarnRef = useRef(false);

  const [graphData, setGraphData] = useState<GraphPoint[]>(buildInitialGraph);
  const [pitch, setPitch] = useState(12.4);
  const [roll, setRoll] = useState(-3.8);
  const [xAccel, setXAccel] = useState(0.38);
  const [yAccel, setYAccel] = useState(-0.12);
  const [zAccel, setZAccel] = useState(1.02);
  const [action, setAction] = useState<RobotAction>('STOP');
  const [motorSpeed, setMotorSpeed] = useState(0);
  const [distanceCm, setDistanceCm] = useState(42);
  const [safetyPressed, setSafetyPressed] = useState(true);
  const [wifiSignal, setWifiSignal] = useState(-54);
  const [latencyMs, setLatencyMs] = useState(18);
  const [logs, setLogs] = useState<LogEntry[]>([
    { time: formatTime(), level: 'info', message: 'Simulator started (mock 20 Hz telemetry)' },
    { time: formatTime(), level: 'ok', message: 'MPU6050 offset calibration complete' },
  ]);

  const addLog = (level: LogEntry['level'], message: string) => {
    setLogs((prev) => [...prev.slice(-29), { time: formatTime(), level, message }]);
  };

  useEffect(() => {
    if (!connected) return;

    const id = window.setInterval(() => {
      tickRef.current += 1;
      const t = tickRef.current * 0.18;

      // Smooth simulated glove motion
      const nextPitch = Number((Math.sin(t * 0.55) * 26).toFixed(1));
      const nextRoll = Number((Math.cos(t * 0.4) * 20).toFixed(1));
      const nextX = Number((Math.sin(t * 0.55) * 0.55 + 0.1).toFixed(2));
      const nextY = Number((Math.cos(t * 0.4) * 0.25 - 0.05).toFixed(2));
      const nextZ = Number((1.0 + Math.sin(t * 0.9) * 0.06).toFixed(2));

      // Smooth obstacle sweep between 12 cm and 85 cm
      const nextDist = Math.round(48 + Math.sin(t * 0.28) * 36);
      const tooClose = nextDist <= 20;

      // Decode action & PWM (respects ESTOP and ±15° deadzone)
      let nextAction: RobotAction = 'STOP';
      let nextPwm = 0;

      if (mode === 'ESTOP') {
        nextAction = 'STOP';
        nextPwm = 0;
      } else if (tooClose) {
        nextAction = 'STOP';
        nextPwm = 0;
      } else if (mode === 'AUTO') {
        nextAction = nextDist < 38 ? 'LEFT' : 'FORWARD';
        nextPwm = nextDist < 38 ? 115 : 140;
      } else {
        // HAND mode with ±15° deadzone
        if (nextPitch > 15) {
          nextAction = 'FORWARD';
          nextPwm = Math.min(180, Math.round(Math.abs(nextPitch) * 5.8));
        } else if (nextPitch < -15) {
          nextAction = 'BACKWARD';
          nextPwm = Math.min(180, Math.round(Math.abs(nextPitch) * 5.8));
        } else if (nextRoll > 15) {
          nextAction = 'RIGHT';
          nextPwm = Math.min(180, Math.round(Math.abs(nextRoll) * 5.2));
        } else if (nextRoll < -15) {
          nextAction = 'LEFT';
          nextPwm = Math.min(180, Math.round(Math.abs(nextRoll) * 5.2));
        }
      }

      setPitch(nextPitch);
      setRoll(nextRoll);
      setXAccel(nextX);
      setYAccel(nextY);
      setZAccel(nextZ);
      setDistanceCm(nextDist);
      setAction(nextAction);
      setMotorSpeed(nextPwm);
      setSafetyPressed(mode !== 'ESTOP');
      setWifiSignal(-52 - Math.round(Math.abs(Math.sin(t * 0.3)) * 8));
      setLatencyMs(14 + Math.round(Math.abs(Math.cos(t * 0.5)) * 12));

      setGraphData((prev) => {
        const sliced = prev.slice(1).map((pt, idx, arr) => {
          const secsAgo = ((arr.length - idx) * TICK_MS) / 1000;
          return {
            ...pt,
            t: secsAgo % 2 === 0 ? `-${secsAgo}s` : '',
          };
        });
        return [...sliced, { t: 'NOW', x: nextX, y: nextY, z: nextZ }];
      });

      // Log obstacle warnings only on state change
      if (tooClose && !lastWarnRef.current) {
        addLog('warn', `HC-SR04 WARN: ${nextDist} cm <= 20 cm threshold`);
        addLog('warn', 'SAFETY OVERRIDE: Forward PWM halted');
      }
      lastWarnRef.current = tooClose;

      // Log command changes
      if (nextAction !== lastActionRef.current && mode !== 'ESTOP') {
        addLog(
          nextAction === 'STOP' ? 'info' : 'ok',
          `CMD: ${nextAction} | PWM: ${String(nextPwm).padStart(3, '0')} | PITCH: ${nextPitch >= 0 ? '+' : ''}${nextPitch.toFixed(1)}°`
        );
        lastActionRef.current = nextAction;
      }
    }, TICK_MS);

    return () => window.clearInterval(id);
  }, [connected, mode]);

  return {
    graphData,
    pitch,
    roll,
    xAccel,
    yAccel,
    zAccel,
    action,
    motorSpeed,
    distanceCm,
    safetyPressed,
    wifiSignal,
    latencyMs,
    robotVoltage: 11.8,
    robotBattery: 82,
    gloveBattery: 88,
    logs,
    addLog,
  };
}