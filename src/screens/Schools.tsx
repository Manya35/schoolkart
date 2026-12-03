import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Check, GraduationCap, MapPin, Search, Users } from "lucide-react";
import { useStore } from "../store/store";
import { SCHOOLS } from "../data/seed";
import { SchoolBadge } from "../components/Art";
import { Button, Chip, EmptyState, Segmented, TopBar, useToast } from "../components/ui";
import { NoteCard, ProductCard } from "../components/Cards";

export function Schools() {
  const { notes, products, schoolId } = useStore();
  const [q, setQ] = useState("");
  const [board, setBoard] = useState("All");
  const list = useMemo(() => SCHOOLS.filter((s) => (board === "All" || s.board === board) && `${s.name} ${s.city} ${s.state}`.toLowerCase().includes(q.toLowerCase())), [q, board]);
  return (
    <div className="pb-6">
      <TopBar title="Schools" subtitle={`${SCHOOLS.length} schools on SchoolKart`} />
      <div className="space-y-2.5 px-5 pt-3">
        <div className="relative">
          <Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-soft" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search school or city" aria-label="Search schools" className="h-11 w-full rounded-2xl border border-line bg-white pl-10 pr-3 text-[14px] outline-none focus:border-brand focus:ring-4 focus:ring-brand/10" />
        </div>
        <div className="flex gap-2">
          {["All", "CBSE", "ICSE"].map((b) => (
            <Chip key={b} active={board === b} onClick={() => setBoard(b)}>
              {b === "All" ? "All boards" : b}
            </Chip>
          ))}
        </div>
      </div>
      <div className="space-y-2.5 px-5 pt-4">
        {list.length === 0 && <EmptyState icon={<GraduationCap size={30} />} title="No schools found" body="Try a different name or city. We're adding new schools every week." />}
        {list.map((s) => {
          const nc = notes.filter((n) => n.schoolId === s.id && n.status === "Approved").length;
          const pc = products.filter((p) => p.schoolId === s.id && p.status === "Approved").length;
          return (
            <Link key={s.id} to={`/schools/${s.id}`} className="block rounded-[22px] bg-white p-3.5 shadow-card">
              <div className="flex items-center gap-3">
                <SchoolBadge short={s.short} color={s.color} size={48} />
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-1.5 truncate text-[14.5px] font-semibold text-ink">
                    {s.name}
                    {s.id === schoolId && <span className="rounded-md bg-lav px-1.5 py-0.5 text-[10px] font-bold text-brand-700">Yours</span>}
                  </p>
                  <p className="flex items-center gap-1 text-[12px] text-ink-soft">
                    <MapPin size={12} /> {s.city}, {s.state}
                  </p>
                </div>
                <span className="rounded-lg bg-canvas px-2 py-1 text-[11px] font-bold text-navy">{s.board}</span>
              </div>
              <div className="mt-3 flex gap-4 border-t border-line pt-2.5 text-[12px] text-ink-soft">
                <span>
                  <b className="text-ink">{nc}</b> notes
                </span>
                <span>
                  <b className="text-ink">{pc}</b> listings
                </span>
                <span>Classes {s.classes}</span>
              </div>
            </Link>
          );
        })}
        <p className="px-1 pt-2 text-[11.5px] text-ink-faint">Schools shown are demonstration records, not verified partnerships.</p>
      </div>
    </div>
  );
}

export function SchoolDetail() {
  const { id } = useParams();
  const toast = useToast();
  const { notes, products, schoolId, setSchool, library } = useStore();
  const s = SCHOOLS.find((x) => x.id === id);
  const [tab, setTab] = useState<"notes" | "uniforms" | "market">("notes");
  if (!s) return null;
  const sn = notes.filter((n) => n.schoolId === s.id && n.status === "Approved");
  const uni = products.filter((p) => p.schoolId === s.id && p.status === "Approved" && p.category === "Uniforms");
  const market = products.filter((p) => p.schoolId === s.id && p.status === "Approved" && p.category !== "Uniforms");
  const mine = schoolId === s.id;
  return (
    <div className="pb-6">
      <div className="relative pb-6" style={{ background: s.color }}>
        <div className="ruled absolute inset-0" />
        <TopBar transparent />
        <div className="relative px-5 text-white">
          <div className="grid h-16 w-16 place-items-center rounded-[22px] bg-white font-display text-[20px] font-bold" style={{ color: s.color }}>
            {s.short}
          </div>
          <h1 className="mt-3 font-display text-[24px] font-bold leading-tight">{s.name}</h1>
          <p className="mt-1 flex items-center gap-1 text-[13px] text-white/80">
            <MapPin size={13} /> {s.city}, {s.state}
          </p>
        </div>
      </div>
      <div className="-mt-3 relative rounded-t-[24px] bg-canvas px-5 pt-5">
        <div className="grid grid-cols-3 divide-x divide-line rounded-2xl bg-white py-3 text-center shadow-card">
          <div>
            <p className="text-[14px] font-semibold text-ink">{s.board}</p>
            <p className="text-[11px] text-ink-soft">Board</p>
          </div>
          <div>
            <p className="text-[14px] font-semibold text-ink">{s.classes}</p>
            <p className="text-[11px] text-ink-soft">Classes</p>
          </div>
          <div>
            <p className="flex items-center justify-center gap-1 text-[14px] font-semibold text-ink">
              <Users size={13} />
              {s.students.toLocaleString("en-IN")}
            </p>
            <p className="text-[11px] text-ink-soft">On SchoolKart</p>
          </div>
        </div>
        <p className="mt-4 text-[13.5px] leading-relaxed text-ink">{s.description}</p>
        <Button
          block
          className="mt-4"
          variant={mine ? "secondary" : "primary"}
          icon={mine ? <Check size={17} /> : undefined}
          onClick={() => {
            if (mine) return;
            setSchool(s.id);
            toast(`${s.short} is now your school`);
          }}
        >
          {mine ? "This is your school" : "Set as my school"}
        </Button>
        <div className="mt-5">
          <Segmented
            value={tab}
            onChange={setTab}
            options={[
              { v: "notes", label: "Notes", count: sn.length },
              { v: "uniforms", label: "Uniforms", count: uni.length },
              { v: "market", label: "Marketplace", count: market.length },
            ]}
          />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3 px-5 pt-4">
        {tab === "notes" && sn.map((n) => <NoteCard key={n.id} n={n} owned={library.includes(n.id)} />)}
        {tab === "uniforms" && uni.map((p) => <ProductCard key={p.id} p={p} />)}
        {tab === "market" && market.map((p) => <ProductCard key={p.id} p={p} />)}
      </div>
      {((tab === "notes" && !sn.length) || (tab === "uniforms" && !uni.length) || (tab === "market" && !market.length)) && (
        <EmptyState icon={<GraduationCap size={28} />} title="Nothing here yet" body={`Be the first to list something for ${s.short}.`} />
      )}
    </div>
  );
}
