import { useEffect, useState } from "react";
import type { LeaderboardResponse } from "../../shared/api";
import { fetchLeaderboard } from "../lib/api";

type LeaderboardProps = {
  dateKey: string;
};

export function Leaderboard({ dateKey }: LeaderboardProps) {
  const [data, setData] = useState<LeaderboardResponse | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetchLeaderboard(dateKey)
      .then((d) => !cancelled && setData(d))
      .catch(() => !cancelled && setFailed(true));
    return () => {
      cancelled = true;
    };
  }, [dateKey]);

  if (failed) return <p className="text-stone-200 text-xs">The leaderboard could not load.</p>;
  if (!data) return <p className="text-stone-200 text-xs" role="status">Loading the leaderboard...</p>;
  if (data.locked) {
    return <p className="text-stone-200 text-xs">Log in to Reddit to join the leaderboard.</p>;
  }

  const youInTop = data.you !== null && data.entries.some((e) => e.username === data.you?.username);

  return (
    <div className="flex flex-col gap-2">
      <p className="text-stone-200 text-xs uppercase tracking-wider">
        Leaderboard <span className="normal-case">({data.total} finished)</span>
      </p>
      <ol className="flex flex-col gap-1">
        {data.entries.map((e) => (
          <Row key={e.username} rank={e.rank} username={e.username} score={e.score} tries={e.tries} you={e.username === data.you?.username} />
        ))}
      </ol>
      {data.you && !youInTop && (
        <div className="border-t border-stone-700 pt-2">
          <ol>
            <Row rank={data.you.rank} username={data.you.username} score={data.you.score} tries={data.you.tries} you />
          </ol>
        </div>
      )}
      <p className="text-stone-300 text-xs">Ties go to fewer tries, then the earlier finish.</p>
    </div>
  );
}

type RowProps = { rank: number; username: string; score: number; tries: number; you: boolean };

function Row({ rank, username, score, tries, you }: RowProps) {
  return (
    <li
      className={`flex items-center gap-2 rounded-md px-2 min-h-8 text-sm ${you ? "bg-amber-500/20 text-amber-100 font-semibold" : "text-stone-100"}`}
    >
      <span className="w-8 shrink-0 text-stone-200">#{rank}</span>
      <span className="flex-1 truncate">
        {username}
        {you ? " (you)" : ""}
      </span>
      <span className="shrink-0">{score}pt</span>
      <span className="shrink-0 text-stone-200 text-xs w-14 text-right">{tries} {tries === 1 ? "try" : "tries"}</span>
    </li>
  );
}
