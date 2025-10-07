import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

interface AdminAuthDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const ADMIN_CODE = "123456"; // Secret admin code

export function AdminAuthDialog({ open, onOpenChange }: AdminAuthDialogProps) {
  const { toast } = useToast();
  const [code, setCode] = useState("");
  const [attempts, setAttempts] = useState(0);
  const [shake, setShake] = useState(false);

  const handleSubmit = () => {
    if (code === ADMIN_CODE) {
      localStorage.setItem("adminMode", "true");
      toast({
        title: "Admin mode activated",
        description: "You can now control dice rolls",
      });
      onOpenChange(false);
      setCode("");
      setAttempts(0);
    } else {
      setAttempts(attempts + 1);
      setShake(true);
      setTimeout(() => setShake(false), 300);

      if (attempts >= 2) {
        toast({
          title: "Access denied",
          description: "Too many failed attempts",
          variant: "destructive",
        });
        onOpenChange(false);
        setCode("");
        setAttempts(0);
      } else {
        toast({
          title: "Incorrect code",
          description: `${2 - attempts} attempts remaining`,
          variant: "destructive",
        });
      }
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={`sm:max-w-md ${shake ? "animate-shake" : ""}`} data-testid="dialog-admin-auth">
        <DialogHeader>
          <DialogTitle>Admin Access</DialogTitle>
          <DialogDescription>
            Enter the secret code to enable admin mode
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-6 py-4">
          <div className="space-y-2">
            <Label htmlFor="adminCode">Secret Code</Label>
            <Input
              id="adminCode"
              type="password"
              placeholder="Enter code"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && code && handleSubmit()}
              data-testid="input-admin-code"
              className="text-center text-lg tracking-wider"
            />
          </div>

          <Button
            onClick={handleSubmit}
            className="w-full"
            disabled={!code}
            data-testid="button-submit-admin"
          >
            Unlock
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
