import { useCallback, useEffect, useRef, useState } from "react";
import type { Phase, StateResponse } from "../../shared/api";
import type { AttemptResult, Path, ScoredWord, TilePosition } from "../../shared/game/types";
import { isAdjacent } from "../../shared/game/adjacency";
import { pathToWord } from "../../shared/game/pathToWord";
import { scorePath } from "../../shared/game/scoring";
import { fetchState, postHard, postSubmit } from "../lib/api";

export function useGame(dateKey?: string) {
  const [loadError, setLoadError] = useState<string | null>(null);
  const [info, setInfo] = useState<StateResponse | null>(null);
  const [attempts, setAttempts] = useState<AttemptResult[]>([]);
  const [phase, setPhase] = useState<Phase>("playing");
  const [hintTile, setHintTile] = useState<TilePosition | null>(null);
  const [reveal, setReveal] = useState<ScoredWord | null>(null);
  const [hardPref, setHardPref] = useState(false);
  const [currentPath, setCurrentPath] = useState<Path>([]);
  const [invalidFlash, setInvalidFlash] = useState(false);
  const [rejection, setRejection] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const submittingRef = useRef(false);

  useEffect(() => {
    let cancelled = false;
    fetchState(dateKey)
      .then((s) => {
        if (cancelled) return;
        setInfo(s);
        setAttempts(s.attempts);
        setPhase(s.phase);
        setHintTile(s.hintTile);
        setReveal(s.reveal);
        setHardPref(s.hardPref);
        setCurrentPath([]);
      })
      .catch((err: unknown) => {
        if (!cancelled) setLoadError(err instanceof Error ? err.message : "Could not load the board.");
      });
    return () => {
      cancelled = true;
    };
  }, [dateKey]);

  const board = info?.board ?? null;
  const hard = attempts.length > 0 ? (info?.hard ?? false) : hardPref;
  const hardLocked = attempts.length > 0;

  const selectTile = useCallback(
    (row: number, col: number) => {
      if (phase !== "playing" || submittingRef.current) return;
      setRejection(null);
      setCurrentPath((prev) => {
        if (prev.length === 0) return [{ row, col }];
        const last = prev[prev.length - 1]!;
        if (last.row === row && last.col === col) return prev.slice(0, -1);
        if (prev.some((p) => p.row === row && p.col === col)) return prev;
        if (!isAdjacent(last, { row, col })) return prev;
        return [...prev, { row, col }];
      });
    },
    [phase],
  );

  const clearCurrentPath = useCallback(() => {
    setCurrentPath([]);
    setRejection(null);
  }, []);

  const submitWord = useCallback(async () => {
    if (!info || !board || phase !== "playing" || submittingRef.current) return;
    if (currentPath.length < info.minLength) return;

    submittingRef.current = true;
    setSubmitting(true);
    try {
      const res = await postSubmit({
        dateKey: info.dateKey,
        path: currentPath,
        hard,
        priorAttempts: attempts.length,
      });
      if (res.type === "rejected") {
        setRejection(res.message);
        setInvalidFlash(true);
        setTimeout(() => setInvalidFlash(false), 400);
        return;
      }
      setAttempts((prev) => [...prev, res.attempt]);
      setPhase(res.phase);
      setHintTile(res.hintTile);
      setReveal(res.reveal);
      setCurrentPath([]);
      setInfo((prev) => (prev && attempts.length === 0 ? { ...prev, hard } : prev));
    } catch (err) {
      setRejection(err instanceof Error ? err.message : "Could not submit that word. Try again.");
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  }, [info, board, phase, currentPath, hard, attempts.length]);

  const toggleHard = useCallback(() => {
    if (hardLocked) return;
    const next = !hardPref;
    setHardPref(next);
    void postHard(next);
  }, [hardLocked, hardPref]);

  const currentWord = board ? pathToWord(currentPath, board) : "";
  const currentScore = board ? scorePath(currentPath, board) : 0;
  const latest = attempts[attempts.length - 1] ?? null;
  const bestAttempt = attempts.reduce<AttemptResult | null>((best, a) => (best && best.score >= a.score ? best : a), null);

  return {
    loadError,
    info,
    board,
    attempts,
    phase,
    hintTile,
    reveal,
    hard,
    hardLocked,
    currentPath,
    currentWord,
    currentScore,
    invalidFlash,
    rejection,
    submitting,
    latestTileState: latest?.tileState ?? null,
    latestTileHatch: latest?.hatchState ?? null,
    bestAttempt,
    selectTile,
    clearCurrentPath,
    submitWord,
    toggleHard,
  };
}
