import wordsText from "../data/words.txt?raw";

// The word list lives only in the server bundle. Built once per server process.
let wordSet: Set<string> | null = null;

function words(): Set<string> {
  if (!wordSet) {
    wordSet = new Set(
      wordsText
        .split("\n")
        .map((w) => w.trim().toUpperCase())
        .filter((w) => w.length <= 10 && /^[A-Z]+$/.test(w)),
    );
  }
  return wordSet;
}

export function isValidWord(word: string): boolean {
  return words().has(word.toUpperCase());
}
