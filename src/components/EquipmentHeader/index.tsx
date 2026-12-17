import SectionNav from "../Navigation/SectionNav";
export default function EquipmentHeader() {
  return (
    <SectionNav
      label="Equipment"
      links={[
        ["/armor", "Armor"],
        ["/consumables", "Consumables"],
        ["/mounts", "Mounts"],
        ["/other-goods", "Other Goods"],
        ["/relics", "Relics"],
        ["/weapons", "Weapons"],
      ]}
    />
  );
}
