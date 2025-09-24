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

export const ColorPalette = () => {
  return (
    <div className="bg-card border border-border rounded-lg p-6 shadow-xl">
      <h3 className="text-xl font-bold text-center mb-4 text-primary">
        Fila de Espera (10)
      </h3>
      
      <div className="grid grid-cols-2 gap-3">
        {GAME_COLORS.map((color, index) => (
          <div
            key={index}
            className="flex items-center justify-center p-4 bg-secondary rounded-lg border-2 transition-all duration-300 hover:scale-110"
            style={{ 
              borderColor: color,
              boxShadow: `0 0 10px ${color}40`
            }}
          >
            <div
              className="w-8 h-8 border-4 rounded shadow-lg"
              style={{ 
                borderColor: color,
                boxShadow: `0 0 12px ${color}`
              }}
            />
          </div>
        ))}
      </div>
      
      <p className="text-sm text-muted-foreground text-center mt-4">
        10 quadrados aguardando para entrar no jogo. Cores são "emprestadas" aos 7 quadrados ativos.
      </p>
    </div>
  );
};