import { relicGold } from "../../content/equipment/prices";
import { relicArmor } from "../../content/equipment/relicArmor";
import { relicWeapons } from "../../content/equipment/relicWeapons";
import { relicImplements } from "../../content/equipment/relicImplements";
import { relicOther } from "../../content/equipment/relicOther";
import type { Relic } from "../../content/equipment/types";
import {
  EquipmentTab,
  EquipmentTabs,
} from "../../components/EquipmentHeader/EquipmentTabs";
import "./index.scss";
import EquipmentHeader from "../../components/EquipmentHeader";
import { InfoAccordion } from "../../components/Accordion/InfoAccordion";
import AbilityCard from "../../components/AbilityCard";

const tiers = [1, 2, 3];
function renderRelic({ id, anchor, name, description, body, ability }: Relic) {
  return (
    <InfoAccordion
      key={id}
      id={anchor}
      stacked
      title={name}
      content={
        <div className="item">
          {description}
          {body}
          {ability && <AbilityCard {...ability.card} />}
        </div>
      }
    />
  );
}
function Relics() {
  return (
    <div className="equipment">
      <div className="equipment-content">
        <EquipmentHeader />
        <h1 id="rules">Relics</h1>
        <p>
          Magic armor, weapons, wands, and other items of power with reliable
          magical effects are all relics. You must align yourself to a relics
          before you can properly use it.
        </p>
        <InfoAccordion
          id="rules/rules-on-relics"
          title="Rules on Relics"
          content={
            <div>
              <h3 id="rules/rules-on-relics/aligning-relics" className="header">
                Aligning Relics
              </h3>
              <p>
                Relics require heroes to align their energy to the item before
                they can properly use it. You can align to a relic by spending
                10 minutes holding the relic and attuning to it. You can align
                to a number of relics equal to your tier, which is referred to
                as your <b>align limit</b>. If you try to align to another relic
                despite already being at your align limit, then you need to
                unalign from another relic.
              </p>
              <p>
                Only one person can be aligned to a relic at a time. If you
                align to a relic already aligned by someone else, then you
                remove that person’s connection to the relic. This connection
                naturally breaks if the person aligned to the relic dies or
                voluntarily ends their connection.
              </p>
              <h3
                id="rules/rules-on-relics/equipping-relics"
                className="header"
              >
                Equipping Relics
              </h3>
              <p>
                Relics that require to be worn or wielded usually change size to
                fit whoever aligns to them. A giant flaming sword used by a
                giant might shrink down to a smaller blade for a short goblin.
                The GM can rule that a relic doesn’t change size if it fits the
                story, such as magical dragon armor only fitting a dragon.
              </p>
              <h3
                id="rules/rules-on-relics/transferring-magic"
                className="header"
              >
                Transferring Magic
              </h3>
              <p>
                You can transfer the magic of a relic to a compatible mundane
                item by spending 10 minutes with both items. You must be aligned
                to the relic. The original item loses its magic, and you remain
                aligned to the newly created relic. The GM determines whether an
                item is compatible with the relic's magic.
              </p>
            </div>
          }
        />
        <InfoAccordion
          id="rules/buying-and-selling-relics"
          title="Buying and Selling Relics"
          content={
            <div>
              <p>
                Most relics are found during adventuring, but depending on the
                GM's setting, relics might also be for sale in larger
                settlements. Finding a buyer or seller for a relic is subject to
                the GM's discretion. You can use the following prices for
                purchasing relics depending on their item tier:
              </p>
              <ul>
                <li>
                  <span>
                    <b>Tier 1:</b> {relicGold[1]} gold
                  </span>
                </li>
                <li>
                  <span>
                    <b>Tier 2:</b> {relicGold[2]} gold
                  </span>
                </li>
                <li>
                  <span>
                    <b>Tier 3:</b> {relicGold[3]} gold
                  </span>
                </li>
              </ul>
              <p>
                Tier 3 relics are the most powerful magical items in the world,
                and are rarely found for sale.
              </p>
            </div>
          }
        />

        <EquipmentTabs label="Relic category">
          <EquipmentTab label="Armor">
            <h2>Relic Armor</h2>
            {tiers.map((tier) => (
              <div key={tier}>
                <h3>Tier {tier} Armor</h3>
                {relicArmor
                  .filter((item) => item.tier === tier)
                  .map(renderRelic)}
              </div>
            ))}
          </EquipmentTab>
          <EquipmentTab label="Implements">
            <h2>Relic Implements</h2>
            {tiers.map((tier) => (
              <div key={tier}>
                <h3>Tier {tier} Implements</h3>
                {relicImplements
                  .filter((item) => item.tier === tier)
                  .map(renderRelic)}
              </div>
            ))}
          </EquipmentTab>
          <EquipmentTab label="Weapons">
            <h2>Relic Weapons</h2>
            {tiers.map((tier) => (
              <div key={tier}>
                <h3>Tier {tier} Weapons</h3>
                {relicWeapons
                  .filter((item) => item.tier === tier)
                  .map(renderRelic)}
              </div>
            ))}
          </EquipmentTab>
          <EquipmentTab label="Other Items">
            <h2>Other Relic Items</h2>
            {tiers.map((tier) => (
              <div key={tier}>
                <h3>Tier {tier} Item</h3>
                {relicOther
                  .filter((item) => item.tier === tier)
                  .map(renderRelic)}
              </div>
            ))}
          </EquipmentTab>
        </EquipmentTabs>
      </div>
    </div>
  );
}

export default Relics;
