export interface Vector2D {
  x: number;
  y: number;
}

export interface CelestialBody {
  id: string;
  position: Vector2D;
  velocity: Vector2D;
  mass: number;
  radius: number;
  color: string;
  trail: Vector2D[];
  isStar?: boolean;
}

export interface GameState {
  bodies: CelestialBody[];
  isPaused: boolean;
  timeScale: number;
  showTrails: boolean;
  showVectors: boolean;
  gravitationalConstant: number;
}

export type BodyType = 'star' | 'planet' | 'asteroid' | 'comet';

export interface BodyPreset {
  type: BodyType;
  name: string;
  mass: number;
  radius: number;
  color: string;
  isStar?: boolean;
}
