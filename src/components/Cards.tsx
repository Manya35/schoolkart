import { Link } from "react-router-dom";
import { FileText, Lock, Store, User as UserIcon } from "lucide-react";
import type { Note, Product } from "../data/types";
import { SCHOOLS } from "../data/seed";
import { cx, inr, pctOff, rupees } from "../lib/format";
import { NoteCover, ProductArt } from "./Art";
import { Stars, WishBtn } from "./ui";

export const schoolShort = (id: string | null) => (id ? SCHOOLS.find((s) => s.id === id)?.short ?? "" : "");
export const schoolName = (id: string | null) => (id ? SCHOOLS.find((s) => s.id === id)?.name ?? "" : "All schools");

export function ConditionTag({ c }: { c: Product["condition"] }) {
  const tone = c === "New" ? "bg-ok text-white" : c === "Like New" ? "bg-info text-white" : c === "Good" ? "bg-sun text-navy" : "bg-warn text-white";
  return <span className={cx("rounded-md px-1.5 py-0.5 text-[10px] font-bold", tone)}>{c}</span>;
}

export function ProductCard({ p, className }: { p: Product; className?: string }) {
  const off = pctOff(p.price, p.originalPrice);
  return (
    <Link to={`/buy/${p.id}`} className={cx("group block rounded-[20px] bg-white p-2 shadow-card transition hover:-translate-y-0.5 hover:shadow-lift", className)}>
      <div className="relative">
        <ProductArt art={p.art} tint={p.tint} images={p.images} className="aspect-square w-full" rounded="rounded-[14px]" />
        <div className="absolute left-2 top-2">
          <ConditionTag c={p.condition} />
        </div>
        <WishBtn k={`p:${p.id}`} className="absolute right-2 top-2" />
      </div>
      <div className="px-1 pb-1 pt-2.5">
        <div className="flex items-center gap-1 text-[10.5px] font-medium text-ink-soft">
          {p.sellerType === "Vendor" ? <Store size={11} /> : <UserIcon size={11} />}
          <span className="truncate">{p.schoolId ? schoolShort(p.schoolId) + " • " : ""}{p.sellerType === "Vendor" ? "Store" : "Student"}</span>
        </div>
        <h3 className="mt-0.5 line-clamp-2 min-h-[34px] text-[13px] font-semibold leading-[17px] text-ink">{p.title}</h3>
        <div className="mt-1.5 flex items-baseline gap-1.5">
          <span className="text-[15px] font-bold text-navy">{rupees(p.price)}</span>
          {off > 0 && <span className="text-[11px] text-ink-faint line-through">{rupees(p.originalPrice!)}</span>}
          {off > 0 && <span className="text-[11px] font-bold text-ok">{off}% off</span>}
        </div>
      </div>
    </Link>
  );
}

export function ProductRow({ p, right }: { p: Product; right?: React.ReactNode }) {
  return (
    <Link to={`/buy/${p.id}`} className="flex gap-3 rounded-[20px] bg-white p-2.5 shadow-card">
      <ProductArt art={p.art} tint={p.tint} images={p.images} className="h-20 w-20 shrink-0" rounded="rounded-[14px]" />
      <div className="min-w-0 flex-1 py-0.5">
        <h3 className="line-clamp-1 text-[14px] font-semibold text-ink">{p.title}</h3>
        <p className="mt-0.5 text-[12px] text-ink-soft">{p.sellerName}</p>
        <div className="mt-1.5 flex items-center gap-2">
          <span className="text-[14px] font-bold text-navy">{rupees(p.price)}</span>
          <ConditionTag c={p.condition} />
        </div>
      </div>
      {right}
    </Link>
  );
}

export function NoteCard({ n, owned, className }: { n: Note; owned?: boolean; className?: string }) {
  return (
    <Link to={`/learn/${n.id}`} className={cx("group block rounded-[20px] bg-white p-2 shadow-card transition hover:-translate-y-0.5 hover:shadow-lift", className)}>
      <div className="relative">
        <NoteCover color={n.color} subject={n.subject} cls={n.cls} className="aspect-[4/5] w-full" />
        <WishBtn k={`n:${n.id}`} className="absolute right-2 top-2" />
        {owned && <span className="absolute bottom-2 left-[18%] rounded-md bg-ok px-1.5 py-0.5 text-[10px] font-bold text-white">In library</span>}
      </div>
      <div className="px-1 pb-1 pt-2.5">
        <h3 className="line-clamp-2 min-h-[34px] text-[13px] font-semibold leading-[17px] text-ink">{n.title}</h3>
        <div className="mt-1 flex items-center justify-between">
          <Stars rating={n.rating} />
          <span className="text-[11px] text-ink-soft">{n.pages} pages</span>
        </div>
        <div className="mt-1.5 flex items-center justify-between">
          <span className={cx("text-[15px] font-bold", n.price === 0 ? "text-ok" : "text-navy")}>{inr(n.price)}</span>
          <span className="text-[10.5px] font-medium text-ink-soft">{schoolShort(n.schoolId)}</span>
        </div>
      </div>
    </Link>
  );
}

export function NoteRow({ n, owned }: { n: Note; owned?: boolean }) {
  return (
    <Link to={`/learn/${n.id}`} className="flex gap-3 rounded-[20px] bg-white p-2.5 shadow-card">
      <NoteCover color={n.color} subject={n.subject} cls={n.cls} className="h-[92px] w-[74px] shrink-0" small />
      <div className="min-w-0 flex-1 py-0.5">
        <h3 className="line-clamp-2 text-[14px] font-semibold leading-snug text-ink">{n.title}</h3>
        <p className="mt-1 text-[12px] text-ink-soft">
          Class {n.cls} • {n.subject}
        </p>
        <div className="mt-1.5 flex items-center gap-3 text-[11px] text-ink-soft">
          <Stars rating={n.rating} count={n.reviews} />
          <span className="inline-flex items-center gap-1">
            <FileText size={11} /> {n.sizeMb} MB
          </span>
        </div>
      </div>
      <div className="flex flex-col items-end justify-between py-0.5">
        <WishBtn k={`n:${n.id}`} className="bg-canvas shadow-none" />
        {owned ? (
          <span className="rounded-lg bg-ok-50 px-2 py-1 text-[11px] font-bold text-ok">Owned</span>
        ) : (
          <span className={cx("text-[15px] font-bold", n.price === 0 ? "text-ok" : "text-navy")}>{inr(n.price)}</span>
        )}
      </div>
    </Link>
  );
}

export function LockedPage({ n, i }: { n: Note; i: number }) {
  return (
    <div className="relative aspect-[3/4] w-full overflow-hidden rounded-lg border border-line bg-white">
      <div className="absolute inset-0 p-3 blur-[3px]">
        <div className="h-2 w-2/3 rounded bg-navy/60" />
        {Array.from({ length: 10 }).map((_, k) => (
          <div key={k} className="mt-2 h-1.5 rounded bg-ink/15" style={{ width: `${60 + ((k * 37 + i * 11) % 40)}%` }} />
        ))}
      </div>
      <div className="absolute inset-0 grid place-items-center bg-white/40">
        <div className="grid h-9 w-9 place-items-center rounded-full bg-navy text-white">
          <Lock size={15} />
        </div>
      </div>
    </div>
  );
}
