import { Shield, Sparkles } from "lucide-react";
import type { HeroDraft } from "../../character/drafts";
import "./index.scss";

type Scores = { guard: number; spirit: number };
export default function Defenses({
  guard,
  spirit,
  overrides,
}: Scores & { overrides: HeroDraft["overrides"] }) {
  return (
    <div className="defenses defense-scores">
      <span className="guard">
        <Shield aria-hidden size={18} /> Guard <strong>{guard}</strong>
        {overrides.guard !== undefined && <small>GM override</small>}
      </span>
      <span className="spirit">
        <Sparkles aria-hidden size={18} /> Spirit <strong>{spirit}</strong>
        {overrides.spirit !== undefined && <small>GM override</small>}
      </span>
    </div>
  );
}
