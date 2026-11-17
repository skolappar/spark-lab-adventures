import React, { useState, useEffect, useCallback } from 'react';
import { Header } from '@/components/Header';
import { GravityCanvas } from '@/components/GravityCanvas';
import { ControlPanel } from '@/components/ControlPanel';
import { InfoPanel } from '@/components/InfoPanel';
import { PresetScenarios } from '@/components/PresetScenarios';
import { AskProfessor } from '@/components/AskProfessor';
import { ChallengePanel } from '@/components/ChallengePanel';
import { sfx } from '@/lib/sound';
import { useGravitySimulation } from '@/hooks/useGravitySimulation';

const Index = () => {
  const [canvasSize, setCanvasSize] = useState({ width: 800, height: 600 });
  
  const {
    gameState,
    selectedBodyType,
    bodyPresets,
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
  } = useGravitySimulation();

  const updateCanvasSize = useCallback(() => {
    const container = document.getElementById('canvas-container');
    if (container) {
      const width = Math.min(container.clientWidth, window.innerWidth - 400);
      const height = Math.min(window.innerHeight - 250, 700);
      setCanvasSize({ width: Math.max(400, width), height: Math.max(400, height) });
    }
  }, []);

  useEffect(() => {
    updateCanvasSize();
    window.addEventListener('resize', updateCanvasSize);
    return () => window.removeEventListener('resize', updateCanvasSize);
  }, [updateCanvasSize]);

  return (
    <div className="min-h-screen bg-background overflow-hidden">
      {/* Animated background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-cosmic-purple/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-cosmic-cyan/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
        <div className="absolute top-1/2 right-1/3 w-64 h-64 bg-cosmic-pink/5 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }} />
      </div>

      <div className="relative z-10 flex flex-col h-screen p-4 gap-4">
        <Header />

        <div className="flex-1 flex flex-col lg:flex-row gap-4 overflow-hidden">
          {/* Left sidebar - Controls */}
          <div className="lg:w-72 flex-shrink-0 overflow-y-auto">
            <ControlPanel
              isPaused={gameState.isPaused}
              timeScale={gameState.timeScale}
              showTrails={gameState.showTrails}
              showVectors={gameState.showVectors}
              selectedBodyType={selectedBodyType}
              bodyPresets={bodyPresets}
              onTogglePause={togglePause}
              onReset={reset}
              onClear={clear}
              onTimeScaleChange={setTimeScale}
              onToggleTrails={toggleTrails}
              onToggleVectors={toggleVectors}
              onSelectBodyType={setSelectedBodyType}
            />
          </div>

          {/* Main canvas area */}
          <div className="flex-1 flex flex-col gap-4 min-w-0">
            <PresetScenarios
              onLoadScenario={loadScenario}
              canvasWidth={canvasSize.width}
              canvasHeight={canvasSize.height}
            />
            
            <div id="canvas-container" className="flex-1 flex items-center justify-center">
              <GravityCanvas
                bodies={gameState.bodies}
                showTrails={gameState.showTrails}
                showVectors={gameState.showVectors}
                onCanvasClick={(p, v) => { sfx.launch(); addBody(p, v); }}
                width={canvasSize.width}
                height={canvasSize.height}
              />
            </div>
          </div>

          {/* Right sidebar - Info */}
          <div className="lg:w-72 flex-shrink-0 overflow-y-auto space-y-4">
            <ChallengePanel bodies={gameState.bodies} />
            <InfoPanel
              bodies={gameState.bodies}
              totalEnergy={totalEnergy}
            />
            <AskProfessor bodies={gameState.bodies} />
          </div>
        </div>

        {/* Footer */}
        <footer className="text-center py-2">
          <p className="text-xs text-muted-foreground">
            Gravity Lab — Ett STEM-experiment för att utforska Newtons gravitationslag
          </p>
        </footer>
      </div>
    </div>
  );
};

export default Index;
