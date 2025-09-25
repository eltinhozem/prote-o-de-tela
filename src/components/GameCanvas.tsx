import { useEffect, useRef, useState, useCallback } from "react";

interface Square {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  colorIndex: number;
  size: number;
  canScore: boolean;
  img?: HTMLImageElement;
}

interface GameCanvasProps {
  isRunning: boolean;
  onScoreUpdate: (colorIndex: number) => void;
  scores: number[];
  canvasWidth: number;
  canvasHeight: number;
}

const SQUARE_SIZE = 30;
const SPEED = 2;
const DOOR_SIZE = 80;

// Visual design colors to match mock
const BG_COLOR = "#D9F2FF"; // light blue background
const SQUARE_COLOR = "#0A74FF"; // bright blue outline
const LEFT_BAR_COLOR = "#E0115F"; // magenta-like
const LEFT_BAR_WIDTH = 10;

export const GameCanvas = ({ isRunning, onScoreUpdate, scores, canvasWidth, canvasHeight }: GameCanvasProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>();
  const squaresRef = useRef<Square[]>([]);
  const logosRef = useRef<HTMLImageElement[]>([]);

  const getRandomColor = () => Math.floor(Math.random() * 10);
  const getDoorPosition = (h: number) => h / 2 - DOOR_SIZE / 2;
  
  const getRandomPosition = (size: number) => ({
    x: Math.random() * (canvasWidth - size * 2) + size,
    y: Math.random() * (canvasHeight - size * 2) + size,
  });

  // Check collision between two squares
  const checkSquareCollision = (sq1: Square, sq2: Square) => {
    const dx = sq1.x - sq2.x;
    const dy = sq1.y - sq2.y;
    const dist2 = dx * dx + dy * dy;
    const minDist = sq1.size; // approximate
    return dist2 < minDist * minDist;
  };

  // Handle collision between two squares
  const handleSquareCollision = (sq1: Square, sq2: Square) => {
    const dx = sq1.x - sq2.x;
    const dy = sq1.y - sq2.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    
    if (distance === 0) return { sq1, sq2 };
    
    // Normalize collision vector
    const nx = dx / distance;
    const ny = dy / distance;
    
    // Relative velocity
    const dvx = sq1.vx - sq2.vx;
    const dvy = sq1.vy - sq2.vy;
    
    // Relative velocity in collision normal direction
    const dvn = dvx * nx + dvy * ny;
    
    // Do not resolve if velocities are separating
    if (dvn > 0) return { sq1, sq2 };
    
    // Collision impulse
    const impulse = 2 * dvn / 2; // Assuming equal mass
    
    return {
      sq1: {
        ...sq1,
        vx: sq1.vx - impulse * nx,
        vy: sq1.vy - impulse * ny
      },
      sq2: {
        ...sq2,
        vx: sq2.vx + impulse * nx,
        vy: sq2.vy + impulse * ny
      }
    };
  };

  const initializeSquares = useCallback(() => {
    const logos = logosRef.current;
    squaresRef.current = Array.from({ length: 7 }, (_, i) => {
      const pos = getRandomPosition(SQUARE_SIZE);
      const angle = Math.random() * Math.PI * 2;
      const img = logos.length ? logos[Math.floor(Math.random() * logos.length)] : undefined;
      
      return {
        id: i,
        x: pos.x,
        y: pos.y,
        vx: Math.cos(angle) * SPEED,
        vy: Math.sin(angle) * SPEED,
        colorIndex: getRandomColor(),
        size: SQUARE_SIZE,
        canScore: true,
        img,
      };
    });
  }, []);

  const drawSquare = (ctx: CanvasRenderingContext2D, square: Square) => {
    const s = square.size;
    // draw logo if loaded
    if (square.img && square.img.complete) {
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(
        square.img,
        square.x - s / 2,
        square.y - s / 2,
        s,
        s
      );
    }
    // blue outline for visibility
    ctx.strokeStyle = SQUARE_COLOR;
    ctx.lineWidth = 2;
    ctx.strokeRect(
      square.x - s / 2,
      square.y - s / 2,
      s,
      s
    );
  };

  const drawCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Clear canvas completely to ensure no trails
    ctx.fillStyle = BG_COLOR;
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);

    // Left magenta bar with thin black edge on right
    ctx.fillStyle = LEFT_BAR_COLOR;
    ctx.fillRect(0, 0, LEFT_BAR_WIDTH, canvasHeight);
    ctx.fillStyle = "#000000";
    ctx.fillRect(LEFT_BAR_WIDTH - 2, 0, 2, canvasHeight);

    // Draw squares
    squaresRef.current.forEach(square => drawSquare(ctx, square));
  }, [canvasWidth, canvasHeight]);

  const updateSquares = useCallback(() => {
    let updatedSquares = [...squaresRef.current];

    // Handle square-to-square collisions first
    for (let i = 0; i < updatedSquares.length; i++) {
      for (let j = i + 1; j < updatedSquares.length; j++) {
        if (checkSquareCollision(updatedSquares[i], updatedSquares[j])) {
          const collision = handleSquareCollision(updatedSquares[i], updatedSquares[j]);
          updatedSquares[i] = collision.sq1;
          updatedSquares[j] = collision.sq2;
        }
      }
    }

    // Update positions and handle wall collisions
    const doorPosition = getDoorPosition(canvasHeight);
    updatedSquares = updatedSquares.map(square => {
      let newX = square.x + square.vx;
      let newY = square.y + square.vy;
      let newVx = square.vx;
      let newVy = square.vy;
      let newColorIndex = square.colorIndex;
      let canScore = square.canScore;

      // Check boundaries and collisions
      if (newX <= square.size / 2 || newX >= canvasWidth - square.size / 2) {
        newVx = -newVx;
        newColorIndex = getRandomColor();
        if (newX <= square.size / 2) newX = square.size / 2;
        if (newX >= canvasWidth - square.size / 2) newX = canvasWidth - square.size / 2;
      }

      if (newY <= square.size / 2 || newY >= canvasHeight - square.size / 2) {
        newVy = -newVy;
        newColorIndex = getRandomColor();
        if (newY <= square.size / 2) newY = square.size / 2;
        if (newY >= canvasHeight - square.size / 2) newY = canvasHeight - square.size / 2;
      }

      // Check door scoring (left side door)
      if (square.x > square.size / 2 && 
          newX <= square.size / 2 &&
          newY >= doorPosition && 
          newY <= doorPosition + DOOR_SIZE &&
          canScore) {
        onScoreUpdate(0); // scoring event
        // Respawn square with a new logo
        const pos = getRandomPosition(SQUARE_SIZE);
        const angle = Math.random() * Math.PI * 2;
        const logos = logosRef.current;
        return {
          ...square,
          x: pos.x,
          y: pos.y,
          vx: Math.cos(angle) * SPEED,
          vy: Math.sin(angle) * SPEED,
          img: logos.length ? logos[Math.floor(Math.random() * logos.length)] : square.img,
          canScore: false, // Prevent immediate rescoring
        };
      }

      // Reset scoring ability when away from door
      if (newX > 50) {
        canScore = true;
      }

      return {
        ...square,
        x: newX,
        y: newY,
        vx: newVx,
        vy: newVy,
        colorIndex: newColorIndex,
        canScore,
      };
    });

    squaresRef.current = updatedSquares;
  }, [canvasWidth, canvasHeight, onScoreUpdate]);

  const gameLoop = useCallback(() => {
    if (!isRunning) return;
    
    updateSquares();
    drawCanvas();
    
    animationRef.current = requestAnimationFrame(gameLoop);
  }, [isRunning, updateSquares, drawCanvas]);

  // Load logos once and then initialize squares
  useEffect(() => {
    const modules = import.meta.glob('/src/components/logos/*.{png,jpg,jpeg,svg}', { eager: true, as: 'url' }) as Record<string, string>;
    const urls = Object.values(modules);
    const imgs = urls.map((url) => {
      const i = new Image();
      i.src = url;
      return i;
    });
    logosRef.current = imgs;
    initializeSquares();
    drawCanvas();
  }, [initializeSquares, drawCanvas]);

  useEffect(() => {
    if (isRunning) {
      animationRef.current = requestAnimationFrame(gameLoop);
    } else if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
    }

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isRunning, gameLoop]);

  return (
    <canvas
      ref={canvasRef}
      width={canvasWidth}
      height={canvasHeight}
      style={{ display: "block", background: "transparent" }}
    />
  );
};
