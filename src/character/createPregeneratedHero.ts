import { loadAncestry } from "./abilities";
import { changeAncestry } from "./ancestry";
import { applyStartingChoices } from "./applyStarterBuild";
import { newDraft, type HeroDraft } from "./drafts";
import { learnMagic, magicPlan } from "./magic";
import {
  pregeneratedHeroes,
  type PregeneratedHeroDefinition,
  type PregeneratedHeroId,
} from "./pregeneratedHeroes";

// Return an unsaved draft. The editor, sheet and print use the same resolution
// as for a manually created hero, with no template identity in the record.
export async function createPregeneratedHero(
  id: PregeneratedHeroId,
): Promise<HeroDraft> {
  const hero: PregeneratedHeroDefinition | undefined = pregeneratedHeroes.find(
    (h) => h.id === id,
  );
  if (!hero) throw new Error("Unknown pregenerated hero");

  const draft = newDraft();
  draft.name = hero.name;
  draft.experiences = [...hero.experiences];
  draft.state.backstory = [
    hero.title + " · " + hero.gender,
    hero.backstory,
    "Personality: " + hero.personality,
    "Roleplaying: " + hero.roleplaying,
    "Playstyle: " + hero.playstyle,
  ].join("\n\n");

  const owner = await loadAncestry(hero.ancestry.primary);
  const { updated } = changeAncestry(draft, [owner], hero.ancestry);
  // Spend the ancestry tradition's tier 0 choice before class slots exist.
  const origin = hero.ancestrySpell
    ? learnMagic(updated, magicPlan(updated), hero.ancestrySpell)
    : updated;
  return applyStartingChoices(origin, hero.build);
}
