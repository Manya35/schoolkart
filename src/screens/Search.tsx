import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ChevronLeft, Clock, Search, SearchX, TrendingUp, X } from "lucide-react";
import { useStore } from "../store/store";
import { SCHOOLS } from "../data/seed";
import { SchoolBadge } from "../components/Art";
import { Chip, EmptyState } from "../components/ui";
import { NoteRow, ProductRow } from "../components/Cards";

const POPULAR = ["Class 10 notes", "Physics", "Blazer", "School shoes", "Geometry box", "Chemistry", "Backpack"];

export default function SearchScreen() {
  const nav = useNavigate();
  const { notes, products, recentSearches, addSearch, clearSearches, library } = useStore();
  const [q, setQ] = useState("");
  const [tab, setTab] = useState<"all" | "notes" | "products" | "schools">("all");
  const inp = useRef<HTMLInputElement>(null);
  useEffect(() => inp.current?.focus(), []);

  const term = q.trim().toLowerCase();
  const res = useMemo(() => {
    if (!term) return null;
    const words = term.split(/\s+/);
    const match = (s: string) => words.every((w) => s.toLowerCase().includes(w));
    const sch = (id: string | null) => SCHOOLS.find((s) => s.id === id);
    return {
      notes: notes.filter((n) => n.status === "Approved" && match(`${n.title} ${n.subject} class ${n.cls} ${sch(n.schoolId)?.name} ${n.uploader}`)),
      products: products.filter((p) => p.status === "Approved" && match(`${p.title} ${p.category} ${p.sellerName} ${sch(p.schoolId)?.name ?? ""} ${p.brand ?? ""}`)),
      schools: SCHOOLS.filter((s) => match(`${s.name} ${s.city} ${s.board}`)),
    };
  }, [term, notes, products]);

  const total = res ? res.notes.length + res.products.length + res.schools.length : 0;
  const run = (v: string) => {
    setQ(v);
    addSearch(v);
  };

  return (
    <div className="min-h-full">
      <div className="sticky top-0 z-20 flex items-center gap-2 border-b border-line bg-canvas/95 px-4 py-2.5 backdrop-blur">
        <button onClick={() => nav(-1)} aria-label="Go back" className="grid h-10 w-10 place-items-center rounded-full bg-white shadow-card">
          <ChevronLeft size={20} />
        </button>
        <form
          className="relative flex-1"
          onSubmit={(e) => {
            e.preventDefault();
            if (term) addSearch(q.trim());
          }}
        >
          <Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-soft" />
          <input
            ref={inp}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Notes, uniforms, books, schools"
            aria-label="Search"
            className="h-11 w-full rounded-2xl border border-line bg-white pl-10 pr-10 text-[14px] outline-none focus:border-brand focus:ring-4 focus:ring-brand/10"
          />
          {q && (
            <button type="button" onClick={() => setQ("")} aria-label="Clear search" className="absolute right-2 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full bg-canvas text-ink-soft">
              <X size={14} />
            </button>
          )}
        </form>
      </div>

      {!res && (
        <div className="px-5 pt-5">
          {recentSearches.length > 0 && (
            <>
              <div className="mb-2 flex items-center justify-between">
                <h2 className="font-display text-[15px] font-semibold text-navy">Recent searches</h2>
                <button onClick={clearSearches} className="text-[12.5px] font-semibold text-brand">
                  Clear
                </button>
              </div>
              <ul className="mb-6">
                {recentSearches.map((r) => (
                  <li key={r}>
                    <button onClick={() => run(r)} className="flex w-full items-center gap-3 py-2.5 text-left text-[14px] text-ink">
                      <Clock size={16} className="text-ink-faint" />
                      {r}
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}
          <h2 className="mb-3 flex items-center gap-1.5 font-display text-[15px] font-semibold text-navy">
            <TrendingUp size={16} className="text-brand" /> Popular right now
          </h2>
          <div className="flex flex-wrap gap-2">
            {POPULAR.map((p) => (
              <Chip key={p} onClick={() => run(p)}>
                {p}
              </Chip>
            ))}
          </div>
        </div>
      )}

      {res && (
        <>
          <div className="no-scrollbar flex gap-2 overflow-x-auto px-5 pt-3">
            {(
              [
                ["all", `All ${total}`],
                ["notes", `Notes ${res.notes.length}`],
                ["products", `Products ${res.products.length}`],
                ["schools", `Schools ${res.schools.length}`],
              ] as const
            ).map(([k, l]) => (
              <Chip key={k} active={tab === k} onClick={() => setTab(k)}>
                {l}
              </Chip>
            ))}
          </div>
          {total === 0 ? (
            <EmptyState icon={<SearchX size={30} />} title={`Nothing for “${q.trim()}”`} body="Check the spelling, or try a subject, class number or school name." />
          ) : (
            <div className="space-y-2.5 px-5 pb-8 pt-4">
              {(tab === "all" || tab === "schools") &&
                res.schools.map((s) => (
                  <Link key={s.id} to={`/schools/${s.id}`} className="flex items-center gap-3 rounded-[20px] bg-white p-3 shadow-card">
                    <SchoolBadge short={s.short} color={s.color} />
                    <div>
                      <p className="text-[14px] font-semibold text-ink">{s.name}</p>
                      <p className="text-[12px] text-ink-soft">
                        {s.city} • {s.board}
                      </p>
                    </div>
                  </Link>
                ))}
              {(tab === "all" || tab === "notes") && res.notes.map((n) => <NoteRow key={n.id} n={n} owned={library.includes(n.id)} />)}
              {(tab === "all" || tab === "products") && res.products.map((p) => <ProductRow key={p.id} p={p} />)}
            </div>
          )}
        </>
      )}
    </div>
  );
}
