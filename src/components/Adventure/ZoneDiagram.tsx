import { useState, type ReactNode } from "react";
import {
  Flame,
  KeyRound,
  Map,
  Moon,
  RotateCcw,
  Sun,
  SunDim,
} from "lucide-react";
import Dropdown from "../Dropdown";
import "./zones.scss";

const lighting = ["Light", "Dim", "Darkness"] as const;
type Lighting = (typeof lighting)[number];
const featureIcons = { key: KeyRound, torch: Flame };
const lightIcons = { Light: Sun, Dim: SunDim, Darkness: Moon };

type Zone = {
  name: string;
  occupants: readonly string[];
  feature?: { text: string; icon?: "key" | "torch" };
  light?: Lighting;
};

export type ZoneLayout = {
  shape: "triangle" | "line";
  zones: readonly [Zone, Zone, Zone];
};

type DiagramProps = {
  label: string;
  layout: ZoneLayout;
  print?: boolean;
  children?: ReactNode;
};

export default function ZoneDiagram({
  label,
  layout,
  print,
  children,
}: DiagramProps) {
  const { zones, shape } = layout;
  const [changes, setChanges] = useState<Partial<Record<string, Lighting>>>({});
  const lit = zones.some((zone) => zone.light);
  const [first, middle, last] = zones;
  return (
    <figure className="zone-diagram" aria-label={label}>
      <figcaption>
        <strong>
          <Map size={18} aria-hidden /> Starting Positions
        </strong>
        {lit && !print && (
          <button
            type="button"
            className="button button--tertiary"
            onClick={() => setChanges({})}
            disabled={zones.every(
              (zone) =>
                !changes[zone.name] || changes[zone.name] === zone.light,
            )}
          >
            <RotateCcw size={16} aria-hidden /> Reset Lighting
          </button>
        )}
      </figcaption>
      <div className="zone-map" data-shape={shape}>
        {shape === "triangle" && (
          <svg
            className="zone-fork"
            aria-hidden="true"
            viewBox="0 0 100 30"
            preserveAspectRatio="none"
          >
            <path
              d="M24 30 L50 0 L76 30"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
        )}
        {zones.map(({ name, occupants, feature, light }) => {
          const current = print ? light : (changes[name] ?? light);
          const Icon = current && lightIcons[current];
          const Feature = feature?.icon && featureIcons[feature.icon];
          return (
            <div
              key={name}
              className="zone"
              data-light={current}
              role="group"
              aria-label={name}
            >
              <div className="zone-details">
                <strong>
                  {Icon && <Icon size={17} aria-hidden />}
                  {name}
                </strong>
                {occupants.map((text) => (
                  <div key={text}>{text}</div>
                ))}
                {feature && (
                  <div className="zone-feature">
                    {Feature && <Feature size={14} aria-hidden />}
                    {feature.text}
                  </div>
                )}
              </div>
              {current && print && <b className="zone-light">{current}</b>}
              {current && !print && (
                <Dropdown
                  type="lighting"
                  startLabel={name + " lighting"}
                  selected={current}
                  items={lighting.map((value) => ({
                    label: value,
                    onClick: () =>
                      setChanges((previous) => ({
                        ...previous,
                        [name]: value,
                      })),
                  }))}
                />
              )}
            </div>
          );
        })}
      </div>
      <span className="zone-connections">
        {shape === "triangle"
          ? "All three zones are mutually adjacent."
          : `${first.name} and ${last.name} each connect only to ${middle.name}.`}
      </span>
      {children}
    </figure>
  );
}
