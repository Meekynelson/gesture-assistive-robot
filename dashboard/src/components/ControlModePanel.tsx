import { Activity, Shield, AlertOctagon } from 'lucide-react';
import type { ControlMode } from '../types/telemetry';

interface ControlModePanelProps {
  connected: boolean;
  mode: ControlMode;
  onModeChange: (mode: ControlMode) => void;
}

export function ControlModePanel({
  connected,
  mode,
  onModeChange,
}: ControlModePanelProps) {
  return (
    <div className="modes-wrapper">
      <section className="card area-modes">
        <div className="card-header">
          <span className="card-title">Control Mode</span>
          <span className="card-subtitle mono">CONTROL</span>
        </div>

        <div className="mode-list">
          <button
            className={`mode-btn ${connected && mode === 'HAND' ? 'active' : ''}`}
            disabled={!connected}
            onClick={() => onModeChange('HAND')}
          >
            <div className="mode-btn-left">
              <Activity size={18} color={connected && mode === 'HAND' ? '#ea580c' : '#71717a'} />
              <div>
                <div className="mode-btn-title">Hand Control</div>
                <div className="mode-btn-sub">
                  {connected ? 'Glove sensor active' : 'Glove data unavailable'}
                </div>
              </div>
            </div>
            <span className="mode-status mono">
              {!connected ? 'OFFLINE' : mode === 'HAND' ? 'ACTIVE' : 'STANDBY'}
            </span>
          </button>

          <button
            className={`mode-btn ${connected && mode === 'AUTO' ? 'active' : ''}`}
            disabled={!connected}
            onClick={() => onModeChange('AUTO')}
          >
            <div className="mode-btn-left">
              <Shield size={18} color={connected && mode === 'AUTO' ? '#ea580c' : '#71717a'} />
              <div>
                <div className="mode-btn-title">Auto-Avoid Mode</div>
                <div className="mode-btn-sub">
                  {connected ? 'Obstacle safety active' : 'Robot data unavailable'}
                </div>
              </div>
            </div>
            <span className="mode-status mono">
              {!connected ? 'OFFLINE' : mode === 'AUTO' ? 'ACTIVE' : 'STANDBY'}
            </span>
          </button>

          {/* Shown inside the card on desktop only */}
          <button
            className={`estop-inline-btn estop-desktop ${connected ? 'live' : ''}`}
            disabled={!connected}
            onClick={() => onModeChange('ESTOP')}
          >
            <div className="mode-btn-left">
              <AlertOctagon size={19} />
              <div>
                <div className="estop-title">Emergency Stop</div>
                <div className="estop-sub">
                  {connected
                    ? 'Cuts motor power immediately'
                    : 'Use the physical emergency stop'}
                </div>
              </div>
            </div>
            <span className="estop-badge mono">
              {connected ? 'E-STOP' : 'UNAVAILABLE'}
            </span>
          </button>
        </div>
      </section>

      {/* Shown standalone at the very top on mobile only */}
      <button
        className={`estop-inline-btn estop-mobile area-estop ${connected ? 'live' : ''}`}
        disabled={!connected}
        onClick={() => onModeChange('ESTOP')}
      >
        <div className="mode-btn-left">
          <AlertOctagon size={19} />
          <div>
            <div className="estop-title">Emergency Stop</div>
            <div className="estop-sub">
              {connected
                ? 'Cuts motor power immediately'
                : 'Use the physical emergency stop'}
            </div>
          </div>
        </div>
        <span className="estop-badge mono">
          {connected ? 'E-STOP' : 'UNAVAILABLE'}
        </span>
      </button>
    </div>
  );
}