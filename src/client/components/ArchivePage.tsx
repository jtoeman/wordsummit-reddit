import { useEffect, useState } from "react";
import type { ArchiveResponse } from "../../shared/api";
import { fetchArchive } from "../lib/api";
import { formatLongDate } from "../../shared/game/dates";
import { StatsBlock } from "./StatsBlock";

type ArchivePageProps = {
  onPlay: (dateKey: string) => void;
  onBack: () => void;
};

const RESULT_LABEL = { won: "✓ Won", lost: "✕ Lost" } as const;

export function ArchivePage({ onPlay, onBack }: ArchivePageProps) {
  const [data, setData] = useState<ArchiveResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchArchive()
      .then((d) => !cancelled && setData(d))
      .catch((e: unknown) => !cancelled && setError(e instanceof Error ? e.message : "Could not load the Archive."));
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="min-h-dvh bg-stone-900 flex flex-col items-center px-4 py-4 gap-4">
      <div className="w-full max-w-sm flex items-center justify-between gap-2">
        <h1 className="text-2xl font-bold text-amber-100 tracking-tight">Archive</h1>
        <button
          type="button"
          onClick={onBack}
          className="min-h-11 px-4 rounded-lg bg-stone-700 text-stone-100 text-sm font-semibold hover:bg-stone-600 transition-colors"
        >
          Back
        </button>
      </div>

      {error && <p className="text-amber-300 text-sm">{error}</p>}
      {!data && !error && <p className="text-stone-200 text-sm" role="status">Loading...</p>}

      {data && (
        <div className="w-full max-w-sm flex flex-col gap-4">
          <div className="bg-stone-800 rounded-xl p-3 border border-stone-700">
            <StatsBlock stats={data.stats} signedIn={data.signedIn} />
          </div>
          <p className="text-stone-200 text-sm">Play any past day's board.</p>
          <ul className="flex flex-col gap-2 pb-6">
            {data.days.map((day) => (
              <li key={day.dateKey}>
                <button
                  type="button"
                  onClick={() => onPlay(day.dateKey)}
                  className="w-full min-h-12 px-4 py-2 rounded-lg bg-stone-800 hover:bg-stone-700 transition-colors flex items-center justify-between gap-3 text-left"
                >
                  <span className="flex flex-col">
                    <span className="text-amber-100 font-semibold">
                      #{day.puzzleNumber} {day.dateKey === data.todayKey ? "(Today)" : ""}
                    </span>
                    <span className="text-stone-200 text-xs">{formatLongDate(day.dateKey)}</span>
                  </span>
                  <span className={`text-sm font-semibold ${day.result === "won" ? "text-green-400" : "text-stone-200"}`}>
                    {day.result ? RESULT_LABEL[day.result] : "Not played"}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
