import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { ArrowLeft, Loader2 } from "lucide-react";
import { useWebSocket } from "@/contexts/websocket-context";
import { useToast } from "@/hooks/use-toast";

export default function CreateRoom() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [playerName, setPlayerName] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const { createRoom, room, isConnected, error } = useWebSocket();

  useEffect(() => {
    if (room) {
      setLocation("/lobby");
    }
  }, [room, setLocation]);

  useEffect(() => {
    if (error) {
      toast({
        title: "Error",
        description: error,
        variant: "destructive",
      });
      setIsCreating(false);
    }
  }, [error, toast]);

  const handleCreate = () => {
    if (playerName.trim() && isConnected) {
      setIsCreating(true);
      createRoom(playerName.trim());
    } else if (!isConnected) {
      toast({
        title: "Connection Error",
        description: "Not connected to server. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col p-4">
      <div className="flex items-center gap-4 mb-8">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setLocation("/")}
          data-testid="button-back"
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <h1 className="text-2xl font-bold">Create Room</h1>
      </div>

      <div className="flex-1 flex items-center justify-center">
        <Card className="w-full max-w-md p-6 space-y-6">
          <div className="space-y-2">
            <Label htmlFor="playerName">Your Name</Label>
            <Input
              id="playerName"
              placeholder="Enter your name"
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && !isCreating && handleCreate()}
              data-testid="input-player-name"
              maxLength={20}
              disabled={isCreating}
            />
          </div>

          <Button
            onClick={handleCreate}
            className="w-full"
            disabled={!playerName.trim() || isCreating || !isConnected}
            data-testid="button-create"
          >
            {isCreating ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Creating...
              </>
            ) : (
              "Create Room"
            )}
          </Button>

          {!isConnected && (
            <p className="text-sm text-muted-foreground text-center">
              Connecting to server...
            </p>
          )}
        </Card>
      </div>
    </div>
  );
}
