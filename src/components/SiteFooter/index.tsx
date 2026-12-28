import { ArrowUp } from "lucide-react";
import { Link } from "react-router-dom";
import "./index.scss";

function backToTop() {
  document
    .querySelector<HTMLElement>("#nav .brand")
    ?.focus({ preventScroll: true });
  window.scrollTo({
    top: 0,
    behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
      ? "instant"
      : "smooth",
  });
}

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <Link className="button button--tertiary site-footer__brand" to="/">
        Legends Rise
      </Link>
      <div>
        <Link className="button button--tertiary" to="/contact">
          Contact
        </Link>
        <button
          type="button"
          className="button button--tertiary"
          onClick={backToTop}
        >
          Back to top <ArrowUp size={16} aria-hidden />
        </button>
      </div>
    </footer>
  );
}
