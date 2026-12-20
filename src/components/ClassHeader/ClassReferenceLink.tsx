import { useContext } from "react";
import { Link } from "react-router-dom";
import { ReferenceNavigation } from "./referenceNavigation";

export function ClassReferenceLink({
  section = "reference",
  children,
  to,
}: {
  section?: "reference" | "talents";
  children: string;
  to: string;
}) {
  const select = useContext(ReferenceNavigation);
  return select ? (
    <button
      type="button"
      className="class-section-link"
      onClick={() => select(section)}
    >
      {children}
    </button>
  ) : (
    <Link className="internal-link" to={to}>
      {children}
    </Link>
  );
}
