import type { PersonalStats } from "../../shared/game/stats";

function StatBox({ value, label }: { value: number | string; label: string }) {
  return (
    <div className="flex flex-col items-center gap-1">
      <span className="text-3xl font-bold text-amber-100">{value}</span>
      <span className="text-stone-200 text-xs text-center uppercase tracking-wider">{label}</span>
    </div>
  );
}

export function StatsBlock({ stats, signedIn }: { stats: PersonalStats; signedIn: boolean }) {
  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-4 gap-2">
        <StatBox value={stats.played} label="Played" />
        <StatBox value={`${stats.winPct}%`} label="Win rate" />
        <StatBox value={stats.currentStreak} label="Streak" />
        <StatBox value={stats.maxStreak} label="Max streak" />
      </div>
      {!signedIn && (
        <p className="text-stone-200 text-xs text-center">Log in to Reddit to save your stats and streak.</p>
      )}
      {signedIn && stats.played === 0 && (
        <p className="text-stone-200 text-xs text-center">Finish a board to start your stats.</p>
      )}
    </div>
  );
}
