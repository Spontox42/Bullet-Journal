"use client";

import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Global application error boundary caught:", error);
  }, [error]);

  return (
    <html lang="fr">
      <body className="flex flex-col items-center justify-center min-h-screen text-center space-y-4 p-6 font-sans">
        <h2 className="text-2xl font-bold">Une erreur critique est survenue</h2>
        <p className="text-sm text-neutral-600 max-w-md">
          L&apos;application a rencontré une erreur inattendue.
        </p>
        <button
          onClick={() => reset()}
          className="px-4 py-2 rounded-md bg-rose-500 text-white hover:bg-rose-600"
        >
          Réessayer
        </button>
      </body>
    </html>
  );
}
