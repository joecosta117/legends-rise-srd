# Legends Rise content style guide

Start with a published example from the same collection. Preserve its mechanical terms, timing, numbers and meaningful flavor. Use [content authoring](content-authoring.md) for registration, IDs and mechanical fields.

## Capitalization in context

| Context | Convention | Example |
| --- | --- | --- |
| Ordinary prose | Use lowercase for game terms, including rolls, resources, conditions, actions and maneuvers. Capitalize the start of a sentence. | A hero can spend a hero point. The dragon can hide while it has cover. |
| Titles and labels | Preserve the official name and spelling in headings, cards and statblocks. | Shadow Breath, Quick Heal, Boss Monster, Hit Points and Damage |
| Running text | Follow the surrounding rules or tactics. Basic abilities take lowercase as verbs. Bestiary tactics also use lowercase for named powers. | Use the hide maneuver. The dragon uses shadow breath and create darkness. |
| Names and abbreviations | Keep proper names, named experiences and abbreviations intact. Spell out an unfamiliar abbreviation when introducing it. | Clan Fierceclaw, Deep Tunnel Scout, hit points (HP), proficiency bonus (PB), GM, NPC |
| Defenses and dice | Preserve the defense labels Guard and Spirit. Use lowercase dice notation. | Roll a d20 against Guard. Target 1d4+1 enemies. |

Compare the [basic ability titles](../src/content/combat/basic.tsx) with their use in the [combat rules](../src/pages/CombatRules/index.tsx) and the Young Umbral Dragon’s tactics with its [statblock](../src/content/bestiary/monsters/dragons.tsx). Keep the names and case required by structured fields when editing prose.

## Modifiers

Use [Modifier](../src/components/Modifier/index.tsx) in rich rules text. Pass the unsigned count as a string. The component supplies the plus sign for both kinds of modifier. Omit the count for a bare symbol. Spell out fortune and misfortune when explaining the terms themselves, as in [Rolling Rules](../src/pages/RollingRules/index.tsx).

| Meaning | JSX | Published example |
| --- | --- | --- |
| One fortune | `<Modifier type="f" count="1" />` | [Help](../src/content/combat/basic.tsx) |
| One misfortune | `<Modifier type="mf" count="1" />` | [Rally](../src/content/combat/basic.tsx) |
| Fortune symbol alone | `<Modifier type="f" />` | [Rogue](../src/content/classes/rogue.tsx) |

Write the modifier once. Leave the sign, icon and printed label to the component. Existing card and statblock renderers also use `ModifierText` for supported plain-string fields. For JSX, insert `Modifier` directly and preserve spaces at text boundaries.

## Tooltips and rule links

[ToolTip](../src/components/ToolTip/index.tsx) gives a short definition on a dotted underline. Use a preset from the [label map](../src/components/ToolTip/labels.ts) when the reader needs a reminder. The preset supplies the visible words.

| Preset | Use |
| --- | --- |
| `shaken` | The creature is at half its maximum hit points or less. |
| `shakenVal` | The **shaken value** is a number used for healing and other effects. |
| `heal`, `heals` | Match the verb to the subject. Use the noun *healing* in prose or link it to `/rules/combat#rules/healing`. There is no `healing` preset. |
| `regen`, `night`, `blind` | Regeneration, night vision and blind vision. The last is a sense. For a blinded creature use `/rules/combat#rules/blinded`. |

[Restorative Touch](../src/content/classes/paladin.tsx) distinguishes the verb from the amount. This excerpt retains the ability’s use of **your** shaken value.

```tsx
Expend a recovery for the target to <ToolTip preset="heal" /> equal
to your <ToolTip preset="shakenVal" />
```

Use a solid-underlined [React Router link](../src/content/combat/basic.tsx) for navigation. Link the specific ability, condition or rules section when the reader may need its full procedure. Keep tooltips and links separate. Check the actual route and fragment, including any enclosing accordion.

```tsx
<Link className="internal-link" to="/combat-abilities#hide">
  hide
</Link>
```

The maneuver leads to `/combat-abilities#hide`. Being hidden leads to `/rules/combat#hidden`. Use `/conditions#hindered` for the condition and `/rules/combat#attack-roll` for the roll. Link a useful occurrence in each independently read section. Ordinary uses of words such as *help* in dialogue can stay plain.

## Abilities, durations and monsters

- Keep the title, action type, descriptor, frequency, keywords, target, defense, damage and outcomes in their existing fields. Use [AbilityCard](../src/components/AbilityCard/index.tsx) or the [statblock renderer](../src/components/Monster/StatBlock.tsx) for labels and ordering. Keep selection prerequisites separate from activation requirements.
- Match the collection’s keyword format. [Flame Bolt](../src/content/spells/fire.tsx) uses `Magical, Range`. The [Dark Priest](../src/content/bestiary/monsters/humanoids.tsx) uses `magical, range`. Preserve the distinction between frequency and duration.
- Follow [effect durations](../src/pages/ReadingAbilities/index.tsx). A duration field can read `Scene ends`. An outcome can read `hindered (next turn ends)` or `hindered (overcome ends)`. Keep each duration attached to the effect it governs. The usual next turn belongs to the target. When an approved effect names another actor, keep that actor explicit, as in `End of the dragon's next turn` for Create Darkness.
- Reuse [shared traits](../src/content/bestiary/traits.tsx) such as `bossMonster` and `majorMonster` directly. Compare the full definition before reusing a creature. [Suncrest](../src/content/adventures/suncrest/monsters.tsx) uses the published Flame Drake unchanged. Its Young Umbral Dragon keeps Shadow Lurk from the bestiary, uses `bossMonster` for the turn and reaction limits, and defines encounter-specific attacks locally.

## Narrative and GM instructions

Keep read-aloud narration and quoted dialogue in the speaker’s voice. Put rolls, targets, difficulty, consequences and conditional branches in GM instructions. [Suncrest](../src/content/adventures/suncrest/index.tsx) uses [ReadAloud and Teaching](../src/components/Adventure/Passages.tsx) to separate what players hear from what the GM explains. Keep tables and pacing guidance beside the encounter they support.

## Print and plain text

Keep the same authored mechanics in every presentation. The [printable sheets](../src/pages/PrintableSheets/index.tsx) use `PrintModifiers.Provider` to render signed text such as `+1 Fortune` and `+1 Misfortune`. The [paper styles](../src/pages/PrintableSheets/print.scss) retain link text and emphasis in the surrounding color without underlines or appended URLs.

Keep the visible tooltip term and include any essential instructions in the text itself. [inlineRuleLabel](../src/utils/inlineRuleLabel.ts) supplies readable labels for plain-text consumers. Check that amounts, conditions, action types and durations remain understandable without color, hover or navigation.
