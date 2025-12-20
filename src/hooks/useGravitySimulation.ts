import { useState, useCallback, useRef, useEffect } from 'react';
import { CelestialBody, BodyType, BodyPreset, Vector2D, GameState } from '@/types/physics';
import {
  calculateGravitationalForce,
  updateBody,
  checkCollision,
  mergeBodies,
  generateId,
  add,
  magnitude,
} from '@/utils/physics';

const BODY_PRESETS: BodyPreset[] = [
  { type: 'star', name: 'Stjärna', mass: 1000, radius: 30, color: 'hsl(45, 100%, 60%)', isStar: true },
  { type: 'planet', name: 'Planet', mass: 50, radius: 12, color: 'hsl(210, 70%, 50%)' },
  { type: 'asteroid', name: 'Asteroid', mass: 10, radius: 6, color: 'hsl(30, 30%, 50%)' },
  { type: 'comet', name: 'Komet', mass: 5, radius: 4, color: 'hsl(180, 60%, 70%)' },
];

const COLORS: Record<BodyType, string[]> = {
  star: ['hsl(45, 100%, 60%)', 'hsl(30, 100%, 55%)', 'hsl(0, 80%, 60%)', 'hsl(200, 80%, 70%)'],
  planet: ['hsl(210, 70%, 50%)', 'hsl(150, 60%, 45%)', 'hsl(280, 60%, 55%)', 'hsl(30, 80%, 50%)'],
  asteroid: ['hsl(30, 30%, 50%)', 'hsl(40, 20%, 45%)', 'hsl(20, 25%, 40%)'],
  comet: ['hsl(180, 60%, 70%)', 'hsl(200, 70%, 65%)', 'hsl(160, 50%, 60%)'],
};

export function useGravitySimulation() {
  const [gameState, setGameState] = useState<GameState>({
    bodies: [],
    isPaused: false,
    timeScale: 1,
    showTrails: true,
    showVectors: false,
    gravitationalConstant: 6.674,
  });

  const [selectedBodyType, setSelectedBodyType] = useState<BodyType>('planet');
  const animationFrameRef = useRef<number>();
  const lastTimeRef = useRef<number>(0);

  const calculateTotalEnergy = useCallback((bodies: CelestialBody[], G: number): number => {
    let kineticEnergy = 0;
    let potentialEnergy = 0;

    bodies.forEach((body) => {
      // Kinetic energy: 0.5 * m * v^2
      const v = magnitude(body.velocity);
      kineticEnergy += 0.5 * body.mass * v * v;
    });

    // Potential energy between all pairs
    for (let i = 0; i < bodies.length; i++) {
      for (let j = i + 1; j < bodies.length; j++) {
        const dx = bodies[j].position.x - bodies[i].position.x;
        const dy = bodies[j].position.y - bodies[i].position.y;
        const r = Math.sqrt(dx * dx + dy * dy);
        if (r > 0) {
          potentialEnergy -= (G * bodies[i].mass * bodies[j].mass) / r;
        }
      }
    }

    return kineticEnergy + potentialEnergy;
  }, []);

  const simulate = useCallback((timestamp: number) => {
    if (lastTimeRef.current === 0) {
      lastTimeRef.current = timestamp;
    }

    const deltaTime = (timestamp - lastTimeRef.current) / 1000;
    lastTimeRef.current = timestamp;

    setGameState((prev) => {
      if (prev.isPaused || prev.bodies.length === 0) {
        return prev;
      }

      const dt = deltaTime * prev.timeScale * 2;
      let newBodies = [...prev.bodies];

      // Calculate forces for each body
      const forces: Vector2D[] = newBodies.map(() => ({ x: 0, y: 0 }));

      for (let i = 0; i < newBodies.length; i++) {
        for (let j = i + 1; j < newBodies.length; j++) {
          const force = calculateGravitationalForce(
            newBodies[i],
            newBodies[j],
            prev.gravitationalConstant
          );

          forces[i] = add(forces[i], force);
          forces[j] = add(forces[j], { x: -force.x, y: -force.y });
        }
      }

      // Update positions and velocities
      newBodies = newBodies.map((body, i) =>
        updateBody(body, forces[i], dt, 100)
      );

      // Handle collisions
      const toRemove = new Set<string>();
      const mergedBodies: CelestialBody[] = [];

      for (let i = 0; i < newBodies.length; i++) {
        if (toRemove.has(newBodies[i].id)) continue;

        for (let j = i + 1; j < newBodies.length; j++) {
          if (toRemove.has(newBodies[j].id)) continue;

          if (checkCollision(newBodies[i], newBodies[j])) {
            const merged = mergeBodies(newBodies[i], newBodies[j]);
            mergedBodies.push(merged);
            toRemove.add(newBodies[i].id);
            toRemove.add(newBodies[j].id);
            break;
          }
        }
      }

      newBodies = [
        ...newBodies.filter((b) => !toRemove.has(b.id)),
        ...mergedBodies,
      ];

      return { ...prev, bodies: newBodies };
    });

    animationFrameRef.current = requestAnimationFrame(simulate);
  }, []);

  useEffect(() => {
    animationFrameRef.current = requestAnimationFrame(simulate);
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [simulate]);

  const addBody = useCallback((position: Vector2D, velocity: Vector2D) => {
    const preset = BODY_PRESETS.find((p) => p.type === selectedBodyType) || BODY_PRESETS[1];
    const colors = COLORS[selectedBodyType];
    const randomColor = colors[Math.floor(Math.random() * colors.length)];

    const newBody: CelestialBody = {
      id: generateId(),
      position,
      velocity,
      mass: preset.mass * (0.8 + Math.random() * 0.4),
      radius: preset.radius * (0.9 + Math.random() * 0.2),
      color: randomColor,
      trail: [],
      isStar: preset.isStar,
    };

    setGameState((prev) => ({
      ...prev,
      bodies: [...prev.bodies, newBody],
    }));
  }, [selectedBodyType]);

  const togglePause = useCallback(() => {
    setGameState((prev) => ({ ...prev, isPaused: !prev.isPaused }));
  }, []);

  const reset = useCallback(() => {
    setGameState((prev) => ({
      ...prev,
      bodies: prev.bodies.map((body) => ({
        ...body,
        trail: [],
      })),
    }));
  }, []);

  const clear = useCallback(() => {
    setGameState((prev) => ({
      ...prev,
      bodies: [],
    }));
  }, []);

  const setTimeScale = useCallback((scale: number) => {
    setGameState((prev) => ({ ...prev, timeScale: scale }));
  }, []);

  const toggleTrails = useCallback(() => {
    setGameState((prev) => ({ ...prev, showTrails: !prev.showTrails }));
  }, []);

  const toggleVectors = useCallback(() => {
    setGameState((prev) => ({ ...prev, showVectors: !prev.showVectors }));
  }, []);

  const loadScenario = useCallback((bodies: CelestialBody[]) => {
    setGameState((prev) => ({
      ...prev,
      bodies: bodies.map((b) => ({ ...b, id: generateId(), trail: [] })),
    }));
  }, []);

  const totalEnergy = calculateTotalEnergy(
    gameState.bodies,
    gameState.gravitationalConstant
  );

  return {
    gameState,
    selectedBodyType,
    bodyPresets: BODY_PRESETS,
    totalEnergy,
    addBody,
    togglePause,
    reset,
    clear,
    setTimeScale,
    toggleTrails,
    toggleVectors,
    setSelectedBodyType,
    loadScenario,
  };
}
