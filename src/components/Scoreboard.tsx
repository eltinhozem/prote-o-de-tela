interface ScoreboardProps {
  scores: number[];
}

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

export const Scoreboard = ({ scores }: ScoreboardProps) => {
  const totalScore = scores.reduce((sum, score) => sum + score, 0);

  return (
    <div className="bg-card border border-border rounded-lg p-6 shadow-xl">
      <h2 className="text-2xl font-bold text-center mb-4 text-primary">
        Placar
      </h2>
      
      <div className="text-center mb-4">
        <div className="text-3xl font-bold text-accent">
          Total: {totalScore}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {scores.map((score, index) => (
          <div
            key={index}
            className="flex items-center justify-between p-3 bg-secondary rounded-lg border-2 transition-all duration-300 hover:scale-105"
            style={{ 
              borderColor: GAME_COLORS[index],
              boxShadow: `0 0 10px ${GAME_COLORS[index]}40`
            }}
          >
            <div
              className="w-6 h-6 border-2 rounded shadow-lg"
              style={{ 
                borderColor: GAME_COLORS[index],
                boxShadow: `0 0 8px ${GAME_COLORS[index]}`
              }}
            />
            <span className="text-lg font-semibold text-foreground">
              {score}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};