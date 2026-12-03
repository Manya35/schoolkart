import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { BarChart3, BookOpen, CheckSquare, Home, LayoutGrid, Plus, RotateCcw, ShoppingBag, User, Users, Receipt } from "lucide-react";
import { cx } from "../lib/format";
import { useStore } from "../store/store";
import { DEMO_USERS } from "../data/seed";
import { Logo } from "./Art";
import { OverlayHost } from "./ui";

const TAB_PATHS = ["/home", "/learn", "/buy", "/profile", "/schools", "/seller", "/library"];

function StatusBar() {
  const [t, setT] = useState(() => new Date());
  useEffect(() => {
    const i = setInterval(() => setT(new Date()), 30000);
    return () => clearInterval(i);
  }, []);
  const loc = useLocation();
  const dark = loc.pathname === "/" || loc.pathname === "/onboarding";
  return (
    <div className={cx("relative z-30 hidden h-11 shrink-0 items-center justify-between px-7 pt-1 text-[14px] font-semibold sm:flex", dark ? "bg-navy text-white" : "bg-canvas text-ink")}>
      <span className="tabular-nums">{t.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", hour12: false })}</span>
      <div className="flex items-center gap-1.5">
        <svg width="17" height="11" viewBox="0 0 17 11" fill="currentColor" aria-hidden>
          <rect x="0" y="7" width="3" height="4" rx="1" />
          <rect x="4.5" y="5" width="3" height="6" rx="1" />
          <rect x="9" y="2.5" width="3" height="8.5" rx="1" />
          <rect x="13.5" y="0" width="3" height="11" rx="1" />
        </svg>
        <svg width="15" height="11" viewBox="0 0 15 11" fill="currentColor" aria-hidden>
          <path d="M7.5 2.2c2.1 0 4 .8 5.4 2.1l1.1-1.1A9.2 9.2 0 0 0 7.5.6 9.2 9.2 0 0 0 1 3.2l1.1 1.1A7.6 7.6 0 0 1 7.5 2.2Zm0 3.2c1.2 0 2.3.5 3.1 1.2l1.1-1.1a6 6 0 0 0-8.4 0l1.1 1.1c.8-.7 1.9-1.2 3.1-1.2Zm0 3.2-1.6 1.6 1.6 1.6 1.6-1.6-1.6-1.6Z" />
        </svg>
        <div className="flex h-[12px] w-[25px] items-center rounded-[4px] border border-current/40 p-[1.5px]">
          <div className="h-full w-[78%] rounded-[2px] bg-current" />
        </div>
      </div>
    </div>
  );
}

function BottomNav() {
  const loc = useLocation();
  const nav = useNavigate();
  const { cart } = useStore();
  const p = loc.pathname;
  const item = (to: string, label: string, Icon: typeof Home, match?: (p: string) => boolean) => {
    const on = match ? match(p) : p.startsWith(to);
    return (
      <Link to={to} className={cx("flex flex-1 flex-col items-center gap-1 pt-2 text-[10.5px] font-semibold", on ? "text-brand" : "text-ink-faint hover:text-ink-soft")} aria-current={on ? "page" : undefined}>
        <span className={cx("grid h-7 w-12 place-items-center rounded-full transition", on && "bg-lav")}>
          <Icon size={19} strokeWidth={on ? 2.4 : 2} />
        </span>
        {label}
      </Link>
    );
  };
  return (
    <nav className="relative z-20 shrink-0 border-t border-line bg-white/95 pb-[max(env(safe-area-inset-bottom),10px)] backdrop-blur sm:pb-5" aria-label="Main">
      <div className="flex items-end">
        {item("/home", "Home", Home, (x) => x === "/home" || x.startsWith("/schools"))}
        {item("/learn", "Learn", BookOpen, (x) => x.startsWith("/learn") || x.startsWith("/library"))}
        <div className="flex flex-1 justify-center">
          <button
            onClick={() => nav("/sell")}
            aria-label="Sell an item"
            className="-mt-6 grid h-14 w-14 place-items-center rounded-[20px] bg-navy text-sun shadow-lift ring-4 ring-white transition active:scale-95"
          >
            <Plus size={26} strokeWidth={2.6} />
          </button>
        </div>
        {item("/buy", "Buy", ShoppingBag, (x) => x.startsWith("/buy"))}
        {item("/profile", cart.length ? "Account" : "Account", User, (x) => x.startsWith("/profile") || x.startsWith("/seller"))}
      </div>
    </nav>
  );
}

function AdminNav() {
  const loc = useLocation();
  const p = loc.pathname;
  const item = (to: string, label: string, Icon: typeof Home) => {
    const on = to === "/admin" ? p === "/admin" : p.startsWith(to);
    return (
      <Link to={to} className={cx("flex flex-1 flex-col items-center gap-1 pt-2.5 text-[10.5px] font-semibold", on ? "text-white" : "text-white/45 hover:text-white/70")} aria-current={on ? "page" : undefined}>
        <span className={cx("grid h-7 w-12 place-items-center rounded-full", on && "bg-white/15")}>
          <Icon size={19} />
        </span>
        {label}
      </Link>
    );
  };
  return (
    <nav className="relative z-20 shrink-0 bg-navy pb-[max(env(safe-area-inset-bottom),10px)] sm:pb-5" aria-label="Admin">
      <div className="flex">
        {item("/admin", "Overview", BarChart3)}
        {item("/admin/approvals", "Approvals", CheckSquare)}
        {item("/admin/users", "Users", Users)}
        {item("/admin/orders", "Orders", Receipt)}
        {item("/admin/more", "More", LayoutGrid)}
      </div>
    </nav>
  );
}

/* ---------- Presentation side panel (desktop only) ---------- */

const FLOW: { label: string; who: string; as?: string; to: string }[] = [
  { label: "Register and pick a school", who: "New student", as: "logout", to: "/register" },
  { label: "Buy Class 10 Maths notes", who: "Student", as: "u-aarav", to: "/learn/n1" },
  { label: "Read it in My Library", who: "Student", as: "u-aarav", to: "/library" },
  { label: "Add a uniform to the cart", who: "Parent", as: "u-priyap", to: "/buy/p1" },
  { label: "List a used textbook", who: "Student seller", as: "u-aarav", to: "/sell" },
  { label: "Approve it as a moderator", who: "Admin", as: "u-admin", to: "/admin/approvals" },
  { label: "Another family buys it", who: "Parent", as: "u-priyap", to: "/buy?type=Student" },
  { label: "Seller sees the order", who: "Student seller", as: "u-aarav", to: "/seller" },
  { label: "Buyer tracks the order", who: "Parent", as: "u-priyap", to: "/orders" },
  { label: "Check platform analytics", who: "Admin", as: "u-admin", to: "/admin" },
];

function PresenterPanel() {
  const { user, loginAs, logout, resetDemo } = useStore();
  const nav = useNavigate();
  const go = (f: (typeof FLOW)[number]) => {
    if (f.as === "logout") logout();
    else if (f.as && user?.id !== f.as) {
      const u = DEMO_USERS.find((d) => d.id === f.as)!;
      loginAs(u);
    }
    nav(f.to);
  };
  return (
    <aside className="hidden w-[440px] shrink-0 flex-col justify-center py-10 text-white lg:flex">
      <Logo onDark size={40} />
      <h1 className="mt-10 font-display text-[44px] font-bold leading-[1.08] tracking-tight">
        One app for
        <br />
        all schools.
      </h1>
      <p className="mt-4 max-w-[380px] text-[15px] leading-relaxed text-white/70">
        Students and parents find notes, uniforms and books for their own school, and resell what they've outgrown. Everything in the phone is clickable.
      </p>

      <div className="mt-8 rounded-[24px] border border-white/10 bg-white/[0.04] p-5">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-[15px] font-semibold">Demo walkthrough</h2>
          <span className="text-[12px] text-white/50">{user ? `Signed in as ${user.name.split(" ")[0]}` : "Signed out"}</span>
        </div>
        <ol className="space-y-0.5">
          {FLOW.map((f, i) => (
            <li key={i}>
              <button onClick={() => go(f)} className="group flex w-full items-center gap-3 rounded-xl px-2 py-1.5 text-left transition hover:bg-white/[0.07]">
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-white/10 text-[11px] font-bold text-sun group-hover:bg-sun group-hover:text-navy">{i + 1}</span>
                <span className="flex-1 text-[13.5px] text-white/90">{f.label}</span>
                <span className="text-[11px] text-white/40">{f.who}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>
      <button onClick={() => { resetDemo(); nav("/home"); }} className="mt-4 inline-flex w-fit items-center gap-2 text-[13px] text-white/50 hover:text-white">
        <RotateCcw size={14} /> Reset demo data
      </button>
    </aside>
  );
}

export function Shell({ children }: { children: ReactNode }) {
  const loc = useLocation();
  const main = useRef<HTMLDivElement>(null);
  useEffect(() => {
    main.current?.scrollTo({ top: 0 });
  }, [loc.pathname]);
  const p = loc.pathname;
  const isAdmin = p.startsWith("/admin");
  const showTabs = TAB_PATHS.includes(p);

  return (
    <div className="min-h-[100dvh] bg-navy-900 sm:bg-[radial-gradient(1200px_600px_at_20%_10%,#3a2d86_0%,transparent_60%),radial-gradient(900px_500px_at_90%_90%,#4a2fa8_0%,transparent_55%)] sm:bg-navy-900">
      <div className="mx-auto flex min-h-[100dvh] max-w-[1180px] items-center justify-center gap-16 sm:px-6 lg:justify-between">
        <PresenterPanel />
        <div className="relative h-[100dvh] w-full overflow-hidden bg-canvas sm:aspect-[390/844] sm:h-[min(844px,calc(100dvh-40px))] sm:w-auto sm:rounded-[56px] sm:border-[11px] sm:border-[#0d0a22] sm:shadow-phone">
          <div className="absolute left-1/2 top-2.5 z-[70] hidden h-[30px] w-[108px] -translate-x-1/2 rounded-full bg-[#0d0a22] sm:block" />
          <OverlayHost>
            <div className="flex h-full flex-col">
              <StatusBar />
              <main ref={main} className="relative flex-1 overflow-y-auto overflow-x-hidden no-scrollbar">
                {children}
              </main>
              {isAdmin ? <AdminNav /> : showTabs ? <BottomNav /> : null}
            </div>
          </OverlayHost>
        </div>
      </div>
    </div>
  );
}
