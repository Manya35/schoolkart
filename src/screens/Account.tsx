import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Bell,
  BookMarked,
  ChevronDown,
  ChevronRight,
  CreditCard,
  Edit3,
  GraduationCap,
  Heart,
  HelpCircle,
  ImagePlus,
  LogOut,
  MapPin,
  Megaphone,
  Package,
  Receipt,
  RefreshCcw,
  RotateCcw,
  School,
  Shield,
  ShieldCheck,
  Store,
  Tag,
  UserCircle2,
  Users,
  Wallet,
  X,
} from "lucide-react";
import { useStore } from "../store/store";
import { CLASSES, DEMO_USERS, SCHOOLS } from "../data/seed";
import { Avatar, Logo, SchoolBadge } from "../components/Art";
import { Button, Chip, EmptyState, Field, Input, Sheet, StatusBadge, TextArea, TopBar, useToast } from "../components/ui";
import { cx, rupees, shortDate, timeAgo } from "../lib/format";
import type { Notification } from "../data/types";

function Row({ icon, label, hint, onClick, danger, badge }: { icon: React.ReactNode; label: string; hint?: string; onClick: () => void; danger?: boolean; badge?: number }) {
  return (
    <button onClick={onClick} className="flex w-full items-center gap-3 px-4 py-3 text-left transition hover:bg-canvas">
      <span className={cx("grid h-9 w-9 place-items-center rounded-xl", danger ? "bg-bad-50 text-bad" : "bg-canvas text-navy")}>{icon}</span>
      <span className="flex-1">
        <span className={cx("block text-[14px] font-medium", danger ? "text-bad" : "text-ink")}>{label}</span>
        {hint && <span className="block text-[12px] text-ink-soft">{hint}</span>}
      </span>
      {!!badge && <span className="rounded-full bg-sun px-2 py-0.5 text-[11px] font-bold text-navy">{badge}</span>}
      {!danger && <ChevronRight size={17} className="text-ink-faint" />}
    </button>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="px-5 pt-5">
      <h2 className="mb-2 px-1 text-[13px] font-semibold text-ink-soft">{title}</h2>
      <div className="divide-y divide-line overflow-hidden rounded-[22px] bg-white shadow-card">{children}</div>
    </section>
  );
}

export function Profile() {
  const nav = useNavigate();
  const toast = useToast();
  const { user, orders, wishlist, library, notifications, addresses, logout, loginAs, resetDemo, updateUser, can } = useStore();
  const [sheet, setSheet] = useState<null | "edit" | "addresses" | "payments" | "security" | "switch">(null);
  const [ed, setEd] = useState({ name: user?.name ?? "", cls: user?.cls ?? "", section: user?.section ?? "A" });

  if (!user)
    return (
      <div className="pb-8">
        <div className="ruled rounded-b-[36px] bg-navy px-6 pb-8 pt-6 text-white">
          <Logo onDark />
          <h1 className="mt-8 font-display text-[24px] font-bold">You're browsing as a guest</h1>
          <p className="mt-1 text-[13.5px] text-white/65">Sign in to buy, sell, save items and keep your notes in one library.</p>
          <div className="mt-5 flex gap-2">
            <Button variant="sun" onClick={() => nav("/login")}>
              Sign in
            </Button>
            <Button className="bg-white/10 shadow-none hover:bg-white/20" onClick={() => nav("/register")}>
              Create account
            </Button>
          </div>
        </div>
        <Group title="Explore">
          <Row icon={<School size={18} />} label="Browse schools" onClick={() => nav("/schools")} />
          <Row icon={<MapPin size={18} />} label="Change school" onClick={() => nav("/select-school?from=/profile")} />
          <Row icon={<HelpCircle size={18} />} label="Help & support" onClick={() => nav("/login")} />
        </Group>
      </div>
    );

  const school = SCHOOLS.find((s) => s.id === user.schoolId);
  const myOrders = orders.filter((o) => o.buyerId === user.id);
  const unread = notifications.filter((n) => !n.read).length;
  const roleLabel = { student: user.canSell ? "Student seller" : "Student", parent: "Parent", vendor: "Vendor", seller: "Seller", admin: "Administrator" }[user.role];

  return (
    <div className="pb-8">
      <div className="ruled relative rounded-b-[36px] bg-navy px-5 pb-6 pt-4 text-white">
        <div className="flex items-center justify-between">
          <h1 className="font-display text-[20px] font-semibold">Account</h1>
          <button onClick={() => setSheet("edit")} className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-[12.5px] font-semibold hover:bg-white/20">
            <Edit3 size={13} /> Edit
          </button>
        </div>
        <div className="mt-5 flex items-center gap-3.5">
          <Avatar name={user.name} size={60} color="#F6B93B" />
          <div className="min-w-0">
            <p className="truncate font-display text-[19px] font-semibold">{user.name}</p>
            <p className="truncate text-[12.5px] text-white/60">{user.email}</p>
            <span className="mt-1 inline-block rounded-md bg-white/15 px-2 py-0.5 text-[11px] font-semibold">{roleLabel}</span>
          </div>
        </div>
        {school && (
          <button onClick={() => nav("/select-school?from=/profile")} className="mt-4 flex w-full items-center gap-3 rounded-2xl bg-white/[0.08] p-3 text-left">
            <SchoolBadge short={school.short} color={school.color} size={36} />
            <span className="flex-1">
              <span className="block text-[13.5px] font-semibold">{school.name}</span>
              <span className="block text-[12px] text-white/60">{user.cls ? `Class ${user.cls}${user.section ? `, Section ${user.section}` : ""}` : "Add your class"}</span>
            </span>
            <span className="text-[12px] font-semibold text-sun">Change</span>
          </button>
        )}
      </div>

      {user.role === "admin" && (
        <div className="px-5 pt-4">
          <Button block size="lg" variant="dark" icon={<ShieldCheck size={18} />} onClick={() => nav("/admin")}>
            Open admin console
          </Button>
        </div>
      )}

      {user.role !== "admin" && (
        <div className="grid grid-cols-3 gap-2.5 px-5 pt-4">
          {[
            { l: "Orders", v: myOrders.length, to: "/orders", I: Package },
            { l: "Wishlist", v: wishlist.length, to: "/wishlist", I: Heart },
            { l: "Library", v: library.length, to: "/library", I: BookMarked },
          ].map(({ l, v, to, I }) => (
            <button key={l} onClick={() => nav(to)} className="rounded-[20px] bg-white p-3 text-left shadow-card">
              <I size={18} className="text-brand" />
              <p className="mt-2 font-display text-[20px] font-bold text-navy">{v}</p>
              <p className="text-[12px] text-ink-soft">{l}</p>
            </button>
          ))}
        </div>
      )}

      {user.role !== "admin" && (
        <Group title="Shopping">
          <Row icon={<Package size={18} />} label="My orders" onClick={() => nav("/orders")} />
          <Row icon={<Heart size={18} />} label="Wishlist" onClick={() => nav("/wishlist")} />
          <Row icon={<BookMarked size={18} />} label="My Library" hint="Notes you've bought" onClick={() => nav("/library")} />
          <Row icon={<MapPin size={18} />} label="Addresses" hint={`${addresses.length} saved`} onClick={() => setSheet("addresses")} />
          <Row icon={<Wallet size={18} />} label="Payment history" onClick={() => setSheet("payments")} />
        </Group>
      )}

      {can("sell") && (
        <Group title="Selling">
          <Row icon={<Store size={18} />} label="Seller dashboard" hint="Listings, orders and earnings" onClick={() => nav("/seller")} />
          <Row icon={<Tag size={18} />} label="List an item" onClick={() => nav("/sell")} />
        </Group>
      )}

      <Group title="Account">
        <Row icon={<Bell size={18} />} label="Notifications" badge={unread} onClick={() => nav("/notifications")} />
        <Row icon={<GraduationCap size={18} />} label="Schools" onClick={() => nav("/schools")} />
        <Row icon={<HelpCircle size={18} />} label="Help & support" onClick={() => nav("/support")} />
        <Row icon={<Shield size={18} />} label="Security & privacy" onClick={() => setSheet("security")} />
        <Row icon={<Users size={18} />} label="Switch demo account" hint="Student, parent, vendor or admin" onClick={() => setSheet("switch")} />
        <Row
          icon={<RotateCcw size={18} />}
          label="Reset demo data"
          onClick={() => {
            resetDemo();
            toast("Demo data reset");
            nav("/home");
          }}
        />
        <Row
          icon={<LogOut size={18} />}
          label="Sign out"
          danger
          onClick={() => {
            logout();
            toast("Signed out", "info");
            nav("/login");
          }}
        />
      </Group>
      <p className="px-5 pt-5 text-center text-[11.5px] text-ink-faint">SchoolKart prototype v1.0</p>

      <Sheet open={sheet === "edit"} onClose={() => setSheet(null)} title="Edit profile">
        <div className="space-y-4">
          <Field label="Name">
            <Input value={ed.name} onChange={(e) => setEd({ ...ed, name: e.target.value })} />
          </Field>
          <Field label="Class">
            <select value={ed.cls} onChange={(e) => setEd({ ...ed, cls: e.target.value })} className="h-12 w-full rounded-2xl border border-line bg-white px-3 text-[14px]">
              <option value="">Not set</option>
              {["1", "2", "3", "4", "5", ...CLASSES].map((c) => (
                <option key={c} value={c}>Class {c}</option>
              ))}
            </select>
          </Field>
          <div className="flex gap-2">
            {["A", "B", "C", "D"].map((s) => (
              <Chip key={s} active={ed.section === s} onClick={() => setEd({ ...ed, section: s })}>
                Section {s}
              </Chip>
            ))}
          </div>
          <Button
            block
            onClick={() => {
              if (ed.name.trim().length < 2) return toast("Enter your name", "bad");
              updateUser({ name: ed.name.trim(), cls: ed.cls || null, section: ed.section });
              setSheet(null);
              toast("Profile saved");
            }}
          >
            Save changes
          </Button>
        </div>
      </Sheet>

      <Sheet open={sheet === "addresses"} onClose={() => setSheet(null)} title="Saved addresses">
        {addresses.length === 0 ? (
          <p className="py-6 text-center text-[13px] text-ink-soft">Addresses you add at checkout are saved here.</p>
        ) : (
          addresses.map((a) => (
            <div key={a.line} className="mb-2 rounded-2xl bg-canvas p-3.5">
              <p className="text-[14px] font-semibold text-ink">{a.name}</p>
              <p className="text-[12.5px] text-ink-soft">
                {a.line}, {a.city}, {a.state} {a.pin}
              </p>
              <p className="text-[12.5px] text-ink-soft">+91 {a.phone}</p>
            </div>
          ))
        )}
      </Sheet>

      <Sheet open={sheet === "payments"} onClose={() => setSheet(null)} title="Payment history">
        {myOrders.map((o) => (
          <div key={o.id} className="flex items-center gap-3 border-b border-line py-3 last:border-0">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-canvas text-navy">
              <CreditCard size={16} />
            </span>
            <div className="flex-1">
              <p className="text-[13.5px] font-medium text-ink">{o.number}</p>
              <p className="text-[12px] text-ink-soft">
                {o.paymentMethod} • {shortDate(o.createdAt)}
              </p>
            </div>
            <div className="text-right">
              <p className="text-[13.5px] font-semibold">{rupees(o.total)}</p>
              <StatusBadge status={o.paymentStatus} />
            </div>
          </div>
        ))}
      </Sheet>

      <Sheet open={sheet === "security"} onClose={() => setSheet(null)} title="Security & privacy">
        <div className="space-y-2">
          {[
            ["Change password", "Last changed 3 months ago"],
            ["Download my data", "Get a copy of your orders, listings and profile"],
            ["Who can see my school and class", "Only you and moderators"],
          ].map(([t, d]) => (
            <button key={t} onClick={() => toast(`${t}: available in the full app`, "info")} className="flex w-full items-center justify-between rounded-2xl bg-canvas p-3.5 text-left">
              <span>
                <span className="block text-[14px] font-medium text-ink">{t}</span>
                <span className="block text-[12px] text-ink-soft">{d}</span>
              </span>
              <ChevronRight size={17} className="text-ink-faint" />
            </button>
          ))}
          <button onClick={() => toast("Account deletion requests are processed within 30 days", "info")} className="w-full rounded-2xl p-3.5 text-left text-[14px] font-medium text-bad hover:bg-bad-50">
            Delete my account
          </button>
        </div>
      </Sheet>

      <Sheet open={sheet === "switch"} onClose={() => setSheet(null)} title="Switch demo account">
        <div className="space-y-2">
          {DEMO_USERS.map((u) => (
            <button
              key={u.id}
              onClick={() => {
                loginAs(u);
                setSheet(null);
                toast(`Signed in as ${u.name}`);
                nav(u.role === "admin" ? "/admin" : "/home");
              }}
              className={cx("flex w-full items-center gap-3 rounded-2xl border-2 p-3 text-left", user.id === u.id ? "border-brand bg-brand-50" : "border-line")}
            >
              <Avatar name={u.name} size={40} color={u.role === "admin" ? "#29205B" : u.role === "vendor" ? "#2878D0" : u.role === "parent" ? "#219653" : "#6037C7"} />
              <span className="flex-1">
                <span className="block text-[14px] font-semibold text-ink">{u.name}</span>
                <span className="block text-[12px] capitalize text-ink-soft">{u.role === "student" ? "Student seller" : u.role}</span>
              </span>
            </button>
          ))}
        </div>
      </Sheet>
    </div>
  );
}

const KIND_ICON: Record<Notification["kind"], { I: typeof Bell; c: string }> = {
  order: { I: Package, c: "bg-lav text-brand" },
  listing: { I: Tag, c: "bg-sun-50 text-[#A8730A]" },
  payment: { I: Receipt, c: "bg-ok-50 text-ok" },
  account: { I: UserCircle2, c: "bg-info-50 text-info" },
  announcement: { I: Megaphone, c: "bg-navy text-sun" },
  refund: { I: RefreshCcw, c: "bg-warn-50 text-warn" },
};

export function Notifications() {
  const nav = useNavigate();
  const { notifications, markAllRead, markRead } = useStore();
  const [f, setF] = useState<"all" | "unread">("all");
  const list = notifications.filter((n) => f === "all" || !n.read);
  const unread = notifications.filter((n) => !n.read).length;
  return (
    <div className="pb-6">
      <TopBar
        title="Notifications"
        subtitle={unread ? `${unread} unread` : "All caught up"}
        right={
          unread > 0 ? (
            <button onClick={markAllRead} className="text-[12.5px] font-semibold text-brand">
              Mark all read
            </button>
          ) : undefined
        }
      />
      <div className="flex gap-2 px-5 pt-3">
        <Chip active={f === "all"} onClick={() => setF("all")}>All</Chip>
        <Chip active={f === "unread"} onClick={() => setF("unread")}>Unread ({unread})</Chip>
      </div>
      {list.length === 0 ? (
        <EmptyState icon={<Bell size={30} />} title="You're all caught up" body="Order updates, listing approvals and payments show up here." />
      ) : (
        <div className="space-y-2 px-5 pt-3">
          {list.map((n) => {
            const { I, c } = KIND_ICON[n.kind];
            return (
              <button
                key={n.id}
                onClick={() => {
                  markRead(n.id);
                  if (n.link) nav(n.link);
                }}
                className={cx("flex w-full gap-3 rounded-[20px] p-3.5 text-left transition", n.read ? "bg-white/60" : "bg-white shadow-card")}
              >
                <span className={cx("grid h-10 w-10 shrink-0 place-items-center rounded-2xl", c)}>
                  <I size={18} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-start justify-between gap-2">
                    <span className={cx("text-[13.5px] leading-snug", n.read ? "font-medium text-ink-soft" : "font-semibold text-ink")}>{n.title}</span>
                    {!n.read && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-brand" />}
                  </span>
                  <span className="mt-0.5 block text-[12.5px] leading-snug text-ink-soft">{n.body}</span>
                  <span className="mt-1 block text-[11px] text-ink-faint">{timeAgo(n.at)}</span>
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

const FAQ = [
  ["How do refunds work?", "If an item doesn't arrive or isn't as described, raise an issue within 48 hours of delivery. Approved refunds reach your original payment method in 3–5 working days."],
  ["Can I sell if I'm under 18?", "Yes, with a parent or guardian's consent on your account. Handovers happen only at approved pickup points or through delivery partners."],
  ["Why is my listing pending?", "Every listing and set of notes is checked by a moderator, usually within a few hours, to keep the marketplace safe."],
  ["Can I download notes I bought?", "Yes. Purchased notes open in My Library and can be downloaded. Each copy is watermarked with your account."],
];

export function Support() {
  const toast = useToast();
  const { tickets, addTicket } = useStore();
  const [open, setOpen] = useState(false);
  const [faq, setFaq] = useState<number | null>(0);
  const [cat, setCat] = useState("Order issue");
  const [subject, setSubject] = useState("");
  const [desc, setDesc] = useState("");
  const [img, setImg] = useState<string | null>(null);
  const [err, setErr] = useState<Record<string, string>>({});
  const fileRef = useRef<HTMLInputElement>(null);

  const submit = () => {
    const e: Record<string, string> = {};
    if (subject.trim().length < 4) e.subject = "Add a short subject";
    if (desc.trim().length < 10) e.desc = "Tell us a bit more so we can help";
    setErr(e);
    if (Object.keys(e).length) return;
    addTicket({ category: cat, subject: subject.trim(), description: desc.trim() });
    setOpen(false);
    setSubject("");
    setDesc("");
    setImg(null);
    toast("Ticket raised. We'll reply within 24 hours.");
  };

  return (
    <div className="pb-6">
      <TopBar title="Help & support" />
      <div className="px-5 pt-4">
        <div className="ruled rounded-[24px] bg-navy p-5 text-white">
          <h2 className="font-display text-[18px] font-semibold">Something wrong with an order?</h2>
          <p className="mt-1 text-[13px] text-white/65">Raise a ticket and a support agent will reply within 24 hours.</p>
          <Button variant="sun" size="sm" className="mt-4" onClick={() => setOpen(true)}>
            Raise a ticket
          </Button>
        </div>
      </div>

      <section className="px-5 pt-6">
        <h2 className="mb-2 font-display text-[16px] font-semibold text-navy">Your tickets</h2>
        {tickets.length === 0 ? (
          <p className="rounded-2xl bg-white p-4 text-[13px] text-ink-soft shadow-card">No tickets yet.</p>
        ) : (
          <div className="space-y-2">
            {tickets.map((t) => (
              <div key={t.id} className="rounded-[20px] bg-white p-3.5 shadow-card">
                <div className="flex items-center justify-between">
                  <span className="text-[11.5px] font-semibold text-ink-soft">{t.category}</span>
                  <StatusBadge status={t.status} />
                </div>
                <p className="mt-1 text-[14px] font-semibold text-ink">{t.subject}</p>
                <p className="text-[12.5px] text-ink-soft">{t.description}</p>
                <p className="mt-1 text-[11px] text-ink-faint">{timeAgo(t.createdAt)}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="px-5 pt-6">
        <h2 className="mb-2 font-display text-[16px] font-semibold text-navy">Common questions</h2>
        <div className="divide-y divide-line overflow-hidden rounded-[20px] bg-white shadow-card">
          {FAQ.map(([q, a], i) => (
            <div key={q}>
              <button onClick={() => setFaq(faq === i ? null : i)} aria-expanded={faq === i} className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left text-[14px] font-medium text-ink">
                {q}
                <ChevronDown size={17} className={cx("shrink-0 text-ink-faint transition", faq === i && "rotate-180")} />
              </button>
              {faq === i && <p className="animate-fade-in px-4 pb-4 text-[13px] leading-relaxed text-ink-soft">{a}</p>}
            </div>
          ))}
        </div>
      </section>

      <Sheet
        open={open}
        onClose={() => setOpen(false)}
        title="Raise a ticket"
        footer={
          <Button block onClick={submit}>
            Submit ticket
          </Button>
        }
      >
        <div className="space-y-4">
          <div>
            <p className="mb-2 text-[13px] font-medium text-ink">What's it about?</p>
            <div className="flex flex-wrap gap-2">
              {["Order issue", "Payment or refund", "Listing", "Notes access", "Account", "Report a user"].map((c) => (
                <Chip key={c} active={cat === c} onClick={() => setCat(c)}>
                  {c}
                </Chip>
              ))}
            </div>
          </div>
          <Field label="Subject" error={err.subject}>
            <Input value={subject} onChange={(e) => setSubject(e.target.value)} invalid={!!err.subject} placeholder="e.g. Wrong size delivered" />
          </Field>
          <Field label="Describe the problem" error={err.desc}>
            <TextArea rows={4} value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="Order number, what happened, what you'd like us to do" className={err.desc ? "border-bad" : ""} />
          </Field>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            hidden
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              const r = new FileReader();
              r.onload = () => setImg(r.result as string);
              r.readAsDataURL(f);
            }}
          />
          {img ? (
            <div className="relative h-24 w-24 overflow-hidden rounded-2xl">
              <img src={img} alt="Attachment" className="h-full w-full object-cover" />
              <button onClick={() => setImg(null)} aria-label="Remove attachment" className="absolute right-1 top-1 grid h-6 w-6 place-items-center rounded-full bg-navy/80 text-white">
                <X size={13} />
              </button>
            </div>
          ) : (
            <button onClick={() => fileRef.current?.click()} className="flex items-center gap-2 rounded-2xl border-2 border-dashed border-line px-4 py-3 text-[13px] font-medium text-ink-soft">
              <ImagePlus size={17} /> Attach a photo (optional)
            </button>
          )}
        </div>
      </Sheet>
    </div>
  );
}
