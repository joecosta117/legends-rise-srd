import { EquipmentTab, EquipmentTabs } from "../../components/EquipmentHeader/EquipmentTabs";
import "./index.scss";
import EquipmentHeader from "../../components/EquipmentHeader";
import { InfoAccordion } from "../../components/Accordion/InfoAccordion";
import { Link } from "react-router-dom";
import ToolTip from "../../components/ToolTip";

function Consumables() {
  return (
    <div className="equipment">
      <div className="equipment-content">
        <EquipmentHeader />
        <h1 id="rules">Consumables</h1>
        <p>
          Potions, scrolls, talismans, and other small trinkets with limited,
          one-time magical effects are all consumables.
        </p>
        <InfoAccordion id="rules/buying-and-selling-consumables"
          title="Buying and Selling Consumables"
          content={
            <div>
              <p>
                Most consumables are found during adventuring, but depending on
                the GM's setting, consumables might also be for sale in larger
                settlements. If so, you can use the following prices for
                consumables depending on their item tier:
              </p>
              <ul>
                <li>
                  <span>
                    <b>Tier 1:</b> 1 gold
                  </span>
                </li>
                <li>
                  <span>
                    <b>Tier 2:</b> 3 gold
                  </span>
                </li>
                <li>
                  <span>
                    <b>Tier 3:</b> 6 gold
                  </span>
                </li>
              </ul>
              <p>
                Tier 3 consumables contain very powerful magic and are rarely
                found for sale.
              </p>
            </div>
          }
        />
        <EquipmentTabs label="Consumable tier">
          <EquipmentTab label="Tier 1">
            <h2>Tier 1 Consumables</h2>
            <InfoAccordion
              stacked
              title="Holy Water"
              content="This vial of sacred water is deadly to profane enemies. You can use holy water as a thrown ranged weapon that deals 2 holy damage. The holy water is consumed when you Strike with it."
            />
            <InfoAccordion
              stacked
              title="Ointment of Energy"
              content="This vial of magical oil’s color depends on the type of energy. Each ointment is tied to a specific damage type. As a maneuver, you can coat a weapon with the ointment, which lasts for the scene. While coated, the weapon deals the ointment's damage type instead of your weapon's normal damage type. A weapon can only have one of these ointments on it at a time."
            />
            <InfoAccordion
              stacked
              title="Potion of Climbing"
              content="When this brown potion is drunk, you gain a climb speed of 1 (scene ends)."
            />
            <InfoAccordion
              stacked
              title="Potion of Healing"
              content={
                <span>
                  This vial of warm red liquid soothes aches and closes wounds
                  beyond your normal limits. When you drink this potion, you{" "}
                  <ToolTip preset="heal" /> 6.
                </span>
              }
            />
            <InfoAccordion
              stacked
              title="Potion of Mana"
              content={
                <span>
                  This vial of cool blue liquid restores magical essence beyond
                  your normal limits. When you drink this potion, you regain 1
                  mana.
                </span>
              }
            />
            <InfoAccordion
              stacked
              title="Potion of Speed"
              content="This vial of yellow liquid quickens your stride. When you drink this potion, your speed doubles (scene ends)."
            />
            <InfoAccordion
              stacked
              title="Potion of Water Breathing"
              content="This vial of watery-green liquid makes you amphibious. When you drink this potion, you can breathe underwater for 1 hour."
            />
            <InfoAccordion
              stacked
              title="Tier 1 Spell Scroll"
              content={
                <div>
                  <p>
                    A scroll with careful arcane instructions for one specific
                    tier 1 battle spell. A creature that knows the spell’s{" "}
                    <Link className="internal-link" to="/battle-spells">
                      magic tradition
                    </Link>{" "}
                    can use this scroll to cast the item’s spell once and then
                    the scroll’s magic fades.
                  </p>
                </div>
              }
            />
          </EquipmentTab>
          <EquipmentTab label="Tier 2">
            <h2>Tier 2 Consumables</h2>
            <InfoAccordion
              stacked
              title="Greater Holy Water"
              content="This vial of sacred water is deadly to profane enemies. You can use holy water as a thrown ranged weapon that deals 4 holy damage. The holy water is consumed when you Strike with it."
            />
            <InfoAccordion
              stacked
              title="Greater Ointment of Energy"
              content="This vial of magical oil’s color depends on the type of energy. Each ointment is tied to a specific damage type. As a maneuver, you can coat a weapon with the ointment, which lasts for the scene. While coated, the weapon deals the ointment's damage type instead of your weapon's normal damage type, and deals 2 additional damage. A weapon can only have one of these ointments on it at a time."
            />
            <InfoAccordion
              stacked
              title="Greater Potion of Healing"
              content={
                <span>
                  This vial of warm red liquid soothes aches and closes wounds
                  beyond your normal limits. When you drink this potion, you{" "}
                  <ToolTip preset="heal" /> 12.
                </span>
              }
            />
            <InfoAccordion
              stacked
              title="Greater Potion of Mana"
              content={
                <span>
                  This vial of cool blue liquid restores magical essence beyond
                  your normal limits. When you drink this potion, you regain 2
                  mana.
                </span>
              }
            />
            <InfoAccordion
              stacked
              title="Greater Potion of Speed"
              content={
                <span>
                  This vial of yellow liquid quickens your stride. When you
                  drink this potion, you gain an extra maneuver each turn (scene
                  ends).
                </span>
              }
            />
            <InfoAccordion
              stacked
              title="Potion of Flight"
              content="When this sky blue potion is drunk, you gain a fly speed of 1 (scene ends)."
            />
            <InfoAccordion
              stacked
              title="Potion of Resistance"
              content={
                <div>
                  <p>
                    Each of these potions is attuned to a certain element:
                    arcane, cold, fire, holy, lightning, psychic, necrotic,
                    toxic, or unholy. When this potion is drunk, you gain{" "}
                    <Link
                      className="internal-link"
                      to="/rules/combat#resistances-and-weaknesses"
                    >
                      resistance
                    </Link>{" "}
                    to the potion’s attuned damage type (scene ends).
                  </p>
                </div>
              }
            />
            <InfoAccordion
              stacked
              title="Potion of Water"
              content="When this deep blue potion is drunk, you gain a swim speed of 1 and can breathe underwater (scene ends)."
            />
            <InfoAccordion
              stacked
              title="Tier 2 Spell Scroll"
              content={
                <div>
                  <p>
                    A scroll with careful arcane instructions for one specific
                    tier 2 battle spell. A creature that knows the spell’s{" "}
                    <Link className="internal-link" to="/battle-spells">
                      magic tradition
                    </Link>{" "}
                    can use this scroll to cast the item’s spell once and then
                    the scroll’s magic fades.
                  </p>
                </div>
              }
            />
          </EquipmentTab>
          <EquipmentTab label="Tier 3">
            <h2>Tier 3 Consumables</h2>
            <InfoAccordion
              stacked
              title="Ritual Scroll"
              content={
                <div>
                  <p>
                    A scroll with careful arcane instructions to perform a
                    specific{" "}
                    <Link className="internal-link" to="/rules/magic#ritual">
                      ritual
                    </Link>{" "}
                    . A creature with a magically relevant experience can study
                    the scroll to permanently learn the ritual.
                  </p>
                </div>
              }
            />
            <InfoAccordion
              stacked
              title="Superior Holy Water"
              content="This vial of sacred water is deadly to profane enemies. You can use holy water as a thrown ranged weapon that deals 6 holy damage. The holy water is consumed when you Strike with it."
            />
            <InfoAccordion
              stacked
              title="Superior Ointment of Energy"
              content="This vial of magical oil’s color depends on the type of energy. Each ointment is tied to a specific damage type. As a maneuver, you can coat a weapon with the ointment, which lasts for the scene. While coated, the weapon deals the ointment's damage type instead of your weapon's normal damage type, and deals 3 additional damage. A weapon can only have one of these ointments on it at a time."
            />
            <InfoAccordion
              stacked
              title="Superior Potion of Healing"
              content={
                <span>
                  This vial of warm red liquid soothes aches and closes wounds
                  beyond your normal limits. When you drink this potion, you{" "}
                  <ToolTip preset="heal" /> 18.
                </span>
              }
            />
            <InfoAccordion
              stacked
              title="Superior Potion of Mana"
              content={
                <span>
                  This vial of cool blue liquid restores magical essence beyond
                  your normal limits. When you drink this potion, you regain 3
                  mana.
                </span>
              }
            />
            <InfoAccordion
              stacked
              title="Tier 3 Spell Scroll"
              content={
                <div>
                  <p>
                    A scroll with careful arcane instructions for one specific
                    tier 3 battle. A creature that knows the battle spell’s{" "}
                    <Link className="internal-link" to="/battle-spells">
                      magic tradition
                    </Link>{" "}
                    can use this scroll to cast the item’s spell once and then
                    the scroll’s magic fades.
                  </p>
                </div>
              }
            />
          </EquipmentTab>
        </EquipmentTabs>
      </div>
    </div>
  );
}

export default Consumables;
