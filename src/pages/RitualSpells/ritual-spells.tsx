// Unpublished drafts retained separately from the shared ritual library.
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
