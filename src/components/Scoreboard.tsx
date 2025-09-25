import { useEffect, useMemo, useRef, useState } from "react";

interface ScoreboardProps {
  logos: string[];
  scores: number[];
  slotSize?: number; // tamanho do quadrado da logo (px)
  gap?: number; // espaçamento entre logos (px)
}

// Cores da borda por progresso de pontos
const STAGE_START = "#FFFFFF"; // branco inicial (0 pontos)
const STAGE_CYCLE = [
  "#FFD400", // amarelo
  "#9BE15D", // verde claro
  "#16794F", // verde escuro
  "#FF69B4", // pink
  "#E0115F", // vermelho/pink escuro
  "#000000", // preto
];

function getBorderColor(score: number | undefined) {
  const s = Math.max(0, Math.floor(score ?? 0));
  if (s === 0) return STAGE_START; // 0 pontos => branco
  const idx = (s - 1) % STAGE_CYCLE.length; // após preto volta para amarelo
  return STAGE_CYCLE[idx];
}

export const Scoreboard = ({ logos, scores, slotSize = 80, gap = 16 }: ScoreboardProps) => {
  const topRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const leftRef = useRef<HTMLDivElement>(null);
  const rightRef = useRef<HTMLDivElement>(null);
  const [counts, setCounts] = useState({ top: 0, bottom: 0, left: 0, right: 0 });
  const [sizes, setSizes] = useState({ top: slotSize, bottom: slotSize, left: slotSize, right: slotSize });

  // Responsivo: calcula quantas caixas cabem em cada lado (sem quebrar linha/coluna)
  useEffect(() => {
    const calc = () => {
      const step = slotSize + gap;
      const topW = topRef.current?.clientWidth ?? 0;
      const bottomW = bottomRef.current?.clientWidth ?? 0;
      const leftH = leftRef.current?.clientHeight ?? 0;
      const rightH = rightRef.current?.clientHeight ?? 0;

      const safeDiv = (a: number, b: number) => (b <= 0 ? 1 : a / b);

      const topCount = Math.max(1, Math.floor(safeDiv(topW, step)));
      const bottomCount = Math.max(1, Math.floor(safeDiv(bottomW, step)));
      const leftCount = Math.max(1, Math.floor(safeDiv(leftH, step)));
      const rightCount = Math.max(1, Math.floor(safeDiv(rightH, step)));

      const minSlot = 28; // tamanho mínimo para não desaparecer

      const topSlot = Math.max(minSlot, Math.min(slotSize, Math.floor((topW - gap * (topCount - 1)) / topCount)) || minSlot);
      const bottomSlot = Math.max(minSlot, Math.min(slotSize, Math.floor((bottomW - gap * (bottomCount - 1)) / bottomCount)) || minSlot);
      const leftSlot = Math.max(minSlot, Math.min(slotSize, Math.floor((leftH - gap * (leftCount - 1)) / leftCount)) || minSlot);
      const rightSlot = Math.max(minSlot, Math.min(slotSize, Math.floor((rightH - gap * (rightCount - 1)) / rightCount)) || minSlot);

      setCounts({ top: topCount, bottom: bottomCount, left: leftCount, right: rightCount });
      setSizes({ top: topSlot, bottom: bottomSlot, left: leftSlot, right: rightSlot });
    };
    calc();
    window.addEventListener("resize", calc);
    return () => window.removeEventListener("resize", calc);
  }, [slotSize, gap]);

  const topItems = useMemo(() => Array.from({ length: counts.top }, (_, i) => i), [counts.top]);
  const bottomItems = useMemo(() => Array.from({ length: counts.bottom }, (_, i) => i), [counts.bottom]);
  const leftItems = useMemo(() => Array.from({ length: counts.left }, (_, i) => i), [counts.left]);
  const rightItems = useMemo(() => Array.from({ length: counts.right }, (_, i) => i), [counts.right]);

  const renderBox = (idx: number, effSlot: number) => {
    const logo = logos[idx % logos.length];
    const color = getBorderColor(scores[idx % scores.length]);
    return (
      <div
        key={idx}
        className="bg-white/80 flex items-center justify-center"
        style={{
          width: effSlot,
          height: effSlot,
          border: `4px solid ${color}`,
          borderRadius: 8,
          boxSizing: "border-box",
        }}
      >
        <img
          src={logo}
          alt={`logo-${idx}`}
          className="object-contain"
          style={{ width: effSlot * 0.8, height: effSlot * 0.8 }}
          draggable={false}
        />
      </div>
    );
  };

  return (
    <>
      {/* Top bar */}
      <div
        ref={topRef}
        style={{ gridRow: 1, gridColumn: "1 / -1", padding: gap, height: sizes.top + gap * 2 + 2, overflow: "hidden" }}
        className="grid" 
      >
        <div
          className="grid"
          style={{ gridAutoFlow: "column", gridAutoColumns: `${sizes.top}px`, columnGap: gap, justifyContent: "center", alignItems: "center" }}
        >
          {topItems.map((i) => renderBox(i, sizes.top))}
        </div>
      </div>
      {/* Left column */}
      <div
        ref={leftRef}
        style={{ gridRow: 2, gridColumn: 1, padding: gap, width: sizes.left + gap * 2 + 2, overflow: "hidden" }}
        className="grid"
      >
        <div
          className="grid"
          style={{ gridAutoFlow: "row", gridAutoRows: `${sizes.left}px`, rowGap: gap, justifyContent: "center", alignContent: "center" }}
        >
          {leftItems.map((i) => renderBox(i, sizes.left))}
        </div>
      </div>
      {/* Right column */}
      <div
        ref={rightRef}
        style={{ gridRow: 2, gridColumn: 3, padding: gap, width: sizes.right + gap * 2 + 2, overflow: "hidden" }}
        className="grid"
      >
        <div
          className="grid"
          style={{ gridAutoFlow: "row", gridAutoRows: `${sizes.right}px`, rowGap: gap, justifyContent: "center", alignContent: "center" }}
        >
          {rightItems.map((i) => renderBox(i, sizes.right))}
        </div>
      </div>
      {/* Bottom bar */}
      <div
        ref={bottomRef}
        style={{ gridRow: 3, gridColumn: "1 / -1", padding: gap, height: sizes.bottom + gap * 2 + 2, overflow: "hidden" }}
        className="grid"
      >
        <div
          className="grid"
          style={{ gridAutoFlow: "column", gridAutoColumns: `${sizes.bottom}px`, columnGap: gap, justifyContent: "center", alignItems: "center" }}
        >
          {bottomItems.map((i) => renderBox(i, sizes.bottom))}
        </div>
      </div>
    </>
  );
};
