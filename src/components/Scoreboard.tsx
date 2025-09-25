interface ScoreboardProps {
  scores: number[];
}

export const Scoreboard = ({ scores }: ScoreboardProps) => {
  const totalScore = scores.reduce((sum, score) => sum + score, 0);

  return (
    <div className="bg-white border-2 border-black p-4">
      <h2 className="text-xl font-bold text-center mb-4 text-black">
        Pontuação
      </h2>
      
      <div className="space-y-2">
        {scores.map((score, index) => (
          <div
            key={index}
            className="flex items-center justify-between p-2 border border-gray-300"
          >
            <div
              className="w-4 h-4 border-2"
              style={{ 
                borderColor: "#007acc"
              }}
            />
            <span className="text-sm font-medium text-black">
              {score}
            </span>
          </div>
        ))}
      </div>
      
      <div className="text-center mt-4 pt-2 border-t border-gray-300">
        <div className="text-lg font-bold text-black">
          Total: {totalScore}
        </div>
      </div>
    </div>
  );
};