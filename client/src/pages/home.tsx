import { useState, useRef } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PlusCircle, Users, Settings } from "lucide-react";
import { JoinRoomDialog } from "@/components/join-room-dialog";
import { AdminAuthDialog } from "@/components/admin-auth-dialog";

export default function Home() {
  const [, setLocation] = useLocation();
  const [showJoinDialog, setShowJoinDialog] = useState(false);
  const [showAdminDialog, setShowAdminDialog] = useState(false);
  const [settingsTaps, setSettingsTaps] = useState(0);
  const resetTimeoutRef = useRef<NodeJS.Timeout>();

  const handleSettingsTap = () => {
    const newTaps = settingsTaps + 1;
    setSettingsTaps(newTaps);
    
    if (newTaps >= 7) {
      setShowAdminDialog(true);
      setSettingsTaps(0);
      if (resetTimeoutRef.current) {
        clearTimeout(resetTimeoutRef.current);
      }
      return;
    }
    
    // Clear existing timeout and set new one
    if (resetTimeoutRef.current) {
      clearTimeout(resetTimeoutRef.current);
    }
    resetTimeoutRef.current = setTimeout(() => setSettingsTaps(0), 5000);
  };

  const handleCreateRoom = () => {
    setLocation("/create-room");
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-5 pointer-events-none">
        <div className="absolute top-10 left-10 w-20 h-20 border-4 border-primary rounded-lg rotate-12"></div>
        <div className="absolute bottom-20 right-20 w-16 h-16 border-4 border-chart-1 rounded-full"></div>
        <div className="absolute top-1/3 right-1/4 w-12 h-12 border-4 border-chart-3 rounded-lg -rotate-12"></div>
        <div className="absolute bottom-1/3 left-1/4 w-14 h-14 border-4 border-chart-4 rounded-full"></div>
      </div>

      {/* Settings Icon (Secret Access) */}
      <button
        onClick={handleSettingsTap}
        className="absolute top-4 right-4 p-2 text-muted-foreground hover-elevate active-elevate-2 rounded-md"
        data-testid="button-settings"
      >
        <Settings className="w-5 h-5" />
      </button>

      <div className="relative z-10 w-full max-w-md space-y-8">
        {/* Title */}
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold text-foreground" data-testid="text-title">
            Ludo Online
          </h1>
          <p className="text-base text-muted-foreground">
            Play with friends anywhere, anytime
          </p>
        </div>

        {/* Action Cards */}
        <div className="space-y-4">
          <Card className="p-6 hover-elevate cursor-pointer" onClick={handleCreateRoom} data-testid="card-create-room">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-primary/10 rounded-full">
                <PlusCircle className="w-8 h-8 text-primary" />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-foreground">Create Room</h3>
                <p className="text-sm text-muted-foreground">Start a new game</p>
              </div>
            </div>
          </Card>

          <Card className="p-6 hover-elevate cursor-pointer" onClick={() => setShowJoinDialog(true)} data-testid="card-join-room">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-chart-4/10 rounded-full">
                <Users className="w-8 h-8 text-chart-4" />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-foreground">Join Room</h3>
                <p className="text-sm text-muted-foreground">Enter room code</p>
              </div>
            </div>
          </Card>
        </div>

        {/* Footer */}
        <div className="text-center pt-4">
          <p className="text-sm text-muted-foreground">
            Invite friends and enjoy the classic board game
          </p>
        </div>
      </div>

      <JoinRoomDialog open={showJoinDialog} onOpenChange={setShowJoinDialog} />
      <AdminAuthDialog open={showAdminDialog} onOpenChange={setShowAdminDialog} />
    </div>
  );
}
