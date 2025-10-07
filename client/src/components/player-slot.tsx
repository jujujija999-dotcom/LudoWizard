import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Check } from "lucide-react";
import type { Player } from "@shared/schema";
import { PLAYER_COLORS } from "@shared/schema";

interface PlayerSlotProps {
  player: Player | null;
  slotIndex: number;
  isCurrentPlayer?: boolean;
}

export function PlayerSlot({ player, slotIndex, isCurrentPlayer }: PlayerSlotProps) {
  const colorKeys = Object.keys(PLAYER_COLORS) as Array<keyof typeof PLAYER_COLORS>;
  const slotColor = colorKeys[slotIndex];
  const colorHsl = PLAYER_COLORS[slotColor].hsl;

  if (!player) {
    return (
      <Card className="p-4" data-testid={`slot-${slotIndex}`}>
        <div className="flex items-center gap-3">
          <Avatar>
            <AvatarFallback 
              className="animate-pulse-soft"
              style={{ backgroundColor: `hsl(${colorHsl} / 0.2)` }}
            >
              <span style={{ color: `hsl(${colorHsl})` }}>?</span>
            </AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <p className="text-sm text-muted-foreground">Waiting...</p>
          </div>
        </div>
      </Card>
    );
  }

  const initials = player.name
    .split(" ")
    .map(n => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <Card className="p-4" data-testid={`slot-${slotIndex}-${player.id}`}>
      <div className="flex items-center gap-3">
        <Avatar>
          <AvatarFallback 
            style={{ 
              backgroundColor: `hsl(${PLAYER_COLORS[player.color].hsl})`,
              color: "white"
            }}
          >
            {initials}
          </AvatarFallback>
        </Avatar>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <p className="text-base font-semibold truncate" data-testid={`text-player-name-${player.id}`}>
              {player.name}
            </p>
            {isCurrentPlayer && (
              <Badge variant="secondary" className="text-xs">You</Badge>
            )}
          </div>
          <p className="text-sm text-muted-foreground capitalize">
            {PLAYER_COLORS[player.color].name}
          </p>
        </div>
        {player.isReady && (
          <div className="bg-status-online rounded-full p-1" data-testid={`status-ready-${player.id}`}>
            <Check className="w-4 h-4 text-white" />
          </div>
        )}
      </div>
    </Card>
  );
}
