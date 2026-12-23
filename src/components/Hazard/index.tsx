import { hazardProficiency } from "./proficiency";
import { StatBlock, Stat } from "../Monster/StatBlock";
interface HazardProps
  extends Omit<React.ComponentProps<typeof StatBlock>, "children"> {
  tools?: React.ReactNode;
  countdown: string;
  tier?: string;
  threat?: string;
  consequence?: string;
}
export default function Hazard({
  tools,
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
      {tools && <div className="stat-tools">{tools}</div>}
      <dl className="stat-grid stat-grid--hazard">
        <Stat label="Countdown Die">{countdown}</Stat>
        {tier && <Stat label="PB">+{hazardProficiency(tier)}</Stat>}
        <Stat label="Consequence">{consequence}</Stat>
      </dl>
    </StatBlock>
  );
}
