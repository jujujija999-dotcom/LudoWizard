import { useLocation } from "wouter";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Play, BookOpen, Volume2, LogOut } from "lucide-react";

interface GameMenuProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function GameMenu({ open, onOpenChange }: GameMenuProps) {
  const [, setLocation] = useLocation();

  const handleResume = () => {
    onOpenChange(false);
  };

  const handleLeaveGame = () => {
    if (confirm("Are you sure you want to leave the game?")) {
      onOpenChange(false);
      setLocation("/");
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" data-testid="menu-game">
        <SheetHeader>
          <SheetTitle>Game Menu</SheetTitle>
        </SheetHeader>

        <div className="space-y-4 py-6">
          <Button
            variant="outline"
            className="w-full justify-start"
            onClick={handleResume}
            data-testid="button-resume"
          >
            <Play className="w-5 h-5 mr-3" />
            Resume Game
          </Button>

          <Separator />

          <div className="space-y-2">
            <h3 className="text-sm font-medium text-muted-foreground">Settings</h3>
            
            <Button
              variant="outline"
              className="w-full justify-start"
              data-testid="button-rules"
            >
              <BookOpen className="w-5 h-5 mr-3" />
              Game Rules
            </Button>

            <Button
              variant="outline"
              className="w-full justify-start"
              data-testid="button-sound"
            >
              <Volume2 className="w-5 h-5 mr-3" />
              Sound Settings
            </Button>
          </div>

          <Separator />

          <Button
            variant="destructive"
            className="w-full justify-start"
            onClick={handleLeaveGame}
            data-testid="button-leave-game"
          >
            <LogOut className="w-5 h-5 mr-3" />
            Leave Game
          </Button>
        </div>

        <div className="absolute bottom-6 left-6 right-6">
          <p className="text-xs text-muted-foreground text-center">
            Ludo Online v1.0
          </p>
        </div>
      </SheetContent>
    </Sheet>
  );
}
