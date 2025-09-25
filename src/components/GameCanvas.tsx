import { useEffect, useRef, useReducer } from "react";

interface Square {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  canScore: boolean;
  img?: HTMLImageElement;
}

interface GameCanvasProps {
  isRunning: boolean;
  onScoreUpdate: (colorIndex: number) => void;
  canvasWidth: number;
  canvasHeight: number;
}

const SQUARE_SIZE = 50;
const SPEED = 10; // pixels por segundo
const DOOR_SIZE = 80;

const BG_COLOR = "#D9F2FF";
const SQUARE_COLOR = "#0A74FF";
const LEFT_BAR_COLOR = "#E0115F";
const LEFT_BAR_WIDTH = 10;

// ---------------- Reducer ----------------
type Action =
  | { type: "TICK"; dt: number; width: number; height: number; onScore: () => void }
  | { type: "RESET"; squares: Square[] };

function gameReducer(state: Square[], action: Action): Square[] {
  switch (action.type) {
    case "TICK": {
      const doorTop = action.height / 2 - DOOR_SIZE / 2;

      return state.map((sq) => {
        let { x, y, vx, vy, canScore } = sq;

        x += vx * action.dt;
        y += vy * action.dt;

        // Porta (lado esquerdo)
        if (
          sq.x > sq.size / 2 &&
          x <= sq.size / 2 &&
          y >= doorTop &&
          y <= doorTop + DOOR_SIZE &&
          canScore
        ) {
          action.onScore();
          // respawn em posição aleatória
          const angle = Math.random() * Math.PI * 2;
          return {
            ...sq,
            x: Math.random() * (action.width - sq.size * 2) + sq.size,
            y: Math.random() * (action.height - sq.size * 2) + sq.size,
            vx: Math.cos(angle) * SPEED,
            vy: Math.sin(angle) * SPEED,
            canScore: false,
          };
        }

        const half = sq.size / 2;
        const left = half;
        const right = action.width - half;
        const top = half;
        const bottom = action.height - half;

        // colisões com paredes
        if (x <= left) {
          const dentroDaPorta = y >= doorTop && y <= doorTop + DOOR_SIZE;
          if (!dentroDaPorta) {
            x = left;
            vx = Math.abs(vx);
          }
        }
        if (x >= right) {
          x = right;
          vx = -Math.abs(vx);
        }
        if (y <= top) {
          y = top;
          vy = Math.abs(vy);
        }
        if (y >= bottom) {
          y = bottom;
          vy = -Math.abs(vy);
        }

        if (x > 50) {
          canScore = true;
        }

        return { ...sq, x, y, vx, vy, canScore };
      });
    }
    case "RESET":
      return action.squares;
    default:
      return state;
  }
}

// ---------------- Component ----------------
export const GameCanvas = ({
  isRunning,
  onScoreUpdate,
  canvasWidth,
  canvasHeight,
}: GameCanvasProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [squares, dispatch] = useReducer(gameReducer, []);

  // Inicialização
  useEffect(() => {
    const total = 7;
    const initSquares: Square[] = Array.from({ length: total }, (_, i) => {
      const angle = Math.random() * Math.PI * 2;
      return {
        id: i,
        x: Math.random() * (canvasWidth - SQUARE_SIZE * 2) + SQUARE_SIZE,
        y: Math.random() * (canvasHeight - SQUARE_SIZE * 2) + SQUARE_SIZE,
        vx: Math.cos(angle) * SPEED,
        vy: Math.sin(angle) * SPEED,
        size: SQUARE_SIZE,
        canScore: true,
      };
    });
    dispatch({ type: "RESET", squares: initSquares });
  }, [canvasWidth, canvasHeight]);

  // Loop fixo
  useEffect(() => {
    if (!isRunning) return;

    const interval = setInterval(() => {
      dispatch({
        type: "TICK",
        dt: 1 / 60, // 60 FPS fixo
        width: canvasWidth,
        height: canvasHeight,
        onScore: () => onScoreUpdate(0),
      });
    }, 1000 / 60);

    return () => clearInterval(interval);
  }, [isRunning, canvasWidth, canvasHeight, onScoreUpdate]);

  // Render no canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = BG_COLOR;
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);

    // barra esquerda
    ctx.fillStyle = LEFT_BAR_COLOR;
    ctx.fillRect(0, 0, LEFT_BAR_WIDTH, canvasHeight);
    ctx.fillStyle = "#000";
    ctx.fillRect(LEFT_BAR_WIDTH - 2, 0, 2, canvasHeight);

    // quadrados
    squares.forEach((sq) => {
      ctx.strokeStyle = SQUARE_COLOR;
      ctx.strokeRect(sq.x - sq.size / 2, sq.y - sq.size / 2, sq.size, sq.size);
    });
  }, [squares, canvasWidth, canvasHeight]);

  return (
    <canvas
      ref={canvasRef}
      width={canvasWidth}
      height={canvasHeight}
      style={{ display: "block", background: "transparent" }}
    />
  );
};
