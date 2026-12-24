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
  // Only collapse published weapon categories. Keep custom labels and the
  // original grants intact for equipment checks and later changes.
  const all = training.includes("All weapons");
  const broad = all || training.includes("Weapons");
  const visible = training.filter((label) => {
    if (label === "Weapons") return !all;
    if (label === "All melee weapons" || label === "All ranged weapons")
      return !broad;
    if (/^(Standard|Heavy|Natural) melee weapons$/.test(label))
      return !broad && !training.includes("All melee weapons");
    if (/^(Short|Long|Thrown) ranged weapons$/.test(label))
      return !broad && !training.includes("All ranged weapons");
    return true;
  });
  if (visible.length === 1) {
    if (visible[0] === "Weapons") return "Trained";
    if (visible[0] === "All weapons") return "All";
  }
  return visible.join(", ") || "None";
}

// Static search reads the same two labels from source without importing TSX.
export function prerequisiteLabel(explicit?: string, feature?: string) {
  if (!feature) return explicit;
  return "Prerequisite: " + feature + (explicit ? " · " + explicit : "");
}
