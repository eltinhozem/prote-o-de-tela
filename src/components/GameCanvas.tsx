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

// Game colors matching our CSS variables
const GAME_COLORS = [
  "hsl(210, 100%, 60%)",  // Blue
  "hsl(330, 100%, 70%)",  // Pink
  "hsl(120, 100%, 50%)",  // Green
  "hsl(30, 100%, 60%)",   // Orange
  "hsl(270, 100%, 70%)",  // Purple
  "hsl(60, 100%, 60%)",   // Yellow
  "hsl(0, 100%, 60%)",    // Red
  "hsl(180, 100%, 50%)",  // Cyan
  "hsl(300, 100%, 60%)",  // Magenta
  "hsl(90, 100%, 50%)",   // Lime
];

export const GameCanvas = ({ isRunning, onScoreUpdate, scores, canvasWidth, canvasHeight }: GameCanvasProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>();
  const squaresRef = useRef<Square[]>([]);

  const getRandomColor = () => Math.floor(Math.random() * 10);
  const doorPosition = canvasHeight / 2 - DOOR_SIZE / 2;
  
  const getRandomPosition = (size: number) => ({
    x: Math.random() * (canvasWidth - size * 2) + size,
    y: Math.random() * (canvasHeight - size * 2) + size,
  });

  // Check collision between two squares
  const checkSquareCollision = (sq1: Square, sq2: Square) => {
    const dx = sq1.x - sq2.x;
    const dy = sq1.y - sq2.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    return distance < sq1.size;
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
    squaresRef.current = Array.from({ length: 7 }, (_, i) => {
      const pos = getRandomPosition(SQUARE_SIZE);
      const angle = Math.random() * Math.PI * 2;
      
      return {
        id: i,
        x: pos.x,
        y: pos.y,
        vx: Math.cos(angle) * SPEED,
        vy: Math.sin(angle) * SPEED,
        colorIndex: getRandomColor(),
        size: SQUARE_SIZE,
        canScore: true,
      };
    });
  }, []);

  const drawSquare = (ctx: CanvasRenderingContext2D, square: Square) => {
    const color = GAME_COLORS[square.colorIndex];
    
    // Save context state
    ctx.save();
    
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.shadowColor = color;
    ctx.shadowBlur = 10;
    
    ctx.strokeRect(
      square.x - square.size / 2,
      square.y - square.size / 2,
      square.size,
      square.size
    );
    
    // Restore context state to prevent bleeding
    ctx.restore();
  };

  const drawCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Clear canvas completely
    ctx.clearRect(0, 0, canvasWidth, canvasHeight);
    ctx.fillStyle = "hsl(230, 20%, 9%)";
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);

    // Draw border with door
    ctx.save();
    ctx.strokeStyle = "hsl(280, 100%, 70%)";
    ctx.lineWidth = 4;
    ctx.shadowColor = "hsl(280, 100%, 70%)";
    ctx.shadowBlur = 15;

    // Top border
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(canvasWidth, 0);
    ctx.stroke();

    // Right border with door
    ctx.beginPath();
    ctx.moveTo(canvasWidth, 0);
    ctx.lineTo(canvasWidth, doorPosition);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(canvasWidth, doorPosition + DOOR_SIZE);
    ctx.lineTo(canvasWidth, canvasHeight);
    ctx.stroke();

    // Bottom border
    ctx.beginPath();
    ctx.moveTo(canvasWidth, canvasHeight);
    ctx.lineTo(0, canvasHeight);
    ctx.stroke();

    // Left border
    ctx.beginPath();
    ctx.moveTo(0, canvasHeight);
    ctx.lineTo(0, 0);
    ctx.stroke();

    ctx.restore();

    // Draw door indicator
    ctx.save();
    ctx.fillStyle = "hsl(195, 100%, 50%)";
    ctx.fillRect(canvasWidth - 8, doorPosition, 8, DOOR_SIZE);
    ctx.restore();

    // Draw squares
    squaresRef.current.forEach(square => drawSquare(ctx, square));
  }, []);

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

      // Check door scoring (right side door)
      if (square.x < canvasWidth - square.size / 2 && 
          newX >= canvasWidth - square.size / 2 &&
          newY >= doorPosition && 
          newY <= doorPosition + DOOR_SIZE &&
          canScore) {
        onScoreUpdate(square.colorIndex);
        // Respawn square
        const pos = getRandomPosition(SQUARE_SIZE);
        const angle = Math.random() * Math.PI * 2;
        return {
          ...square,
          x: pos.x,
          y: pos.y,
          vx: Math.cos(angle) * SPEED,
          vy: Math.sin(angle) * SPEED,
          canScore: false, // Prevent immediate rescoring
        };
      }

      // Reset scoring ability when away from door
      if (newX < canvasWidth - 50) {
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

  useEffect(() => {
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
      className="bg-background"
    />
  );
};