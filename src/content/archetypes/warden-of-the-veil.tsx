import type { LegendaryArchetype } from "./types";
import ToolTip from "../../components/ToolTip";
import { Link } from "react-router-dom";
import { hp12, trainingChoice } from "./shared";

export const wardenOfTheVeil = {
  id: "archetype.warden-of-the-veil",
  title: "Warden of the Veil",
  classification: "Legendary",
  level: 8,
  hitPoints: 12,
  description: (
    <p>
      You have become a sentinel at the threshold between worlds. Whether chosen
      by ancient spirits, cursed by the beyond, or self-appointed to guard what
      must not cross, you stand watch over the veil between realities. No
      hostile entity passes unnoticed, no trespass goes unpunished. You are the
      warden of the veil, and the boundary between realms holds because you will
      it.
    </p>
  ),
  introduction: <>{hp12}</>,
  features: [
    {
      id: "archetype.warden-of-the-veil.wardens-training",
      benefit: { armor: ["Light armor"], weapons: ["All weapons"] },
      level: 8,
      training: trainingChoice,
      insteadOfClassTalent: trainingChoice,
      name: "Warden's Training",
      body: (
        <p>
          You learn a{" "}
          <Link className="internal-link" to="/fighting-styles">
            fighting style
          </Link>{" "}
          or technique. When you pick a class talent, you can instead learn a
          fighting style or technique. You also gain training in light armor and
          all weapons.
        </p>
      ),
    },
    {
      id: "archetype.warden-of-the-veil.exile-to-the-beyond",
      frequency: "Once per scene",
      level: 8,
      spellGrants: [{ contentId: "spell.holy.banish" }],
      name: "Exile to the Beyond",
      body: (
        <p>
          You learn the{" "}
          <Link className="internal-link" to="/battle-spells#holy-banish">
            banish
          </Link>{" "}
          battle spell even if you don’t know the holy magic tradition. Once per
          scene, you can cast this spell at a spell tier equal to your tier
          without spending mana.
        </p>
      ),
    },
    {
      id: "archetype.warden-of-the-veil.dimensional-anchor-aura",
      level: 10,
      name: "Dimensional Anchor Aura",
      body: (
        <p>
          Tears in reality have little effect near you. You and allies within
          your zone can't be{" "}
          <Link className="internal-link" to="/rules/combat#special-movement">
            teleported
          </Link>{" "}
          against their will. Enemies within your zone can't teleport except
          from an ability from you or an ally.
        </p>
      ),
    },
    {
      id: "archetype.warden-of-the-veil.eternal-guardian",
      level: 10,
      name: "Eternal Guardian",
      body: (
        <>
          <p>
            Once per{" "}
            <Link className="internal-link" to="/rules/adventuring#resting">
              safe rest
            </Link>
            , when you die, you continue to fight as a ghostly projection for
            1d4 rounds, ignoring all further damage and dealing half damage with
            your abilities. At the end of the scene, your projection ends as
            your body reforms with hit points equal to your{" "}
            <ToolTip preset="shakenVal" />.
          </p>
          <p>
            At the end of your adventures, your form vanishes like mist in
            moonlight. Some say you were claimed by the entities you once held
            back. Others whisper that you became one with the veil itself, now a
            nameless guardian felt in shivers down spines of those that threaten
            other realms. When the barriers weaken and the worlds threaten to
            bleed together, those who remember you feel a cold wind rise, and
            know the warden walks again.
          </p>
        </>
      ),
    },
  ],
} as const satisfies LegendaryArchetype;
