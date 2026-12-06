type HardModeToggleProps = {
  enabled: boolean;
  locked: boolean;
  onToggle: () => void;
};

export function HardModeToggle({ enabled, locked, onToggle }: HardModeToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={enabled}
      disabled={locked}
      onClick={onToggle}
      title={locked ? "Hard mode can't be changed once you've started a board" : "Hard mode hides the top score until you finish"}
      className="flex items-center gap-1.5 min-h-11 text-stone-200 text-sm hover:text-white disabled:opacity-60 transition-colors"
    >
      <span className="whitespace-nowrap">Hard mode</span>
      <span className="text-xs font-semibold">{enabled ? "On" : "Off"}</span>
      <span className={`relative inline-block w-8 h-5 rounded-full transition-colors ${enabled ? "bg-amber-500" : "bg-stone-600"}`}>
        <span
          className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white transition-transform ${enabled ? "translate-x-3" : ""}`}
        />
      </span>
    </button>
  );
}
