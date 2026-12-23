import aberrations from "./aberrations";
import angels from "./angels";
import beasts from "./beasts";
import constructs from "./constructs";
import dragons from "./dragons";
import demons from "./demons";
import elementals from "./elementals";
import faeries from "./faeries";
import giants from "./giants";
import humanoids from "./humanoids";
import monstrosities from "./monstrosities";
import oozes from "./oozes";
import plants from "./plants";
import undead from "./undead";
import type { MonsterEntry } from "../types";

export const monsters: readonly MonsterEntry[] = [
  ...aberrations,
  ...angels,
  ...beasts,
  ...constructs,
  ...dragons,
  ...demons,
  ...elementals,
  ...faeries,
  ...giants,
  ...humanoids,
  ...monstrosities,
  ...oozes,
  ...plants,
  ...undead,
];
