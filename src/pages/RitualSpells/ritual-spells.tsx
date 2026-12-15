import AbilityCard from "../../components/AbilityCard";
// import Modifier from "../../components/Modifier";
import { Link } from "react-router-dom";
// import ToolTip from "../../components/ToolTip";

export const ritualSpells = [
  // [
  //   {
  //     title: "Duplicate",
  //     actType: "Ritual",
  //     spell: (
  //       <AbilityCard
  //         accordion
  //         descriptor="You create a duplicate of a creature by transmuting rare metal with arcane energy."
  //         frequency="Spell 2 (Ritual)"
  //         keywords="Magical"
  //         cast="12 hours"
  //         requirement="Hair or blood of the target and 3 gold worth of precious material"
  //         target="1 living creature"
  //         effect={
  //           <span>
  //             You create a duplicate of the target. The duplicate has no
  //             memories of the original target, but can pass itself off as the
  //             original through a{" "}
  //             <Link className="internal-link" to="/rules/skills">
  //               skill roll
  //             </Link>{" "}
  //             with <Modifier type="f" count="1" />. The duplicate has no special
  //             abilities that the original has such as casting spells. The
  //             duplicate’s defenses equal 8 + double the spell tier, they have
  //             hit points equal to double the spell tier, and their proficiency
  //             bonus equals double the spell tier.
  //           </span>
  //         }
  //         // critical="Same as a success, but you and the duplicate can communicate telepathically with one another"
  //         success="You have control over the duplicate and can communicate telepathically with one another"
  //         partial="Duplicate is not under your control, and might regard you as neutral or hostile"
  //         failure="Spell fails, and you can't attempt this spell again until after a safe rest"
  //       />
  //     ),
  //   },
  //   {
  //     title: "Flight",
  //     actType: "Ritual",
  //     spell: (
  //       <AbilityCard
  //         accordion
  //         descriptor="You give a creature the power of flight."
  //         frequency="Spell 2 (Ritual)"
  //         keywords="Magical, Melee"
  //         cast="10 minutes"
  //         target="1 creature you can touch"
  //         effect="Target gains a fly speed of 1"
  //         // critical="Spell lasts for 8 hours"
  //         success="Spell lasts for 8 hours"
  //         partial="Spell lasts for a scene"
  //         failure="Spell fails, and you can't attempt this spell again until after a safe rest"
  //       />
  //     ),
  //   },
  //   {
  //     title: "Locate",
  //     actType: "Ritual",
  //     spell: (
  //       <AbilityCard
  //         accordion
  //         descriptor="You divine the location of a specific object or person that is near you."
  //         frequency="Spell 2 (Ritual)"
  //         keywords="Magical, Range"
  //         cast="10 minutes"
  //         target="1 object or creature familiar to you"
  //         effect="You sense the direction to the target’s location. If the target is in motion, you know the direction of their movement"
  //         // critical="Range of the spell is your realm"
  //         success="Range of the spell is 10 miles"
  //         partial="Range of the spell is 1 mile"
  //         failure="Spell fails, and you can't attempt this spell again until after a safe rest"
  //       />
  //     ),
  //   },
  //   {
  //     title: "Magic Eye",
  //     actType: "Ritual",
  //     spell: (
  //       <AbilityCard
  //         accordion
  //         descriptor="You create an hovering, invisible eye that can scout for you."
  //         frequency="Spell 2 (Ritual)"
  //         keywords="Magical"
  //         cast="10 minutes"
  //         duration="1 hour"
  //         effect={
  //           <span>
  //             You create an{" "}
  //             <Link className="internal-link" to="/rules/combat#stealth">
  //               invisible
  //             </Link>{" "}
  //             eye next to you that you can see through. You can move the eye
  //             with your mind with a fly speed of 1, but the eye can’t pass
  //             through solid barriers.
  //           </span>
  //         }
  //         // critical={
  //         //   <span>
  //         //     Eye has <ToolTip preset="blind" />
  //         //   </span>
  //         // }
  //         success={
  //           <span>
  //             Eye has <ToolTip preset="night" />
  //           </span>
  //         }
  //         partial="Eye has normal vision"
  //         failure="Spell fails, and you can't attempt this spell again until after a safe rest"
  //       />
  //     ),
  //   },
  //   {
  //     title: "Message",
  //     actType: "Ritual",
  //     spell: (
  //       <AbilityCard
  //         accordion
  //         descriptor="You send a short message to a creature."
  //         frequency="Spell 2 (Ritual)"
  //         keywords="Magical, Range"
  //         cast="10 minutes"
  //         target="1 familiar creature"
  //         effect="You send a short, spoken message (1 minute or less) that is heard in the target’s mind, and the target can respond with the same message limitations"
  //         // critical="Target can be anywhere within your realm"
  //         success="Target can't be more than 100 miles away"
  //         partial="Target can't be more than 10 miles away"
  //         failure="Spell fails, and you can't attempt this spell again until after a safe rest"
  //       />
  //     ),
  //   },
  //   {
  //     title: "Safe Haven",
  //     actType: "Ritual",
  //     spell: (
  //       <AbilityCard
  //         accordion
  //         descriptor="You construct a small structure of arcane energy that you can safely rest in."
  //         frequency="Spell 2 (Ritual)"
  //         duration="8 hours"
  //         keywords="Magical"
  //         cast="10 minutes"
  //         effect={
  //           <span>
  //             Your zone is surrounded by a dome of transparent arcane energy.
  //             You and designated creatures can freely move in and out of the
  //             dome. Other creatures can’t enter without succeeding on a{" "}
  //             <Link className="internal-link" to="/rules/skills">
  //               skill roll
  //             </Link>{" "}
  //             against your tier.
  //           </span>
  //         }
  //         // critical="Other creatures take +1 misfortune to enter the dome"
  //         success="Spell works"
  //         partial="Other creatures gain +1 fortune to enter the dome"
  //         failure="Spell fails, and you can't attempt this spell again until after a safe rest"
  //       />
  //     ),
  //   },
  //   {
  //     title: "Scry",
  //     actType: "Ritual",
  //     spell: (
  //       <AbilityCard
  //         accordion
  //         descriptor="You magically spy on a creature."
  //         frequency="Spell 2 (Ritual)"
  //         requirement="Minor possession of the target, such as hair, small personal effect, or blood"
  //         duration="1 hour"
  //         keywords="Magical"
  //         cast="10 minutes"
  //         target="1 creature in your realm"
  //         effect={
  //           <span>
  //             You create an{" "}
  //             <Link className="internal-link" to="/rules/combat#stealth">
  //               invisible
  //             </Link>{" "}
  //             sensor floating above the target that lets you see and hear
  //             everything nearby.
  //           </span>
  //         }
  //         // critical="Your sensor can see anything invisible"
  //         success="Spell works"
  //         partial="Spell works, but the target is aware they’re being magically spied on"
  //         failure="Spell fails, target gains a brief glimpse of you and knows your location, and you can't attempt this spell again until after a safe rest"
  //       />
  //     ),
  //   },
  // ],
  [
    {
      title: "Create Sanctuary",
      actType: "Ritual",
      spell: (
        <AbilityCard
          accordion
          descriptor="You create a castle, tower, or temple to serve as a home base."
          keywords="Magical"
          cast="1 day"
          effect="You construct a permanent castle, mansion, tower, temple, or any type of structure near you. You can determine if the structure has walls surrounding it or any other nearby structural features."
          success="Structure can be as large as a castle"
          partial="Structure can be as large as a tower"
          failure="Ritual fails, and you can't attempt this ritual again until after a safe rest"
        />
      ),
    },
    {
      title: "Dimensional Travel",
      actType: "Ritual",
      spell: (
        <AbilityCard
          accordion
          descriptor="As you all gather around, you teleport everyone across the world."
          keywords="Magical"
          cast="10 minutes"
          target="Any location within your realm"
          effect={
            <span>
              You{" "}
              <Link
                className="internal-link"
                to="/rules/combat#special-movement"
              >
                teleport
              </Link>{" "}
              a number of willing creatures up to your proficiency bonus,
              including yourself and creatures next to you.
            </span>
          }
          success="Teleportation works as intended"
          partial="Teleport to a location near the intended target"
          failure="Teleport to a random location within your realm, and you can't attempt this ritual again until after a safe rest"
        />
      ),
    },
    {
      title: "Realm Shift",
      actType: "Ritual",
      spell: (
        <AbilityCard
          accordion
          descriptor="You teleport yourself and allies to another realm."
          keywords="Magical"
          cast="10 minutes"
          target="Any location within another realm"
          effect={
            <span>
              You{" "}
              <Link
                className="internal-link"
                to="/rules/combat#special-movement"
              >
                teleport
              </Link>{" "}
              a number of willing creatures up to your proficiency bonus,
              including yourself and creatures next to you.
            </span>
          }
          success="Teleportation works as intended"
          partial="Teleport to a location near the intended target"
          failure="Teleport to a random location within a random realm, and you can't attempt this ritual again until after a safe rest"
        />
      ),
    },
    {
      title: "Resurrect",
      actType: "Ritual",
      spell: (
        <AbilityCard
          accordion
          descriptor="You bring someone back from death even if their body is lost."
          keywords="Magical"
          cast="1 day"
          success={
            <span>
              If the target is willing, they are resurrected fully rested with
              all their resources. Otherwise the target stays dead.
            </span>
          }
          partial="Same as a success, but the target returns with 1 hit point and all expendable resources depleted."
          failure="Ritual fails, you can't attempt this ritual again until after a safe rest, and you take a growing +1 misfortune on this ritual to resurrect the same target again."
        />
      ),
    },
    {
      title: "Wish",
      actType: "Ritual",
      spell: (
        <AbilityCard
          accordion
          descriptor="You change the fabric of reality to your whims with a wish."
          keywords="Magical"
          cast="1 day"
          success="You make a wish that is granted with a complication, such as angering a god or taking riches from a criminal organization now mad at you. The GM determines how the wish is manifested and the nature of the complication. You also take a growing +1 misfortune to perform this ritual again."
          partial="Same as a success, but roll a 1d20. On a 10 or less, you can't perform this ritual again."
          failure="Ritual fails, you can't attempt this ritual again until after a safe rest, and you take a growing +1 misfortune to perform this ritual again."
        />
      ),
    },
  ],
];
