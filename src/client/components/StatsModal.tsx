import { useEffect, useState } from "react";
import type { StatsResponse } from "../../shared/api";
import { fetchStats, postFlair } from "../lib/api";
import { StatsBlock } from "./StatsBlock";

export function StatsModal({ onDismiss }: { onDismiss: () => void }) {
  const [data, setData] = useState<StatsResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [flairNote, setFlairNote] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchStats()
      .then((s) => !cancelled && setData(s))
      .catch((e: unknown) => !cancelled && setError(e instanceof Error ? e.message : "Could not load stats."));
    return () => {
      cancelled = true;
    };
  }, []);

  async function toggleFlair() {
    if (!data) return;
    try {
      const res = await postFlair(!data.flairOn);
      setData({ ...data, flairOn: res.enabled });
      setFlairNote(res.message);
    } catch {
      setFlairNote("Could not change that. Try again.");
    }
  }

  return (
    <div
      className="fixed inset-0 bg-black/70 flex items-start justify-center z-50 p-4 overflow-y-auto"
      onClick={onDismiss}
      role="dialog"
      aria-modal="true"
      aria-label="Your stats"
    >
      <div
        className="bg-stone-800 rounded-2xl p-5 w-full max-w-sm flex flex-col gap-4 border border-stone-600 my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-amber-100">Your stats</h2>
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Close stats"
            className="min-w-11 min-h-11 text-stone-300 hover:text-white text-3xl leading-none"
          >
            &times;
          </button>
        </div>
        {error && <p className="text-amber-300 text-sm">{error}</p>}
        {!data && !error && <p className="text-stone-200 text-sm" role="status">Loading...</p>}
        {data && <StatsBlock stats={data.stats} signedIn={data.signedIn} />}
        {data?.signedIn && (
          <div className="flex flex-col gap-1 border-t border-stone-700 pt-3">
            <button
              type="button"
              role="switch"
              aria-checked={data.flairOn}
              onClick={() => void toggleFlair()}
              className="flex items-center justify-between gap-3 min-h-11 text-left text-stone-100 text-sm"
            >
              <span>Show my streak as my flair in this community</span>
              <span className={`relative inline-block w-10 h-6 rounded-full shrink-0 transition-colors ${data.flairOn ? "bg-amber-500" : "bg-stone-600"}`}>
                <span className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-transform ${data.flairOn ? "translate-x-4" : ""}`} />
              </span>
            </button>
            {flairNote && <p className="text-stone-200 text-xs" role="status">{flairNote}</p>}
          </div>
        )}
        <p className="text-stone-300 text-xs text-center">
          A day counts once you finish it, win or lose. Archive boards count too.
        </p>
      </div>
    </div>
  );
}
