import React from 'react';
import { Sparkles, Sun, Moon, Rocket } from 'lucide-react';
import { CelestialBody } from '@/types/physics';
import { generateId } from '@/utils/physics';

interface PresetScenariosProps {
  onLoadScenario: (bodies: CelestialBody[]) => void;
  canvasWidth: number;
  canvasHeight: number;
}

export const PresetScenarios: React.FC<PresetScenariosProps> = ({
  onLoadScenario,
  canvasWidth,
  canvasHeight,
}) => {
  const centerX = canvasWidth / 2;
  const centerY = canvasHeight / 2;

  const scenarios = [
    {
      name: 'Solsystem',
      icon: Sun,
      color: 'text-cosmic-orange',
      bodies: [
        {
          id: generateId(),
          position: { x: centerX, y: centerY },
          velocity: { x: 0, y: 0 },
          mass: 1000,
          radius: 30,
          color: 'hsl(45, 100%, 60%)',
          trail: [],
          isStar: true,
        },
        {
          id: generateId(),
          position: { x: centerX + 100, y: centerY },
          velocity: { x: 0, y: 4 },
          mass: 10,
          radius: 8,
          color: 'hsl(200, 70%, 50%)',
          trail: [],
        },
        {
          id: generateId(),
          position: { x: centerX + 180, y: centerY },
          velocity: { x: 0, y: 3 },
          mass: 20,
          radius: 12,
          color: 'hsl(30, 80%, 50%)',
          trail: [],
        },
        {
          id: generateId(),
          position: { x: centerX + 280, y: centerY },
          velocity: { x: 0, y: 2.5 },
          mass: 30,
          radius: 14,
          color: 'hsl(150, 60%, 40%)',
          trail: [],
        },
      ],
    },
    {
      name: 'Binärt System',
      icon: Sparkles,
      color: 'text-cosmic-purple',
      bodies: [
        {
          id: generateId(),
          position: { x: centerX - 80, y: centerY },
          velocity: { x: 0, y: 2 },
          mass: 500,
          radius: 25,
          color: 'hsl(270, 80%, 60%)',
          trail: [],
          isStar: true,
        },
        {
          id: generateId(),
          position: { x: centerX + 80, y: centerY },
          velocity: { x: 0, y: -2 },
          mass: 500,
          radius: 25,
          color: 'hsl(320, 80%, 60%)',
          trail: [],
          isStar: true,
        },
      ],
    },
    {
      name: 'Månbana',
      icon: Moon,
      color: 'text-muted-foreground',
      bodies: [
        {
          id: generateId(),
          position: { x: centerX, y: centerY },
          velocity: { x: 0, y: 0 },
          mass: 800,
          radius: 25,
          color: 'hsl(210, 60%, 50%)',
          trail: [],
        },
        {
          id: generateId(),
          position: { x: centerX + 80, y: centerY },
          velocity: { x: 0, y: 5 },
          mass: 10,
          radius: 6,
          color: 'hsl(40, 20%, 70%)',
          trail: [],
        },
      ],
    },
    {
      name: 'Kaos',
      icon: Rocket,
      color: 'text-cosmic-pink',
      bodies: Array.from({ length: 8 }, (_, i) => ({
        id: generateId(),
        position: {
          x: centerX + Math.cos((i / 8) * Math.PI * 2) * 150,
          y: centerY + Math.sin((i / 8) * Math.PI * 2) * 150,
        },
        velocity: {
          x: Math.cos((i / 8) * Math.PI * 2 + Math.PI / 2) * 1.5,
          y: Math.sin((i / 8) * Math.PI * 2 + Math.PI / 2) * 1.5,
        },
        mass: 50 + Math.random() * 100,
        radius: 8 + Math.random() * 8,
        color: `hsl(${(i * 45) % 360}, 70%, 55%)`,
        trail: [],
      })),
    },
  ];

  return (
    <div className="glass-panel p-4">
      <h3 className="text-sm font-orbitron text-muted-foreground mb-3">SCENARION</h3>
      <div className="flex flex-wrap gap-2">
        {scenarios.map((scenario) => {
          const Icon = scenario.icon;
          return (
            <button
              key={scenario.name}
              onClick={() => onLoadScenario(scenario.bodies)}
              className="flex items-center gap-2 px-4 py-2 rounded-lg border border-border/50 
                         hover:border-primary/50 hover:bg-primary/5 transition-all duration-200
                         group"
            >
              <Icon className={`w-4 h-4 ${scenario.color} group-hover:scale-110 transition-transform`} />
              <span className="text-sm font-medium">{scenario.name}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
