interface ScoreboardProps {
  scores: number[];
}

export const Scoreboard = ({ scores }: ScoreboardProps) => {
  const totalScore = scores.reduce((sum, score) => sum + score, 0);

  return (
    <div className="p-2" style={{ backgroundColor: "transparent" }}>
      {/* 10 waiting squares vertically, right-aligned */}
      <div className="flex flex-col items-end space-y-2">
        {Array.from({ length: 10 }, (_, index) => (
          <div
            key={index}
            className="w-6 h-6 border-2"
            style={{ 
              borderColor: "#0A74FF",
              backgroundColor: "transparent"
            }}
          />
        ))}
      </div>
      <div className="mt-3 text-right text-black font-bold">{totalScore}</div>
    </div>
  );
};
