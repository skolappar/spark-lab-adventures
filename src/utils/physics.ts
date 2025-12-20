import { Vector2D, CelestialBody } from '@/types/physics';

export const G = 6.674; // Gravitational constant (scaled for simulation)

export function distance(a: Vector2D, b: Vector2D): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  return Math.sqrt(dx * dx + dy * dy);
}

export function normalize(v: Vector2D): Vector2D {
  const mag = Math.sqrt(v.x * v.x + v.y * v.y);
  if (mag === 0) return { x: 0, y: 0 };
  return { x: v.x / mag, y: v.y / mag };
}

export function magnitude(v: Vector2D): number {
  return Math.sqrt(v.x * v.x + v.y * v.y);
}

export function subtract(a: Vector2D, b: Vector2D): Vector2D {
  return { x: a.x - b.x, y: a.y - b.y };
}

export function add(a: Vector2D, b: Vector2D): Vector2D {
  return { x: a.x + b.x, y: a.y + b.y };
}

export function multiply(v: Vector2D, scalar: number): Vector2D {
  return { x: v.x * scalar, y: v.y * scalar };
}

export function calculateGravitationalForce(
  body1: CelestialBody,
  body2: CelestialBody,
  G: number
): Vector2D {
  const r = distance(body1.position, body2.position);
  if (r < body1.radius + body2.radius) {
    return { x: 0, y: 0 }; // Collision - no force
  }
  
  const forceMagnitude = (G * body1.mass * body2.mass) / (r * r);
  const direction = normalize(subtract(body2.position, body1.position));
  
  return multiply(direction, forceMagnitude);
}

export function updateBody(
  body: CelestialBody,
  force: Vector2D,
  dt: number,
  maxTrailLength: number = 100
): CelestialBody {
  // F = ma, so a = F/m
  const acceleration = multiply(force, 1 / body.mass);
  
  // Update velocity: v = v + a*dt
  const newVelocity = add(body.velocity, multiply(acceleration, dt));
  
  // Update position: p = p + v*dt
  const newPosition = add(body.position, multiply(newVelocity, dt));
  
  // Update trail
  const newTrail = [...body.trail, { ...body.position }];
  if (newTrail.length > maxTrailLength) {
    newTrail.shift();
  }
  
  return {
    ...body,
    position: newPosition,
    velocity: newVelocity,
    trail: newTrail,
  };
}

export function checkCollision(body1: CelestialBody, body2: CelestialBody): boolean {
  const r = distance(body1.position, body2.position);
  return r < body1.radius + body2.radius;
}

export function mergeBodies(body1: CelestialBody, body2: CelestialBody): CelestialBody {
  const totalMass = body1.mass + body2.mass;
  
  // Conservation of momentum
  const newVelocity: Vector2D = {
    x: (body1.velocity.x * body1.mass + body2.velocity.x * body2.mass) / totalMass,
    y: (body1.velocity.y * body1.mass + body2.velocity.y * body2.mass) / totalMass,
  };
  
  // Center of mass
  const newPosition: Vector2D = {
    x: (body1.position.x * body1.mass + body2.position.x * body2.mass) / totalMass,
    y: (body1.position.y * body1.mass + body2.position.y * body2.mass) / totalMass,
  };
  
  // New radius based on combined volume
  const newRadius = Math.cbrt(body1.radius ** 3 + body2.radius ** 3);
  
  // Keep the larger body's properties
  const largerBody = body1.mass > body2.mass ? body1 : body2;
  
  return {
    id: largerBody.id,
    position: newPosition,
    velocity: newVelocity,
    mass: totalMass,
    radius: newRadius,
    color: largerBody.color,
    trail: largerBody.trail,
    isStar: largerBody.isStar || (body1.mass > body2.mass ? body1.isStar : body2.isStar),
  };
}

export function calculateOrbitalVelocity(
  centralMass: number,
  orbitRadius: number,
  G: number
): number {
  return Math.sqrt((G * centralMass) / orbitRadius);
}

export function generateId(): string {
  return Math.random().toString(36).substring(2, 11);
}
