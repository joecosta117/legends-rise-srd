import SectionNav from "../Navigation/SectionNav";
export default function RulesHeader() {
  return (
    <SectionNav
      label="Rules"
      links={[
        ["/rules", "General"],
        ["/rules/rolling", "Rolling"],
        ["/rules/adventuring", "Adventuring"],
        ["/rules/combat", "Combat"],
        ["/rules/gold", "Gold & Wealth"],
        ["/rules/magic", "Magic"],
        ["/rules/skills", "Skills"],
      ]}
    />
  );
}
