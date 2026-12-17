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
        <p>
          Armor helps defend you from incoming harm. All armor unless magical or
          made out of special material is item tier 1 and costs 1 gold. All
          armor takes 1 minute to take on or off, except for shields. You can
          remove or equip a shield with the interact maneuver.
        </p>
        <p>
          You can only benefit from one type of armor at a time. Shields provide
          an additional bonus to your Guard while wielded.
        </p>

        <h2 id="rules/armor-types" className="header">Armor Types</h2>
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
            <EquipmentRow name="Mystic Robes">
              <td>Spirit +2</td>
              <td>-</td>
            </EquipmentRow>
            <EquipmentRow name="Light Armor">
              <td>Guard +1</td>
              <td>-</td>
            </EquipmentRow>
            <EquipmentRow name="Heavy Armor">
              <td>Guard +2</td>
              <td>-</td>
            </EquipmentRow>
            <EquipmentRow name="Shield">
              <td>Guard +1</td>
              <td>
                Can be used as a standard melee weapon, dealing 2 physical
                damage
              </td>
            </EquipmentRow>
          </tbody>
        </ScrollableTable>
        <h3 id="rules/armor-training" className="header">Armor Training</h3>
        <p>
          Your class determines what armor you're trained in. If you aren’t
          trained in the armor that you're wearing, then you don't gain the
          armor's defense bonus.
        </p>

        <h4 className="header">Mystic Robes</h4>
        <p>
          Mystic robes don't protect from physical threats, but instead ward
          from mystical threats. Typically these are robes or garments covered
          with arcane sigils, blessed by the gods, or made out of eldritch
          material.
        </p>

        <h4 className="header">Light Armor</h4>
        <p>
          The least restrictive of armor, light armor is typically made of
          leather or strategic placings of plate or chainmail to only protect
          vital areas.
        </p>

        <h4 className="header">Heavy Armor</h4>
        <p>
          Heavy armor is sturdier than light armor, offering the best
          protection. Heavy armor is typically created from plates of metal,
          chainmail, or other dense material.
        </p>

        <h4 className="header">Shields</h4>
        <p>
          Shields are typically affixed to your arm to help protect you against
          incoming harm.
        </p>
      </div>
    </div>
  );
}

export default Armor;
