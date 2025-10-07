import { useState, useRef, KeyboardEvent, useEffect } from "react";
import { useLocation } from "wouter";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";
import { useWebSocket } from "@/contexts/websocket-context";
import { useToast } from "@/hooks/use-toast";

interface JoinRoomDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function JoinRoomDialog({ open, onOpenChange }: JoinRoomDialogProps) {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [roomCode, setRoomCode] = useState(["", "", "", "", "", ""]);
  const [playerName, setPlayerName] = useState("");
  const [isJoining, setIsJoining] = useState(false);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const { joinRoom, room, isConnected, error } = useWebSocket();

  useEffect(() => {
    if (room) {
      onOpenChange(false);
      setLocation("/lobby");
    }
  }, [room, setLocation, onOpenChange]);

  useEffect(() => {
    if (error) {
      toast({
        title: "Error",
        description: error,
        variant: "destructive",
      });
      setIsJoining(false);
    }
  }, [error, toast]);

  const handleCodeChange = (index: number, value: string) => {
    if (value.length <= 1) {
      const newCode = [...roomCode];
      newCode[index] = value.toUpperCase();
      setRoomCode(newCode);

      if (value && index < 5) {
        inputRefs.current[index + 1]?.focus();
      }
    }
  };

  const handleKeyDown = (index: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !roomCode[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleJoin = () => {
    const code = roomCode.join("");
    if (code.length === 6 && playerName.trim() && isConnected) {
      setIsJoining(true);
      joinRoom(code, playerName.trim());
    }
  };

  const isComplete = roomCode.every(c => c !== "") && playerName.trim().length > 0;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md" data-testid="dialog-join-room">
        <DialogHeader>
          <DialogTitle>Join Room</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6 py-4">
          <div className="space-y-3">
            <Label>Room Code</Label>
            <div className="flex gap-2 justify-center">
              {roomCode.map((char, index) => (
                <Input
                  key={index}
                  ref={(el) => (inputRefs.current[index] = el)}
                  type="text"
                  maxLength={1}
                  value={char}
                  onChange={(e) => handleCodeChange(index, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(index, e)}
                  className="w-12 h-12 text-center text-lg font-semibold uppercase"
                  data-testid={`input-code-${index}`}
                  disabled={isJoining}
                />
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="joinPlayerName">Your Name</Label>
            <Input
              id="joinPlayerName"
              placeholder="Enter your name"
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && isComplete && !isJoining && handleJoin()}
              data-testid="input-join-player-name"
              maxLength={20}
              disabled={isJoining}
            />
          </div>

          <Button
            onClick={handleJoin}
            className="w-full"
            disabled={!isComplete || isJoining || !isConnected}
            data-testid="button-join"
          >
            {isJoining ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Joining...
              </>
            ) : (
              "Join Room"
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
