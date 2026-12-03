import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { AlertTriangle, Check, ChevronRight, Download, FileText, Flag, History, LogOut, Percent, Plus, Search, Store, X } from "lucide-react";
import { useStore } from "../../store/store";
import { ADMIN_TRENDS, ADMIN_USERS, SCHOOLS } from "../../data/seed";
import { NoteCover, ProductArt, SchoolBadge, Avatar } from "../../components/Art";
import { Button, Chip, EmptyState, Field, Input, Segmented, Sheet, StatusBadge, useToast } from "../../components/ui";
import { cx, rupees, shortDate, timeAgo } from "../../lib/format";
import type { Order, Product } from "../../data/types";

const C1 = "#6037C7"; // series 1 – brand purple
const C2 = "#B07508"; // series 2 – deep amber (validated against white for CVD & contrast)
const GRID = "#EEEDF3";
const AXIS = { fontSize: 10.5, fill: "#77758A" };

function AdminHeader({ title, subtitle, right }: { title: string; subtitle?: string; right?: React.ReactNode }) {
  return (
    <header className="sticky top-0 z-20 flex items-center gap-3 bg-navy px-5 pb-4 pt-3 text-white">
      <div className="flex-1">
        <p className="text-[11.5px] text-white/50">SchoolKart admin</p>
        <h1 className="font-display text-[20px] font-semibold leading-tight">{title}</h1>
        {subtitle && <p className="text-[12px] text-white/60">{subtitle}</p>}
      </div>
      {right}
    </header>
  );
}

function ChartTip({ active, payload, label, unit = "" }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-line bg-white px-3 py-2 text-[12px] shadow-lift">
      <p className="mb-1 font-semibold text-navy">{label}</p>
      {payload.map((p: any) => (
        <p key={p.dataKey} className="flex items-center gap-2 text-ink">
          <span className="h-2 w-2 rounded-full" style={{ background: p.color ?? p.fill }} />
          <span className="text-ink-soft">{p.name}</span>
          <span className="ml-auto font-semibold tabular-nums">
            {p.value.toLocaleString("en-IN")}
            {unit}
          </span>
        </p>
      ))}
    </div>
  );
}

function Card({ title, sub, children, action }: { title: string; sub?: string; children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <section className="rounded-[22px] bg-white p-4 shadow-card">
      <div className="mb-3 flex items-start justify-between gap-2">
        <div>
          <h2 className="font-display text-[15px] font-semibold text-navy">{title}</h2>
          {sub && <p className="text-[12px] text-ink-soft">{sub}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

export function AdminOverview() {
  const nav = useNavigate();
  const toast = useToast();
  const { products, notes, orders, audit, user } = useStore();
  const pending = products.filter((p) => p.status === "Pending Review").length + notes.filter((n) => n.status === "Pending Review").length;
  const gmvLive = orders.reduce((a, o) => a + (o.status !== "Cancelled" ? o.total : 0), 0);
  const kpis = [
    { l: "Total users", v: (6842).toLocaleString("en-IN"), d: "+12% this month" },
    { l: "Active users", v: (3115).toLocaleString("en-IN"), d: "Last 30 days" },
    { l: "Schools", v: SCHOOLS.length, d: "All verified" },
    { l: "Approved notes", v: notes.filter((n) => n.status === "Approved").length, d: `${notes.filter((n) => n.status === "Pending Review").length} waiting` },
    { l: "Live listings", v: products.filter((p) => p.status === "Approved").length, d: `${products.filter((p) => p.status === "Pending Review").length} waiting` },
    { l: "Orders", v: (2847 + orders.length).toLocaleString("en-IN"), d: "Since launch" },
    { l: "Gross sales", v: rupees(1284500 + gmvLive), d: "GMV since launch" },
    { l: "Platform revenue", v: rupees(Math.round((1284500 + gmvLive) * 0.1)), d: "10% commission" },
  ];
  const [hoverCat, setHoverCat] = useState<number | null>(null);

  return (
    <div className="pb-6">
      <AdminHeader
        title={`Hello, ${user?.name.split(" ")[0] ?? "Admin"}`}
        subtitle="Here's how SchoolKart is doing"
        right={
          <button onClick={() => toast("Report exported as CSV")} aria-label="Export report" className="grid h-10 w-10 place-items-center rounded-full bg-white/10 hover:bg-white/20">
            <Download size={18} />
          </button>
        }
      />
      <div className="space-y-3 px-5 pt-4">
        {pending > 0 && (
          <button onClick={() => nav("/admin/approvals")} className="flex w-full items-center gap-3 rounded-[20px] bg-sun p-3.5 text-left">
            <span className="grid h-10 w-10 place-items-center rounded-2xl bg-navy text-sun">
              <AlertTriangle size={19} />
            </span>
            <span className="flex-1">
              <span className="block text-[14px] font-semibold text-navy">{pending} items waiting for review</span>
              <span className="block text-[12px] text-navy/70">Listings and notes from students</span>
            </span>
            <ChevronRight size={18} className="text-navy" />
          </button>
        )}

        <div className="grid grid-cols-2 gap-2.5">
          {kpis.map((k) => (
            <div key={k.l} className="rounded-[20px] bg-white p-3.5 shadow-card">
              <p className="text-[12px] text-ink-soft">{k.l}</p>
              <p className="mt-1 font-display text-[20px] font-bold tabular-nums text-navy">{k.v}</p>
              <p className="text-[11px] text-ink-faint">{k.d}</p>
            </div>
          ))}
        </div>

        <Card title="New registrations" sub="Students, parents and vendors, last 6 months">
          <div className="h-[170px]" role="img" aria-label="New registrations rose from 420 in June to 1,720 in November">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={ADMIN_TRENDS.registrations} margin={{ top: 6, right: 6, left: -4, bottom: 0 }}>
                <defs>
                  <linearGradient id="reg" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={C1} stopOpacity={0.22} />
                    <stop offset="100%" stopColor={C1} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} stroke={GRID} />
                <XAxis dataKey="m" tick={AXIS} axisLine={false} tickLine={false} />
                <YAxis tick={AXIS} axisLine={false} tickLine={false} width={40} />
                <Tooltip content={<ChartTip />} cursor={{ stroke: "#A9A7B8", strokeDasharray: "3 3" }} />
                <Area type="monotone" dataKey="users" name="Sign-ups" stroke={C1} strokeWidth={2} fill="url(#reg)" activeDot={{ r: 5, stroke: "#fff", strokeWidth: 2 }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card
          title="Orders per month"
          sub="Digital notes vs physical products"
          action={
            <div className="flex flex-col items-end gap-1 text-[11px] text-ink-soft">
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-sm" style={{ background: C1 }} />Notes</span>
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-sm" style={{ background: C2 }} />Products</span>
            </div>
          }
        >
          <div className="h-[180px]" role="img" aria-label="Orders per month for notes and products, both growing; November had 690 notes and 720 product orders">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={ADMIN_TRENDS.orders} margin={{ top: 6, right: 4, left: -4, bottom: 0 }} barGap={2} barCategoryGap="22%">
                <CartesianGrid vertical={false} stroke={GRID} />
                <XAxis dataKey="m" tick={AXIS} axisLine={false} tickLine={false} />
                <YAxis tick={AXIS} axisLine={false} tickLine={false} width={40} />
                <Tooltip content={<ChartTip />} cursor={{ fill: "#F4F0FF" }} />
                <Bar dataKey="notes" name="Notes" fill={C1} radius={[4, 4, 0, 0]} />
                <Bar dataKey="products" name="Products" fill={C2} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card title="Sales by category" sub="Share of gross sales, November">
          <div className="space-y-2.5">
            {ADMIN_TRENDS.byCategory.map((c, i) => (
              <div key={c.c} onMouseEnter={() => setHoverCat(i)} onMouseLeave={() => setHoverCat(null)} className="group">
                <div className="mb-1 flex justify-between text-[12.5px]">
                  <span className="text-ink">{c.c}</span>
                  <span className="font-semibold tabular-nums text-ink">{c.v}%</span>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full bg-canvas">
                  <div className="h-full rounded-full transition-opacity" style={{ width: `${(c.v / 38) * 100}%`, background: C1, opacity: hoverCat === null || hoverCat === i ? 1 : 0.4 }} />
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card title="School-wise users" sub="Registered accounts by school">
          <div className="h-[170px]" role="img" aria-label="Users per school">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={SCHOOLS.map((s) => ({ s: s.short, users: s.students }))} layout="vertical" margin={{ top: 0, right: 8, left: -8, bottom: 0 }}>
                <CartesianGrid horizontal={false} stroke={GRID} />
                <XAxis type="number" tick={AXIS} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="s" tick={AXIS} axisLine={false} tickLine={false} width={40} />
                <Tooltip content={<ChartTip />} cursor={{ fill: "#F4F0FF" }} />
                <Bar dataKey="users" name="Users" fill={C1} radius={[0, 4, 4, 0]} barSize={14}>
                  {SCHOOLS.map((s) => (
                    <Cell key={s.id} fill={C1} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card title="Recent admin activity" sub="Audit log">
          {audit.length === 0 ? (
            <p className="text-[13px] text-ink-soft">Approvals, refunds and account changes are recorded here.</p>
          ) : (
            <ul className="space-y-2">
              {audit.slice(0, 5).map((a) => (
                <li key={a.id} className="flex gap-2.5 text-[12.5px]">
                  <History size={14} className="mt-0.5 shrink-0 text-ink-faint" />
                  <span className="flex-1 text-ink">{a.action}</span>
                  <span className="shrink-0 text-ink-faint">{timeAgo(a.at)}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}

const REJECT_REASONS = ["Blurry or missing photos", "Contact details in description", "Prohibited item", "Price looks incorrect", "Copied content"];

export function AdminApprovals() {
  const toast = useToast();
  const { products, notes, moderate, moderateNote } = useStore();
  const [tab, setTab] = useState<"listings" | "notes">("listings");
  const [rejecting, setRejecting] = useState<{ id: string; kind: "p" | "n"; title: string } | null>(null);
  const [reason, setReason] = useState(REJECT_REASONS[0]);
  const pendingP = products.filter((p) => p.status === "Pending Review");
  const pendingN = notes.filter((n) => n.status === "Pending Review");
  const reviewed = products.filter((p) => p.status === "Rejected" || (p.status === "Approved" && p.sellerType === "Student")).slice(0, 4);

  return (
    <div className="pb-6">
      <AdminHeader title="Approvals" subtitle={`${pendingP.length + pendingN.length} waiting for review`} />
      <div className="px-5 pt-4">
        <Segmented
          value={tab}
          onChange={setTab}
          options={[
            { v: "listings", label: "Listings", count: pendingP.length },
            { v: "notes", label: "Notes", count: pendingN.length },
          ]}
        />
      </div>
      <div className="space-y-3 px-5 pt-4">
        {tab === "listings" &&
          (pendingP.length === 0 ? (
            <EmptyState icon={<Check size={30} />} title="Queue is clear" body="New listings from students and vendors show up here for review." />
          ) : (
            pendingP.map((p) => <ListingReview key={p.id} p={p} onApprove={() => { moderate(p.id, true); toast("Approved. It's live now."); }} onReject={() => setRejecting({ id: p.id, kind: "p", title: p.title })} />)
          ))}
        {tab === "notes" &&
          (pendingN.length === 0 ? (
            <EmptyState icon={<FileText size={30} />} title="No notes to review" body="Uploaded PDFs land here before they appear in Learn." />
          ) : (
            pendingN.map((n) => (
              <div key={n.id} className="rounded-[22px] bg-white p-3.5 shadow-card">
                <div className="flex gap-3">
                  <NoteCover color={n.color} subject={n.subject} cls={n.cls} className="h-[84px] w-[66px]" small />
                  <div className="min-w-0 flex-1">
                    <p className="text-[14px] font-semibold text-ink">{n.title}</p>
                    <p className="text-[12px] text-ink-soft">
                      Class {n.cls} • {n.subject} • {n.sizeMb} MB
                    </p>
                    <p className="text-[12px] text-ink-soft">By {n.uploader}</p>
                    <p className="mt-1 text-[13px] font-bold text-navy">{n.price ? rupees(n.price) : "Free"}</p>
                  </div>
                </div>
                <p className="mt-2 line-clamp-2 text-[12.5px] text-ink">{n.description}</p>
                <div className="mt-3 flex gap-2">
                  <Button size="sm" variant="danger" className="flex-1" onClick={() => setRejecting({ id: n.id, kind: "n", title: n.title })}>
                    Reject
                  </Button>
                  <Button size="sm" className="flex-1" onClick={() => { moderateNote(n.id, true); toast("Notes approved"); }}>
                    Approve
                  </Button>
                </div>
              </div>
            ))
          ))}

        {tab === "listings" && reviewed.length > 0 && (
          <>
            <p className="pt-3 text-[13px] font-semibold text-navy">Recently reviewed</p>
            {reviewed.map((p) => (
              <div key={p.id} className="flex items-center gap-3 rounded-[18px] bg-white/70 p-2.5">
                <ProductArt art={p.art} tint={p.tint} images={p.images} className="h-11 w-11" rounded="rounded-xl" />
                <span className="flex-1 truncate text-[13px] text-ink">{p.title}</span>
                <StatusBadge status={p.status} />
              </div>
            ))}
          </>
        )}
      </div>

      <Sheet
        open={!!rejecting}
        onClose={() => setRejecting(null)}
        title="Reason for rejection"
        footer={
          <Button
            block
            variant="dark"
            onClick={() => {
              if (!rejecting) return;
              if (rejecting.kind === "p") moderate(rejecting.id, false, reason);
              else moderateNote(rejecting.id, false);
              setRejecting(null);
              toast("Rejected. Seller has been told why.", "info");
            }}
          >
            Reject and notify seller
          </Button>
        }
      >
        <p className="mb-3 text-[13px] text-ink-soft">{rejecting?.title}</p>
        <div className="space-y-2">
          {REJECT_REASONS.map((r) => (
            <button key={r} onClick={() => setReason(r)} aria-pressed={reason === r} className={cx("flex w-full items-center justify-between rounded-2xl border-2 px-4 py-3 text-left text-[13.5px]", reason === r ? "border-brand bg-brand-50" : "border-line")}>
              {r}
              <span className={cx("h-5 w-5 rounded-full border-2", reason === r ? "border-[6px] border-brand" : "border-line")} />
            </button>
          ))}
        </div>
      </Sheet>
    </div>
  );
}

function ListingReview({ p, onApprove, onReject }: { p: Product; onApprove: () => void; onReject: () => void }) {
  const school = SCHOOLS.find((s) => s.id === p.schoolId);
  return (
    <div className="rounded-[22px] bg-white p-3.5 shadow-card">
      <div className="flex gap-3">
        <ProductArt art={p.art} tint={p.tint} images={p.images} className="h-[84px] w-[84px] shrink-0" rounded="rounded-[16px]" />
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <p className="text-[14px] font-semibold leading-snug text-ink">{p.title}</p>
          </div>
          <p className="text-[12px] text-ink-soft">
            {p.category} • {p.condition}
            {school && ` • ${school.short}`}
          </p>
          <p className="text-[12px] text-ink-soft">
            {p.sellerName} • {timeAgo(p.createdAt)}
          </p>
          <p className="mt-1 text-[14px] font-bold text-navy">
            {rupees(p.price)}
            {p.originalPrice && <span className="ml-1.5 text-[12px] font-normal text-ink-faint line-through">{rupees(p.originalPrice)}</span>}
          </p>
        </div>
      </div>
      <p className="mt-2 text-[12.5px] leading-relaxed text-ink">{p.description}</p>
      <div className="mt-2 flex flex-wrap gap-1.5 text-[11px]">
        <span className={cx("rounded-md px-2 py-0.5 font-semibold", p.images?.length ? "bg-ok-50 text-ok" : "bg-sun-50 text-[#A8730A]")}>{p.images?.length ? `${p.images.length} photo${p.images.length > 1 ? "s" : ""}` : "Sample image"}</span>
        <span className={cx("rounded-md px-2 py-0.5 font-semibold", /\d{10}/.test(p.description) ? "bg-bad-50 text-bad" : "bg-ok-50 text-ok")}>{/\d{10}/.test(p.description) ? "Phone number found" : "No contact details"}</span>
        <span className="rounded-md bg-canvas px-2 py-0.5 font-semibold text-ink-soft">{p.delivery}</span>
      </div>
      <div className="mt-3 flex gap-2">
        <Button size="sm" variant="danger" className="flex-1" icon={<X size={15} />} onClick={onReject}>
          Reject
        </Button>
        <Button size="sm" className="flex-1" icon={<Check size={15} />} onClick={onApprove}>
          Approve
        </Button>
      </div>
    </div>
  );
}

export function AdminUsers() {
  const toast = useToast();
  const [users, setUsers] = useState(ADMIN_USERS);
  const [q, setQ] = useState("");
  const [role, setRole] = useState("All");
  const [sel, setSel] = useState<(typeof ADMIN_USERS)[number] | null>(null);
  const list = users.filter((u) => (role === "All" || u.role.includes(role)) && u.name.toLowerCase().includes(q.toLowerCase()));
  const setStatus = (id: string, status: string) => {
    setUsers(users.map((u) => (u.id === id ? { ...u, status } : u)));
    setSel(null);
  };
  return (
    <div className="pb-6">
      <AdminHeader title="Users" subtitle={`${users.length} shown of 6,842`} />
      <div className="space-y-2.5 px-5 pt-4">
        <div className="relative">
          <Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-soft" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search users" aria-label="Search users" className="h-11 w-full rounded-2xl border border-line bg-white pl-10 pr-3 text-[14px] outline-none focus:border-brand" />
        </div>
        <div className="no-scrollbar flex gap-2 overflow-x-auto">
          {["All", "Student", "Parent", "Vendor"].map((r) => (
            <Chip key={r} active={role === r} onClick={() => setRole(r)}>
              {r === "All" ? "Everyone" : `${r}s`}
            </Chip>
          ))}
        </div>
      </div>
      <div className="mx-5 mt-3 divide-y divide-line overflow-hidden rounded-[22px] bg-white shadow-card">
        {list.map((u) => (
          <button key={u.id} onClick={() => setSel(u)} className="flex w-full items-center gap-3 p-3 text-left hover:bg-canvas">
            <Avatar name={u.name} size={38} color={u.role === "Vendor" ? "#2878D0" : u.role === "Parent" ? "#219653" : "#6037C7"} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13.5px] font-semibold text-ink">{u.name}</p>
              <p className="text-[12px] text-ink-soft">
                {u.role} • {u.school}
              </p>
            </div>
            <StatusBadge status={u.status} />
          </button>
        ))}
      </div>
      <Sheet open={!!sel} onClose={() => setSel(null)} title={sel?.name}>
        {sel && (
          <div className="space-y-2">
            <div className="mb-3 flex gap-2">
              <StatusBadge status={sel.status} />
              <span className="rounded-full bg-canvas px-2.5 py-1 text-[11px] font-semibold text-ink-soft">{sel.role}</span>
            </div>
            {sel.status === "Verification pending" && (
              <Button block icon={<Check size={16} />} onClick={() => { setStatus(sel.id, "Active"); toast(sel.role === "Vendor" ? "Vendor verified" : "Seller verified"); }}>
                {sel.role === "Vendor" ? "Verify business" : "Verify account"}
              </Button>
            )}
            {sel.status === "Suspended" ? (
              <Button block variant="secondary" onClick={() => { setStatus(sel.id, "Active"); toast("Account restored"); }}>
                Restore account
              </Button>
            ) : (
              <Button block variant="danger" onClick={() => { setStatus(sel.id, "Suspended"); toast("Account suspended", "info"); }}>
                Suspend account
              </Button>
            )}
            <p className="pt-2 text-[12px] text-ink-faint">Every action here is recorded in the audit log.</p>
          </div>
        )}
      </Sheet>
    </div>
  );
}

export function AdminOrders() {
  const toast = useToast();
  const { orders, advanceOrder, cancelOrder } = useStore();
  const [q, setQ] = useState("");
  const [st, setSt] = useState("All");
  const [sel, setSel] = useState<Order | null>(null);
  const list = useMemo(() => orders.filter((o) => (st === "All" || o.status === st) && `${o.number} ${o.buyerName}`.toLowerCase().includes(q.toLowerCase())), [orders, q, st]);
  const live = sel ? orders.find((o) => o.id === sel.id) ?? sel : null;
  return (
    <div className="pb-6">
      <AdminHeader title="Orders & payments" subtitle={`${orders.length} recent orders`} />
      <div className="space-y-2.5 px-5 pt-4">
        <div className="relative">
          <Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-soft" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Order number or buyer" aria-label="Search orders" className="h-11 w-full rounded-2xl border border-line bg-white pl-10 pr-3 text-[14px] outline-none focus:border-brand" />
        </div>
        <div className="no-scrollbar flex gap-2 overflow-x-auto">
          {["All", "Confirmed", "Processing", "Shipped", "Delivered", "Cancelled"].map((s) => (
            <Chip key={s} active={st === s} onClick={() => setSt(s)}>
              {s}
            </Chip>
          ))}
        </div>
      </div>
      <div className="space-y-2 px-5 pt-3">
        {list.length === 0 && <p className="py-10 text-center text-[13px] text-ink-soft">No orders match.</p>}
        {list.map((o) => (
          <button key={o.id} onClick={() => setSel(o)} className="flex w-full items-center gap-3 rounded-[20px] bg-white p-3.5 text-left shadow-card">
            <div className="min-w-0 flex-1">
              <p className="text-[13.5px] font-semibold text-ink">{o.number}</p>
              <p className="truncate text-[12px] text-ink-soft">
                {o.buyerName} • {o.items.length} item{o.items.length > 1 ? "s" : ""} • {shortDate(o.createdAt)}
              </p>
            </div>
            <div className="text-right">
              <p className="text-[14px] font-bold text-navy">{rupees(o.total)}</p>
              <StatusBadge status={o.status} />
            </div>
          </button>
        ))}
      </div>
      <Sheet open={!!live} onClose={() => setSel(null)} title={live ? `Order ${live.number}` : ""}>
        {live && (
          <div className="space-y-3">
            <div className="rounded-2xl bg-canvas p-3.5 text-[13px]">
              {[
                ["Buyer", live.buyerName],
                ["Items", live.items.map((i) => i.title).join(", ")],
                ["Sellers", Array.from(new Set(live.items.map((i) => i.sellerName))).join(", ")],
                ["Total", rupees(live.total)],
                ["Commission (10%)", rupees(Math.round(live.subtotal * 0.1))],
                ["Payment", `${live.paymentMethod} • ${live.paymentStatus}`],
                ["Status", live.status],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 py-1">
                  <span className="text-ink-soft">{k}</span>
                  <span className="text-right font-medium text-ink">{v}</span>
                </div>
              ))}
            </div>
            {live.status !== "Delivered" && live.status !== "Cancelled" && (
              <Button block variant="secondary" onClick={() => { advanceOrder(live.id); toast("Order status updated"); }}>
                Move to next status
              </Button>
            )}
            {live.status !== "Cancelled" && live.paymentStatus === "Paid" && (
              <Button block variant="danger" onClick={() => { cancelOrder(live.id); toast("Refund issued", "info"); }}>
                Cancel and refund {rupees(live.total)}
              </Button>
            )}
          </div>
        )}
      </Sheet>
    </div>
  );
}

const VENDOR_APPS = [
  { id: "va1", name: "BookNook Traders", area: "Salt Lake, Kolkata", docs: "GST certificate, shop licence" },
  { id: "va2", name: "Uniform Point", area: "Indiranagar, Bengaluru", docs: "GST certificate" },
];
const REPORTS = [
  { id: "r1", what: "Listing: Kids Raincoat", why: "Price looks incorrect", at: 2 },
  { id: "r2", what: "Notes: Algebra Practice Sheets", why: "Copied from a guide book", at: 20 },
];

export function AdminMore() {
  const nav = useNavigate();
  const toast = useToast();
  const { logout, audit } = useStore();
  const [schools, setSchools] = useState(SCHOOLS.map((s) => ({ ...s, active: true })));
  const [apps, setApps] = useState(VENDOR_APPS);
  const [reports, setReports] = useState(REPORTS);
  const [rate, setRate] = useState(10);
  const [add, setAdd] = useState(false);
  const [ns, setNs] = useState({ name: "", city: "", board: "CBSE" });
  const [tab, setTab] = useState<"schools" | "vendors" | "reports" | "settings">("schools");

  return (
    <div className="pb-6">
      <AdminHeader
        title="Manage"
        subtitle="Schools, vendors, reports and settings"
        right={
          <button
            onClick={() => {
              logout();
              nav("/login");
            }}
            aria-label="Sign out"
            className="grid h-10 w-10 place-items-center rounded-full bg-white/10 hover:bg-white/20"
          >
            <LogOut size={18} />
          </button>
        }
      />
      <div className="no-scrollbar flex gap-2 overflow-x-auto px-5 pt-4">
        {(
          [
            ["schools", "Schools"],
            ["vendors", `Vendors (${apps.length})`],
            ["reports", `Reports (${reports.length})`],
            ["settings", "Settings"],
          ] as const
        ).map(([k, l]) => (
          <Chip key={k} active={tab === k} onClick={() => setTab(k)}>
            {l}
          </Chip>
        ))}
      </div>

      <div className="space-y-2.5 px-5 pt-4">
        {tab === "schools" && (
          <>
            <Button block variant="secondary" icon={<Plus size={16} />} onClick={() => setAdd(true)}>
              Add a school
            </Button>
            {schools.map((s) => (
              <div key={s.id} className="flex items-center gap-3 rounded-[20px] bg-white p-3 shadow-card">
                <SchoolBadge short={s.short} color={s.color} size={40} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13.5px] font-semibold text-ink">{s.name}</p>
                  <p className="text-[12px] text-ink-soft">
                    {s.board} • {s.city}
                  </p>
                </div>
                <label className="flex items-center gap-2 text-[12px] text-ink-soft">
                  {s.active ? "Active" : "Hidden"}
                  <input
                    type="checkbox"
                    checked={s.active}
                    onChange={() => {
                      setSchools(schools.map((x) => (x.id === s.id ? { ...x, active: !x.active } : x)));
                      toast(s.active ? `${s.short} hidden from directory` : `${s.short} active again`, "info");
                    }}
                    className="h-5 w-5 accent-brand"
                  />
                </label>
              </div>
            ))}
          </>
        )}

        {tab === "vendors" &&
          (apps.length === 0 ? (
            <EmptyState icon={<Store size={28} />} title="No pending applications" body="New store applications show up here for verification." />
          ) : (
            apps.map((a) => (
              <div key={a.id} className="rounded-[20px] bg-white p-3.5 shadow-card">
                <p className="text-[14px] font-semibold text-ink">{a.name}</p>
                <p className="text-[12px] text-ink-soft">{a.area}</p>
                <p className="mt-1 text-[12px] text-ink">Documents: {a.docs}</p>
                <div className="mt-3 flex gap-2">
                  <Button size="sm" variant="danger" className="flex-1" onClick={() => { setApps(apps.filter((x) => x.id !== a.id)); toast("Application rejected", "info"); }}>
                    Reject
                  </Button>
                  <Button size="sm" className="flex-1" onClick={() => { setApps(apps.filter((x) => x.id !== a.id)); toast(`${a.name} approved`); }}>
                    Approve vendor
                  </Button>
                </div>
              </div>
            ))
          ))}

        {tab === "reports" &&
          (reports.length === 0 ? (
            <EmptyState icon={<Flag size={28} />} title="No open reports" body="Reports from users about listings, notes or people land here." />
          ) : (
            reports.map((r) => (
              <div key={r.id} className="rounded-[20px] bg-white p-3.5 shadow-card">
                <div className="flex items-center gap-2">
                  <Flag size={14} className="text-bad" />
                  <p className="flex-1 text-[13.5px] font-semibold text-ink">{r.what}</p>
                  <span className="text-[11px] text-ink-faint">{r.at} h ago</span>
                </div>
                <p className="mt-1 text-[12.5px] text-ink-soft">“{r.why}”</p>
                <div className="mt-3 flex gap-2">
                  <Button size="sm" variant="ghost" className="flex-1" onClick={() => { setReports(reports.filter((x) => x.id !== r.id)); toast("Report dismissed", "info"); }}>
                    Dismiss
                  </Button>
                  <Button size="sm" variant="danger" className="flex-1" onClick={() => { setReports(reports.filter((x) => x.id !== r.id)); toast("Content removed"); }}>
                    Remove content
                  </Button>
                </div>
              </div>
            ))
          ))}

        {tab === "settings" && (
          <>
            <div className="rounded-[20px] bg-white p-4 shadow-card">
              <p className="flex items-center gap-2 text-[14px] font-semibold text-navy">
                <Percent size={16} /> Platform commission
              </p>
              <p className="text-[12px] text-ink-soft">Charged on each completed sale</p>
              <div className="mt-3 flex items-center gap-3">
                <input type="range" min={5} max={20} value={rate} onChange={(e) => setRate(+e.target.value)} className="flex-1 accent-brand" aria-label="Commission rate" />
                <span className="w-12 text-right font-display text-[18px] font-bold text-navy">{rate}%</span>
              </div>
              <Button size="sm" className="mt-3" onClick={() => toast(`Commission set to ${rate}%`)}>
                Save
              </Button>
            </div>
            <div className="rounded-[20px] bg-white p-4 shadow-card">
              <p className="text-[14px] font-semibold text-navy">Admin roles</p>
              {["Super Admin", "Operations Admin", "Content Moderator", "Support Agent", "Finance Manager"].map((r, i) => (
                <div key={r} className="flex justify-between border-b border-line py-2 text-[13px] last:border-0">
                  <span className="text-ink">{r}</span>
                  <span className="text-ink-soft">{[1, 2, 4, 3, 1][i]} people</span>
                </div>
              ))}
            </div>
            <div className="rounded-[20px] bg-white p-4 shadow-card">
              <p className="mb-2 text-[14px] font-semibold text-navy">Audit log</p>
              {audit.length === 0 ? (
                <p className="text-[12.5px] text-ink-soft">No actions recorded yet in this session.</p>
              ) : (
                audit.slice(0, 8).map((a) => (
                  <p key={a.id} className="border-b border-line py-1.5 text-[12.5px] text-ink last:border-0">
                    {a.action} <span className="text-ink-faint">• {timeAgo(a.at)}</span>
                  </p>
                ))
              )}
            </div>
          </>
        )}
      </div>

      <Sheet open={add} onClose={() => setAdd(false)} title="Add a school">
        <div className="space-y-3">
          <Field label="School name">
            <Input value={ns.name} onChange={(e) => setNs({ ...ns, name: e.target.value })} placeholder="e.g. Ryan International School" />
          </Field>
          <Field label="City">
            <Input value={ns.city} onChange={(e) => setNs({ ...ns, city: e.target.value })} />
          </Field>
          <div className="flex gap-2">
            {["CBSE", "ICSE", "State board"].map((b) => (
              <Chip key={b} active={ns.board === b} onClick={() => setNs({ ...ns, board: b })}>
                {b}
              </Chip>
            ))}
          </div>
          <Button
            block
            disabled={!ns.name.trim() || !ns.city.trim()}
            onClick={() => {
              const short = ns.name.split(" ").map((w) => w[0]).join("").slice(0, 3).toUpperCase();
              setSchools([...schools, { id: `s${Date.now()}`, name: ns.name, short, city: ns.city, state: "", board: ns.board, color: "#29205B", classes: "1 – 12", students: 0, description: "", active: true }]);
              setAdd(false);
              setNs({ name: "", city: "", board: "CBSE" });
              toast("School added and sent for verification");
            }}
          >
            Add school
          </Button>
        </div>
      </Sheet>
    </div>
  );
}
