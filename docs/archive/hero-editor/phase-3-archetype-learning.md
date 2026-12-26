# Phase 3 — Archetype learning audit

> **Historical record.** See the [current developer guides](../../README.md) for today’s workflow.

The [published archetype features](../../../src/content/archetypes/) contain 50 archetypes granting at least one of the two permissions. The other 18 grant neither. Each permission matched the existing feature metadata. Legendary Hero appears once below because its branches are mutually exclusive.

Magic permits a tradition or battle spell. Fighting permits a fighting style or technique. The table covers ongoing class talent permissions only. Initial grants are independent.

| Unlock | Permission | Count | Archetypes |
| --- | --- | ---: | --- |
| 5 | Magic | 28 | Arcanist Multiclass, Bard Multiclass, Chronomancer, Cleric Multiclass, Cryomancer, Demonologist, Druid Multiclass, Enchanter, Geomancer, Graviturgist, Hydromancer, Illusionist, Jumper, Lifeweaver, Magesmith Multiclass, Mage Knight, Necromancer, Occultist Multiclass, Poisoner, Psychic, Pyromancer, Seraph, Shadowmancer, Solarian, Stormancer, Summoner Multiclass, Swordmage Multiclass, Warder |
| 5 | Fighting | 12 | Ambusher, Archer, Brawler, Combat Medic, Dreadnought, Dual Wielder, Duelist, Knave, Protector, Skirmisher, Thrower, Wrecker |
| 5 | Neither | 8 | Commander Multiclass, Draconic Scion, Paladin Multiclass, Ranger Multiclass, Rogue Multiclass, Seeker Multiclass, Furyspawn Multiclass, Warrior Multiclass |
| 8 | Magic | 6 | Archmage, Forged Eternal, Lich, Primal Aspect, Saint, Timeless Oracle |
| 8 | Fighting | 3 | Avatar of War, Godslayer, Warden of the Veil |
| 8 | Branch choice | 1 | Legendary Hero |
| 8 | Neither | 10 | Archangel, Demigod, Demon Lord, Dragon Ascendant, Emergent Primordial, Eternal Trickster, Faerie Lord, Infinite Wanderer, Legendary Sovereign, Nameless One |

Magic Hero and Martial Hero authorize their respective alternatives. Magesmith Multiclass also retains its separate option to spend a class talent on two upgrades. Incredible Achievements grants an actual additional class talent and a theme talent at level 10. Only the class talent qualifies.

## Reproduction and corrections

Previously a player had to reserve an ordinary progression talent on the archetype page before it became available for learning. The learning sections did not offer direct spending, and the level 10 class talent from Incredible Achievements was missing from the exchange list.

- A Warrior who takes Pyromancer at level 5 can spend the level 6 class talent on Air or a qualifying Fire spell. The initial spell grants retain priority. A tier 3 spell is unavailable at level 6.
- A level 9 Arcanist with Archer and Saint has four ordinary class talents. Learning Bastion with the level 6 talent and Nature with the level 9 talent leaves two. Removing Saint previews the loss of Nature. Cancel keeps both purchases. Confirm restores the level 9 talent and retains Bastion.
- A level 8 Saint cannot use a saved level 6 talent. Advancing to 9 and creating directly at 9 yield the same eligible level. A second permission for Magic adds no talent.
- A level 10 Legendary Hero with Magic Hero can spend the level 9 and Incredible Achievements talents separately. Returning to level 9 removes the latter opportunity and preserves the earlier purchase.

The existing learning records identify the funding talent. An equivalent permission can retain a purchase when the original archetype changes, including purchases from older reservations. Without an eligible source, the editor previews dependent losses before confirmation. No new save fields or published rules were needed.

[Permanent checks](../../../scripts/check-archetype-learning.mjs) compare the published clauses with their metadata and exercise the shared opportunities. The [exhausted tradition cases](phase-3-tradition-review.md) are covered by the approved C6 ruling.
