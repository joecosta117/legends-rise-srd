import { lazy } from "react";
import "./App.css";
import Navigation from "./components/Navigation";
import SiteFooter from "./components/SiteFooter";
import {
  createBrowserRouter,
  createRoutesFromElements,
  Outlet,
  Route,
  RouterProvider,
} from "react-router-dom";
import ScrollToTop from "./components/ScrollToTop";
import PageBoundary from "./components/PageBoundary";
import { SheetSessionProvider } from "./character/useSheetSession";

const HeroEditor = lazy(() => import("./pages/HeroEditor"));
const PregeneratedHeroes = lazy(() => import("./pages/PregeneratedHeroes"));
const Adventures = lazy(() => import("./pages/Adventures"));
const Suncrest = lazy(() => import("./pages/Adventures/Suncrest"));
const PrintSuncrest = lazy(() => import("./pages/Adventures/PrintSuncrest"));
const PrintableSheets = lazy(() => import("./pages/PrintableSheets"));
const CharacterSheet = lazy(() => import("./pages/CharacterSheet"));
const SharedSheet = lazy(() => import("./pages/SharedSheet"));
const HeroCreationSteps = lazy(() => import("./pages/HeroCreationSteps"));
const Ancestries = lazy(() => import("./pages/Ancestries"));
const Classes = lazy(() => import("./pages/Classes"));
const Arcanist = lazy(() => import("./pages/Arcanist"));
const Bard = lazy(() => import("./pages/Bard"));
const Cleric = lazy(() => import("./pages/Cleric"));
const Commander = lazy(() => import("./pages/Commander"));
const Druid = lazy(() => import("./pages/Druid"));
const Magesmith = lazy(() => import("./pages/Magesmith"));
const Occultist = lazy(() => import("./pages/Occultist"));
const Paladin = lazy(() => import("./pages/Paladin"));
const Seeker = lazy(() => import("./pages/Seeker"));
const Ranger = lazy(() => import("./pages/Ranger"));
const Rogue = lazy(() => import("./pages/Rogue"));
const Summoner = lazy(() => import("./pages/Summoner"));
const Swordmage = lazy(() => import("./pages/Swordmage"));
const Warrior = lazy(() => import("./pages/Warrior"));
const ThemeTalents = lazy(() => import("./pages/ThemeTalents"));
const FightingStyles = lazy(() => import("./pages/FightingStyles"));
const BattleSpells = lazy(() => import("./pages/BattleSpells"));
const HeroicArchetypes = lazy(() => import("./pages/HeroicArchetypes"));
const LegendaryArchetypes = lazy(() => import("./pages/LegendaryArchetypes"));
const Armor = lazy(() => import("./pages/Armor"));
const Weapons = lazy(() => import("./pages/Weapons"));
const Mounts = lazy(() => import("./pages/Mounts"));
const OtherGoods = lazy(() => import("./pages/Other Goods"));
const Consumables = lazy(() => import("./pages/Consumables"));
const Relics = lazy(() => import("./pages/Relics"));
const CombatActs = lazy(() => import("./pages/CombatActs"));
const Conditions = lazy(() => import("./pages/Conditions"));
const CombatRules = lazy(() => import("./pages/CombatRules"));
const ReadingAbilities = lazy(() => import("./pages/ReadingAbilities"));
const RollingRules = lazy(() => import("./pages/RollingRules"));
const SkillRules = lazy(() => import("./pages/SkillRules"));
const Adventuring = lazy(() => import("./pages/Adventuring"));
const RulesPage = lazy(() => import("./pages/RulesPage"));
const WealthRules = lazy(() => import("./pages/WealthRules"));
const MagicRules = lazy(() => import("./pages/MagicRules"));
const HomePage = lazy(() => import("./pages/HomePage"));
const ContactPage = lazy(() => import("./pages/ContactPage"));
const Monsters = lazy(() => import("./pages/Monsters"));
const EncounterDesign = lazy(() => import("./pages/EncounterDesign"));
const BuildingMonsters = lazy(() => import("./pages/BuildingMonsters"));
const Companions = lazy(() => import("./pages/Companions"));
const Hazards = lazy(() => import("./pages/Hazards"));
const Vessel = lazy(() => import("./pages/Vessel"));
const OptionalRules = lazy(() => import("./pages/OptionalRules"));
const GMGuidance = lazy(() => import("./pages/GMGuidance"));

// A data router lets the sheet block in-app navigation, including Back,
// while keeping the existing page boundaries and lazy route imports.
const router = createBrowserRouter(
  createRoutesFromElements(
    <Route
      element={
        <>
          <Navigation />
          <ScrollToTop>
            <PageBoundary>
              <Outlet />
            </PageBoundary>
          </ScrollToTop>
          <SiteFooter />
        </>
      }
    >
      <Route path="/hero-editor" element={<HeroEditor />} />
      <Route path="/pregenerated-heroes" element={<PregeneratedHeroes />} />
      <Route path="/adventures" element={<Adventures />} />
      <Route
        path="/adventures/shadows-beneath-suncrest"
        element={<Suncrest />}
      />
      <Route
        path="/adventures/shadows-beneath-suncrest/print"
        element={<PrintSuncrest />}
      />
      <Route path="/printable-character-sheets" element={<PrintableSheets />} />
      <Route path="/character-sheet" element={<CharacterSheet />} />
      <Route path="/share/:shareId" element={<SharedSheet />} />
      <Route path="/hero-creation-steps" element={<HeroCreationSteps />} />
      <Route path="/ancestries" element={<Ancestries />} />
      <Route path="/classes" element={<Classes />} />
      <Route path="/classes/arcanist" element={<Arcanist />} />
      <Route path="/classes/bard" element={<Bard />} />
      <Route path="/classes/cleric" element={<Cleric />} />
      <Route path="/classes/commander" element={<Commander />} />
      <Route path="/classes/druid" element={<Druid />} />
      <Route path="/classes/magesmith" element={<Magesmith />} />
      <Route path="/classes/occultist" element={<Occultist />} />
      <Route path="/classes/paladin" element={<Paladin />} />
      <Route path="/classes/seeker" element={<Seeker />} />
      <Route path="/classes/ranger" element={<Ranger />} />
      <Route path="/classes/rogue" element={<Rogue />} />
      <Route path="/classes/summoner" element={<Summoner />} />
      <Route path="/classes/swordmage" element={<Swordmage />} />
      <Route path="/classes/warrior" element={<Warrior />} />
      <Route path="/classes/furyspawn" element={<Vessel />} />
      <Route path="/theme-talents" element={<ThemeTalents />} />
      <Route path="/fighting-styles" element={<FightingStyles />} />
      <Route path="/battle-spells" element={<BattleSpells />} />
      <Route path="/armor" element={<Armor />} />
      <Route path="/weapons" element={<Weapons />} />
      <Route path="/other-goods" element={<OtherGoods />} />
      <Route path="/mounts" element={<Mounts />} />
      <Route path="/heroic-archetypes" element={<HeroicArchetypes />} />
      <Route path="/legendary-archetypes" element={<LegendaryArchetypes />} />
      <Route path="/consumables" element={<Consumables />} />
      <Route path="/relics" element={<Relics />} />
      <Route path="/combat-abilities" element={<CombatActs />} />
      <Route path="/conditions" element={<Conditions />} />
      <Route path="/abilities-and-keywords" element={<ReadingAbilities />} />
      <Route path="/rules/rolling" element={<RollingRules />} />
      <Route path="/rules/skills" element={<SkillRules />} />
      <Route path="/rules/adventuring" element={<Adventuring />} />
      <Route path="/rules" element={<RulesPage />} />
      <Route path="/rules/combat" element={<CombatRules />} />
      <Route path="/rules/gold" element={<WealthRules />} />
      <Route path="/rules/magic" element={<MagicRules />} />
      <Route path="/" element={<HomePage />} />
      <Route path="/contact" element={<ContactPage />} />
      <Route path="/monsters" element={<Monsters />} />
      <Route path="/encounters" element={<EncounterDesign />} />
      <Route path="/building-threats" element={<BuildingMonsters />} />
      <Route path="/companions" element={<Companions />} />
      <Route path="/hazards" element={<Hazards />} />
      <Route path="/optional-rules" element={<OptionalRules />} />
      <Route path="/gm-advice" element={<GMGuidance />} />
      <Route path="*" element={null} />
    </Route>,
  ),
);

export default function App() {
  return (
    <SheetSessionProvider>
      <RouterProvider router={router} />
    </SheetSessionProvider>
  );
}
