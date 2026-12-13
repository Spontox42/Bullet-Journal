"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { AlertTriangle } from "lucide-react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Application error boundary caught:", error);
  }, [error]);

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-4 p-6">
      <AlertTriangle className="size-12 text-destructive" />
      <h2 className="text-2xl font-bold font-headline">Une erreur est survenue</h2>
      <p className="text-muted-foreground max-w-md">
        Quelque chose s&apos;est mal passé lors du chargement de cette page.
      </p>
      <Button onClick={() => reset()}>Réessayer</Button>
    </div>
  );
}
