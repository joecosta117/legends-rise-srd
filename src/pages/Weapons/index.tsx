import { weapons } from "../../content/equipment/weapons";
import { groups } from "../../content/equipment/groups";
import { bladeEffect } from "../../content/equipment/weaponText";
import { mundaneGold, mundaneTier } from "../../content/equipment/prices";
import { EquipmentRow } from "../../components/EquipmentHeader/EquipmentRow";
import { useCollectionTarget } from "../../utils/useCollectionTarget";
import "./index.scss";
import ScrollableTable from "../../components/ScrollableTable";
import Modifier from "../../components/Modifier";
import EquipmentHeader from "../../components/EquipmentHeader";
import { Link } from "react-router-dom";

function Weapons() {
  useCollectionTarget();
  return (
    <div className="equipment">
      <div className="equipment-content">
        <EquipmentHeader />
        <h1 id="rules">Weapons</h1>
        <p>
          {`Most adventurers have a weapon of some kind, even spellcasters, in case their spells fail them. All constructed weapons unless magical or made out of special material are item tier ${mundaneTier} and cost ${mundaneGold} gold.`}{" "}
        </p>
        <h2 id="rules/weapon-training">Weapon Training</h2>
        <p>
          Your class determines what weapons you're trained in. If you aren’t
          trained in a weapon, then you don’t add your proficiency bonus to{" "}
          <Link className="internal-link" to="/combat-abilities#strike">
            strike
          </Link>{" "}
          with the weapon. Everyone is trained in natural melee weapons.
        </p>
        <h2 id="rules/weapon-creativity">Weapon Creativity</h2>
        <p>
          There are no strict lists of predefined weapons in Legends Rise.
          Instead weapons are divided by <b>type</b> and <b>group</b>. Your
          weapon’s type determines basic statistics of your weapon such as
          damage or at what range you can hit someone. Your weapon’s group
          describes what kind of weapon it is like an axe or bow.
        </p>
        <p>
          As a player, flavor your hero's weapons however you want by using the
          weapon types and groups as guidelines. For example, a standard melee
          blade could be a curved scimitar or a longsword.
        </p>
        <h3 id="rules/weapon-types" className="header">
          Weapon Types
        </h3>
        <p>
          Each weapon has a weapon type, which specifies more about the weapon.
          There are six types of weapons divided into two categories.
        </p>
        <ul>
          <li>
            <span>
              <b>Melee:</b> Weapons useful at close range, and can only target{" "}
              <Link className="internal-link" to="/rules/combat#engaged">
                engaged
              </Link>{" "}
              creatures.
            </span>
          </li>
          <li>
            <span>
              <b>Ranged:</b> Weapons useful at far ranges, and can target
              creatures within a number of zones. Creatures take{" "}
              <Modifier type="mf" count="1" /> to{" "}
              <Link className="internal-link" to="/combat-abilities#strike">
                strike
              </Link>{" "}
              an{" "}
              <Link className="internal-link" to="/rules/combat#engaged">
                engaged
              </Link>{" "}
              target with a short or long ranged weapon.
            </span>
          </li>
        </ul>

        <p>For each weapon type, please consult the weapon types table.</p>
        <ul>
          <li>
            <span>
              <b>Damage:</b> How much physical damage the weapon does.
            </span>
          </li>
          <li>
            <span>
              <b>Range:</b> Melee weapons can only target{" "}
              <Link className="internal-link" to="/rules/combat#engaged">
                engaged
              </Link>{" "}
              creatures. Ranged weapons list a range. For these weapons, you can
              make a{" "}
              <Link className="internal-link" to="/combat-abilities#strike">
                strike
              </Link>{" "}
              at a target within the listed range. If you strike beyond this
              range, you take <Modifier type="mf" count="1" /> for each
              additional zone up to double the listed range.
            </span>
          </li>
          <li>
            <span>
              <b>Hands:</b> How many hands you need to wield this weapon.
            </span>
          </li>
          <li>
            <span>
              <b>Examples:</b> Weapon examples for that weapon type, but feel
              free to come up with your own!
            </span>
          </li>
        </ul>
        <ScrollableTable label="Weapon types" className="weapon-types">
          <thead>
            <tr>
              <th>Weapon Type</th>
              <th>Damage</th>
              <th>Range</th>
              <th>Hands</th>
              <th>Examples</th>
            </tr>
          </thead>
          <tbody>
            {weapons.map((item) => (
              <EquipmentRow key={item.id} name={item.name}>
                <td>{item.damage}</td>
                <td>
                  {item.range.startsWith("engaged") ? (
                    <>
                      <Link
                        className="internal-link"
                        to="/rules/combat#engaged"
                      >
                        engaged
                      </Link>
                      {item.range.includes(" ") && (
                        <> {item.range.slice(item.range.indexOf(" ") + 1)}</>
                      )}
                    </>
                  ) : (
                    item.range
                  )}
                </td>
                <td>{item.hands}</td>
                <td>{item.examples}</td>
              </EquipmentRow>
            ))}
          </tbody>
        </ScrollableTable>

        <h3
          id="rules/weapon-groups"
          className="header"
          style={{ marginTop: "25px" }}
        >
          Weapon Groups
        </h3>
        <p>
          Besides a type, each weapon belongs to a certain weapon group. Each
          weapon group has a <b>critical effect</b> that can occur when you get
          a critical success on a{" "}
          <Link className="internal-link" to="/combat-abilities#strike">
            strike
          </Link>{" "}
          with that weapon. For natural melee weapons, they are usually only the
          unarmed weapon group.
        </p>
        <ScrollableTable label="Weapon groups">
          <thead>
            <tr>
              <th>Weapon Group</th>
              <th>Examples</th>
              <th>Critical Effect</th>
            </tr>
          </thead>
          <tbody>
            {groups.map((item) => (
              <EquipmentRow key={item.id} name={item.name}>
                <td>{item.examples}</td>
                <td>
                  {"damagePerTier" in item
                    ? bladeEffect(item.damagePerTier)
                    : item.critical}
                </td>
              </EquipmentRow>
            ))}
          </tbody>
        </ScrollableTable>
      </div>
    </div>
  );
}

export default Weapons;
