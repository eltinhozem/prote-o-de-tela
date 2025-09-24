import { useState, useCallback } from "react";
import { GameCanvas } from "@/components/GameCanvas";
import { Scoreboard } from "@/components/Scoreboard";
import { ColorPalette } from "@/components/ColorPalette";
import { GameControls } from "@/components/GameControls";
import { toast } from "sonner";
import { useEffect, useState as useReactState } from "react";

const Index = () => {
  const [isRunning, setIsRunning] = useState(false);
  const [scores, setScores] = useState<number[]>(Array(10).fill(0));
  const [canvasSize, setCanvasSize] = useReactState({ width: 0, height: 0 });

  useEffect(() => {
    const updateCanvasSize = () => {
      setCanvasSize({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };

    updateCanvasSize();
    window.addEventListener('resize', updateCanvasSize);
    
    return () => window.removeEventListener('resize', updateCanvasSize);
  }, []);

  const handleScoreUpdate = useCallback((colorIndex: number) => {
    setScores(prev => {
      const newScores = [...prev];
      newScores[colorIndex]++;
      return newScores;
    });
    toast(`Ponto marcado! Cor ${colorIndex + 1}`, {
      duration: 1000,
    });
  }, []);

  const handleStart = () => {
    setIsRunning(true);
    toast("Jogo iniciado! 🎮");
  };

  const handlePause = () => {
    setIsRunning(false);
    toast("Jogo pausado ⏸️");
  };

  const handleReset = () => {
    setIsRunning(false);
    setScores(Array(10).fill(0));
    toast("Jogo resetado! 🔄");
  };

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-background">
      {/* Game Canvas - Fullscreen */}
      <GameCanvas 
        isRunning={isRunning}
        onScoreUpdate={handleScoreUpdate}
        scores={scores}
        canvasWidth={canvasSize.width}
        canvasHeight={canvasSize.height}
      />

      {/* UI Overlay */}
      <div className="absolute inset-0 pointer-events-none">
        
        {/* Show header and controls only when game is NOT running */}
        {!isRunning && (
          <>
            {/* Header */}
            <div className="absolute top-4 left-1/2 transform -translate-x-1/2 pointer-events-auto animate-fade-in">
              <div className="bg-card/90 backdrop-blur-sm border border-border rounded-lg px-6 py-3 shadow-xl">
                <h1 className="text-2xl font-bold bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent text-center">
                  Jogo dos Quadrados (7 + 10)
                </h1>
              </div>
            </div>

            {/* Game Controls */}
            <div className="absolute top-20 left-1/2 transform -translate-x-1/2 pointer-events-auto animate-fade-in">
              <div className="bg-card/90 backdrop-blur-sm border border-border rounded-lg p-4 shadow-xl">
                <GameControls 
                  isRunning={isRunning}
                  onStart={handleStart}
                  onPause={handlePause}
                  onReset={handleReset}
                />
              </div>
            </div>

            {/* Right Sidebar - Color Palette (only when not running) */}
            <div className="absolute right-4 top-1/2 transform -translate-y-1/2 pointer-events-auto animate-fade-in">
              <div className="bg-card/90 backdrop-blur-sm border border-border rounded-lg shadow-xl">
                <ColorPalette />
              </div>
            </div>

            {/* Bottom Info */}
            <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 pointer-events-auto animate-fade-in">
              <div className="bg-card/90 backdrop-blur-sm border border-border rounded-lg px-4 py-2 shadow-xl">
                <p className="text-sm text-muted-foreground text-center">
                  7 quadrados ativos colidem entre si • Mudam cor só ao bater na borda • Portinha azul marca pontos
                </p>
              </div>
            </div>
          </>
        )}

        {/* Scoreboard - Always visible */}
        <div className="absolute left-4 top-1/2 transform -translate-y-1/2 pointer-events-auto">
          <div className="bg-card/95 backdrop-blur-sm border border-border rounded-lg shadow-xl">
            <Scoreboard scores={scores} />
          </div>
        </div>

        {/* Pause/Reset buttons when game is running */}
        {isRunning && (
          <div className="absolute top-4 left-1/2 transform -translate-x-1/2 pointer-events-auto animate-fade-in">
            <div className="bg-card/90 backdrop-blur-sm border border-border rounded-lg p-4 shadow-xl">
              <GameControls 
                isRunning={isRunning}
                onStart={handleStart}
                onPause={handlePause}
                onReset={handleReset}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Index;
