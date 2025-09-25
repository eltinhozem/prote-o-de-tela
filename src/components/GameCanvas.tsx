import { useEffect, useRef, useReducer, useState } from "react";

interface Square {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  canScore: boolean;
  logoIndex: number;
  img?: HTMLImageElement;
}

interface GameCanvasProps {
  isRunning: boolean;
  onScoreUpdate: (logoIndex: number) => void;
  canvasWidth: number;
  canvasHeight: number;
  logoUrls: string[];
}

const SQUARE_SIZE = 120;
const SPEED = 40; // pixels por segundo
const DOOR_FRACTION = 0.25; // porta ocupa 1/4 da lateral
const COLLISION_VISUAL_FACTOR = 0.8; // colisão baseada no tamanho visual da logo

const BG_COLOR = "#D9F2FF";
const SQUARE_COLOR = "#0A74FF";
const LEFT_BAR_COLOR = "#E0115F";
const LEFT_BAR_WIDTH = 10;

// ---------------- Reducer ----------------
type Action =
  | { type: "TICK"; dt: number; width: number; height: number; onScore: (logoIndex: number) => void; logosCount: number }
  | { type: "RESET"; squares: Square[] };

function gameReducer(state: Square[], action: Action): Square[] {
  switch (action.type) {
    case "TICK": {
      const doorSize = Math.max(10, action.height * DOOR_FRACTION);
      const doorTop = action.height / 2 - doorSize / 2;
      // 1) Primeiro, avance posições e trate paredes/porta
      const bouncedFlags: boolean[] = [];
      const advanced = state.map((sq, idx) => {
        let { x, y, vx, vy, canScore, logoIndex } = sq;

        x += vx * action.dt;
        y += vy * action.dt;

        const half = sq.size / 2;
        // Porta (lado esquerdo) — pontua ao tocar qualquer parte
        const touchesDoor =
          (x - half) <= LEFT_BAR_WIDTH &&
          (y + half) >= doorTop &&
          (y - half) <= doorTop + doorSize;
        if (canScore && touchesDoor) {
          action.onScore(logoIndex);
          // respawn em posição aleatória
          const angle = Math.random() * Math.PI * 2;
          return {
            ...sq,
            x: Math.random() * (action.width - sq.size * 2) + sq.size,
            y: Math.random() * (action.height - sq.size * 2) + sq.size,
            vx: Math.cos(angle) * SPEED,
            vy: Math.sin(angle) * SPEED,
            canScore: false,
            logoIndex, // mantém logo ao pontuar
          };
        }

        const left = half;
        const right = action.width - half;
        const top = half;
        const bottom = action.height - half;

        // colisões com paredes (trocam de logo)
        let bounced = false;
        if (x <= left) {
          const overlapsDoor = (y + half) >= doorTop && (y - half) <= doorTop + doorSize;
          if (!overlapsDoor) {
            x = left;
            vx = Math.abs(vx);
            bounced = true;
          }
        }
        if (x >= right) {
          x = right;
          vx = -Math.abs(vx);
          bounced = true;
        }
        if (y <= top) {
          y = top;
          vy = Math.abs(vy);
          bounced = true;
        }
        if (y >= bottom) {
          y = bottom;
          vy = -Math.abs(vy);
          bounced = true;
        }

        if (x > LEFT_BAR_WIDTH + half + 5) {
          canScore = true;
        }

        // marca se tocou na parede; mudança de logo será tratada depois
        bouncedFlags[idx] = bounced;

        return { ...sq, x, y, vx, vy, canScore, logoIndex, img: sq.img };
      });

      // 2) Repulsão entre quadrados (sem trocar logo)
      const arr = advanced.map((s) => ({ ...s }));
      for (let i = 0; i < arr.length; i++) {
        for (let j = i + 1; j < arr.length; j++) {
          const a = arr[i];
          const b = arr[j];
          // colisão considerando apenas a área visível da logo
          const aHalf = (a.size * COLLISION_VISUAL_FACTOR) / 2;
          const bHalf = (b.size * COLLISION_VISUAL_FACTOR) / 2;
          const halfSum = aHalf + bHalf;
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const absDx = Math.abs(dx);
          const absDy = Math.abs(dy);
          const overlapX = halfSum - absDx;
          const overlapY = halfSum - absDy;
          if (overlapX > 0 && overlapY > 0) {
            // colidiu: separa pelo eixo de menor penetração
            if (overlapX < overlapY) {
              const sign = dx === 0 ? (Math.random() < 0.5 ? -1 : 1) : Math.sign(dx);
              a.x -= (overlapX / 2) * sign;
              b.x += (overlapX / 2) * sign;
              // inverte componente x da velocidade
              const avx = a.vx;
              a.vx = -a.vx;
              b.vx = -b.vx;
              // ajusta levemente y para evitar sticking
              a.vy += 0.1 * (a.vy >= 0 ? 1 : -1);
              b.vy += 0.1 * (b.vy >= 0 ? 1 : -1);
            } else {
              const sign = dy === 0 ? (Math.random() < 0.5 ? -1 : 1) : Math.sign(dy);
              a.y -= (overlapY / 2) * sign;
              b.y += (overlapY / 2) * sign;
              // inverte componente y da velocidade
              a.vy = -a.vy;
              b.vy = -b.vy;
              a.vx += 0.1 * (a.vx >= 0 ? 1 : -1);
              b.vx += 0.1 * (b.vx >= 0 ? 1 : -1);
            }
          }
        }
      }

      // 3) Garantir unicidade de logos mudando APENAS as que bateram na parede
      if (action.logosCount > 0) {
        const used = new Set<number>();
        // Reservar logos dos que não bateram (não podem mudar)
        for (let i = 0; i < arr.length; i++) {
          if (!bouncedFlags[i]) {
            used.add(arr[i].logoIndex);
          }
        }
        // Atribuir novas logos para os que bateram
        for (let i = 0; i < arr.length; i++) {
          if (bouncedFlags[i]) {
            const current = arr[i].logoIndex;
            let candidate = (current + 1) % action.logosCount;
            let tries = 0;
            while (used.has(candidate) && tries < action.logosCount) {
              candidate = (candidate + 1) % action.logosCount;
              tries++;
            }
            arr[i].logoIndex = candidate;
            used.add(candidate);
          }
        }
      }

      return arr as Square[];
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
  logoUrls,
}: GameCanvasProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [squares, dispatch] = useReducer(gameReducer, []);

  // Load logo images a partir das URLs vindas por props
  const [logoImages, setLogoImages] = useState<HTMLImageElement[]>([]);
  
  useEffect(() => {
    const loadImages = async () => {
      const images = await Promise.all(
        logoUrls.map((logoSrc) => {
          return new Promise<HTMLImageElement>((resolve) => {
            const img = new Image();
            img.onload = () => resolve(img);
            img.src = logoSrc;
          });
        })
      );
      setLogoImages(images);
    };
    loadImages();
  }, [logoUrls]);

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
        logoIndex: i % Math.max(1, logoUrls.length),
      };
    });
    dispatch({ type: "RESET", squares: initSquares });
  }, [canvasWidth, canvasHeight, logoUrls]);

  // Sistema de animação com proteção contra crashes
  useEffect(() => {
    if (!isRunning || canvasWidth < 100 || canvasHeight < 100) return;

    let animationId: number;
    let lastTime = 0;
    const targetFPS = 30;
    const frameTime = 1000 / targetFPS;

    const animate = (currentTime: number) => {
      if (currentTime - lastTime >= frameTime) {
        try {
          dispatch({
            type: "TICK",
            dt: 1 / targetFPS,
            width: canvasWidth,
            height: canvasHeight,
            onScore: onScoreUpdate,
            logosCount: logoImages.length,
          });
          lastTime = currentTime;
        } catch (error) {
          console.warn("Animation error:", error);
          return; // Stop animation on error
        }
      }
      animationId = requestAnimationFrame(animate);
    };

    animationId = requestAnimationFrame(animate);
    return () => {
      if (animationId) {
        cancelAnimationFrame(animationId);
      }
    };
  }, [isRunning, canvasWidth, canvasHeight, onScoreUpdate]);

  // Render no canvas - otimizado para evitar loops de renderização
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || canvasWidth === 0 || canvasHeight === 0) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Clear canvas
    ctx.clearRect(0, 0, canvasWidth, canvasHeight);
    
    // Background
    ctx.fillStyle = BG_COLOR;
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);

    // porta (barra esquerda ocupando 1/4 da altura)
    const doorSize = Math.max(10, canvasHeight * DOOR_FRACTION);
    const doorTop = canvasHeight / 2 - doorSize / 2;
    ctx.fillStyle = LEFT_BAR_COLOR;
    ctx.fillRect(0, doorTop, LEFT_BAR_WIDTH, doorSize);
    ctx.fillStyle = "#000";
    ctx.fillRect(LEFT_BAR_WIDTH - 2, doorTop, 2, doorSize);

    // quadrados com logos
    squares.forEach((sq) => {
      const x = sq.x - sq.size / 2;
      const y = sq.y - sq.size / 2;
      
      // Sem borda dos quadrados
      
      // Draw logo inside square
      if (logoImages[sq.logoIndex]) {
        const logoSize = sq.size * 0.8;
        const logoX = x + (sq.size - logoSize) / 2;
        const logoY = y + (sq.size - logoSize) / 2;
        try {
          ctx.drawImage(logoImages[sq.logoIndex], logoX, logoY, logoSize, logoSize);
        } catch (error) {
          // Ignore drawing errors to prevent crashes
        }
      }
    });
  }, [squares, canvasWidth, canvasHeight, logoImages]);

  return (
    <canvas
      ref={canvasRef}
      width={canvasWidth}
      height={canvasHeight}
      style={{ display: "block", background: "transparent" }}
    />
  );
};
