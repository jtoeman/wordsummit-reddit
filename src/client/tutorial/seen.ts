// Signed-in players: the server remembers it in Redis. Signed out (or if the
// server call fails): local storage on this device when the frame allows it,
// and always for the rest of this visit.
const LOCAL_KEY = "wordsummit.tutorialSeen.v1";
let seenThisVisit = false;

export function seenLocally(): boolean {
  if (seenThisVisit) return true;
  try {
    return window.localStorage.getItem(LOCAL_KEY) !== null;
  } catch {
    return false;
  }
}

export function markSeenLocally(): void {
  seenThisVisit = true;
  try {
    window.localStorage.setItem(LOCAL_KEY, "1");
  } catch {
    // Storage blocked: the walkthrough may show again on a later visit.
  }
}
