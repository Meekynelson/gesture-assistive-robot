import { Hand, Square } from 'lucide-react';
import type { ControlMode, RobotAction } from '../types/telemetry';

interface CurrentActionProps {
  connected: boolean;
  mode: ControlMode;
  action: RobotAction;
  motorSpeed: number;
  safetyButtonPressed: boolean;
}

export function CurrentAction({
  connected,
  mode,
  action,
  motorSpeed,
  safetyButtonPressed,
}: CurrentActionProps) {
  const displayCommand = !connected ? '—' : mode === 'ESTOP' ? 'STOP' : action;
  const speedPercent = connected ? Math.min(100, (motorSpeed / 255) * 100) : 0;

  const badgeText = !connected
    ? 'INPUT OFFLINE'
    : mode === 'ESTOP'
      ? 'POWER CUT'
      : action === 'STOP'
        ? 'WITHIN DEADZONE'
        : 'MOVING';

  return (
    <section className="card area-action">
      <div className="card-header">
        <span className="card-title">Current Action</span>
        <span className="card-subtitle mono">MPU6050 / DECODED</span>
      </div>

      <div className="action-top">
        <div>
          <div className="action-label mono">
            {connected ? 'ACTIVE COMMAND' : 'COMMAND UNAVAILABLE'}
          </div>
          <div className="action-command mono">{displayCommand}</div>
        </div>
        <span className="zone-badge mono">
          <Square size={9} />
          {badgeText}
        </span>
      </div>

      <div className="pwm-header mono">
        <span>MOTOR PWM</span>
        <span>
          <strong className="pwm-value-strong">
            {connected ? String(motorSpeed).padStart(3, '0') : '—'}
          </strong>{' '}
          / 255
        </span>
      </div>

      <div className="pwm-track">
        <div className="pwm-fill" style={{ width: `${speedPercent}%` }} />
        {connected && (
          <div className="pwm-thumb" style={{ left: `${speedPercent}%` }} />
        )}
        <div className="pwm-limit-mark" />
      </div>

      <div className="pwm-scale mono">
        <span>0</span>
        <span className="pwm-safe-label">180 SAFE MAX</span>
        <span>255</span>
      </div>

      <div className="safety-row">
        <span className="safety-label">
          <Hand size={16} />
          Dead-man enable
        </span>
        <span className="safety-badge mono">
          {!connected ? 'UNKNOWN' : safetyButtonPressed ? 'PRESSED' : 'RELEASED'}
        </span>
      </div>
    </section>
  );
}