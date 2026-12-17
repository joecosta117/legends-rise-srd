import { NavLink } from "react-router-dom";
import "./sections.scss";

export default function SectionNav({
  label,
  links,
  grid = false,
}: {
  label: string;
  links: readonly (readonly [string, string])[];
  grid?: boolean;
}) {
  return (
    <nav
      aria-label={label}
      className={grid ? "section-nav section-nav--grid" : "section-nav"}
    >
      {links.map(([to, title]) => (
        <NavLink className="button button--secondary" key={to} end to={to}>
          {title}
        </NavLink>
      ))}
    </nav>
  );
}
