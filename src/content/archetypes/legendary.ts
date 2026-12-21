import type { LegendaryArchetype } from "./types";
import { archangel } from "./archangel";
import { archmage } from "./archmage";
import { avatarOfWar } from "./avatar-of-war";
import { demigod } from "./demigod";
import { demonLord } from "./demon-lord";
import { dragonAscendant } from "./dragon-ascendant";
import { emergentPrimordial } from "./emergent-primordial";
import { eternalTrickster } from "./eternal-trickster";
import { faerieLord } from "./faerie-lord";
import { forgedEternal } from "./forged-eternal";
import { godslayer } from "./godslayer";
import { infiniteWanderer } from "./infinite-wanderer";
import { legendaryHero } from "./legendary-hero";
import { legendarySovereign } from "./legendary-sovereign";
import { lich } from "./lich";
import { namelessOne } from "./nameless-one";
import { primalAspect } from "./primal-aspect";
import { saint } from "./saint";
import { timelessOracle } from "./timeless-oracle";
import { wardenOfTheVeil } from "./warden-of-the-veil";

export const legendaryArchetypes = [
  archangel,
  archmage,
  avatarOfWar,
  demigod,
  demonLord,
  dragonAscendant,
  emergentPrimordial,
  eternalTrickster,
  faerieLord,
  forgedEternal,
  godslayer,
  infiniteWanderer,
  legendaryHero,
  legendarySovereign,
  lich,
  namelessOne,
  primalAspect,
  saint,
  timelessOracle,
  wardenOfTheVeil,
] as const satisfies readonly LegendaryArchetype[];
