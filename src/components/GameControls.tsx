import { Button } from "@/components/ui/button";
import { Play, Pause, RotateCcw } from "lucide-react";

interface GameControlsProps {
  isRunning: boolean;
  onStart: () => void;
  onPause: () => void;
  onReset: () => void;
}

export const GameControls = ({ isRunning, onStart, onPause, onReset }: GameControlsProps) => {
  return (
    <div className="flex gap-4 justify-center">
      {!isRunning ? (
        <Button 
          onClick={onStart} 
          variant="default"
          size="lg"
          className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg transition-all duration-300 hover:scale-105"
          style={{ boxShadow: `0 0 20px hsl(var(--primary) / 0.5)` }}
        >
          <Play className="w-5 h-5 mr-2" />
          Iniciar
        </Button>
      ) : (
        <Button 
          onClick={onPause} 
          variant="secondary"
          size="lg"
          className="shadow-lg transition-all duration-300 hover:scale-105"
        >
          <Pause className="w-5 h-5 mr-2" />
          Pausar
        </Button>
      )}
      
      <Button 
        onClick={onReset} 
        variant="outline"
        size="lg"
        className="border-destructive text-destructive hover:bg-destructive hover:text-destructive-foreground shadow-lg transition-all duration-300 hover:scale-105"
      >
        <RotateCcw className="w-5 h-5 mr-2" />
        Reset
      </Button>
    </div>
  );
};