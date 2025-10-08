import { PLAYER_COLORS, type Room, type Player, type Token } from "@shared/schema";

interface LudoBoardProps {
  room: Room | null;
  onTokenClick: (tokenIndex: number) => void;
  currentPlayerId: string;
}

export function LudoBoard({ room, onTokenClick, currentPlayerId }: LudoBoardProps) {
  const boardSize = 15; // 15x15 grid for Ludo board
  
  // Define home positions for each color
  const homePositions = {
    RED: [
      { row: 1, col: 1 }, { row: 1, col: 4 },
      { row: 4, col: 1 }, { row: 4, col: 4 }
    ],
    GREEN: [
      { row: 1, col: 10 }, { row: 1, col: 13 },
      { row: 4, col: 10 }, { row: 4, col: 13 }
    ],
    YELLOW: [
      { row: 10, col: 10 }, { row: 10, col: 13 },
      { row: 13, col: 10 }, { row: 13, col: 13 }
    ],
    BLUE: [
      { row: 10, col: 1 }, { row: 10, col: 4 },
      { row: 13, col: 1 }, { row: 13, col: 4 }
    ],
  };

  // Safe positions (star positions)
  const safePositions = [1, 9, 14, 22, 27, 35, 40, 48];

  const renderToken = (player: Player, token: Token, index: number) => {
    const colorHsl = PLAYER_COLORS[player.color].hsl;
    const isCurrentPlayer = player.id === currentPlayerId;
    const canMove = isCurrentPlayer && !token.isInFinish;

    return (
      <div
        key={`${player.id}-${index}`}
        className={`w-8 h-8 rounded-full border-2 border-white shadow-lg flex items-center justify-center ${
          canMove ? "cursor-pointer hover-elevate active-elevate-2" : ""
        }`}
        style={{ backgroundColor: `hsl(${colorHsl})` }}
        onClick={() => canMove && onTokenClick(index)}
        data-testid={`token-${player.color.toLowerCase()}-${index}`}
      >
        <span className="text-xs font-bold text-white">{index + 1}</span>
      </div>
    );
  };

  const renderHomeArea = (color: keyof typeof PLAYER_COLORS) => {
    const colorHsl = PLAYER_COLORS[color].hsl;
    const player = room?.players.find(p => p.color === color);
    const positions = homePositions[color];

    return (
      <div 
        className="relative w-full h-full p-2"
        style={{ backgroundColor: `hsl(${colorHsl} / 0.15)` }}
      >
        <div className="absolute inset-2 border-2 border-current rounded-md" style={{ borderColor: `hsl(${colorHsl})` }} />
        <div className="grid grid-cols-2 gap-2 h-full p-4">
          {positions.map((pos, idx) => {
            const token = player?.tokens.find(t => t.isInHome && t.tokenIndex === idx);
            return (
              <div key={idx} className="flex items-center justify-center">
                {token && player && renderToken(player, token, idx)}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  // Define path positions on the board (0-51 clockwise)
  const getPathPosition = (position: number) => {
    const paths = [
      // Bottom path going left (RED start)
      { row: 8, col: 6 }, { row: 8, col: 5 }, { row: 8, col: 4 }, { row: 8, col: 3 }, { row: 8, col: 2 }, { row: 8, col: 1 },
      // Left path going up
      { row: 7, col: 1 }, { row: 6, col: 1 }, { row: 6, col: 2 }, { row: 6, col: 3 }, { row: 6, col: 4 }, { row: 6, col: 5 }, { row: 6, col: 6 },
      // Left path turn (BLUE start)
      { row: 5, col: 6 }, { row: 4, col: 6 }, { row: 3, col: 6 }, { row: 2, col: 6 }, { row: 1, col: 6 }, { row: 0, col: 6 },
      // Top path going right
      { row: 0, col: 7 }, { row: 0, col: 8 }, { row: 1, col: 8 }, { row: 2, col: 8 }, { row: 3, col: 8 }, { row: 4, col: 8 }, { row: 5, col: 8 },
      // Top path turn (GREEN start)
      { row: 6, col: 8 }, { row: 6, col: 9 }, { row: 6, col: 10 }, { row: 6, col: 11 }, { row: 6, col: 12 }, { row: 6, col: 13 },
      // Right path going down
      { row: 7, col: 13 }, { row: 8, col: 13 }, { row: 8, col: 12 }, { row: 8, col: 11 }, { row: 8, col: 10 }, { row: 8, col: 9 }, { row: 8, col: 8 },
      // Right path turn (YELLOW start)
      { row: 9, col: 8 }, { row: 10, col: 8 }, { row: 11, col: 8 }, { row: 12, col: 8 }, { row: 13, col: 8 }, { row: 14, col: 8 },
      // Bottom path going left
      { row: 14, col: 7 }, { row: 14, col: 6 }, { row: 13, col: 6 }, { row: 12, col: 6 }, { row: 11, col: 6 }, { row: 10, col: 6 }, { row: 9, col: 6 },
    ];
    return paths[position % 52];
  };

  const renderPath = () => {
    const cellSize = "6.66%"; // 100% / 15 cells
    
    return (
      <div className="absolute inset-0">
        {/* Render all path cells */}
        {Array.from({ length: 52 }).map((_, position) => {
          const pos = getPathPosition(position);
          const isSafe = safePositions.includes(position);
          const tokensHere = room?.players.flatMap(p => 
            p.tokens
              .filter(t => !t.isInHome && !t.isInFinish && t.position === position)
              .map(t => ({ player: p, token: t }))
          ) || [];

          return (
            <div
              key={position}
              className="absolute border border-border bg-card"
              style={{
                top: `${pos.row * 6.66}%`,
                left: `${pos.col * 6.66}%`,
                width: cellSize,
                height: cellSize,
              }}
            >
              {isSafe && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-yellow-500 text-xs">★</span>
                </div>
              )}
              {tokensHere.map(({ player, token }, idx) => (
                <div key={idx} className="absolute inset-0 flex items-center justify-center pointer-events-auto">
                  {renderToken(player, token, token.tokenIndex)}
                </div>
              ))}
            </div>
          );
        })}
        
        {/* Center area */}
        <div 
          className="absolute bg-muted flex items-center justify-center"
          style={{
            top: '40%',
            left: '40%',
            width: '20%',
            height: '20%',
          }}
        >
          <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center">
            <span className="text-xl font-bold text-primary-foreground">★</span>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="relative w-full h-full bg-card rounded-md shadow-lg p-2" data-testid="ludo-board">
      <div className="w-full h-full grid grid-cols-3 grid-rows-3 gap-1">
        {/* Top Row */}
        <div>{renderHomeArea("RED")}</div>
        <div className="bg-card" />
        <div>{renderHomeArea("GREEN")}</div>
        
        {/* Middle Row */}
        <div className="bg-card" />
        <div className="relative bg-muted">
          {renderPath()}
        </div>
        <div className="bg-card" />
        
        {/* Bottom Row */}
        <div>{renderHomeArea("BLUE")}</div>
        <div className="bg-card" />
        <div>{renderHomeArea("YELLOW")}</div>
      </div>
    </div>
  );
}
