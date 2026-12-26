# C6 — Required tradition choices with no new tradition available

> **Historical record.** See the [current developer guides](../../README.md) for today’s workflow.

**Resolved in Phase 3.** All 25 rows below were reproduced and retested. The matrix records the blocked states before correction.

## Approved behavior

[Learning Magic Traditions](../../../src/pages/MagicRules/index.tsx#L165) grants another tier 0 battle spell for a repeated tradition. When all eligible traditions for a required choice are known, the player can now choose a known one. Each grant keeps its own source. Existing tier 0 choices reserve only spells still available.

- **A** applies to Cleric Multiclass, Saint and comparable grants. Offer an unlearned tier 0 spell if one remains. Keep the separate battle spell from the selected tradition at its printed tier even if all tier 0 spells are known.
- **B** applies to Divine Magic. Offer only traditions that can still grant a tier 0 spell. When all four Holy and Unholy tier 0 spells are known, no selection or compensation remains.
- **C** applies A while keeping choices distinct within the feature, including fixed starting traditions. Retain faith, subclass, tradition and tier restrictions.

The editor waits for missing prerequisites. Flexible spell-or-tradition purchases cannot repeat known traditions. Fixed grants keep the previous exhaustion behavior.

## Original reproductions and designer review

The examples and proposals below describe the original review. The rulings above supersede the alternatives discussed here.

### 1. Cleric Multiclass after independent grants

[Cleric Multiclass, 5th-Level Features](../../../src/content/archetypes/cleric-multiclass.tsx) says “You learn the holy or unholy tradition, and a battle spell from the chosen tradition.”

A level 6 Guardian Paladin took Cleric Multiclass. Before using the feature's tradition selection, the player added Holy and Unholy as separate GM grants. Both traditions are now acquired. Neither is offered for this feature. The required tradition stays in Review and the spell tied to the chosen tradition never opens. The separate mana-related spell is a different opportunity.

**Proposal A** would allow the player to designate Holy or Unholy for this feature alone. Apply the approved fixed-grant rule to that tradition and unlock the separately printed spell. Preserve both GM sources and their selections.

### 2. Saint through ordinary progression

[Saint, Divine Power](../../../src/content/archetypes/saint.tsx) says “You learn the holy or unholy tradition and a battle spell from that tradition.”

A Guardian Paladin learned Holy through [Divine Magic](../../../src/content/classes/paladin.tsx) and Unholy through Cleric Multiclass, then advanced to level 8 and chose Saint. No GM grants were used. I verified three states.

| Earlier Magic selections | Editor result | Effect of proposal A |
| --- | --- | --- |
| Neither earlier tradition's spell choices spent | Both traditions already acquired. Divine Power remains blocked alongside the earlier choices. | Record a distinct Saint source. Reserve only unlearned tier 0 spells across the sources. Keep the Saint spell separate. |
| Sacred Fire and Hellfire Scorch as tier 0 spells, Bane for the additional tier 1 choice, Profane Weapon for Cleric Multiclass | The sole remaining Magic item is “Tradition · Saint · Divine Power”. Neither tradition can be selected. | Choosing Holy offers Blessed Aegis. Choosing Unholy offers Underworld Grasp. Either choice also opens one Saint spell from that tradition. |
| Same selections plus Blessed Aegis and Underworld Grasp through Train | The same single impossible item remains despite knowing every tier 0 spell in both traditions. | The tier 0 portion ends. Only the separate Saint spell opens. |

### 3. Paladin talent with no separate spell

[Divine Magic](../../../src/content/classes/paladin.tsx) says “You learn the holy or unholy tradition.”

A level 6 Guardian Paladin acquired Divine Magic and received Holy and Unholy as GM grants before spending the talent's selection. Neither tradition is offered. The talent still reports one tradition owed.

**Proposal B** would permit designating an eligible known tradition under the same exhaustion condition, applying only the tier 0 rule. If both traditions have no tier 0 spells left, the talent provides no additional spell. There is no printed separate spell to unlock. The designer may instead prefer to prevent taking this discretionary talent when it would provide no benefit. That would still require a decision for existing heroes whose pool became exhausted later.

## Full reproduction matrix

I exercised each row with the actual class, talent or archetype selection, then granted the listed pool independently through GM exceptions before spending the required selection. Each row is a fresh character. Fixed starting traditions are included in the known column and were supplied by the class. These are stress tests of supported editor states. They do not imply ordinary progression can produce every combination.

In every row the required feature's allowed set contains **zero unknown traditions**. The editor lists every permitted tradition as acquired, returns no learning offer for any of them, and retains the indicated requirement. The spell linked to each unfilled tradition is absent. Existing independent grants may have their own tier 0 choices. The table describes only the affected requirement.

- **A** would record one known tradition for the named source when no new option exists. Apply the fixed-grant rule and preserve one separately granted spell at its published tier. Do not duplicate independent choices.
- **B** is the talent-only case above. No separate spell.
- **C** would require an explicit decision on the words “another” or “two”. I recommend keeping the selections distinct within the same feature, excluding the feature's own earlier tradition. If approved, use A only with an independently known, otherwise eligible tradition. For Occultist, require two distinct traditions. For Cleric, retain both the Holy/Unholy and faith restrictions. If strict novelty is required instead, the feature cannot be completed with these holdings.

These proposals would never permit repeating a discretionary spell-or-tradition purchase. A partial faith list, missing subclass, missing element or other unmade prerequisite is a separate case. Complete it before assessing exhaustion.

### Level 6 Guardian Paladin

| Grant and relevant selection | Existing traditions | Original blocker | Ruling |
| --- | --- | --- | --- |
| Cleric Multiclass · 5th-Level Features | Holy, Unholy | One tradition | A |
| Divine Magic | Holy, Unholy | One tradition | B |
| Bard Multiclass · 5th-Level Features | Arcane, Enchantment, Illusion, Life, Protection | One tradition | A |
| Magesmith Multiclass · 5th-Level Features | Arcane, Life, Protection, Teleportation, War | One tradition | A |
| Occultist Multiclass · 5th-Level Features | Death, Eldritch, Enchantment, Gravity, Illusion, Shadow, Teleportation, Time, Unholy | One tradition | A |
| Swordmage Multiclass · 5th-Level Features | Air, Arcane, Earth, Fire, Ice, Protection, Teleportation, War, Water | One tradition | A |
| Summoner Multiclass · 5th-Level Features · Angels | Holy, Life, Protection | One tradition | A |
| Summoner Multiclass · 5th-Level Features · Constructs | Arcane, Enchantment, Protection | One tradition | A |
| Summoner Multiclass · 5th-Level Features · Fiends | Fire, Toxic, Unholy | One tradition | A |
| Summoner Multiclass · 5th-Level Features · Shadows | Death, Illusion, Shadow | One tradition | A |

### Level 8 Guardian Paladin

| Grant and relevant selection | Existing traditions | Original blocker | Ruling |
| --- | --- | --- | --- |
| Saint · Divine Power | Holy, Unholy | One tradition | A |
| Archmage · Magical Knowledge | Air, Arcane, Death, Earth, Eldritch, Enchantment, Fire, Gravity, Holy, Ice, Illusion, Life, Light, Nature, Protection, Shadow, Teleportation, Time, Toxic, Unholy, War, Water | One tradition | A |
| Legendary Hero · Magic Hero | Air, Arcane, Death, Earth, Eldritch, Enchantment, Fire, Gravity, Holy, Ice, Illusion, Life, Light, Nature, Protection, Shadow, Teleportation, Time, Toxic, Unholy, War, Water | One tradition | A |

### Level 1 starting magic

Both Clerics are Invokers with Fire, Life and Time as faith associations. The other Cleric starting choice is still available in each test. Arcane and Nature are fixed grants for Arcanist and Druid respectively.

| Grant and relevant selection | Existing traditions | Original blocker | Ruling |
| --- | --- | --- | --- |
| Arcanist Magic | Arcane, Air, Death, Earth, Enchantment, Fire, Gravity, Ice, Illusion, Life, Light, Protection, Shadow, Teleportation, Time, Toxic, War, Water | Second tradition | C |
| Druid Magic | Nature, Air, Earth, Fire, Gravity, Ice, Life, Light, Toxic, Water | Second tradition | C |
| Cleric Magic | Holy, Unholy | Holy or Unholy | C |
| Cleric Magic | Fire, Life, Time | Faith tradition | C |
| Occultist Magic | Death, Eldritch, Enchantment, Gravity, Illusion, Shadow, Teleportation, Time, Unholy | Both starting traditions | C |
| Bardic Magic | Arcane, Enchantment, Illusion, Life, Protection | One tradition | A |
| Magesmith Magic | Arcane, Life, Protection, Teleportation, War | One tradition | A |
| Swordmage Magic | Air, Arcane, Earth, Fire, Ice, Protection, Teleportation, War, Water | One tradition | A |
| Summoner Magic · Angels | Holy, Life, Protection | One tradition | A |
| Summoner Magic · Constructs | Arcane, Enchantment, Protection | One tradition | A |
| Summoner Magic · Fiends | Fire, Toxic, Unholy | One tradition | A |
| Summoner Magic · Shadows | Death, Illusion, Shadow | One tradition | A |

## Published wording for the matrix

Each entry quotes the applicable tradition and spell clause. The legendary entries include the shared [legendary magic wording](../../../src/content/archetypes/shared.tsx). Other benefits, including mana and class-talent exchanges, are independent.

- [Arcanist Magic](../../../src/content/classes/arcanist.tsx) — “You learn the arcane tradition and another magic tradition, except for eldritch, holy, nature, or unholy. You also learn a tier 1 battle spell from each tradition.”
- [Bardic Magic](../../../src/content/classes/bard.tsx) — “You learn one magic tradition from the following list: arcane, enchantment, illusion, life, protection. You learn a battle spell from your chosen tradition.”
- [Cleric Magic](../../../src/content/classes/cleric.tsx) — “You learn the holy or unholy tradition, and another magic tradition that is appropriate to your faith. For example, a cleric of a fire god might learn the fire tradition. You learn a battle spell from each chosen tradition.”
- [Druid Magic](../../../src/content/classes/druid.tsx) — “You learn the nature tradition and another magic tradition from the following list: air, earth, fire, gravity, ice, life, light, toxic, or water. You learn a battle spell from each chosen tradition.”
- [Magesmith Magic](../../../src/content/classes/magesmith.tsx) — “You learn a magic tradition from the following list: arcane, life, protection, teleportation, or war. You learn a battle spell from your chosen tradition.”
- [Occultist Magic](../../../src/content/classes/occultist.tsx) — “You learn two of the following magic traditions: death, eldritch, enchantment, gravity, illusion, shadow, teleportation, time, or unholy. You learn a battle spell from each chosen tradition.”
- [Summoner Magic](../../../src/content/classes/summoner.tsx) — “You learn a magic tradition determined by your subclass. You learn a battle spell from that tradition.”
- [Swordmage Magic](../../../src/content/classes/swordmage.tsx) — “You learn a magic tradition from the following list: air, arcane, earth, fire, ice, protection, teleportation, war, or water. You learn a battle spell from your chosen tradition.”
- [Divine Magic](../../../src/content/classes/paladin.tsx) — “You learn the holy or unholy tradition.”
- [Bard Multiclass · 5th-Level Features](../../../src/content/archetypes/bard-multiclass.tsx) — “You learn a magic tradition listed in the bardic magic feature and a battle spell from that tradition.”
- [Cleric Multiclass · 5th-Level Features](../../../src/content/archetypes/cleric-multiclass.tsx) — “You learn the holy or unholy tradition, and a battle spell from the chosen tradition.”
- [Magesmith Multiclass · 5th-Level Features](../../../src/content/archetypes/magesmith-multiclass.tsx) — “You learn a magic tradition listed in the magesmith magic feature, and a battle spell from that tradition.”
- [Occultist Multiclass · 5th-Level Features](../../../src/content/archetypes/occultist-multiclass.tsx) — “You learn a magic tradition listed in the occultist magic feature, and a battle spell from that tradition.”
- [Summoner Multiclass · 5th-Level Features](../../../src/content/archetypes/summoner-multiclass.tsx) — “You learn a magic tradition listed in the summoner magic feature, and a battle spell from that tradition.”
- [Swordmage Multiclass · 5th-Level Features](../../../src/content/archetypes/swordmage-multiclass.tsx) — “You learn a magic tradition listed in the swordmage magic feature, and a battle spell from that tradition.”
- [Archmage · Magical Knowledge](../../../src/content/archetypes/archmage.tsx) — “You learn a magic tradition and a battle spell from that tradition.”
- [Legendary Hero · Magic Hero](../../../src/content/archetypes/legendary-hero.tsx) — “You learn a magic tradition and a battle spell from that tradition.”
- [Saint · Divine Power](../../../src/content/archetypes/saint.tsx) — “You learn the holy or unholy tradition and a battle spell from that tradition.”

The Elementals subclass was excluded from the exhausted choice rows. Its Elemental Alignment grants the chosen element directly, including through Summoner Multiclass. Missing alignment is a prerequisite. The approved fixed-grant handling remains in place.
