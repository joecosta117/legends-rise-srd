import SectionNav from "../Navigation/SectionNav";
import "./index.scss";
export default function ClassHeader() {
  return (
    <SectionNav
      label="Classes"
      grid
      links={[
        ["/classes", "Overview"],
        ["/classes/arcanist", "Arcanist"],
        ["/classes/bard", "Bard"],
        ["/classes/cleric", "Cleric"],
        ["/classes/commander", "Commander"],
        ["/classes/druid", "Druid"],
        ["/classes/furyspawn", "Furyspawn"],
        ["/classes/magesmith", "Magesmith"],
        ["/classes/occultist", "Occultist"],
        ["/classes/paladin", "Paladin"],
        ["/classes/ranger", "Ranger"],
        ["/classes/rogue", "Rogue"],
        ["/classes/seeker", "Seeker"],
        ["/classes/summoner", "Summoner"],
        ["/classes/swordmage", "Swordmage"],
        ["/classes/warrior", "Warrior"],
      ]}
    />
  );
}
