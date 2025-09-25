interface ScoreboardProps {
  scores: number[];
  activeCount: number;
  waitingCount: number;
}

export const Scoreboard = ({ scores, activeCount, waitingCount }: ScoreboardProps) => {
  const totalScore = scores.reduce((sum, score) => sum + score, 0);

  return (
    <div className="p-2" style={{ backgroundColor: "transparent" }}>
      {/* Squares showing active vs waiting */}
      <div className="flex flex-col items-end space-y-2">
        {Array.from({ length: 21 }, (_, index) => (
          <div
            key={index}
            className="w-6 h-6 border-2"
            style={{ 
              borderColor: "#0A74FF",
              backgroundColor: index < activeCount ? "#0A74FF" : "transparent"
            }}
          />
        ))}
      </div>
      <div className="mt-3 text-right text-black font-bold">{totalScore}</div>
    </div>
  );
};
