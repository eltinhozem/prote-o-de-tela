import { useState, useCallback, useEffect, useRef, useMemo } from "react";
import { GameCanvas } from "@/components/GameCanvas";
import { Scoreboard } from "@/components/Scoreboard";
import { toast } from "sonner";

const Index = () => {
  // Start automatically
  const [isRunning, setIsRunning] = useState(true);
  const [scores, setScores] = useState<number[]>([]);
  const [canvasSize, setCanvasSize] = useState({ width: 800, height: 600 }); // Fixed initial size
  // Largura do placar: 1/4 da tela
  const frameRef = useRef<HTMLDivElement>(null);
  const resizeTimeoutRef = useRef<NodeJS.Timeout>();

  // Logos: carrega e ordena para manter mapeamento estável
  const logoUrls = useMemo(() => {
    const mods = import.meta.glob("@/components/logos/*.png", { eager: true, as: "url" }) as Record<string, string>;
    return Object.entries(mods)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([, url]) => url);
  }, []);

  // Ajusta vetor de pontuações ao número de logos
  useEffect(() => {
    setScores((prev) => {
      if (prev.length === logoUrls.length) return prev;
      return Array.from({ length: logoUrls.length }, (_, i) => prev[i] ?? 0);
    });
  }, [logoUrls]);

  // Safer resize handling with debouncing and size validation
  useEffect(() => {
    const el = frameRef.current;
    if (!el) return;

    let lastWidth = 0;
    let lastHeight = 0;

    const resize = () => {
      // Clear previous timeout
      if (resizeTimeoutRef.current) {
        clearTimeout(resizeTimeoutRef.current);
      }

      // Debounce resize to prevent loops
      resizeTimeoutRef.current = setTimeout(() => {
        const rect = el.getBoundingClientRect();
        const styles = window.getComputedStyle(el);
        const borderX = (parseFloat(styles.borderLeftWidth) || 0) + (parseFloat(styles.borderRightWidth) || 0);
        const borderY = (parseFloat(styles.borderTopWidth) || 0) + (parseFloat(styles.borderBottomWidth) || 0);
        const padX = (parseFloat(styles.paddingLeft) || 0) + (parseFloat(styles.paddingRight) || 0);
        const padY = (parseFloat(styles.paddingTop) || 0) + (parseFloat(styles.paddingBottom) || 0);
        const innerWidth = Math.max(0, rect.width - borderX - padX);
        const innerHeight = Math.max(0, rect.height - borderY - padY);
        const newWidth = Math.max(100, Math.floor(innerWidth)); // Minimum size
        const newHeight = Math.max(100, Math.floor(innerHeight));
        
        // Only update if significantly different (prevents micro-adjustments)
        if (Math.abs(newWidth - lastWidth) > 5 || Math.abs(newHeight - lastHeight) > 5) {
          lastWidth = newWidth;
          lastHeight = newHeight;
          setCanvasSize({ width: newWidth, height: newHeight });
        }
      }, 100); // 100ms debounce
    };

    // Initial size
    resize();
    
    // Use window resize instead of ResizeObserver to avoid loops
    window.addEventListener('resize', resize);
    
    return () => {
      window.removeEventListener('resize', resize);
      if (resizeTimeoutRef.current) {
        clearTimeout(resizeTimeoutRef.current);
      }
    };
  }, []);

  const handleScoreUpdate = useCallback((logoIndex: number) => {
    setScores(prev => {
      if (logoIndex < 0 || logoIndex >= Math.max(logoUrls.length, prev.length)) return prev;
      const next = prev.slice();
      next[logoIndex] = (next[logoIndex] ?? 0) + 1;
      return next;
    });
   
  }, [logoUrls.length]);

  // Notify once on mount that the game started automatically
  useEffect(() => {
    toast("Jogo iniciado automaticamente! 🎮");
  }, []);

  return (
    <div
      className="w-screen h-screen overflow-hidden grid"
      style={{
        backgroundColor: "#D9F2FF",
        gridTemplateRows: "auto 1fr auto",
        gridTemplateColumns: "auto 1fr auto",
      }}
    >
      {/* Perímetro com logos e bordas de progresso */}
      <Scoreboard logos={logoUrls} scores={scores} slotSize={90} gap={16} />

      {/* Área central do jogo */}
      <div style={{ gridRow: 2, gridColumn: 2 }} className="p-3">
        <div ref={frameRef} className="w-full h-full border-8 border-white box-border">
          <GameCanvas
            isRunning={isRunning}
            onScoreUpdate={handleScoreUpdate}
            canvasWidth={canvasSize.width}
            canvasHeight={canvasSize.height}
            logoUrls={logoUrls}
          />
        </div>
      </div>
    </div>
  );
};

export default Index;
