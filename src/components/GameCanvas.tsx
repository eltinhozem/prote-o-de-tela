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
}

const CANVAS_WIDTH = 800;
const CANVAS_HEIGHT = 600;
const SQUARE_SIZE = 30;
const SPEED = 2;
const DOOR_SIZE = 80;
const DOOR_POSITION = CANVAS_HEIGHT / 2 - DOOR_SIZE / 2;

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

export const GameCanvas = ({ isRunning, onScoreUpdate, scores }: GameCanvasProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>();
  const squaresRef = useRef<Square[]>([]);

  const getRandomColor = () => Math.floor(Math.random() * 10);
  
  const getRandomPosition = (size: number) => ({
    x: Math.random() * (CANVAS_WIDTH - size * 2) + size,
    y: Math.random() * (CANVAS_HEIGHT - size * 2) + size,
  });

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
    
    ctx.shadowBlur = 0;
  };

  const drawCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Clear canvas
    ctx.fillStyle = "hsl(230, 20%, 9%)";
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Draw border with door
    ctx.strokeStyle = "hsl(280, 100%, 70%)";
    ctx.lineWidth = 4;
    ctx.shadowColor = "hsl(280, 100%, 70%)";
    ctx.shadowBlur = 15;

    // Top border
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(CANVAS_WIDTH, 0);
    ctx.stroke();

    // Right border with door
    ctx.beginPath();
    ctx.moveTo(CANVAS_WIDTH, 0);
    ctx.lineTo(CANVAS_WIDTH, DOOR_POSITION);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(CANVAS_WIDTH, DOOR_POSITION + DOOR_SIZE);
    ctx.lineTo(CANVAS_WIDTH, CANVAS_HEIGHT);
    ctx.stroke();

    // Bottom border
    ctx.beginPath();
    ctx.moveTo(CANVAS_WIDTH, CANVAS_HEIGHT);
    ctx.lineTo(0, CANVAS_HEIGHT);
    ctx.stroke();

    // Left border
    ctx.beginPath();
    ctx.moveTo(0, CANVAS_HEIGHT);
    ctx.lineTo(0, 0);
    ctx.stroke();

    ctx.shadowBlur = 0;

    // Draw door indicator
    ctx.fillStyle = "hsl(195, 100%, 50%)";
    ctx.fillRect(CANVAS_WIDTH - 8, DOOR_POSITION, 8, DOOR_SIZE);

    // Draw squares
    squaresRef.current.forEach(square => drawSquare(ctx, square));
  }, []);

  const updateSquares = useCallback(() => {
    squaresRef.current = squaresRef.current.map(square => {
      let newX = square.x + square.vx;
      let newY = square.y + square.vy;
      let newVx = square.vx;
      let newVy = square.vy;
      let newColorIndex = square.colorIndex;
      let canScore = square.canScore;

      // Check boundaries and collisions
      if (newX <= square.size / 2 || newX >= CANVAS_WIDTH - square.size / 2) {
        newVx = -newVx;
        newColorIndex = getRandomColor();
        if (newX <= square.size / 2) newX = square.size / 2;
        if (newX >= CANVAS_WIDTH - square.size / 2) newX = CANVAS_WIDTH - square.size / 2;
      }

      if (newY <= square.size / 2 || newY >= CANVAS_HEIGHT - square.size / 2) {
        newVy = -newVy;
        newColorIndex = getRandomColor();
        if (newY <= square.size / 2) newY = square.size / 2;
        if (newY >= CANVAS_HEIGHT - square.size / 2) newY = CANVAS_HEIGHT - square.size / 2;
      }

      // Check door scoring (right side door)
      if (square.x < CANVAS_WIDTH - square.size / 2 && 
          newX >= CANVAS_WIDTH - square.size / 2 &&
          newY >= DOOR_POSITION && 
          newY <= DOOR_POSITION + DOOR_SIZE &&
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
      if (newX < CANVAS_WIDTH - 50) {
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
  }, [onScoreUpdate]);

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
    <div className="flex justify-center items-center p-4">
      <canvas
        ref={canvasRef}
        width={CANVAS_WIDTH}
        height={CANVAS_HEIGHT}
        className="border border-primary rounded-lg shadow-2xl"
        style={{ boxShadow: `0 0 30px hsl(var(--primary) / 0.3)` }}
      />
    </div>
  );
};