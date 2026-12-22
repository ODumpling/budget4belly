// PROTOTYPE: throwaway. Four takes on a profile picker in the top-right of the header, holding Profile, Food needs,
// Settings and Sign out (which used to sit in the footer), plus E, a mix of A and C. Switch with `?picker=E|A|B|C|D` or the floating bar / ← →.
// Once one wins: rewrite it properly into __root.tsx and delete this file, PrototypeSwitcher and the CSS block.
import { Link, useRouter } from "@tanstack/react-router";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { signOut, type User } from "../server/auth";
import type { Variant } from "./PrototypeSwitcher";
import { ThemeToggle } from "./ui";

export const PICKER_VARIANTS: Variant[] = [
  { key: "E", name: "Avatar + tiles (A + C)" },
  { key: "A", name: "Avatar dropdown" },
  { key: "B", name: "Side sheet" },
  { key: "C", name: "Name pill + tiles" },
  { key: "D", name: "Inline expand" },
];

/** Whether the variant shows the header's own theme toggle (B and C carry it inside). */
export const pickerHasThemeInside = (v: string) => v === "B" || v === "C";

export function ProfilePicker({ variant, user }: { variant: string; user: User }) {
  if (variant === "B") return <SideSheet user={user} />;
  if (variant === "C") return <PillTiles user={user} />;
  if (variant === "E") return <PillTiles user={user} avatarTrigger />;
  if (variant === "D") return <InlineExpand user={user} />;
  return <AvatarDropdown user={user} />;
}

// ---------- shared bits ----------

const initials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("") || "?";
const firstName = (name: string) => name.trim().split(/\s+/)[0] || name;

function Avatar({ name, size = 40 }: { name: string; size?: number }) {
  return (
    <span className="pp-avatar" style={{ width: size, height: size, fontSize: size * 0.4 }} aria-hidden="true">
      {initials(name)}
    </span>
  );
}

function useSignOut() {
  const router = useRouter();
  return async () => {
    await signOut();
    await router.invalidate();
    await router.navigate({ to: "/" });
  };
}

/** Open/close for a popover: closes on Escape, on a click outside `ref`, and on navigation. */
function usePopover() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const router = useRouter();
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        ref.current?.querySelector<HTMLElement>("[aria-expanded]")?.focus();
      }
    };
    const unsub = router.subscribe("onResolved", () => setOpen(false));
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      unsub();
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, router]);
  return { open, setOpen, ref };
}

const Icon = ({ children }: { children: ReactNode }) => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {children}
  </svg>
);
const UserIcon = () => <Icon><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></Icon>;
const FoodIcon = () => <Icon><path d="M12 7c-4-3-9 0-8 6 1 5 4 8 6 8 1 0 1.5-.5 2-.5s1 .5 2 .5c2 0 5-3 6-8 1-6-4-9-8-6Z" /><path d="M12 7c0-2 1-4 3-4" /></Icon>;
const GearIcon = () => <Icon><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z" /></Icon>;
const OutIcon = () => <Icon><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" /></Icon>;
const Chevron = () => <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>;

const LINKS = [
  { to: "/profile", label: "Profile", hint: "Your name and email", icon: <UserIcon /> },
  { to: "/food", label: "Food needs", hint: "Diet, allergies, foods to avoid", icon: <FoodIcon /> },
  { to: "/setup", label: "Settings", hint: "Budget, currency, week start", icon: <GearIcon /> },
] as const;

// ---------- A: classic avatar → dropdown menu ----------

function AvatarDropdown({ user }: { user: User }) {
  const { open, setOpen, ref } = usePopover();
  const out = useSignOut();
  return (
    <div className="pp-anchor" ref={ref}>
      <button type="button" className="pp-avatar-btn" aria-haspopup="true" aria-expanded={open} aria-label={`Account: ${user.name}`} onClick={() => setOpen(!open)}>
        <Avatar name={user.name} />
      </button>
      {open && (
        <div className="pp-menu">
          <div className="pp-menu-head">
            <strong>{user.name}</strong>
            <small>{user.email}</small>
          </div>
          <ul>
            {LINKS.map((l) => (
              <li key={l.to}>
                <Link to={l.to} className="pp-item" activeProps={{ className: "active" }}>
                  {l.icon}
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
          <hr />
          <button type="button" className="pp-item" onClick={out}>
            <OutIcon />
            Sign out
          </button>
        </div>
      )}
    </div>
  );
}

// ---------- B: name chip → full-height side sheet (dialog) ----------

function SideSheet({ user }: { user: User }) {
  const ref = useRef<HTMLDialogElement>(null);
  const router = useRouter();
  const out = useSignOut();
  useEffect(() => router.subscribe("onResolved", () => ref.current?.close()), [router]);
  return (
    <>
      <button type="button" className="pp-chip" aria-haspopup="dialog" onClick={() => ref.current?.showModal()}>
        <Avatar name={user.name} size={32} />
        {firstName(user.name)}
      </button>
      <dialog
        ref={ref}
        className="pp-sheet"
        aria-label="Your account"
        onClick={(e) => {
          if (e.target === e.currentTarget) e.currentTarget.close();
        }}
      >
        <div className="pp-sheet-body">
          <button type="button" className="pp-close" aria-label="Close" onClick={() => ref.current?.close()}>×</button>
          <div className="pp-sheet-who">
            <Avatar name={user.name} size={72} />
            <h2>{user.name}</h2>
            <small>{user.email}</small>
          </div>
          <nav aria-label="Account" className="pp-sheet-links">
            {LINKS.map((l) => (
              <Link key={l.to} to={l.to} className="pp-sheet-link" activeProps={{ className: "active" }}>
                {l.icon}
                <span>
                  {l.label}
                  <small>{l.hint}</small>
                </span>
              </Link>
            ))}
          </nav>
          <div className="pp-sheet-row">
            <span>Appearance</span>
            <ThemeToggle />
          </div>
          <button type="button" className="secondary pp-sheet-out" onClick={out}>
            <OutIcon />
            Sign out
          </button>
        </div>
      </dialog>
    </>
  );
}

// ---------- C: avatar + name pill → wide panel of tiles ----------

/** `avatarTrigger` (E): A's initials button opens it, and the theme stays in the header, so there's no Theme tile. */
function PillTiles({ user, avatarTrigger = false }: { user: User; avatarTrigger?: boolean }) {
  const { open, setOpen, ref } = usePopover();
  const out = useSignOut();
  return (
    <div className="pp-anchor" ref={ref}>
      {avatarTrigger ? (
        <button type="button" className="pp-avatar-btn" aria-haspopup="true" aria-expanded={open} aria-label={`Account: ${user.name}`} onClick={() => setOpen(!open)}>
          <Avatar name={user.name} />
        </button>
      ) : (
        <button type="button" className="pp-pill" aria-haspopup="true" aria-expanded={open} onClick={() => setOpen(!open)}>
          <Avatar name={user.name} size={30} />
          <span className="pp-pill-name">{firstName(user.name)}</span>
          <Chevron />
        </button>
      )}
      {open && (
        <div className="pp-panel">
          <div className={`pp-tiles${avatarTrigger ? " three" : ""}`}>
            {LINKS.map((l) => (
              <Link key={l.to} to={l.to} className="pp-tile" activeProps={{ className: "active" }}>
                {l.icon}
                {l.label}
              </Link>
            ))}
            {!avatarTrigger && (
              <div className="pp-tile pp-tile-theme">
                <ThemeToggle />
                Theme
              </div>
            )}
          </div>
          <div className="pp-panel-foot">
            <span>
              Signed in as
              <small>{user.email}</small>
            </span>
            <button type="button" className="small secondary" onClick={out}>Sign out</button>
          </div>
        </div>
      )}
    </div>
  );
}

// ---------- D: avatar expands inline into labelled icon buttons, no overlay ----------

function InlineExpand({ user }: { user: User }) {
  const { open, setOpen, ref } = usePopover();
  const out = useSignOut();
  return (
    <div className={`pp-inline${open ? " open" : ""}`} ref={ref}>
      <div className="pp-inline-tray" aria-hidden={!open} inert={!open}>
        {LINKS.map((l) => (
          <Link key={l.to} to={l.to} className="pp-inline-btn" activeProps={{ className: "active" }} title={l.label}>
            {l.icon}
            <span>{l.label}</span>
          </Link>
        ))}
        <button type="button" className="pp-inline-btn" onClick={out} title="Sign out">
          <OutIcon />
          <span>Sign out</span>
        </button>
      </div>
      <button type="button" className="pp-avatar-btn" aria-expanded={open} aria-label={open ? "Close account menu" : `Account: ${user.name}`} onClick={() => setOpen(!open)}>
        {open ? <span className="pp-avatar pp-x" aria-hidden="true">×</span> : <Avatar name={user.name} />}
      </button>
    </div>
  );
}
