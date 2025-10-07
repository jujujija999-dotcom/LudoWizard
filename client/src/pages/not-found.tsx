import { useLocation } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertCircle, Home } from "lucide-react";

export default function NotFound() {
  const [, setLocation] = useLocation();

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-background">
      <Card className="w-full max-w-md mx-4">
        <CardContent className="pt-6 space-y-6">
          <div className="flex gap-3">
            <AlertCircle className="h-8 w-8 text-destructive flex-shrink-0" />
            <div>
              <h1 className="text-2xl font-bold text-foreground">404 - Page Not Found</h1>
              <p className="mt-2 text-sm text-muted-foreground">
                The page you're looking for doesn't exist.
              </p>
            </div>
          </div>

          <Button onClick={() => setLocation("/")} className="w-full">
            <Home className="w-4 h-4 mr-2" />
            Back to Home
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
