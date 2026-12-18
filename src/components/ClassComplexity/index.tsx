import Tooltip from "../ToolTip";
import "./index.scss";

const ratings = {
  Arcanist: "Moderate",
  Bard: "Moderate",
  Cleric: "Moderate",
  Commander: "Moderate",
  Druid: "Moderate",
  Furyspawn: "High",
  Magesmith: "High",
  Occultist: "Moderate",
  Paladin: "Low",
  Ranger: "Low",
  Rogue: "Low",
  Seeker: "Low",
  Summoner: "High",
  Swordmage: "Moderate",
  Warrior: "Low",
} as const;

export type ClassName = keyof typeof ratings;
const filled = { Low: 1, Moderate: 2, High: 3 };

export function ClassComplexity({ name }: { name: ClassName }) {
  const rating = ratings[name];
  return (
    <span className="class-complexity" data-rating={rating}>
      <span aria-hidden="true">
        {[1, 2, 3].map((i) => (
          <span key={i} data-filled={i <= filled[rating]} />
        ))}
      </span>
      {rating}
    </span>
  );
}

export function ComplexityInfo() {
  return (
    <Tooltip
      infoLabel="Class Complexity"
      tooltipText="Complexity reflects the relative difficulty of building and playing a class, including its mechanics, resource management, and tactical decisions. It does not reflect the class's power or effectiveness."
    />
  );
}

export function ClassHeading({ name }: { name: ClassName }) {
  return (
    <h1 id="details" className="class-heading" aria-label={name}>
      {name}
      <span className="class-heading__rating">
        Complexity: <ClassComplexity name={name} />
        <ComplexityInfo />
      </span>
    </h1>
  );
}
