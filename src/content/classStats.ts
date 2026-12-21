export type ClassStats = {
  themes: readonly string[];
  defenses: readonly string[];
  hp: number;
  recoveries: number;
  armor: readonly string[];
  weapons: readonly string[];
  linkTheme?: boolean;
};

export function displayName(id: string) {
  return id
    .slice(id.lastIndexOf(".") + 1)
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

// The book and the static search reader share the same labels and list punctuation.
export function coreLines(stats: ClassStats) {
  const training = [...stats.armor, ...stats.weapons].map((item, i) =>
    i ? item.toLowerCase() : item,
  );
  const last = training.pop();
  const list = training.length
    ? training.join(", ") + (training.length > 1 ? "," : "") + " and " + last
    : last;
  return {
    Theme:
      stats.themes.map(displayName).join(" and ") ||
      "Determined by your subclass",
    "Defense Bonus": "+1 to " + stats.defenses.join(" and "),
    "Starting Hit Points": stats.hp,
    Recoveries: stats.recoveries,
    Training: list,
  };
}

// "Weapons" is the complete published training entry for some classes.
export function trainingValue(training: readonly string[]) {
  if (training.length === 1) {
    if (training[0] === "Weapons") return "Trained";
    if (training[0] === "All weapons") return "All";
  }
  return training.join(", ") || "None";
}
