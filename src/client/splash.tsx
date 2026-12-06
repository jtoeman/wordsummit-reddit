import "./index.css";

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { requestExpandedMode } from "@devvit/web/client";

// Inline view shown in the feed. Step 5 adds a board teaser.
export const Splash = () => {
  return (
    <div className="flex flex-col justify-center items-center min-h-dvh gap-3 bg-stone-900 px-4 text-center">
      <h1 className="text-3xl font-bold text-amber-100 tracking-tight">Wordsummit</h1>
      <p className="text-base text-stone-200">Trace a path. Score the letters. Chase the top score.</p>
      <button
        type="button"
        className="min-h-12 px-6 rounded-xl bg-amber-500 text-stone-900 font-bold text-lg hover:bg-amber-400 transition-colors"
        onClick={(e) => requestExpandedMode(e.nativeEvent, "game")}
      >
        Play the board
      </button>
    </div>
  );
};

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Splash />
  </StrictMode>,
);
