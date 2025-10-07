import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface DiceComponentProps {
  value: number;
  isRolling: boolean;
  isMyTurn: boolean;
  onRoll: (adminValue?: number) => void;
  adminMode?: boolean;
}

export function DiceComponent({ value, isRolling, isMyTurn, onRoll, adminMode = false }: DiceComponentProps) {
  const [selectedAdminValue, setSelectedAdminValue] = useState<number | null>(null);

  const handleRoll = () => {
    if (adminMode && selectedAdminValue) {
      onRoll(selectedAdminValue);
      setSelectedAdminValue(null);
    } else {
      onRoll();
    }
  };

  const renderDots = (num: number) => {
    const dotPositions: Record<number, string[]> = {
      1: ["center"],
      2: ["top-left", "bottom-right"],
      3: ["top-left", "center", "bottom-right"],
      4: ["top-left", "top-right", "bottom-left", "bottom-right"],
      5: ["top-left", "top-right", "center", "bottom-left", "bottom-right"],
      6: ["top-left", "top-right", "middle-left", "middle-right", "bottom-left", "bottom-right"],
    };

    const dotClasses: Record<string, string> = {
      "top-left": "top-3 left-3",
      "top-right": "top-3 right-3",
      "middle-left": "top-1/2 left-3 -translate-y-1/2",
      "middle-right": "top-1/2 right-3 -translate-y-1/2",
      "center": "top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2",
      "bottom-left": "bottom-3 left-3",
      "bottom-right": "bottom-3 right-3",
    };

    return dotPositions[num].map((position, idx) => (
      <div
        key={idx}
        className={`absolute w-4 h-4 bg-foreground rounded-full ${dotClasses[position]}`}
      />
    ));
  };

  return (
    <div className="space-y-4" data-testid="dice-container">
      {/* Dice Display */}
      <Card className="relative">
        <div className="flex items-center justify-center p-6">
          <button
            onClick={handleRoll}
            disabled={!isMyTurn || isRolling}
            className={`relative w-24 h-24 bg-card border-4 border-foreground rounded-xl shadow-lg ${
              isRolling ? "animate-roll-dice" : ""
            } ${isMyTurn ? "hover-elevate active-elevate-2 cursor-pointer" : "opacity-50 cursor-not-allowed"}`}
            data-testid="button-roll-dice"
          >
            {renderDots(value)}
            {/* Admin mode indicator - tiny dot in corner */}
            {adminMode && (
              <div className="absolute top-1 right-1 w-1.5 h-1.5 bg-destructive rounded-full" data-testid="admin-indicator" />
            )}
          </button>
        </div>
      </Card>

      {/* Admin Number Selector */}
      {adminMode && isMyTurn && (
        <Card className="p-4 animate-slide-up" data-testid="admin-controls">
          <p className="text-xs text-muted-foreground text-center mb-3">Admin Mode: Select Dice Value</p>
          <div className="grid grid-cols-6 gap-2">
            {[1, 2, 3, 4, 5, 6].map((num) => (
              <Button
                key={num}
                variant={selectedAdminValue === num ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedAdminValue(num)}
                className="h-10 w-full"
                data-testid={`button-admin-${num}`}
              >
                {num}
              </Button>
            ))}
          </div>
        </Card>
      )}

      {/* Turn Status */}
      <div className="text-center">
        <p className="text-sm text-muted-foreground">
          {isMyTurn ? "Tap dice to roll" : "Waiting for your turn..."}
        </p>
      </div>
    </div>
  );
}
