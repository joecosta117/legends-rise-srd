import AbilityCard from "../../components/AbilityCard";
import Modifier from "../../components/Modifier";
import { Link } from "react-router-dom";
// import ToolTip from "../../components/ToolTip";

export const ritualSpells = [
  // [
  //   {
  //     title: "Alarm",
  //     actType: "Ritual",
  //     spell: (
  //       <AbilityCard
  //         accordion
  //         descriptor="You create invisible sensors that warn you when a creature enters the area."
  //         frequency="Spell 1 (Ritual)"
  //         keywords="Magical, Range"
  //         cast="10 minutes"
  //         target="1 zone per tier (each zone must be connected) within 1 zone"
  //         duration="8 hours"
  //         effect={
  //           <span>
  //             When you cast the spell, you can designate creatures that the
  //             spell ignores. A creature can succeed on a{" "}
  //             <Link className="internal-link" to="/rules/skills">
  //               skill roll
  //             </Link>{" "}
  //             against your tier to either detect the sensors or move without
  //             triggering the alarm.
  //           </span>
  //         }
  //         // critical="Same as success, and the sensors see through invisibility"
  //         success={
  //           <span>
  //             Sensors have <ToolTip preset="night" />
  //           </span>
  //         }
  //         partial="Sensors can see in normal light"
  //         failure="Spell fails, and you can't attempt this spell again until after a safe rest"
  //       />
  //     ),
  //   },
  //   {
  //     title: "Arcane Servant",
  //     actType: "Ritual",
  //     spell: (
  //       <AbilityCard
  //         accordion
  //         descriptor="You create an transculent, mindless force that performs simple tasks at your command."
  //         frequency="Spell 1 (Ritual)"
  //         keywords="Magical"
  //         cast="10 minutes"
  //         effect={
  //           <span>
  //             You create a servant next to you that follows your commands and
  //             can{" "}
  //             <Link className="internal-link" to="/combat-abilities#interact">
  //               interact
  //             </Link>{" "}
  //             with objects. The servant has defenses of 10 and automatically is
  //             destroyed if they take any damage, or if they are more than a mile
  //             from you.
  //           </span>
  //         }
  //         // critical="Servant lasts for a full day"
  //         success="Servant lasts a full day"
  //         partial="Servant lasts for 1 hour"
  //         failure="Spell fails, and you can't attempt this spell again until after a safe rest"
  //       />
  //     ),
  //   },
  //   {
  //     title: "Create Item",
  //     actType: "Ritual",
  //     spell: (
  //       <AbilityCard
  //         accordion
  //         descriptor="You create a temporary, non-magical item such as a shovel, rope, or a weapon."
  //         frequency="Spell 1 (Ritual)"
  //         keywords="Magical"
  //         cast="10 minutes"
  //         effect="You create an item within your hands. The item can’t weigh more than a heavy piece of armor. If you attempt to cast this spell again, the previous item is destroyed."
  //         // critical="Item lasts for a full day"
  //         success="Item lasts a full day"
  //         partial="Item lasts for 1 hour"
  //         failure="Spell fails, and you can't attempt this spell again until after a safe rest"
  //       />
  //     ),
  //   },
  //   {
  //     title: "Create Steed",
  //     actType: "Ritual",
  //     spell: (
  //       <AbilityCard
  //         accordion
  //         descriptor="You conjure a large land creature that a small or medium sized creature can ride."
  //         frequency="Spell 1 (Ritual)"
  //         keywords="Magical"
  //         cast="10 minutes"
  //         effect="The steed appears before you and can take the shape of whichever you choose such as a horse, camel, or giant lizard. The steed’s defenses equal your own, and it has 1 hit point."
  //         // critical="Same as success, and the steed can walk on water and gains a fly speed of 1"
  //         success="Steed lasts a full day"
  //         partial="Steed lasts for 1 hour"
  //         failure="Spell fails, and you can't attempt this spell again until after a safe rest"
  //       />
  //     ),
  //   },
  //   {
  //     title: "Disguise",
  //     actType: "Ritual",
  //     spell: (
  //       <AbilityCard
  //         accordion
  //         descriptor="You make the target look different by changing their clothes, armor, weapons, or body."
  //         frequency="Spell 1 (Ritual)"
  //         keywords="Magical, Melee"
  //         cast="10 minutes"
  //         target="1 creature per your tier you can touch"
  //         effect={
  //           <span>
  //             You make the target look like another creature of the same size. A
  //             creature can see through the illusion with a successful{" "}
  //             <Link className="internal-link" to="/rules/skills">
  //               skill roll
  //             </Link>{" "}
  //             against your tier.
  //           </span>
  //         }
  //         // critical="Same as success, but the size of the disguise can be one larger or smaller"
  //         success="Same as a partial succcess, but the disguise lasts a full day"
  //         partial="Disguise lasts for 1 hour, and creatures have +1 fortune on skill rolls to see through the illusion"
  //         failure="Spell fails, and you can't attempt this spell again until after a safe rest"
  //       />
  //     ),
  //   },
  //   {
  //     title: "Enhance Sight",
  //     actType: "Ritual",
  //     spell: (
  //       <AbilityCard
  //         accordion
  //         descriptor="You magically sharpen the target’s vision."
  //         frequency="Spell 1 (Ritual)"
  //         keywords="Magical, Melee"
  //         cast="10 minutes"
  //         target="1 creature per your tier you can touch"
  //         // critical="Target gains night vision for a full day"
  //         success={
  //           <span>
  //             Target gains <ToolTip preset="night" /> for a full day
  //           </span>
  //         }
  //         partial="Target gains night vision for 1 hour"
  //         failure="Spell fails, and you can't attempt this spell again until after a safe rest"
  //       />
  //     ),
  //   },
  //   {
  //     title: "Invisibility",
  //     actType: "Ritual",
  //     spell: (
  //       <AbilityCard
  //         accordion
  //         descriptor="You cloak the target in illusionary magic, making them and their belongings invisible."
  //         frequency="Spell 1 (Ritual)"
  //         keywords="Magical, Melee"
  //         cast="10 minutes"
  //         target="1 creature per your tier you can touch"
  //         effect="Invisibility ends early if the target uses a hostile ability."
  //         // critical="Target becomes invisible for 8 hours"
  //         success={
  //           <span>
  //             Target becomes{" "}
  //             <Link className="internal-link" to="/rules/combat#stealth">
  //               invisible
  //             </Link>{" "}
  //             for 8 hours
  //           </span>
  //         }
  //         partial="Target becomes invisible for a scene"
  //         failure="Spell fails, and you can't attempt this spell again until after a safe rest"
  //       />
  //     ),
  //   },
  //   {
  //     title: "Lock",
  //     actType: "Ritual",
  //     spell: (
  //       <AbilityCard
  //         accordion
  //         descriptor="You magically lock an item from everyone, but you."
  //         frequency="Spell 1 (Ritual)"
  //         keywords="Magical"
  //         cast="10 minutes"
  //         target="1 lock, door, or container with a latch you can touch"
  //         effect={
  //           <span>
  //             Target’s latch mechanism is magically locked to everyone but you
  //             and other creatures you designate. The target can be opened by a{" "}
  //             <Link className="internal-link" to="/rules/skills">
  //               skill roll
  //             </Link>{" "}
  //             against your tier. When the target is opened by anyone not
  //             designated by you, the spell ends.
  //           </span>
  //         }
  //         // critical="Lock duration is unlimited"
  //         success="Lock duration is a full day"
  //         partial="Lock duration is 1 hour"
  //         failure="Spell fails, and you can't attempt this spell again until after a safe rest"
  //       />
  //     ),
  //   },
  //   {
  //     title: "Spider Climb",
  //     actType: "Ritual",
  //     spell: (
  //       <AbilityCard
  //         accordion
  //         descriptor="You give an ally the power of spiders."
  //         frequency="Spell 1 (Ritual)"
  //         keywords="Magical, Melee"
  //         cast="10 minutes"
  //         target="1 creature per your tier you can touch"
  //         effect="Target can walk on any solid surface"
  //         // critical="Duration is 8 hours"
  //         success="Duration lasts for 8 hours"
  //         partial="Duration lasts for a scene"
  //         failure="Spell fails, and you can't attempt this spell again until after a safe rest"
  //       />
  //     ),
  //   },
  //   {
  //     title: "Understand Languages",
  //     actType: "Ritual",
  //     spell: (
  //       <AbilityCard
  //         accordion
  //         descriptor="You understand all languages."
  //         frequency="Spell 1 (Ritual)"
  //         keywords="Magical, Melee"
  //         cast="10 minutes"
  //         target="1 creature per your tier you can touch"
  //         effect="Target can understand all languages"
  //         // critical="Same as a success, and the target can write and speak the language perfectly too"
  //         success="Target understands the language perfectly, and write and speak the language too"
  //         partial="Target doesn’t understand the language perfectly, but instead only makes out bits and pieces of words correctly"
  //         failure="Spell fails, and you can't attempt this spell again until after a safe rest"
  //       />
  //     ),
  //   },
  // ],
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
