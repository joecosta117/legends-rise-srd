import { Fragment } from "react";
import { armor } from "../../content/equipment/armor";
import { mundaneGold, mundaneTier } from "../../content/equipment/prices";
import { EquipmentRow } from "../../components/EquipmentHeader/EquipmentRow";
import { useCollectionTarget } from "../../utils/useCollectionTarget";
import ScrollableTable from "../../components/ScrollableTable";
import "./index.scss";
import EquipmentHeader from "../../components/EquipmentHeader";

function Armor() {
  useCollectionTarget();
  return (
    <div className="equipment">
      <div className="equipment-content">
        <EquipmentHeader />
        <h1 id="rules">Armor</h1>
        <p>{`Armor helps defend you from incoming harm. All armor unless magical or made out of special material is item tier ${mundaneTier} and costs ${mundaneGold} gold. All armor takes 1 minute to take on or off, except for shields. You can remove or equip a shield with the interact maneuver.`}</p>
        <p>
          You can only benefit from one type of armor at a time. Shields provide
          an additional bonus to your Guard while wielded.
        </p>

        <h2 id="rules/armor-types" className="header">
          Armor Types
        </h2>
        <p>
          There are four types of armor. Each armor grants certain benefits
          while worn.
        </p>

        <ScrollableTable label="Armor types" className="armor-types">
          <thead>
            <tr>
              <th>Armor Type</th>
              <th>Defense Bonus</th>
              <th>Other</th>
            </tr>
          </thead>
          <tbody>
            {armor.map((item) => (
              <EquipmentRow key={item.id} name={item.name}>
                <td>{item.defense}</td>
                <td>{item.other}</td>
              </EquipmentRow>
            ))}
          </tbody>
        </ScrollableTable>
        <h3 id="rules/armor-training" className="header">
          Armor Training
        </h3>
        <p>
          Your class determines what armor you're trained in. If you aren’t
          trained in the armor that you're wearing, then you don't gain the
          armor's defense bonus.
        </p>

        {armor.map((item) => (
          <Fragment key={item.id}>
            <h4 className="header">
              {item.name === "Shield" ? "Shields" : item.name}
            </h4>
            {item.description}
          </Fragment>
        ))}
      </div>
    </div>
  );
}

export default Armor;
