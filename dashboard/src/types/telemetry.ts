// every component shares the same data types

export type ControlMode = 'HAND' | 'AUTO' | 'ESTOP';
export type RobotAction = 'FORWARD' | 'BACKWARD' | 'LEFT' | 'RIGHT' | 'STOP';

export interface GraphPoint {
  t: string;
  x: number;
  y: number;
  z: number;
}

export interface LogEntry {
  time: string;
  message: string;
  level: 'info' | 'warn' | 'ok';
}