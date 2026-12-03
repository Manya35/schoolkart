import { useMemo, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { BookMarked, ChevronLeft, ChevronRight, CreditCard, Download, FileText, Flag, Landmark, LayoutGrid, Library as LibIcon, List, Loader2, Lock, Search, ShieldAlert, SlidersHorizontal, Smartphone, Upload } from "lucide-react";
import { useStore } from "../store/store";
import { CLASSES, SCHOOLS, SUBJECTS } from "../data/seed";
import { Avatar, NoteCover } from "../components/Art";
import { Button, Chip, EmptyState, Sheet, Stars, TopBar, WishBtn, useToast, SectionHead, IconBtn } from "../components/ui";
import { LockedPage, NoteCard, NoteRow, schoolName } from "../components/Cards";
import { cx, inr, rupees } from "../lib/format";
import type { Note } from "../data/types";

type Sort = "popular" | "rating" | "price" | "new";

export function Learn() {
  const nav = useNavigate();
  const [params] = useSearchParams();
  const { notes, schoolId, user, library } = useStore();
  const [q, setQ] = useState("");
  const [cls, setCls] = useState<string>(params.get("cls") ?? "All");
  const [subject, setSubject] = useState<string>(params.get("subject") ?? "All");
  const [school, setSchool] = useState<string>(params.get("school") ?? "All");
  const [price, setPrice] = useState<"All" | "Free" | "Paid">("All");
  const [minRating, setMinRating] = useState(0);
  const [sort, setSort] = useState<Sort>("popular");
  const [view, setView] = useState<"list" | "grid">("grid");
  const [sheet, setSheet] = useState(false);
  const [page, setPage] = useState(1);

  const list = useMemo(() => {
    const r = notes.filter(
      (n) =>
        n.status === "Approved" &&
        (cls === "All" || n.cls === cls) &&
        (subject === "All" || n.subject === subject) &&
        (school === "All" || n.schoolId === school) &&
        (price === "All" || (price === "Free" ? n.price === 0 : n.price > 0)) &&
        n.rating >= minRating &&
        (!q.trim() || `${n.title} ${n.subject}`.toLowerCase().includes(q.trim().toLowerCase())),
    );
    const s = [...r];
    if (sort === "popular") s.sort((a, b) => b.sold - a.sold);
    if (sort === "rating") s.sort((a, b) => b.rating - a.rating);
    if (sort === "price") s.sort((a, b) => a.price - b.price);
    if (sort === "new") s.reverse();
    return s;
  }, [notes, cls, subject, school, price, minRating, q, sort]);

  const activeFilters = (school !== "All" ? 1 : 0) + (price !== "All" ? 1 : 0) + (minRating ? 1 : 0) + (sort !== "popular" ? 1 : 0);
  const shown = list.slice(0, page * 6);

  return (
    <div className="pb-6">
      <header className="px-5 pb-2 pt-3">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="font-display text-[26px] font-bold text-navy">Learn</h1>
            <p className="text-[13px] text-ink-soft">Notes written by students, checked by moderators</p>
          </div>
          <IconBtn label="Upload notes" onClick={() => nav("/sell/notes")}>
            <Upload size={18} />
          </IconBtn>
        </div>
        {user && library.length > 0 && (
          <Link to="/library" className="mt-4 flex items-center gap-3 rounded-[20px] bg-navy p-3 pr-4 text-white">
            <span className="grid h-10 w-10 place-items-center rounded-2xl bg-white/10 text-sun">
              <LibIcon size={19} />
            </span>
            <span className="flex-1">
              <span className="block text-[14px] font-semibold">My Library</span>
              <span className="block text-[12px] text-white/60">{library.length} notes ready to read</span>
            </span>
            <ChevronRight size={18} className="text-white/60" />
          </Link>
        )}
      </header>

      <div className="sticky top-0 z-10 space-y-2.5 bg-canvas/95 pb-3 pt-2 backdrop-blur">
        <div className="flex gap-2 px-5">
          <div className="relative flex-1">
            <Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-soft" />
            <input
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setPage(1);
              }}
              placeholder="Search notes"
              aria-label="Search notes"
              className="h-11 w-full rounded-2xl border border-line bg-white pl-10 pr-3 text-[14px] outline-none focus:border-brand focus:ring-4 focus:ring-brand/10"
            />
          </div>
          <button onClick={() => setSheet(true)} aria-label="Filters and sort" className="relative grid h-11 w-11 place-items-center rounded-2xl bg-navy text-white">
            <SlidersHorizontal size={18} />
            {activeFilters > 0 && <span className="absolute -right-1 -top-1 grid h-5 w-5 place-items-center rounded-full border-2 border-canvas bg-sun text-[10px] font-bold text-navy">{activeFilters}</span>}
          </button>
        </div>
        <div className="no-scrollbar flex gap-2 overflow-x-auto px-5">
          {["All", ...CLASSES].map((c) => (
            <Chip key={c} active={cls === c} onClick={() => { setCls(c); setPage(1); }}>
              {c === "All" ? "All classes" : `Class ${c}`}
            </Chip>
          ))}
        </div>
        <div className="no-scrollbar flex gap-2 overflow-x-auto px-5">
          {["All", ...SUBJECTS].map((s) => (
            <button
              key={s}
              onClick={() => { setSubject(s); setPage(1); }}
              aria-pressed={subject === s}
              className={cx("h-8 shrink-0 rounded-xl px-3 text-[12.5px] font-medium", subject === s ? "bg-lav text-brand-700" : "text-ink-soft hover:text-navy")}
            >
              {s === "All" ? "All subjects" : s}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between px-5 pb-3 pt-1">
        <p className="text-[13px] text-ink-soft">
          <span className="font-semibold text-ink">{list.length}</span> notes {school !== "All" && <>from {SCHOOLS.find((s) => s.id === school)?.short}</>}
        </p>
        <div className="flex rounded-xl bg-white p-0.5 shadow-card">
          <button aria-label="Grid view" onClick={() => setView("grid")} className={cx("grid h-8 w-8 place-items-center rounded-lg", view === "grid" ? "bg-lav text-brand" : "text-ink-faint")}>
            <LayoutGrid size={16} />
          </button>
          <button aria-label="List view" onClick={() => setView("list")} className={cx("grid h-8 w-8 place-items-center rounded-lg", view === "list" ? "bg-lav text-brand" : "text-ink-faint")}>
            <List size={16} />
          </button>
        </div>
      </div>

      {list.length === 0 ? (
        <EmptyState
          icon={<BookMarked size={30} />}
          title="No notes match these filters"
          body="Try another class or subject, or clear the filters to see everything."
          action={
            <Button variant="secondary" onClick={() => { setCls("All"); setSubject("All"); setSchool("All"); setPrice("All"); setMinRating(0); setQ(""); }}>
              Clear filters
            </Button>
          }
        />
      ) : view === "grid" ? (
        <div className="grid grid-cols-2 gap-3 px-5">
          {shown.map((n) => (
            <NoteCard key={n.id} n={n} owned={library.includes(n.id)} />
          ))}
        </div>
      ) : (
        <div className="space-y-2.5 px-5">
          {shown.map((n) => (
            <NoteRow key={n.id} n={n} owned={library.includes(n.id)} />
          ))}
        </div>
      )}
      {shown.length < list.length && (
        <div className="px-5 pt-4">
          <Button block variant="ghost" onClick={() => setPage(page + 1)}>
            Show more notes ({list.length - shown.length} left)
          </Button>
        </div>
      )}

      <Sheet
        open={sheet}
        onClose={() => setSheet(false)}
        title="Filter & sort"
        footer={
          <div className="flex gap-2">
            <Button variant="ghost" className="flex-1" onClick={() => { setSchool("All"); setPrice("All"); setMinRating(0); setSort("popular"); }}>
              Reset
            </Button>
            <Button className="flex-[2]" onClick={() => setSheet(false)}>
              Show {list.length} notes
            </Button>
          </div>
        }
      >
        <FilterGroup label="Sort by">
          {([["popular", "Most bought"], ["rating", "Top rated"], ["price", "Price: low to high"], ["new", "Newest"]] as const).map(([v, l]) => (
            <Chip key={v} active={sort === v} onClick={() => setSort(v)}>{l}</Chip>
          ))}
        </FilterGroup>
        <FilterGroup label="School">
          <Chip active={school === "All"} onClick={() => setSchool("All")}>All schools</Chip>
          {schoolId && <Chip active={school === schoolId} onClick={() => setSchool(schoolId)}>My school</Chip>}
          {SCHOOLS.filter((s) => s.id !== schoolId).map((s) => (
            <Chip key={s.id} active={school === s.id} onClick={() => setSchool(s.id)}>{s.short}</Chip>
          ))}
        </FilterGroup>
        <FilterGroup label="Price">
          {(["All", "Free", "Paid"] as const).map((p) => (
            <Chip key={p} active={price === p} onClick={() => setPrice(p)}>{p === "All" ? "Free & paid" : p}</Chip>
          ))}
        </FilterGroup>
        <FilterGroup label="Rating">
          {[0, 4, 4.5].map((r) => (
            <Chip key={r} active={minRating === r} onClick={() => setMinRating(r)}>{r ? `${r}★ and up` : "Any rating"}</Chip>
          ))}
        </FilterGroup>
        <FilterGroup label="File type">
          <Chip active>PDF</Chip>
        </FilterGroup>
      </Sheet>
    </div>
  );
}

export function FilterGroup({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="border-b border-line py-4 last:border-0">
      <p className="mb-2.5 text-[13px] font-semibold text-navy">{label}</p>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

function PaperPage({ n, i }: { n: Note; i: number }) {
  const ch = n.chapters[i % n.chapters.length];
  return (
    <div className="ruled-paper relative aspect-[3/4] w-full overflow-hidden rounded-lg border border-line bg-white px-3 pl-[42px] pt-3 text-[8.5px] leading-[22px] text-[#2b3a67]">
      <p className="font-display text-[10px] font-semibold leading-[22px]" style={{ color: n.color }}>
        {i + 1}. {ch}
      </p>
      <p>Key idea — read the definition twice.</p>
      <p>Formula box ↓ learn with units</p>
      <p className="ml-2">• Solved example from 2024 boards</p>
      <p className="ml-2">• Common mistake: sign errors</p>
      <p>Practice: Q1, Q4, Q7 (sample paper)</p>
      <span className="absolute bottom-1.5 right-2 text-[8px] text-ink-faint">p. {i + 1}</span>
    </div>
  );
}

export function PaySheet({ open, onClose, amount, title, onPaid }: { open: boolean; onClose: () => void; amount: number; title: string; onPaid: (method: string) => void }) {
  const [method, setMethod] = useState("UPI");
  const [busy, setBusy] = useState(false);
  const methods = [
    { k: "UPI", l: "UPI", d: "GPay, PhonePe, Paytm", Icon: Smartphone },
    { k: "Card", l: "Debit or credit card", d: "Visa, Mastercard, RuPay", Icon: CreditCard },
    { k: "Net banking", l: "Net banking", d: "All major banks", Icon: Landmark },
  ];
  return (
    <Sheet
      open={open}
      onClose={() => !busy && onClose()}
      title="Pay securely"
      footer={
        <Button
          block
          size="lg"
          disabled={busy}
          onClick={() => {
            setBusy(true);
            setTimeout(() => {
              setBusy(false);
              onPaid(method);
            }, 1300);
          }}
        >
          {busy && <Loader2 size={18} className="animate-spin" />}
          {busy ? "Confirming payment" : `Pay ${rupees(amount)}`}
        </Button>
      }
    >
      <div className="mb-4 flex items-center justify-between rounded-2xl bg-canvas p-3.5">
        <span className="text-[13.5px] text-ink">{title}</span>
        <span className="font-display text-[17px] font-bold text-navy">{rupees(amount)}</span>
      </div>
      <div className="space-y-2">
        {methods.map(({ k, l, d, Icon }) => (
          <button key={k} onClick={() => setMethod(k)} aria-pressed={method === k} className={cx("flex w-full items-center gap-3 rounded-2xl border-2 p-3 text-left", method === k ? "border-brand bg-brand-50" : "border-line")}>
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-white text-brand shadow-card">
              <Icon size={18} />
            </span>
            <span className="flex-1">
              <span className="block text-[14px] font-semibold text-ink">{l}</span>
              <span className="block text-[12px] text-ink-soft">{d}</span>
            </span>
            <span className={cx("h-5 w-5 rounded-full border-2", method === k ? "border-[6px] border-brand" : "border-line")} />
          </button>
        ))}
      </div>
      <p className="mt-4 rounded-xl bg-sun-50 px-3 py-2.5 text-[12px] leading-relaxed text-[#8A5D06]">
        Prototype payment: no money is charged. In the live app this opens the payment provider's secure checkout, and SchoolKart never stores card or UPI details.
      </p>
    </Sheet>
  );
}

export function NoteDetail() {
  const { id } = useParams();
  const nav = useNavigate();
  const toast = useToast();
  const { notes, library, user, buyNoteNow, addToCart, cart } = useStore();
  const n = notes.find((x) => x.id === id);
  const [pay, setPay] = useState(false);
  const [report, setReport] = useState(false);
  const [showAll, setShowAll] = useState(false);
  if (!n) return <NotFound what="notes" />;
  const owned = library.includes(n.id);
  const inCart = cart.some((c) => c.kind === "note" && c.refId === n.id);
  const similar = notes.filter((x) => x.id !== n.id && x.status === "Approved" && (x.subject === n.subject || x.cls === n.cls)).slice(0, 4);
  const s = SCHOOLS.find((x) => x.id === n.schoolId);

  const requireUser = () => {
    if (!user) {
      toast("Sign in to get these notes", "info");
      nav("/login", { state: { from: `/learn/${n.id}` } });
      return false;
    }
    return true;
  };

  const getFree = () => {
    if (!requireUser()) return;
    buyNoteNow(n.id, "Free");
    toast("Added to your library");
  };

  return (
    <div className="pb-4">
      <div className="relative bg-lav pb-8">
        <TopBar transparent right={<WishBtn k={`n:${n.id}`} className="h-10 w-10" size={18} />} />
        <div className="flex justify-center pt-1">
          <NoteCover color={n.color} subject={n.subject} cls={n.cls} className="h-[210px] w-[164px] shadow-lift" />
        </div>
      </div>
      <div className="relative -mt-5 rounded-t-[28px] bg-canvas px-5 pt-5">
        <div className="flex flex-wrap gap-1.5">
          <span className="rounded-lg bg-white px-2 py-1 text-[11.5px] font-semibold text-navy shadow-card">Class {n.cls}</span>
          <span className="rounded-lg bg-white px-2 py-1 text-[11.5px] font-semibold text-navy shadow-card">{n.subject}</span>
          <span className="rounded-lg bg-white px-2 py-1 text-[11.5px] font-semibold text-navy shadow-card">{n.board}</span>
        </div>
        <h1 className="mt-3 font-display text-[22px] font-bold leading-tight text-navy">{n.title}</h1>
        <Link to={`/schools/${n.schoolId}`} className="mt-1 block text-[13px] font-medium text-brand">
          {s?.name}
        </Link>
        <div className="mt-3 grid grid-cols-4 divide-x divide-line rounded-2xl bg-white py-3 text-center shadow-card">
          <div>
            <Stars rating={n.rating} />
            <p className="mt-0.5 text-[11px] text-ink-soft">{n.reviews} reviews</p>
          </div>
          <div>
            <p className="text-[13px] font-semibold text-ink">{n.pages}</p>
            <p className="text-[11px] text-ink-soft">pages</p>
          </div>
          <div>
            <p className="text-[13px] font-semibold text-ink">{n.sizeMb} MB</p>
            <p className="text-[11px] text-ink-soft">PDF</p>
          </div>
          <div>
            <p className="text-[13px] font-semibold text-ink">{n.sold >= 1000 ? `${(n.sold / 1000).toFixed(1)}k` : n.sold}</p>
            <p className="text-[11px] text-ink-soft">bought</p>
          </div>
        </div>
        <p className="mt-4 text-[14px] leading-relaxed text-ink">{n.description}</p>
      </div>

      <section className="pt-6">
        <SectionHead title="Preview" action={owned ? "Open in library" : undefined} onAction={() => nav(`/library/${n.id}`)} />
        <div className="no-scrollbar flex gap-2.5 overflow-x-auto px-5 pb-1">
          {[0, 1].map((i) => (
            <div key={i} className="w-[120px] shrink-0">
              <PaperPage n={n} i={i} />
            </div>
          ))}
          {[2, 3, 4].map((i) => (
            <div key={i} className="w-[120px] shrink-0">
              {owned ? <PaperPage n={n} i={i} /> : <LockedPage n={n} i={i} />}
            </div>
          ))}
        </div>
        {!owned && (
          <p className="mt-2 flex items-center gap-1.5 px-5 text-[12px] text-ink-soft">
            <Lock size={12} /> First 2 of {n.pages} pages are free to preview
          </p>
        )}
      </section>

      <section className="px-5 pt-6">
        <h2 className="mb-2 font-display text-[17px] font-semibold text-navy">What's inside</h2>
        <ol className="rounded-[20px] bg-white px-4 py-1 shadow-card">
          {(showAll ? n.chapters : n.chapters.slice(0, 5)).map((c, i) => (
            <li key={c} className="flex items-center gap-3 border-b border-line py-2.5 last:border-0">
              <span className="w-5 text-[12px] font-semibold text-ink-faint">{i + 1}</span>
              <span className="flex-1 text-[13.5px] text-ink">{c}</span>
              {!owned && i > 1 && <Lock size={13} className="text-ink-faint" />}
            </li>
          ))}
        </ol>
        {n.chapters.length > 5 && (
          <button onClick={() => setShowAll(!showAll)} className="mt-2 text-[13px] font-semibold text-brand">
            {showAll ? "Show fewer chapters" : `Show all ${n.chapters.length} chapters`}
          </button>
        )}
      </section>

      <section className="px-5 pt-6">
        <div className="flex items-center gap-3 rounded-[20px] bg-white p-3.5 shadow-card">
          <Avatar name={n.uploader} size={44} color="#29205B" />
          <div className="flex-1">
            <p className="text-[14px] font-semibold text-ink">{n.uploader}</p>
            <p className="text-[12px] text-ink-soft">Student at {s?.short} • Verified uploader</p>
          </div>
          <button onClick={() => setReport(true)} className="inline-flex items-center gap-1 rounded-xl px-2 py-1.5 text-[12px] font-medium text-ink-soft hover:bg-canvas">
            <Flag size={13} /> Report
          </button>
        </div>
      </section>

      {similar.length > 0 && (
        <section className="pt-6">
          <SectionHead title="Similar notes" />
          <div className="no-scrollbar flex gap-3 overflow-x-auto px-5 pb-2">
            {similar.map((x) => (
              <NoteCard key={x.id} n={x} owned={library.includes(x.id)} className="w-[148px] shrink-0" />
            ))}
          </div>
        </section>
      )}

      <div className="sticky bottom-0 z-10 mt-4 flex items-center gap-3 border-t border-line bg-white/95 px-5 pb-6 pt-3 backdrop-blur">
        {owned ? (
          <Button block size="lg" icon={<BookMarked size={18} />} onClick={() => nav(`/library/${n.id}`)}>
            Read in My Library
          </Button>
        ) : n.price === 0 ? (
          <Button block size="lg" onClick={getFree}>
            Get for free
          </Button>
        ) : (
          <>
            <div className="min-w-[64px]">
              <p className="text-[11px] text-ink-soft">Price</p>
              <p className="font-display text-[20px] font-bold text-navy">{inr(n.price)}</p>
            </div>
            <Button
              variant="secondary"
              className="flex-1"
              size="lg"
              disabled={inCart}
              onClick={() => {
                if (!requireUser()) return;
                addToCart({ kind: "note", refId: n.id, qty: 1 });
                toast("Added to cart");
              }}
            >
              {inCart ? "In cart" : "Add to cart"}
            </Button>
            <Button className="flex-1" size="lg" onClick={() => requireUser() && setPay(true)}>
              Buy now
            </Button>
          </>
        )}
      </div>

      <PaySheet
        open={pay}
        onClose={() => setPay(false)}
        amount={n.price}
        title={n.title}
        onPaid={(m) => {
          buyNoteNow(n.id, m);
          setPay(false);
          toast("Payment successful. Notes added to your library");
        }}
      />
      <ReportSheet open={report} onClose={() => setReport(false)} what="notes" />
    </div>
  );
}

export function ReportSheet({ open, onClose, what }: { open: boolean; onClose: () => void; what: string }) {
  const [reason, setReason] = useState<string | null>(null);
  const toast = useToast();
  const reasons = what === "notes" ? ["Copied from a textbook or another seller", "Wrong class or subject", "Poor quality or incomplete", "Inappropriate content"] : ["Looks like a scam", "Prohibited item", "Wrong photos or description", "Seller shared contact details"];
  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={`Report these ${what === "notes" ? "notes" : "listings"}`}
      footer={
        <Button
          block
          variant="dark"
          disabled={!reason}
          onClick={() => {
            toast("Report sent. A moderator will review it.");
            setReason(null);
            onClose();
          }}
        >
          Send report
        </Button>
      }
    >
      <p className="mb-3 text-[13px] text-ink-soft">Reports are anonymous. Moderators review every report within 24 hours.</p>
      <div className="space-y-2">
        {reasons.map((r) => (
          <button key={r} onClick={() => setReason(r)} aria-pressed={reason === r} className={cx("flex w-full items-center justify-between rounded-2xl border-2 px-4 py-3 text-left text-[13.5px]", reason === r ? "border-brand bg-brand-50 text-navy" : "border-line text-ink")}>
            {r}
            <span className={cx("h-5 w-5 rounded-full border-2", reason === r ? "border-[6px] border-brand" : "border-line")} />
          </button>
        ))}
      </div>
    </Sheet>
  );
}

export function NotFound({ what }: { what: string }) {
  const nav = useNavigate();
  return (
    <div>
      <TopBar />
      <EmptyState icon={<FileText size={30} />} title={`We couldn't find those ${what}`} body="It may have been removed by the seller or a moderator." action={<Button onClick={() => nav("/home")}>Go to home</Button>} />
    </div>
  );
}

export function Library() {
  const nav = useNavigate();
  const { library, notes } = useStore();
  const own = library.map((id) => notes.find((n) => n.id === id)).filter(Boolean) as Note[];
  return (
    <div className="pb-6">
      <TopBar title="My Library" subtitle={`${own.length} notes`} />
      {own.length === 0 ? (
        <EmptyState icon={<LibIcon size={30} />} title="Your library is empty" body="Notes you buy or get for free land here, ready to read any time." action={<Button onClick={() => nav("/learn")}>Explore notes</Button>} />
      ) : (
        <div className="grid grid-cols-2 gap-3 px-5 pt-4">
          {own.map((n) => (
            <Link key={n.id} to={`/library/${n.id}`} className="rounded-[20px] bg-white p-2 shadow-card">
              <NoteCover color={n.color} subject={n.subject} cls={n.cls} className="aspect-[4/5] w-full" />
              <div className="px-1 pb-1 pt-2.5">
                <h3 className="line-clamp-2 min-h-[34px] text-[13px] font-semibold leading-[17px] text-ink">{n.title}</h3>
                <div className="mt-2 flex items-center justify-between">
                  <span className="text-[11px] text-ink-soft">{n.pages} pages</span>
                  <span className="rounded-lg bg-lav px-2 py-1 text-[11px] font-bold text-brand-700">Read</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export function Reader() {
  const { id } = useParams();
  const nav = useNavigate();
  const toast = useToast();
  const { library, notes } = useStore();
  const n = notes.find((x) => x.id === id);
  const [p, setP] = useState(0);
  if (!n) return <NotFound what="notes" />;
  if (!library.includes(n.id))
    return (
      <div>
        <TopBar title={n.title} />
        <EmptyState
          icon={<ShieldAlert size={30} />}
          title="You don't have access to these notes yet"
          body="Paid notes open only after purchase. You can still read the free preview pages."
          action={<Button onClick={() => nav(`/learn/${n.id}`)}>See preview and price</Button>}
        />
      </div>
    );
  const total = Math.min(n.pages, 12);
  return (
    <div className="flex min-h-full flex-col bg-[#ECEAF3]">
      <TopBar
        title={n.title}
        subtitle={`Page ${p + 1} of ${n.pages}`}
        right={
          <IconBtn label="Download PDF" onClick={() => toast("Download started. Watermarked with your account.")}>
            <Download size={18} />
          </IconBtn>
        }
      />
      <div className="flex flex-1 items-start justify-center px-6 pt-5">
        <div key={p} className="animate-fade-in w-full max-w-[300px] shadow-lift">
          <PaperPage n={n} i={p} />
        </div>
      </div>
      <div className="sticky bottom-0 flex items-center gap-3 bg-white px-5 pb-6 pt-3">
        <IconBtn label="Previous page" onClick={() => setP(Math.max(0, p - 1))} className="bg-canvas text-navy">
          <ChevronLeft size={20} />
        </IconBtn>
        <input type="range" min={0} max={total - 1} value={p} onChange={(e) => setP(+e.target.value)} className="flex-1 accent-brand" aria-label="Page" />
        <IconBtn label="Next page" onClick={() => setP(Math.min(total - 1, p + 1))} className="bg-canvas text-navy">
          <ChevronRight size={20} />
        </IconBtn>
      </div>
    </div>
  );
}

export { schoolName };
