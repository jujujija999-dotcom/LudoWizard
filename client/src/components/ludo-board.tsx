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

  const renderPath = () => {
    // Simplified path rendering - just show the track
    return (
      <div className="absolute inset-0 pointer-events-none">
        {/* Vertical paths */}
        <div className="absolute left-0 top-1/3 w-1/3 h-1/3 border border-border" />
        <div className="absolute right-0 top-1/3 w-1/3 h-1/3 border border-border" />
        {/* Horizontal paths */}
        <div className="absolute top-0 left-1/3 w-1/3 h-1/3 border border-border" />
        <div className="absolute bottom-0 left-1/3 w-1/3 h-1/3 border border-border" />
        {/* Center cross */}
        <div className="absolute left-1/3 top-1/3 w-1/3 h-1/3 bg-muted flex items-center justify-center">
          <div className="w-20 h-20 bg-primary rounded-full flex items-center justify-center">
            <span className="text-2xl font-bold text-primary-foreground">★</span>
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

      {/* Tokens on board */}
      <div className="absolute inset-0 pointer-events-none">
        {room?.players.map(player => 
          player.tokens
            .filter(token => !token.isInHome && !token.isInFinish)
            .map((token, idx) => (
              <div key={`${player.id}-board-${idx}`} className="pointer-events-auto">
                {renderToken(player, token, idx)}
              </div>
            ))
        )}
      </div>
    </div>
  );
}
