import { createContext, useCallback, useContext, useEffect, useRef, useState, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { AlertCircle, Check, ChevronLeft, Heart, Info, Star, X } from "lucide-react";
import { cx } from "../lib/format";
import { useStore } from "../store/store";

/* ---------- Overlay (sheets & toasts render inside the phone frame) ---------- */

const OverlayCtx = createContext<{ el: HTMLElement | null; toast: (msg: string, tone?: "ok" | "info" | "bad") => void }>({ el: null, toast: () => {} });

interface ToastMsg {
  id: number;
  msg: string;
  tone: "ok" | "info" | "bad";
}

export function OverlayHost({ children }: { children: ReactNode }) {
  const [el, setEl] = useState<HTMLElement | null>(null);
  const [toasts, setToasts] = useState<ToastMsg[]>([]);
  const toast = useCallback((msg: string, tone: "ok" | "info" | "bad" = "ok") => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t.slice(-1), { id, msg, tone }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 2600);
  }, []);
  return (
    <OverlayCtx.Provider value={{ el, toast }}>
      {children}
      <div ref={setEl} className="pointer-events-none absolute inset-0 z-50" />
      <div className="pointer-events-none absolute inset-x-0 top-12 z-[60] flex flex-col items-center gap-2 px-4" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className="animate-toast-in pointer-events-auto flex max-w-full items-center gap-2.5 rounded-2xl bg-navy px-4 py-3 text-[13px] font-medium text-white shadow-lift">
            <span className={cx("grid h-5 w-5 shrink-0 place-items-center rounded-full", t.tone === "ok" && "bg-ok", t.tone === "info" && "bg-brand-400", t.tone === "bad" && "bg-bad")}>
              {t.tone === "bad" ? <AlertCircle size={12} /> : t.tone === "info" ? <Info size={12} /> : <Check size={12} strokeWidth={3} />}
            </span>
            {t.msg}
          </div>
        ))}
      </div>
    </OverlayCtx.Provider>
  );
}

export const useToast = () => useContext(OverlayCtx).toast;

export function Sheet({ open, onClose, title, children, footer }: { open: boolean; onClose: () => void; title?: string; children: ReactNode; footer?: ReactNode }) {
  const { el } = useContext(OverlayCtx);
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open, onClose]);
  if (!open || !el) return null;
  return createPortal(
    <div className="pointer-events-auto absolute inset-0 flex flex-col justify-end">
      <div className="animate-fade-in absolute inset-0 bg-navy-900/45 backdrop-blur-[2px]" onClick={onClose} />
      <div role="dialog" aria-modal="true" aria-label={title} className="animate-sheet-up relative flex max-h-[86%] flex-col rounded-t-[28px] bg-white">
        <div className="mx-auto mt-2.5 h-1.5 w-10 rounded-full bg-line" />
        {title && (
          <div className="flex items-center justify-between px-5 pb-2 pt-3">
            <h3 className="font-display text-[17px] font-semibold text-navy">{title}</h3>
            <button onClick={onClose} aria-label="Close" className="grid h-9 w-9 place-items-center rounded-full bg-canvas text-ink-soft hover:bg-line">
              <X size={18} />
            </button>
          </div>
        )}
        <div className="flex-1 overflow-y-auto px-5 pb-5 no-scrollbar">{children}</div>
        {footer && <div className="border-t border-line px-5 pb-6 pt-3">{footer}</div>}
      </div>
    </div>,
    el,
  );
}

/* ---------- Buttons ---------- */

type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "ghost" | "dark" | "sun" | "danger"; size?: "sm" | "md" | "lg"; block?: boolean; icon?: ReactNode };

export function Button({ variant = "primary", size = "md", block, icon, className, children, ...rest }: BtnProps) {
  return (
    <button
      {...rest}
      className={cx(
        "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-2xl font-semibold transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45 disabled:active:scale-100",
        size === "sm" && "h-9 px-3.5 text-[13px] rounded-xl",
        size === "md" && "h-11 px-4 text-[14px]",
        size === "lg" && "h-[52px] px-5 text-[15px]",
        variant === "primary" && "bg-brand text-white shadow-[0_8px_20px_-8px_rgba(96,55,199,.7)] hover:bg-brand-600",
        variant === "secondary" && "bg-lav text-brand-700 hover:bg-brand-200",
        variant === "ghost" && "border border-line bg-white text-ink hover:bg-canvas",
        variant === "dark" && "bg-navy text-white hover:bg-navy-600",
        variant === "sun" && "bg-sun text-navy hover:bg-sun-600",
        variant === "danger" && "bg-bad-50 text-bad hover:bg-bad/15",
        block && "w-full",
        className,
      )}
    >
      {icon}
      {children}
    </button>
  );
}

export function IconBtn({ children, label, onClick, className, badge }: { children: ReactNode; label: string; onClick?: () => void; className?: string; badge?: number }) {
  return (
    <button onClick={onClick} aria-label={label} className={cx("relative grid h-10 w-10 place-items-center rounded-full transition active:scale-95", className ?? "bg-white text-navy shadow-card hover:bg-canvas")}>
      {children}
      {!!badge && (
        <span className="absolute -right-0.5 -top-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full border-2 border-white bg-sun px-1 text-[10px] font-bold text-navy">{badge}</span>
      )}
    </button>
  );
}

/* ---------- Top bar ---------- */

export function TopBar({ title, subtitle, right, back = true, transparent, onBack }: { title?: string; subtitle?: string; right?: ReactNode; back?: boolean; transparent?: boolean; onBack?: () => void }) {
  const nav = useNavigate();
  return (
    <header className={cx("sticky top-0 z-20 flex h-14 items-center gap-2 px-4", transparent ? "bg-transparent" : "border-b border-line/70 bg-canvas/90 backdrop-blur-md")}>
      {back && (
        <IconBtn label="Go back" onClick={onBack ?? (() => (window.history.length > 1 ? nav(-1) : nav("/home")))} className="bg-white text-navy shadow-card">
          <ChevronLeft size={20} />
        </IconBtn>
      )}
      <div className="min-w-0 flex-1">
        {title && <h1 className="truncate font-display text-[17px] font-semibold text-navy">{title}</h1>}
        {subtitle && <p className="truncate text-[12px] text-ink-soft">{subtitle}</p>}
      </div>
      {right}
    </header>
  );
}

/* ---------- Small pieces ---------- */

export function Chip({ active, children, onClick, className }: { active?: boolean; children: ReactNode; onClick?: () => void; className?: string }) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      className={cx(
        "h-9 shrink-0 whitespace-nowrap rounded-full border px-3.5 text-[13px] font-medium transition",
        active ? "border-navy bg-navy text-white" : "border-line bg-white text-ink hover:border-brand-200",
        className,
      )}
    >
      {children}
    </button>
  );
}

const STATUS_TONE: Record<string, string> = {
  Approved: "bg-ok-50 text-ok",
  Delivered: "bg-ok-50 text-ok",
  Paid: "bg-ok-50 text-ok",
  Active: "bg-ok-50 text-ok",
  Resolved: "bg-ok-50 text-ok",
  "Pending Review": "bg-sun-50 text-[#A8730A]",
  "Payment Pending": "bg-sun-50 text-[#A8730A]",
  "Verification pending": "bg-sun-50 text-[#A8730A]",
  "Cash on delivery": "bg-sun-50 text-[#A8730A]",
  Open: "bg-sun-50 text-[#A8730A]",
  "In progress": "bg-info-50 text-info",
  Confirmed: "bg-info-50 text-info",
  Processing: "bg-info-50 text-info",
  Shipped: "bg-lav text-brand-700",
  Placed: "bg-lav text-brand-700",
  Draft: "bg-canvas text-ink-soft border border-line",
  Inactive: "bg-canvas text-ink-soft border border-line",
  Sold: "bg-navy text-white",
  Rejected: "bg-bad-50 text-bad",
  Cancelled: "bg-bad-50 text-bad",
  Suspended: "bg-bad-50 text-bad",
  Refunded: "bg-warn-50 text-[#B4621C]",
};

export function StatusBadge({ status, className }: { status: string; className?: string }) {
  return <span className={cx("inline-flex h-6 items-center rounded-full px-2.5 text-[11px] font-semibold", STATUS_TONE[status] ?? "bg-canvas text-ink-soft", className)}>{status}</span>;
}

export function Stars({ rating, count, size = 12 }: { rating: number; count?: number; size?: number }) {
  if (!rating) return <span className="text-[11px] text-ink-faint">No ratings yet</span>;
  return (
    <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-ink">
      <Star size={size} className="fill-sun text-sun" />
      {rating.toFixed(1)}
      {count !== undefined && <span className="font-normal text-ink-soft">({count})</span>}
    </span>
  );
}

export function SectionHead({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  return (
    <div className="mb-3 flex items-end justify-between px-5">
      <h2 className="font-display text-[17px] font-semibold text-navy">{title}</h2>
      {action && (
        <button onClick={onAction} className="text-[13px] font-semibold text-brand hover:underline">
          {action}
        </button>
      )}
    </div>
  );
}

export function EmptyState({ icon, title, body, action }: { icon: ReactNode; title: string; body: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center px-8 py-14 text-center">
      <div className="mb-4 grid h-20 w-20 place-items-center rounded-[28px] bg-lav text-brand">{icon}</div>
      <h3 className="font-display text-[17px] font-semibold text-navy">{title}</h3>
      <p className="mt-1.5 max-w-[260px] text-[13px] leading-relaxed text-ink-soft">{body}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Field({ label, error, hint, children }: { label: string; error?: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[13px] font-medium text-ink">{label}</span>
      {children}
      {error ? <span className="mt-1 block text-[12px] text-bad">{error}</span> : hint ? <span className="mt-1 block text-[12px] text-ink-soft">{hint}</span> : null}
    </label>
  );
}

export function Input({ invalid, className, ...rest }: InputHTMLAttributes<HTMLInputElement> & { invalid?: boolean }) {
  return (
    <input
      {...rest}
      className={cx(
        "h-12 w-full rounded-2xl border bg-white px-4 text-[14px] text-ink outline-none transition placeholder:text-ink-faint focus:border-brand focus:ring-4 focus:ring-brand/10",
        invalid ? "border-bad" : "border-line",
        className,
      )}
    />
  );
}

export function TextArea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      className={cx(
        "w-full rounded-2xl border border-line bg-white px-4 py-3 text-[14px] text-ink outline-none transition placeholder:text-ink-faint focus:border-brand focus:ring-4 focus:ring-brand/10",
        props.className,
      )}
    />
  );
}

export function WishBtn({ k, className, size = 16 }: { k: string; className?: string; size?: number }) {
  const { inWishlist, toggleWishlist, user } = useStore();
  const toast = useToast();
  const nav = useNavigate();
  const on = inWishlist(k);
  const [pop, setPop] = useState(false);
  return (
    <button
      aria-label={on ? "Remove from wishlist" : "Save to wishlist"}
      aria-pressed={on}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!user) {
          toast("Sign in to save items", "info");
          nav("/login");
          return;
        }
        const added = toggleWishlist(k);
        setPop(true);
        setTimeout(() => setPop(false), 360);
        toast(added ? "Saved to wishlist" : "Removed from wishlist", added ? "ok" : "info");
      }}
      className={cx("grid h-8 w-8 place-items-center rounded-full bg-white/95 shadow-card", className)}
    >
      <Heart size={size} className={cx(pop && "animate-pop", on ? "fill-bad text-bad" : "text-navy")} />
    </button>
  );
}

export function Segmented<T extends string>({ value, options, onChange }: { value: T; options: { v: T; label: string; count?: number }[]; onChange: (v: T) => void }) {
  return (
    <div className="flex gap-1 rounded-2xl bg-white p-1 shadow-card">
      {options.map((o) => (
        <button
          key={o.v}
          onClick={() => onChange(o.v)}
          aria-pressed={value === o.v}
          className={cx("flex h-9 flex-1 items-center justify-center gap-1.5 rounded-xl text-[13px] font-semibold transition", value === o.v ? "bg-navy text-white" : "text-ink-soft hover:text-navy")}
        >
          {o.label}
          {o.count !== undefined && <span className={cx("rounded-full px-1.5 text-[10px]", value === o.v ? "bg-white/20" : "bg-canvas")}>{o.count}</span>}
        </button>
      ))}
    </div>
  );
}

export function Stepper({ steps, current }: { steps: string[]; current: number }) {
  return (
    <div className="flex items-center gap-1.5 px-5 py-3">
      {steps.map((s, i) => (
        <div key={s} className="flex flex-1 flex-col gap-1.5">
          <div className={cx("h-1.5 rounded-full transition-colors", i <= current ? "bg-brand" : "bg-line")} />
          <span className={cx("truncate text-[10.5px] font-medium", i === current ? "text-navy" : "text-ink-faint")}>{s}</span>
        </div>
      ))}
    </div>
  );
}

export function useScrollTop(dep: unknown) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.scrollTo({ top: 0 });
  }, [dep]);
  return ref;
}

export function Qty({ value, onChange, min = 1, max = 99 }: { value: number; onChange: (n: number) => void; min?: number; max?: number }) {
  return (
    <div className="inline-flex h-9 items-center rounded-xl border border-line bg-white">
      <button aria-label="Decrease quantity" disabled={value <= min} onClick={() => onChange(value - 1)} className="h-full w-9 text-[18px] font-medium text-navy disabled:text-ink-faint">
        −
      </button>
      <span className="w-6 text-center text-[14px] font-semibold tabular-nums">{value}</span>
      <button aria-label="Increase quantity" disabled={value >= max} onClick={() => onChange(value + 1)} className="h-full w-9 text-[18px] font-medium text-navy disabled:text-ink-faint">
        +
      </button>
    </div>
  );
}
