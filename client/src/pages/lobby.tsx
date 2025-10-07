import { useEffect } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Copy, Check, ArrowLeft, Play } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { PlayerSlot } from "@/components/player-slot";
import { useWebSocket } from "@/contexts/websocket-context";
import type { Player } from "@shared/schema";
import { useState } from "react";

export default function Lobby() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { room, playerId, setReady, startGame, leaveRoom } = useWebSocket();
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (room?.gameState.gameStarted) {
      setLocation("/game");
    }
  }, [room, setLocation]);

  const isHost = room?.hostId === playerId;
  const canStart = room && room.players.length >= 2 && room.players.every(p => p.isReady);

  const handleCopyCode = async () => {
    if (room?.code) {
      await navigator.clipboard.writeText(room.code);
      setCopied(true);
      toast({
        title: "Code copied!",
        description: "Share this code with your friends",
      });
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleReady = () => {
    setReady();
  };

  const handleStartGame = () => {
    if (canStart) {
      startGame();
    }
  };

  const handleLeaveRoom = () => {
    leaveRoom();
    setLocation("/");
  };

  const playerSlots: (Player | null)[] = [
    room?.players[0] || null,
    room?.players[1] || null,
    room?.players[2] || null,
    room?.players[3] || null,
  ];

  if (!room) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">Loading room...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col p-4">
      <div className="flex items-center gap-4 mb-6">
        <Button
          variant="ghost"
          size="icon"
          onClick={handleLeaveRoom}
          data-testid="button-leave"
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <h1 className="text-2xl font-bold">Room Lobby</h1>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center max-w-2xl mx-auto w-full space-y-8">
        <Card className="p-6 w-full">
          <div className="text-center space-y-4">
            <div>
              <p className="text-sm text-muted-foreground mb-2">Room Code</p>
              <div className="flex items-center justify-center gap-2">
                <span className="text-3xl font-mono font-semibold tracking-wider" data-testid="text-room-code">
                  {room.code}
                </span>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={handleCopyCode}
                  data-testid="button-copy-code"
                >
                  {copied ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
                </Button>
              </div>
            </div>
            <p className="text-sm text-muted-foreground">
              Share this code with friends to join
            </p>
          </div>
        </Card>

        <div className="w-full grid grid-cols-2 gap-4">
          {playerSlots.map((player, index) => (
            <PlayerSlot
              key={index}
              player={player}
              slotIndex={index}
              isCurrentPlayer={player?.id === playerId}
            />
          ))}
        </div>

        <div className="w-full space-y-3">
          {!isHost && !room.players.find(p => p.id === playerId)?.isReady && (
            <Button
              onClick={handleReady}
              className="w-full"
              data-testid="button-ready"
            >
              Ready
            </Button>
          )}

          {isHost && (
            <Button
              onClick={handleStartGame}
              className="w-full"
              disabled={!canStart}
              data-testid="button-start-game"
            >
              <Play className="w-5 h-5 mr-2" />
              Start Game
            </Button>
          )}
        </div>

        {isHost && (
          <p className="text-sm text-muted-foreground text-center">
            {canStart ? "All players ready! You can start the game" : "Waiting for players to be ready..."}
          </p>
        )}
      </div>
    </div>
  );
}
