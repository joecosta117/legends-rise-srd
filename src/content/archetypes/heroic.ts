import type { HeroicArchetype } from "./types";
import { ambusher } from "./ambusher";
import { arcanistMulticlass } from "./arcanist-multiclass";
import { archer } from "./archer";
import { bardMulticlass } from "./bard-multiclass";
import { brawler } from "./brawler";
import { chronomancer } from "./chronomancer";
import { clericMulticlass } from "./cleric-multiclass";
import { combatMedic } from "./combat-medic";
import { commanderMulticlass } from "./commander-multiclass";
import { cryomancer } from "./cryomancer";
import { demonologist } from "./demonologist";
import { draconicScion } from "./draconic-scion";
import { dreadnought } from "./dreadnought";
import { druidMulticlass } from "./druid-multiclass";
import { dualWielder } from "./dual-wielder";
import { duelist } from "./duelist";
import { enchanter } from "./enchanter";
import { geomancer } from "./geomancer";
import { graviturgist } from "./graviturgist";
import { hydromancer } from "./hydromancer";
import { illusionist } from "./illusionist";
import { jumper } from "./jumper";
import { knave } from "./knave";
import { lifeweaver } from "./lifeweaver";
import { magesmithMulticlass } from "./magesmith-multiclass";
import { mageKnight } from "./mage-knight";
import { necromancer } from "./necromancer";
import { occultistMulticlass } from "./occultist-multiclass";
import { paladinMulticlass } from "./paladin-multiclass";
import { poisoner } from "./poisoner";
import { protector } from "./protector";
import { psychic } from "./psychic";
import { pyromancer } from "./pyromancer";
import { rangerMulticlass } from "./ranger-multiclass";
import { rogueMulticlass } from "./rogue-multiclass";
import { seekerMulticlass } from "./seeker-multiclass";
import { seraph } from "./seraph";
import { shadowmancer } from "./shadowmancer";
import { skirmisher } from "./skirmisher";
import { solarian } from "./solarian";
import { stormancer } from "./stormancer";
import { summonerMulticlass } from "./summoner-multiclass";
import { swordmageMulticlass } from "./swordmage-multiclass";
import { thrower } from "./thrower";
import { furyspawnMulticlass } from "./furyspawn-multiclass";
import { warder } from "./warder";
import { warriorMulticlass } from "./warrior-multiclass";
import { wrecker } from "./wrecker";

export const heroicArchetypes = [
  ambusher,
  arcanistMulticlass,
  archer,
  bardMulticlass,
  brawler,
  chronomancer,
  clericMulticlass,
  combatMedic,
  commanderMulticlass,
  cryomancer,
  demonologist,
  draconicScion,
  dreadnought,
  druidMulticlass,
  dualWielder,
  duelist,
  enchanter,
  geomancer,
  graviturgist,
  hydromancer,
  illusionist,
  jumper,
  knave,
  lifeweaver,
  magesmithMulticlass,
  mageKnight,
  necromancer,
  occultistMulticlass,
  paladinMulticlass,
  poisoner,
  protector,
  psychic,
  pyromancer,
  rangerMulticlass,
  rogueMulticlass,
  seekerMulticlass,
  seraph,
  shadowmancer,
  skirmisher,
  solarian,
  stormancer,
  summonerMulticlass,
  swordmageMulticlass,
  thrower,
  furyspawnMulticlass,
  warder,
  warriorMulticlass,
  wrecker,
] as const satisfies readonly HeroicArchetype[];
