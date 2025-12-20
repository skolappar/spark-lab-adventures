import React from 'react';
import { Orbit, Sparkles } from 'lucide-react';

export const Header: React.FC = () => {
  return (
    <header className="glass-panel px-6 py-4 flex items-center justify-between">
      <div className="flex items-center gap-4">
        <div className="relative">
          <Orbit className="w-10 h-10 text-primary animate-pulse-glow" />
          <Sparkles className="w-4 h-4 text-cosmic-pink absolute -top-1 -right-1" />
        </div>
        <div>
          <h1 className="text-2xl md:text-3xl font-orbitron font-bold text-gradient-cosmic">
            GRAVITY LAB
          </h1>
          <p className="text-sm text-muted-foreground">
            Utforska universums krafter
          </p>
        </div>
      </div>

      <div className="hidden md:flex items-center gap-6">
        <div className="text-right">
          <p className="text-xs text-muted-foreground uppercase tracking-wider">STEM Challenge</p>
          <p className="text-sm font-orbitron text-primary">Fysik & Gravitation</p>
        </div>
        <div className="w-px h-10 bg-border" />
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-cosmic-green animate-pulse" />
          <span className="text-sm text-muted-foreground">Live Simulation</span>
        </div>
      </div>
    </header>
  );
};
