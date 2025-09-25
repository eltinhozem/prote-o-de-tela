import { useState, useCallback, useEffect, useRef } from "react";
import { GameCanvas } from "@/components/GameCanvas";
import { Scoreboard } from "@/components/Scoreboard";
import { toast } from "sonner";

const Index = () => {
  // Start automatically
  const [isRunning, setIsRunning] = useState(true);
  const [scores, setScores] = useState<number[]>([0]); // Only one score for blue squares
  const [canvasSize, setCanvasSize] = useState({ width: 0, height: 0 });
  const SIDEBAR_WIDTH = 260; // Right scoreboard area width
  const frameRef = useRef<HTMLDivElement>(null);

  // Measure the inner frame size precisely so the canvas drawing buffer matches
  useEffect(() => {
    const el = frameRef.current;
    if (!el) return;

    const resize = () => {
      const rect = el.getBoundingClientRect();
      setCanvasSize({ width: Math.floor(rect.width), height: Math.floor(rect.height) });
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    window.addEventListener('resize', resize);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', resize);
    };
  }, [setCanvasSize]);

  const handleScoreUpdate = useCallback((colorIndex: number) => {
    setScores(prev => {
      const newScores = [...prev];
      newScores[0]++; // Always increment the first (and only) score since all squares are blue
      return newScores;
    });
    toast(`Ponto marcado!`, {
      duration: 1000,
    });
  }, []);

  // Notify once on mount that the game started automatically
  useEffect(() => {
    toast("Jogo iniciado automaticamente! 🎮");
  }, []);

  return (
    <div className="w-screen h-screen overflow-hidden flex" style={{ backgroundColor: "#D9F2FF" }}>
      {/* Main play area with white frame */}
      <div className="flex-1 h-full p-3">
        <div ref={frameRef} className="w-full h-full border-8 border-white">
          <GameCanvas 
            isRunning={isRunning}
            onScoreUpdate={handleScoreUpdate}
            canvasWidth={canvasSize.width}
            canvasHeight={canvasSize.height}
          />
        </div>
      </div>

      {/* Right scoreboard sidebar */}
      <div 
        className="h-full" 
        style={{ width: `${SIDEBAR_WIDTH}px`, backgroundColor: "#D9F2FF" }}
      >
        <div className="h-full flex flex-col">
          <div className="px-6 pt-6">
            <h2 className="text-2xl text-black">Pontuação</h2>
          </div>
          <div className="flex-1 flex items-center justify-end pr-6">
        <Scoreboard 
          scores={scores} 
          activeCount={7} 
          waitingCount={14} 
        />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Index;
