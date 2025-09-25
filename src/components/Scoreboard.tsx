interface ScoreboardProps {
  scores: number[];
}

export const Scoreboard = ({ scores }: ScoreboardProps) => {
  const totalScore = scores.reduce((sum, score) => sum + score, 0);

  return (
    <div className="bg-white p-4" style={{ backgroundColor: "#ADD8E6" }}>
      <h2 className="text-lg font-bold text-center mb-4 text-black">
        Pontuação
      </h2>
      
      {/* Show 10 waiting squares vertically stacked */}
      <div className="flex flex-col space-y-1 mb-4">
        {Array.from({ length: 10 }, (_, index) => (
          <div
            key={index}
            className="w-6 h-6 border-2"
            style={{ 
              borderColor: "#007acc",
              backgroundColor: "transparent"
            }}
          />
        ))}
      </div>
      
      <div className="text-center">
        <div className="text-lg font-bold text-black">
          {totalScore}
        </div>
      </div>
    </div>
  );
};