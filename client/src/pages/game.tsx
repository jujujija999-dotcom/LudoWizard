import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Menu } from "lucide-react";
import { LudoBoard } from "@/components/ludo-board";
import { DiceComponent } from "@/components/dice-component";
import { WinnerDialog } from "@/components/winner-dialog";
import { GameMenu } from "@/components/game-menu";
import { useWebSocket } from "@/contexts/websocket-context";

export default function Game() {
  const [, setLocation] = useLocation();
  const { room, playerId, rollDice, moveToken } = useWebSocket();
  const [showMenu, setShowMenu] = useState(false);
  const [showWinner, setShowWinner] = useState(false);
  const [adminMode, setAdminMode] = useState(false);

  useEffect(() => {
    const isAdmin = localStorage.getItem("adminMode") === "true";
    setAdminMode(isAdmin);
  }, []);

  useEffect(() => {
    if (room?.gameState.gameFinished && room.gameState.winnerId) {
      setShowWinner(true);
    }
  }, [room]);

  useEffect(() => {
    if (!room) {
      setLocation("/");
    }
  }, [room, setLocation]);

  if (!room) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">Loading game...</p>
      </div>
    );
  }

  const currentPlayer = room.players[room.gameState.currentPlayerIndex];
  const isMyTurn = currentPlayer?.id === playerId;
  const myPlayer = room.players.find(p => p.id === playerId);

  const handleRollDice = (adminValue?: number) => {
    rollDice(adminValue);
  };

  const handleMoveToken = (tokenIndex: number) => {
    moveToken(tokenIndex);
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <div className="flex items-center justify-between p-4 border-b">
        <div className="flex-1">
          <h2 className="font-semibold" data-testid="text-current-turn">
            {isMyTurn ? "Your Turn" : `${currentPlayer?.name}'s Turn`}
          </h2>
          <p className="text-sm text-muted-foreground">
            Playing as <span className="capitalize">{myPlayer?.color.toLowerCase()}</span>
          </p>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setShowMenu(true)}
          data-testid="button-menu"
        >
          <Menu className="w-5 h-5" />
        </Button>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center p-4 gap-6 overflow-y-auto">
        <div className="w-full max-w-2xl aspect-square">
          <LudoBoard
            room={room}
            onTokenClick={handleMoveToken}
            currentPlayerId={playerId}
          />
        </div>

        <div className="w-full max-w-md">
          <DiceComponent
            value={room.gameState.dice.value}
            isRolling={room.gameState.dice.isRolling}
            isMyTurn={isMyTurn}
            onRoll={handleRollDice}
            adminMode={adminMode}
          />
        </div>

        <div className="flex gap-2 flex-wrap justify-center">
          {room.players.map((player) => (
            <div
              key={player.id}
              className={`px-3 py-1 rounded-full text-sm font-medium ${
                player.id === currentPlayer?.id
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground"
              }`}
              data-testid={`status-player-${player.color.toLowerCase()}`}
            >
              {player.name}
            </div>
          ))}
        </div>
      </div>

      <GameMenu open={showMenu} onOpenChange={setShowMenu} />
      <WinnerDialog 
        open={showWinner} 
        onOpenChange={setShowWinner} 
        winner={room.players.find(p => p.id === room.gameState.winnerId)} 
      />
    </div>
  );
}
