import React from 'react';
import { CelestialBody } from '@/types/physics';
import { magnitude } from '@/utils/physics';
import { Atom, Gauge, Activity, Zap } from 'lucide-react';

interface InfoPanelProps {
  bodies: CelestialBody[];
  totalEnergy: number;
}

export const InfoPanel: React.FC<InfoPanelProps> = ({ bodies, totalEnergy }) => {
  const totalMass = bodies.reduce((sum, body) => sum + body.mass, 0);
  const avgVelocity = bodies.length > 0
    ? bodies.reduce((sum, body) => sum + magnitude(body.velocity), 0) / bodies.length
    : 0;

  return (
    <div className="glass-panel p-6">
      <h2 className="text-lg font-orbitron font-semibold text-secondary neon-text mb-4">
        STATISTIK
      </h2>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-muted/30 rounded-lg p-4 border border-border/30">
          <div className="flex items-center gap-2 mb-2">
            <Atom className="w-4 h-4 text-primary" />
            <span className="text-xs text-muted-foreground">Objekt</span>
          </div>
          <p className="text-2xl font-orbitron font-bold text-foreground">
            {bodies.length}
          </p>
        </div>

        <div className="bg-muted/30 rounded-lg p-4 border border-border/30">
          <div className="flex items-center gap-2 mb-2">
            <Gauge className="w-4 h-4 text-cosmic-purple" />
            <span className="text-xs text-muted-foreground">Total Massa</span>
          </div>
          <p className="text-2xl font-orbitron font-bold text-foreground">
            {totalMass.toFixed(0)}
          </p>
        </div>

        <div className="bg-muted/30 rounded-lg p-4 border border-border/30">
          <div className="flex items-center gap-2 mb-2">
            <Activity className="w-4 h-4 text-cosmic-green" />
            <span className="text-xs text-muted-foreground">Medelhastighet</span>
          </div>
          <p className="text-2xl font-orbitron font-bold text-foreground">
            {avgVelocity.toFixed(1)}
          </p>
        </div>

        <div className="bg-muted/30 rounded-lg p-4 border border-border/30">
          <div className="flex items-center gap-2 mb-2">
            <Zap className="w-4 h-4 text-cosmic-orange" />
            <span className="text-xs text-muted-foreground">Energi</span>
          </div>
          <p className="text-2xl font-orbitron font-bold text-foreground">
            {Math.abs(totalEnergy).toFixed(0)}
          </p>
        </div>
      </div>

      {/* Body list */}
      {bodies.length > 0 && (
        <div className="mt-6">
          <h3 className="text-sm font-orbitron text-muted-foreground mb-3">AKTIVA OBJEKT</h3>
          <div className="space-y-2 max-h-48 overflow-y-auto pr-2">
            {bodies.slice(0, 10).map((body, index) => (
              <div
                key={body.id}
                className="flex items-center gap-3 p-2 bg-muted/20 rounded-lg border border-border/20"
              >
                <div
                  className="w-4 h-4 rounded-full flex-shrink-0"
                  style={{
                    backgroundColor: body.color,
                    boxShadow: `0 0 8px ${body.color}`,
                  }}
                />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium truncate">
                    {body.isStar ? 'Stjärna' : 'Planet'} {index + 1}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    m: {body.mass.toFixed(0)} | v: {magnitude(body.velocity).toFixed(1)}
                  </p>
                </div>
              </div>
            ))}
            {bodies.length > 10 && (
              <p className="text-xs text-muted-foreground text-center py-2">
                +{bodies.length - 10} fler...
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
