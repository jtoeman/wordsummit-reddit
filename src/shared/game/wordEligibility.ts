export const MAX_ELIGIBLE_LENGTH = 8;

const MIN_ROOT_LENGTH = 3;

// Kept deliberately conservative: prefixes like DIS-, DE-, IN-, SUB- collide
// constantly with Latinate roots that are coincidentally real words on their
// own (DISTRIBUTE = "DIS" + "TRIBUTE"), which would wrongly flag words like
// DISTRIBUTING as double-affixed. Omitting them trades a few missed catches
// for not blocking words nobody actually perceives as prefixed.
const PREFIXES = ["RE", "UN", "PRE", "NON", "MIS", "OVER", "OUT", "UNDER", "ANTI"];

const SUFFIXES = [
  "NESS", "MENT", "TION", "SION", "ABLE", "IBLE", "LESS",
  "ING", "EST", "FUL", "IVE", "OUS", "ISH",
  "ED", "ER", "AL", "LY", "ES", "Y", "S",
];

// Grammatical inflections only (plural, verb tense, comparative) -- these
// don't change a word's meaning or class, so a word this close to a
// mainstream root still reads as mainstream (BARED off BARE). Derivational
// suffixes (-Y, -NESS, -FUL, -ABLE, ...) are deliberately excluded here:
// they can produce a meaningfully different word that isn't necessarily as
// common as its root (CORN -> CORNY) and should be judged on its own.
const INFLECTIONAL_SUFFIXES = ["ING", "ED", "EST", "ER", "ES", "S"];

// Roots reachable by stripping exactly one suffix from `suffixList`,
// including spelling-rule variants (dropped E, doubled consonant, Y<->I).
function stripSuffix(word: string, suffixList: string[]): string[] {
  const roots: string[] = [];
  for (const suffix of suffixList) {
    if (!word.endsWith(suffix)) continue;
    const core = word.slice(0, word.length - suffix.length);
    if (core.length < MIN_ROOT_LENGTH) continue;

    const candidates = [core];
    if (suffix === "ING" || suffix === "ED") {
      candidates.push(core + "E"); // DISTRIBUT(E) + ING
      const last = core[core.length - 1];
      const secondLast = core[core.length - 2];
      if (last && last === secondLast) candidates.push(core.slice(0, -1)); // RUNN(ING) -> RUN
    }
    if (suffix === "ES" && core.endsWith("I")) {
      candidates.push(core.slice(0, -1) + "Y"); // CARRI(ES) -> CARRY
    }
    roots.push(...candidates.filter((c) => c.length >= MIN_ROOT_LENGTH));
  }
  return roots;
}

// Roots reachable by stripping exactly one recognized prefix.
function stripPrefix(word: string): string[] {
  const roots: string[] = [];
  for (const prefix of PREFIXES) {
    if (!word.startsWith(prefix)) continue;
    const core = word.slice(prefix.length);
    if (core.length >= MIN_ROOT_LENGTH) roots.push(core);
  }
  return roots;
}

// True if `word` = <prefix> + <root> + <suffix> where <root> is itself a
// valid dictionary word - i.e. word needs both a prefix AND a suffix
// stripped to reach something real (REDISTRIBUTING -> RE + DISTRIBUTE + ING).
// A single affix (just a prefix, or just a suffix) is not disqualifying.
function hasPrefixAndSuffix(word: string, dict: Set<string>): boolean {
  for (const prefix of PREFIXES) {
    if (!word.startsWith(prefix)) continue;
    const afterPrefix = word.slice(prefix.length);
    if (afterPrefix.length < MIN_ROOT_LENGTH) continue;
    if (stripSuffix(afterPrefix, SUFFIXES).some((c) => dict.has(c))) return true;
  }
  return false;
}

// A word counts as "mainstream" either if it's directly in the frequency
// list, or if it's a single grammatical inflection (plural, past tense,
// comparative, ...) of a word that is -- the list only has one entry per
// lemma, so BARED wouldn't match on its own even though BARE does and BARED
// is exactly as ordinary. Restricted to inflections (not derivational
// suffixes like -Y) so this doesn't also let back in words like CORNY just
// because CORN is common.
function isMainstreamWord(word: string, mainstream: Set<string>): boolean {
  if (mainstream.has(word)) return true;
  return stripSuffix(word, INFLECTIONAL_SUFFIXES).some((c) => mainstream.has(c))
    || stripPrefix(word).some((c) => mainstream.has(c));
}

export function isEligibleTarget(word: string, dict: Set<string>, mainstream: Set<string>): boolean {
  return word.length <= MAX_ELIGIBLE_LENGTH && isMainstreamWord(word, mainstream) && !hasPrefixAndSuffix(word, dict);
}
