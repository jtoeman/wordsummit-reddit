import "./index.css";

import { StrictMode, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { useGame } from "./hooks/useGame";
import { BoardGrid } from "./components/BoardGrid";
import { WordBar } from "./components/WordBar";
import { AttemptHistory } from "./components/AttemptHistory";
import { HardModeToggle } from "./components/HardModeToggle";
import { TutorialModal } from "./components/tutorial/TutorialModal";
import { MidnightCountdown } from "./components/MidnightCountdown";
import { ResultModal } from "./components/ResultModal";
import { StatsModal } from "./components/StatsModal";
import { ArchivePage } from "./components/ArchivePage";
import { fetchStats, postTutorialSeen } from "./lib/api";
import { markSeenLocally, seenLocally } from "./tutorial/seen";
import type { PersonalStats } from "../shared/game/stats";
import { formatLongDate } from "../shared/game/dates";

type View = { kind: "game"; dateKey?: string } | { kind: "archive" };

// No URLs inside a post, so the app keeps its own view. dateKey undefined = the day this post is for.
export const App = () => {
  const [view, setView] = useState<View>({ kind: "game" });

  if (view.kind === "archive") {
    return <ArchivePage onPlay={(dateKey) => setView({ kind: "game", dateKey })} onBack={() => setView({ kind: "game" })} />;
  }

  return (
    <GameView
      key={view.dateKey ?? "post"}
      dateKey={view.dateKey}
      onOpenArchive={() => setView({ kind: "archive" })}
      onOpenDate={(dateKey) => setView({ kind: "game", dateKey })}
    />
  );
};

type GameViewProps = {
  dateKey: string | undefined;
  onOpenArchive: () => void;
  onOpenDate: (dateKey: string) => void;
};

const GameView = ({ dateKey, onOpenArchive, onOpenDate }: GameViewProps) => {
  const game = useGame(dateKey);
  const { info, board, phase, reveal, attempts } = game;
  const [resultDismissed, setResultDismissed] = useState(false);
  // "auto": open by itself on a first play (no saved progress, never seen). "open"/"closed": the player chose.
  const [tutorial, setTutorial] = useState<"auto" | "open" | "closed">("auto");
  const [statsOpen, setStatsOpen] = useState(false);
  const [stats, setStats] = useState<PersonalStats | null>(null);
  const finishedNow = phase !== "playing";

  // Fresh stats and streak whenever a board is finished.
  useEffect(() => {
    if (!finishedNow) return;
    let cancelled = false;
    fetchStats()
      .then((r) => !cancelled && setStats(r.stats))
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [finishedNow]);

  if (game.loadError) {
    return (
      <div className="min-h-dvh bg-stone-900 flex flex-col items-center justify-center gap-4 px-4 text-center">
        <h1 className="text-xl font-bold text-amber-100">Wordsummit</h1>
        <p className="text-stone-200">{game.loadError}</p>
      </div>
    );
  }

  if (!info || !board) {
    return (
      <div className="min-h-dvh bg-stone-900 flex flex-col items-center justify-center gap-4 px-4">
        <div className="w-12 h-12 border-4 border-amber-400 border-t-transparent rounded-full animate-spin" />
        <p className="text-stone-200 text-sm" role="status">Loading the board...</p>
      </div>
    );
  }

  const finished = finishedNow;
  const firstPlay = !info.tutorialSeen && attempts.length === 0 && phase === "playing" && !seenLocally();
  const tutorialOpen = tutorial === "open" || (tutorial === "auto" && firstPlay);

  function closeTutorial() {
    setTutorial("closed");
    markSeenLocally();
    if (info?.signedIn) void postTutorialSeen().catch(() => undefined);
  }
  const notToday = info.dateKey !== info.todayKey;
  const hideMax = game.hard && !finished;

  return (
    <div className="min-h-dvh bg-stone-900 flex flex-col items-center px-4">
      {/* Play area: fills the visible viewport (capped on tall screens) so the board
          shrinks to fit and Submit never needs a scroll. History and footer sit below. */}
      <section className="w-full max-w-sm flex flex-col gap-1.5 pt-2 pb-1 h-[min(100dvh,46rem)] [&>*]:shrink-0">
        <div className="flex items-baseline justify-between gap-2">
          <h1 className="text-xl font-bold text-amber-100 tracking-tight leading-tight">Wordsummit</h1>
          <span className="text-stone-200 text-sm whitespace-nowrap">
            #{info.puzzleNumber} · {formatLongDate(info.dateKey)}
          </span>
        </div>

        <div className="flex items-center justify-between gap-2 w-full text-sm text-stone-200">
          <HardModeToggle enabled={game.hard} locked={game.hardLocked} onToggle={game.toggleHard} />
          {!hideMax && (
            <span className="whitespace-nowrap">
              Top score <strong className="text-white">{info.maxScore}pt</strong>
            </span>
          )}
        </div>

        <div className="flex-1 min-h-[12rem] w-full flex items-center justify-center [container-type:size]">
          <BoardGrid
            board={board}
            currentPath={game.currentPath}
            latestTileState={game.latestTileState}
            latestTileHatch={game.latestTileHatch}
            hintTilePos={game.hintTile}
            onTileClick={game.selectTile}
          />
        </div>

        {finished && resultDismissed ? (
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setResultDismissed(false)}
              className="flex-1 min-h-12 py-3 rounded-xl bg-amber-500 text-stone-900 font-bold hover:bg-amber-400 transition-colors"
            >
              See results
            </button>
          </div>
        ) : (
          <WordBar
            word={game.currentWord}
            score={game.currentScore}
            invalidFlash={game.invalidFlash}
            rejection={game.rejection}
            minLength={info.minLength}
            attemptsLeft={info.maxAttempts - attempts.length}
            submitting={game.submitting}
            onSubmit={() => void game.submitWord()}
            onClear={game.clearCurrentPath}
          />
        )}
      </section>

      <div className="w-full max-w-sm flex flex-col gap-3 pt-2 pb-6">
        <AttemptHistory attempts={attempts} />

        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setTutorial("open")}
            className="min-h-11 px-3 rounded-lg bg-stone-700 text-stone-100 text-sm font-semibold hover:bg-stone-600 transition-colors"
          >
            How to play
          </button>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setStatsOpen(true)}
              className="min-h-11 px-3 rounded-lg bg-stone-700 text-stone-100 text-sm font-semibold hover:bg-stone-600 transition-colors"
            >
              Stats
            </button>
            <button
              type="button"
              onClick={onOpenArchive}
              className="min-h-11 px-3 rounded-lg bg-stone-700 text-stone-100 text-sm font-semibold hover:bg-stone-600 transition-colors"
            >
              Archive
            </button>
          </div>
        </div>

        {finished && !notToday && <MidnightCountdown />}

        {notToday && (
          <button
            type="button"
            onClick={() => onOpenDate(info.todayKey)}
            className="min-h-11 px-3 rounded-lg bg-amber-500 text-stone-900 font-bold hover:bg-amber-400 transition-colors"
          >
            Open today's board
          </button>
        )}
        <p className="text-stone-300 text-xs text-center">build {info.build}</p>
      </div>

      {finished && reveal && !resultDismissed && (
        <ResultModal
          phase={phase}
          reveal={reveal}
          bestAttempt={game.bestAttempt}
          attempts={attempts}
          board={board}
          puzzleNumber={info.puzzleNumber}
          dateKey={info.dateKey}
          hard={game.hard}
          stats={stats}
          signedIn={info.signedIn}
          isToday={!notToday}
          onOpenArchive={onOpenArchive}
          onOpenToday={notToday ? () => onOpenDate(info.todayKey) : null}
          onDismiss={() => setResultDismissed(true)}
        />
      )}

      {statsOpen && <StatsModal onDismiss={() => setStatsOpen(false)} />}

      {tutorialOpen && <TutorialModal onClose={closeTutorial} />}
    </div>
  );
};

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
