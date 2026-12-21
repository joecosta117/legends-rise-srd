import { goods } from "../../content/equipment/goods";
import { EquipmentRow } from "../../components/EquipmentHeader/EquipmentRow";
import { useCollectionTarget } from "../../utils/useCollectionTarget";
import "./index.scss";
import ScrollableTable from "../../components/ScrollableTable";
import EquipmentHeader from "../../components/EquipmentHeader";

function OtherGoods() {
  useCollectionTarget();
  return (
    <div className="equipment">
      <div className="equipment-content">
        <EquipmentHeader />
        <h1 id="rules">Other Goods</h1>
        <p>
          Besides armor and weapons, your heroes can purchase other items and
          services. Most goods cost a number of gold, usually one. For minor
          goods such as a candle, rope, or getting a mug all cost less than 1
          gold, and it can be assumed you have enough coins to purchase them
          without spending gold. All other goods unless magical or made out of
          special material are item tier 1.
        </p>
        <ScrollableTable label="Other goods" className="goods">
          <thead>
            <tr>
              <th>Item</th>
              <th>Description</th>
              <th>Gold</th>
              <th>Item Tier</th>
            </tr>
          </thead>
          <tbody>
            {goods.map((item) => (
              <EquipmentRow key={item.id} name={item.name}>
                <td>{item.description}</td>
                <td>{item.gold}</td>
                <td>{item.tier}</td>
              </EquipmentRow>
            ))}
          </tbody>
        </ScrollableTable>
      </div>
    </div>
  );
}

export default OtherGoods;
