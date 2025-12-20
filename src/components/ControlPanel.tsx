import React from 'react';
import { Play, Pause, RotateCcw, Trash2, Eye, EyeOff, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { BodyType, BodyPreset } from '@/types/physics';

interface ControlPanelProps {
  isPaused: boolean;
  timeScale: number;
  showTrails: boolean;
  showVectors: boolean;
  selectedBodyType: BodyType;
  bodyPresets: BodyPreset[];
  onTogglePause: () => void;
  onReset: () => void;
  onClear: () => void;
  onTimeScaleChange: (value: number) => void;
  onToggleTrails: () => void;
  onToggleVectors: () => void;
  onSelectBodyType: (type: BodyType) => void;
}

export const ControlPanel: React.FC<ControlPanelProps> = ({
  isPaused,
  timeScale,
  showTrails,
  showVectors,
  selectedBodyType,
  bodyPresets,
  onTogglePause,
  onReset,
  onClear,
  onTimeScaleChange,
  onToggleTrails,
  onToggleVectors,
  onSelectBodyType,
}) => {
  return (
    <div className="glass-panel p-6 space-y-6">
      <div>
        <h2 className="text-lg font-orbitron font-semibold text-primary neon-text mb-4">
          KONTROLL
        </h2>
        
        {/* Playback controls */}
        <div className="flex gap-2 mb-6">
          <Button
            onClick={onTogglePause}
            variant="outline"
            size="lg"
            className="flex-1 border-primary/50 hover:border-primary hover:bg-primary/10"
          >
            {isPaused ? <Play className="w-5 h-5" /> : <Pause className="w-5 h-5" />}
          </Button>
          <Button
            onClick={onReset}
            variant="outline"
            size="lg"
            className="border-secondary/50 hover:border-secondary hover:bg-secondary/10"
          >
            <RotateCcw className="w-5 h-5" />
          </Button>
          <Button
            onClick={onClear}
            variant="outline"
            size="lg"
            className="border-destructive/50 hover:border-destructive hover:bg-destructive/10"
          >
            <Trash2 className="w-5 h-5" />
          </Button>
        </div>

        {/* Time scale */}
        <div className="space-y-2 mb-6">
          <label className="text-sm text-muted-foreground font-medium flex items-center justify-between">
            <span>Tidsskala</span>
            <span className="text-primary">{timeScale.toFixed(1)}x</span>
          </label>
          <Slider
            value={[timeScale]}
            onValueChange={(v) => onTimeScaleChange(v[0])}
            min={0.1}
            max={3}
            step={0.1}
            className="w-full"
          />
        </div>

        {/* Toggle buttons */}
        <div className="flex gap-2 mb-6">
          <Button
            onClick={onToggleTrails}
            variant={showTrails ? "default" : "outline"}
            size="sm"
            className={showTrails ? "bg-primary/20 border-primary" : "border-muted"}
          >
            {showTrails ? <Eye className="w-4 h-4 mr-2" /> : <EyeOff className="w-4 h-4 mr-2" />}
            Spår
          </Button>
          <Button
            onClick={onToggleVectors}
            variant={showVectors ? "default" : "outline"}
            size="sm"
            className={showVectors ? "bg-cosmic-green/20 border-cosmic-green" : "border-muted"}
          >
            <ArrowRight className="w-4 h-4 mr-2" />
            Vektorer
          </Button>
        </div>
      </div>

      {/* Body type selection */}
      <div>
        <h3 className="text-sm font-orbitron text-muted-foreground mb-3">VÄLJ OBJEKT</h3>
        <div className="grid grid-cols-2 gap-2">
          {bodyPresets.map((preset) => (
            <button
              key={preset.type}
              onClick={() => onSelectBodyType(preset.type)}
              className={`
                p-3 rounded-lg border transition-all duration-200
                flex items-center gap-3
                ${selectedBodyType === preset.type
                  ? 'border-primary bg-primary/10 shadow-[0_0_20px_hsl(var(--primary)/0.3)]'
                  : 'border-border/50 hover:border-border hover:bg-muted/50'
                }
              `}
            >
              <div
                className="w-6 h-6 rounded-full"
                style={{
                  backgroundColor: preset.color,
                  boxShadow: `0 0 10px ${preset.color}`,
                }}
              />
              <span className="text-sm font-medium">{preset.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Instructions */}
      <div className="pt-4 border-t border-border/30">
        <h3 className="text-sm font-orbitron text-muted-foreground mb-2">INSTRUKTIONER</h3>
        <ul className="text-xs text-muted-foreground space-y-1">
          <li>• Klicka och dra för att skapa objekt</li>
          <li>• Längre drag = högre hastighet</li>
          <li>• Experimentera med olika massor!</li>
        </ul>
      </div>
    </div>
  );
};
