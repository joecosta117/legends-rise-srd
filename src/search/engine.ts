import Fuse from "fuse.js";
import {
  normalize,
  type SearchCategory,
  type SearchEntry,
  type SearchResult,
} from "./model.ts";

// Keep the match visible in the single-line preview. Prefer a nearby
// sentence start, otherwise keep a few words of context and signal omission.
function preview(line: string, offset: number) {
  if (offset < 0) return line;
  const before = line.slice(0, offset);
  const start = before.search(/(?<=[.!?])\s+[^.!?]*$/);
  if (start >= 0 && offset - start <= 26) return line.slice(start).trimStart();
  if (offset <= 26) return line;
  return "…" + line.slice(before.lastIndexOf(" ", offset - 14) + 1);
}

export function createSearch(entries: SearchEntry[]) {
  const rows = entries.map((entry) => ({
    entry,
    fullName: entry.fullName && normalize(entry.fullName),
    context: normalize(
      [
        entry.className,
        entry.subclass,
        entry.kind,
        entry.parent,
        entry.reference,
        entry.classification,
        entry.level && "Level " + entry.level,
        entry.cast,
        entry.theme,
        entry.tradition,
        entry.creatureType,
        entry.role,
        entry.threat,
        entry.actionType,
        entry.tier === undefined ? "" : "Tier " + entry.tier,
        ...(entry.traits ?? []),
      ].join(" "),
    ),
    keywords: normalize(
      [
        ...(entry.keywords ?? []),
        entry.fullName,
        ...(entry.aliases ?? []),
      ].join(" "),
    ),
    description: " " + normalize(entry.description),
    mechanics: " " + normalize(entry.mechanics ?? "") + " ",
  }));
  // Fuse scores names only. Field precedence is deterministic, independent
  // of field length and how often a word occurs in a stat block.
  const fuse = new Fuse(rows, {
    keys: ["entry.normalizedName"],
    includeScore: true,
    threshold: 0.24,
    ignoreLocation: true,
    ignoreFieldNorm: true,
    shouldSort: false,
  });

  return function search(
    input: string,
    category?: SearchCategory,
  ): SearchResult[] {
    const query = normalize(input);
    if (!query) return [];
    const terms = query.split(" ");
    const compact = terms.join("");
    const hits: {
      entry: SearchEntry;
      rank: number;
      score: number;
      ruleTerm?: string;
    }[] = [];
    const literal = new Set<number>();

    rows.forEach(
      ({ entry, fullName, context, keywords, description, mechanics }, i) => {
        if (category && entry.category !== category) return;
        const name = entry.normalizedName;
        let rank = 2;
        let ruleTerm: string | undefined;
        if (name === query || fullName === query) rank = 0;
        else if (name.startsWith(query)) rank = 1;
        else if (!name.includes(query) && name.replace(/ /g, "") !== compact) {
          // Multiword queries may span fields. Rank by the weakest field needed.
          for (const term of terms) {
            if (name.includes(term)) continue;
            if (context.includes(term)) rank = Math.max(rank, 3);
            else if (keywords.includes(term)) rank = Math.max(rank, 4);
            else if (description.includes(" " + term)) rank = Math.max(rank, 5);
            else if (mechanics.includes(" " + term + " ")) {
              rank = 6;
              ruleTerm ??= term;
            } else return;
          }
        }
        literal.add(i);
        // Within metadata, prefer a whole term (Time Tradition) over a
        // substring (Timeless Oracle). Keep the field precedence unchanged.
        const score =
          rank === 3 && !(" " + context + " ").includes(" " + query + " ")
            ? 1
            : 0;
        hits.push({ entry, rank, score, ruleTerm });
      },
    );

    // Allow one edit for 5–8 letters. Never displace literal results.
    if (compact.length >= 5) {
      const threshold = compact.length <= 8 ? 1 / query.length : 0.24;
      for (const { item, refIndex, score = 1 } of fuse.search(query)) {
        if (literal.has(refIndex) || score > threshold) continue;
        if (category && item.entry.category !== category) continue;
        hits.push({ entry: item.entry, rank: 7, score });
      }
    }
    return hits
      .sort(
        (a, b) =>
          a.rank - b.rank ||
          a.score - b.score ||
          a.entry.name.localeCompare(b.entry.name) ||
          a.entry.id.localeCompare(b.entry.id),
      )
      .map(({ entry, rank, ruleTerm }) => {
        // Explain hidden matches in the existing one-line summary.
        if (ruleTerm) {
          const lines = entry.mechanics?.split("\n") ?? [];
          // Normalized terms contain only letters and digits.
          const phrase =
            terms.length > 1 &&
            lines.find((line) =>
              (" " + normalize(line) + " ").includes(" " + query + " "),
            );
          const line =
            phrase ||
            lines.find((line) => normalize(line).split(" ").includes(ruleTerm));
          if (line) {
            const match = phrase ? terms.join("[^\\p{L}\\p{N}]+") : ruleTerm;
            const offset = line.search(
              new RegExp(
                "(?<![\\p{L}\\p{N}])" + match + "(?![\\p{L}\\p{N}])",
                "iu",
              ),
            );
            return { ...entry, excerpt: preview(line, offset) };
          }
        }
        if (rank === 3 && entry.traits) {
          const trait = entry.traits.find((text) =>
            terms.some((term) => normalize(text).includes(term)),
          );
          if (trait) {
            const offset = trait.search(new RegExp(terms.join("|"), "iu"));
            return { ...entry, excerpt: preview(trait, offset) };
          }
        }
        return entry;
      });
  };
}
