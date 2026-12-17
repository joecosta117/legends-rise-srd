import { hazardProficiency } from "./proficiency";
import { StatBlock, Stat } from "../Monster/StatBlock";
interface HazardProps
  extends Omit<React.ComponentProps<typeof StatBlock>, "children"> {
  countdown: string;
  tier?: string;
  threat?: string;
  consequence?: string;
}
export default function Hazard({
  tier,
  threat,
  countdown,
  consequence,
  ...block
}: HazardProps) {
  return (
    <StatBlock
      {...block}
      classification={[
        tier && `Tier ${tier}`,
        threat !== "Standard" && threat,
        "Hazard",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <dl className="stat-grid stat-grid--hazard">
        <Stat label="Countdown Die">{countdown}</Stat>
        {tier && <Stat label="PB">+{hazardProficiency(tier)}</Stat>}
        <Stat label="Consequence">{consequence}</Stat>
      </dl>
    </StatBlock>
  );
}
