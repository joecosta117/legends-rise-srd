import {
  BookOpen,
  ChevronDown,
  ChevronUp,
  CircleDashed,
  CircleDot,
  CornerUpLeft,
  Crown,
  Swords,
  Zap,
  type LucideIcon,
} from "lucide-react";
import "./header.scss";

const icons = new Map<string, LucideIcon>([
  ["Action", Swords],
  ["Maneuver", Zap],
  ["Free Action", CircleDashed],
  ["Reaction", CornerUpLeft],
  ["Ritual", BookOpen],
  ["Trait", CircleDot],
  ["Boss Action", Crown],
]);

interface HeaderProps {
  name?: string;
  featureHeading?: true | 5;
  actType?: string;
  expanded?: boolean;
  prerequisite?: string;
  subtitle?: string;
}

export function AbilityHeader({
  name,
  actType,
  expanded,
  prerequisite,
  subtitle,
  featureHeading,
}: HeaderProps) {
  const label = actType === "Free" ? "Free Action" : actType;
  const Icon = label && icons.get(label);
  const Chevron = expanded ? ChevronUp : ChevronDown;
  const title = name?.replace(/\s*\(([^()]+)\)$/, (suffix, type) =>
    type === actType || type === label ? "" : suffix,
  );

  return (
    <span className="power-header">
      <span
        className="power-header__name"
        role={featureHeading ? "heading" : undefined}
        aria-level={featureHeading === true ? 3 : featureHeading}
      >
        {title}
        {subtitle && (
          <span className="power-header__subtitle">{subtitle}</span>
        )}
        {prerequisite && (
          <span className="power-header__prerequisite">{prerequisite}</span>
        )}
      </span>
      {label && (
        <span className="power-header__type">
          {Icon && <Icon size={16} aria-hidden="true" />}
          {label}
        </span>
      )}
      {expanded !== undefined && <Chevron size={18} aria-hidden="true" />}
    </span>
  );
}
