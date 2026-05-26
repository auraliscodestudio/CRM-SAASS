"use client";

import { useEffect } from "react";

export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // eslint-disable-next-line no-console
    console.error("[Admin error]", error);
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-950 px-6 text-white">
      <div className="w-full max-w-lg rounded-2xl border border-red-500/30 bg-red-500/5 p-6">
        <h2 className="text-lg font-semibold text-red-300">
          Algo se rompió en el panel admin
        </h2>
        <p className="mt-2 text-sm text-white/70">
          {error.message || "Error desconocido."}
        </p>
        {error.digest && (
          <p className="mt-1 font-mono text-xs text-white/40">
            digest: {error.digest}
          </p>
        )}
        <pre className="mt-4 max-h-48 overflow-auto rounded-lg bg-black/40 p-3 text-[11px] text-white/60">
          {error.stack}
        </pre>
        <div className="mt-4 flex gap-2">
          <button
            onClick={() => reset()}
            className="rounded-lg bg-white px-4 py-2 text-sm font-medium text-black hover:bg-zinc-200"
          >
            Reintentar
          </button>
          <a
            href="/"
            className="rounded-lg border border-white/15 px-4 py-2 text-sm hover:bg-white/5"
          >
            Volver al inicio
          </a>
        </div>
      </div>
    </div>
  );
}
