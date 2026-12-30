import { useLayoutEffect, useRef, useState } from "react";
import { matchPath, NavLink, useLocation } from "react-router-dom";
import { ChevronDown, LogIn, LogOut, Menu, Search, X } from "lucide-react";
import GlobalSearch from "../GlobalSearch";
import { signInWithGoogle, signOut } from "../../character/authClient";
import { useSheetSession } from "../../character/sheetSession";
import { flushPendingSaves } from "../HeroSave/useHeroSave";
import "./index.scss";

const desktopQuery = "(min-width: 1240px)";

const groups = [
  {
    title: "Heroes",
    links: [
      ["/hero-creation-steps", "Hero Creation Guide"],
      ["/hero-editor", "Hero Editor"],
      ["/character-sheet", "Character Sheet"],
      ["/printable-character-sheets", "Printable Character Sheets"],
    ],
  },
  {
    title: "Hero Options",
    links: [
      ["/ancestries", "Ancestries"],
      ["/classes", "Classes"],
      ["/fighting-styles", "Fighting Styles"],
      ["/battle-spells", "Spells"],
      ["/theme-talents", "Theme Talents"],
      ["/heroic-archetypes", "Heroic Archetypes"],
      ["/legendary-archetypes", "Legendary Archetypes"],
    ],
  },
  {
    title: "Equipment",
    links: [
      ["/armor", "Armor"],
      ["/consumables", "Consumables"],
      ["/mounts", "Mounts"],
      ["/other-goods", "Other Goods"],
      ["/relics", "Relics"],
      ["/weapons", "Weapons"],
    ],
  },
  {
    title: "Rules",
    links: [
      ["/rules", "All Rules"],
      ["/abilities-and-keywords", "Abilities & Keywords"],
      ["/combat-abilities", "Basic Combat Abilities"],
      ["/conditions", "Conditions"],
    ],
  },
  {
    title: "Adventures",
    links: [
      ["/adventures", "Adventures"],
      ["/pregenerated-heroes", "Pregenerated Heroes"],
    ],
  },
  {
    title: "Game Master",
    links: [
      ["/gm-advice", "GM Advice"],
      ["/encounters", "Building Encounters"],
      ["/building-threats", "Building Monsters & Hazards"],
      ["/companions", "Companions"],
      ["/hazards", "Hazards"],
      ["/monsters", "Monsters"],
      ["/optional-rules", "Optional Rules"],
    ],
  },
] as const;
export default function Navigation() {
  const location = useLocation();
  const session = useSheetSession();
  const current = groups.find((group) =>
    group.links.some(([path]) =>
      matchPath({ path, end: false }, location.pathname),
    ),
  )?.title;
  const [searching, setSearching] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [open, setOpen] = useState<string>();
  const [accountBusy, setAccountBusy] = useState(false);
  const [accountError, setAccountError] = useState("");
  const hover = useRef(false);
  const nav = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  function close() {
    setMobile(false);
    setOpen(undefined);
    hover.current = false;
  }

  async function signIn() {
    setAccountError("");
    try {
      await signInWithGoogle(window.location.pathname + window.location.search);
    } catch (reason) {
      setAccountError(
        reason instanceof Error
          ? reason.message
          : "Couldn’t start sign-in. Try again.",
      );
    }
  }

  async function handleSignOut() {
    if (accountBusy) return;
    setAccountBusy(true);
    setAccountError("");
    try {
      const ok = await flushPendingSaves();
      if (!ok) {
        setAccountError(
          "Couldn’t save your latest changes. Retry or export your hero before signing out.",
        );
        return;
      }
      await signOut();
      window.location.assign("/hero-editor");
    } catch (reason) {
      setAccountError(
        reason instanceof Error
          ? reason.message
          : "Couldn’t sign out. Try again.",
      );
    } finally {
      setAccountBusy(false);
    }
  }

  useLayoutEffect(() => {
    const header = nav.current!;
    header.classList.remove("is-hidden");
    if (mobile || open || searching) return;
    let previous = window.scrollY;
    function onScroll() {
      const y = Math.max(0, window.scrollY);
      header.classList.toggle(
        "is-hidden",
        y > header.offsetHeight && y > previous,
      );
      previous = y;
    }
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, [mobile, open, searching, location]);

  useLayoutEffect(() => {
    close();
    setSearching(false);
    const breakpoint = matchMedia(desktopQuery);
    function outside(e: Event) {
      if (e.target instanceof Node && !nav.current?.contains(e.target)) close();
    }
    function keydown(e: KeyboardEvent) {
      if (
        (e.metaKey || e.ctrlKey) &&
        !e.shiftKey &&
        !e.altKey &&
        !e.isComposing &&
        e.key.toLowerCase() === "k"
      ) {
        e.preventDefault();
        close();
        setSearching(true);
        return;
      }
      if (
        e.defaultPrevented ||
        e.key !== "Escape" ||
        (e.target instanceof Element && e.target.closest("dialog"))
      )
        return;
      if (toggle.current?.getAttribute("aria-expanded") === "true")
        toggle.current.focus();
      else
        nav.current
          ?.querySelector<HTMLButtonElement>("button[aria-expanded=true]")
          ?.focus();
      close();
    }
    breakpoint.addEventListener("change", close);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", keydown);
    return () => {
      breakpoint.removeEventListener("change", close);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", keydown);
    };
  }, [location]);

  useLayoutEffect(() => {
    if (!mobile) return;
    const y = window.scrollY;
    const content = document.querySelectorAll<HTMLElement>(
      "#page-content, .site-footer",
    );
    for (const element of content) element.inert = true;
    document.body.classList.add("menu-open");
    document.body.style.top = -y + "px";
    return () => {
      for (const element of content) element.inert = false;
      document.body.classList.remove("menu-open");
      document.body.style.removeProperty("top");
      window.scrollTo(0, y);
    };
  }, [mobile]);

  return (
    <nav ref={nav} className="navigation" aria-label="Main" id="nav">
      <div className="navigation__bar">
        <NavLink className="brand" to="/" onClick={close}>
          Legends Rise
        </NavLink>
        <button
          className="search-trigger"
          type="button"
          aria-haspopup="dialog"
          aria-label="Search Legends Rise"
          aria-keyshortcuts="Meta+k Control+k"
          onClick={() => {
            close();
            setSearching(true);
          }}
        >
          <Search size={21} aria-hidden />
          <span>Search</span>
          <kbd>
            {/Mac|iPhone|iPad/.test(navigator.platform) ? "⌘K" : "Ctrl K"}
          </kbd>
        </button>
        {searching && <GlobalSearch onDismiss={() => setSearching(false)} />}
        <button
          ref={toggle}
          type="button"
          className="menu-toggle"
          aria-label={mobile ? "Close menu" : "Open menu"}
          aria-controls="destinations"
          aria-expanded={mobile}
          onClick={() => {
            if (mobile) close();
            else {
              setMobile(true);
              setOpen(current);
            }
          }}
        >
          {mobile ? <X /> : <Menu />}
        </button>
        <div id="destinations" data-visible={mobile}>
          {groups.map(({ title, links }, i) => {
            const expanded = open === title;
            return (
              <div
                key={title}
                className="category"
                onPointerEnter={(e) => {
                  if (
                    e.pointerType === "mouse" &&
                    !mobile &&
                    matchMedia(desktopQuery).matches &&
                    !nav.current?.querySelector(".submenu a:focus")
                  ) {
                    hover.current = true;
                    setOpen(title);
                  }
                }}
                onPointerLeave={(e) => {
                  if (
                    e.pointerType === "mouse" &&
                    !mobile &&
                    expanded &&
                    !e.currentTarget.querySelector(".submenu a:focus")
                  )
                    close();
                }}
                onBlur={(e) => {
                  if (!mobile && !e.currentTarget.contains(e.relatedTarget))
                    close();
                }}
              >
                <button
                  type="button"
                  data-current={current === title}
                  aria-expanded={expanded}
                  aria-controls={"category-" + i}
                  onClick={() => {
                    setOpen(expanded && !hover.current ? undefined : title);
                    hover.current = false;
                  }}
                >
                  {title}
                  <ChevronDown size={16} aria-hidden />
                </button>
                <div
                  className="submenu"
                  id={"category-" + i}
                  hidden={!expanded}
                >
                  {links.map(([to, label]) => (
                    <NavLink
                      key={to}
                      to={
                        to === "/hero-editor" &&
                        matchPath(to, location.pathname)
                          ? location
                          : to
                      }
                      onClick={close}
                    >
                      {label}
                    </NavLink>
                  ))}
                </div>
              </div>
            );
          })}
          {session.status !== "pending" && (
            <div className="navigation__account">
              {session.status === "signedOut" ? (
                <button
                  type="button"
                  className="account-sign-in"
                  onClick={() => void signIn()}
                >
                  <LogIn size={16} aria-hidden />
                  Sign In
                </button>
              ) : (
                <>
                  <span
                    className="account-email"
                    title={session.user?.email ?? undefined}
                  >
                    {session.user?.email}
                  </span>
                  <button
                    type="button"
                    className="account-sign-out"
                    disabled={accountBusy}
                    onClick={() => void handleSignOut()}
                  >
                    <LogOut size={16} aria-hidden />
                    Sign Out
                  </button>
                </>
              )}
              {accountError && (
                <p className="account-error" role="alert">
                  {accountError}
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
