import { useState, useCallback } from "react";
import { GameCanvas } from "@/components/GameCanvas";
import { Scoreboard } from "@/components/Scoreboard";
import { ColorPalette } from "@/components/ColorPalette";
import { GameControls } from "@/components/GameControls";
import { toast } from "sonner";

const Index = () => {
  const [isRunning, setIsRunning] = useState(false);
  const [scores, setScores] = useState<number[]>(Array(10).fill(0));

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
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent">
            Jogo dos Quadrados Coloridos
          </h1>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Quadrados se movem pela tela, mudam de cor ao bater na borda e marcam pontos ao passar pela portinha azul!
          </p>
        </div>

        {/* Game Controls */}
        <div className="mb-8">
          <GameControls 
            isRunning={isRunning}
            onStart={handleStart}
            onPause={handlePause}
            onReset={handleReset}
          />
        </div>

        {/* Main Game Area */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left sidebar - Scoreboard */}
          <div className="lg:order-1">
            <Scoreboard scores={scores} />
          </div>

          {/* Center - Game Canvas */}
          <div className="lg:order-2">
            <GameCanvas 
              isRunning={isRunning}
              onScoreUpdate={handleScoreUpdate}
              scores={scores}
            />
          </div>

          {/* Right sidebar - Color Palette */}
          <div className="lg:order-3">
            <ColorPalette />
          </div>
        </div>

        {/* Game Rules */}
        <div className="mt-12 bg-card border border-border rounded-lg p-6 max-w-4xl mx-auto">
          <h2 className="text-2xl font-bold mb-4 text-primary">Como Jogar</h2>
          <div className="grid md:grid-cols-2 gap-6 text-sm text-muted-foreground">
            <div>
              <h3 className="font-semibold text-foreground mb-2">🎯 Objetivo</h3>
              <p>Faça os quadrados passarem pela portinha azul para marcar pontos!</p>
            </div>
            <div>
              <h3 className="font-semibold text-foreground mb-2">🎨 Mecânica</h3>
              <p>Quadrados mudam de cor ao colidir com as bordas da tela.</p>
            </div>
            <div>
              <h3 className="font-semibold text-foreground mb-2">📊 Pontuação</h3>
              <p>Cada cor tem seu próprio contador de pontos no placar.</p>
            </div>
            <div>
              <h3 className="font-semibold text-foreground mb-2">🚪 Portinha</h3>
              <p>A abertura azul na borda direita é onde os quadrados marcam pontos.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Index;
