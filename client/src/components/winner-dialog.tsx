import { useLocation } from "wouter";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Crown, Trophy } from "lucide-react";
import type { Player } from "@shared/schema";
import { PLAYER_COLORS } from "@shared/schema";

interface WinnerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  winner?: Player;
}

export function WinnerDialog({ open, onOpenChange, winner }: WinnerDialogProps) {
  const [, setLocation] = useLocation();

  const handlePlayAgain = () => {
    onOpenChange(false);
    setLocation("/lobby");
  };

  const handleExit = () => {
    onOpenChange(false);
    setLocation("/");
  };

  if (!winner) return null;

  const colorHsl = PLAYER_COLORS[winner.color].hsl;
  const initials = winner.name
    .split(" ")
    .map(n => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md text-center" data-testid="dialog-winner">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-center gap-2 text-2xl">
            <Crown className="w-8 h-8 text-yellow-500" />
            Victory!
          </DialogTitle>
        </DialogHeader>

        <div className="py-6 space-y-6">
          {/* Winner Avatar */}
          <div className="flex justify-center">
            <div className="relative">
              <Avatar className="w-24 h-24 border-4 border-yellow-500">
                <AvatarFallback 
                  style={{ 
                    backgroundColor: `hsl(${colorHsl})`,
                    color: "white",
                    fontSize: "2rem"
                  }}
                >
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div className="absolute -top-2 -right-2 bg-yellow-500 rounded-full p-2">
                <Trophy className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>

          {/* Winner Name */}
          <div>
            <h3 className="text-2xl font-bold mb-2" data-testid="text-winner-name">
              {winner.name} Wins!
            </h3>
            <p className="text-muted-foreground capitalize">
              Playing as {PLAYER_COLORS[winner.color].name}
            </p>
          </div>

          {/* Confetti Effect (CSS) */}
          <div className="relative h-20 overflow-hidden">
            <div className="absolute inset-0 flex items-center justify-center gap-2">
              {[...Array(5)].map((_, i) => (
                <div
                  key={i}
                  className="w-2 h-2 rounded-full animate-bounce"
                  style={{
                    backgroundColor: `hsl(${[0, 145, 45, 215][i % 4]} ${[75, 70, 90, 80][i % 4]}% ${[50, 45, 55, 50][i % 4]}%)`,
                    animationDelay: `${i * 0.1}s`
                  }}
                />
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="space-y-2">
            <Button onClick={handlePlayAgain} className="w-full" data-testid="button-play-again">
              Play Again
            </Button>
            <Button onClick={handleExit} variant="outline" className="w-full" data-testid="button-exit">
              Exit to Home
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
