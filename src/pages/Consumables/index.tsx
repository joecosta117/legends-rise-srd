import { consumableGold } from "../../content/equipment/prices";
import { consumables } from "../../content/equipment/consumables";
import {
  EquipmentTab,
  EquipmentTabs,
} from "../../components/EquipmentHeader/EquipmentTabs";
import "./index.scss";
import EquipmentHeader from "../../components/EquipmentHeader";
import { InfoAccordion } from "../../components/Accordion/InfoAccordion";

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
        <InfoAccordion
          id="rules/buying-and-selling-consumables"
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
                    <b>Tier 1:</b> {consumableGold[1]} gold
                  </span>
                </li>
                <li>
                  <span>
                    <b>Tier 2:</b> {consumableGold[2]} gold
                  </span>
                </li>
                <li>
                  <span>
                    <b>Tier 3:</b> {consumableGold[3]} gold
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
            {consumables
              .filter((item) => item.tier === 1)
              .map((item) => (
                <InfoAccordion
                  key={item.id}
                  stacked
                  title={item.name}
                  content={item.body}
                />
              ))}
          </EquipmentTab>
          <EquipmentTab label="Tier 2">
            <h2>Tier 2 Consumables</h2>
            {consumables
              .filter((item) => item.tier === 2)
              .map((item) => (
                <InfoAccordion
                  key={item.id}
                  stacked
                  title={item.name}
                  content={item.body}
                />
              ))}
          </EquipmentTab>
          <EquipmentTab label="Tier 3">
            <h2>Tier 3 Consumables</h2>
            {consumables
              .filter((item) => item.tier === 3)
              .map((item) => (
                <InfoAccordion
                  key={item.id}
                  stacked
                  title={item.name}
                  content={item.body}
                />
              ))}
          </EquipmentTab>
        </EquipmentTabs>
      </div>
    </div>
  );
}

export default Consumables;
