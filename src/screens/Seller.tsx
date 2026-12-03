import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CheckCircle2, ChevronRight, Edit3, Eye, EyeOff, FileText, IndianRupee, Package, Plus, Send, Trash2, Upload } from "lucide-react";
import { useStore } from "../store/store";
import { NoteCover, ProductArt } from "../components/Art";
import { Button, Chip, EmptyState, Field, Input, Segmented, Sheet, StatusBadge, TopBar, useToast } from "../components/ui";
import { cx, rupees, shortDate, timeAgo } from "../lib/format";
import type { Product } from "../data/types";

const COMMISSION = 0.1;

export default function SellerDashboard() {
  const nav = useNavigate();
  const toast = useToast();
  const { user, products, notes, orders, updateListing, deleteListing, advanceOrder } = useStore();
  const [tab, setTab] = useState<"overview" | "listings" | "orders" | "sales">("overview");
  const [filter, setFilter] = useState("All");
  const [menu, setMenu] = useState<Product | null>(null);
  const [editPrice, setEditPrice] = useState<Product | null>(null);
  const [price, setPrice] = useState("");
  const [vacation, setVacation] = useState(false);

  const mine = products.filter((p) => p.sellerId === user!.id);
  const myNotes = notes.filter((n) => user && n.uploader.startsWith(user.name.split(" ")[0]) && n.status !== "Approved");
  const myIds = new Set(mine.map((p) => p.id));
  const received = orders.filter((o) => o.items.some((i) => i.kind === "product" && myIds.has(i.refId)));
  const completed = received.filter((o) => o.status === "Delivered");
  const revenue = completed.reduce((a, o) => a + o.items.filter((i) => myIds.has(i.refId)).reduce((s, i) => s + i.unitPrice * i.qty, 0), 0);
  const active = mine.filter((p) => p.status === "Approved");
  const pending = mine.filter((p) => p.status === "Pending Review").length + myNotes.filter((n) => n.status === "Pending Review").length;
  const list = mine.filter((p) => filter === "All" || p.status === filter);

  const stat = (label: string, value: string | number, tone: string, onClick?: () => void) => (
    <button onClick={onClick} className="rounded-[20px] bg-white p-3.5 text-left shadow-card">
      <p className={cx("font-display text-[24px] font-bold", tone)}>{value}</p>
      <p className="text-[12px] text-ink-soft">{label}</p>
    </button>
  );

  return (
    <div className="pb-6">
      <TopBar title="Seller dashboard" subtitle={user!.role === "vendor" ? "Your store" : "Your listings and sales"} back={false} right={<Button size="sm" icon={<Plus size={15} />} onClick={() => nav("/sell")}>List</Button>} />
      <div className="px-5 pt-3">
        <Segmented
          value={tab}
          onChange={setTab}
          options={[
            { v: "overview", label: "Overview" },
            { v: "listings", label: "Listings" },
            { v: "orders", label: "Orders", count: received.filter((o) => o.status !== "Delivered" && o.status !== "Cancelled").length || undefined },
            { v: "sales", label: "Sales" },
          ]}
        />
      </div>

      {tab === "overview" && (
        <div className="space-y-3 px-5 pt-4">
          <div className="ruled relative overflow-hidden rounded-[24px] bg-navy p-5 text-white">
            <p className="text-[12.5px] text-white/60">Earnings after 10% platform fee</p>
            <p className="mt-1 font-display text-[32px] font-bold">{rupees(Math.round(revenue * (1 - COMMISSION)))}</p>
            <p className="text-[12px] text-white/60">
              From {completed.length} completed sale{completed.length === 1 ? "" : "s"} • {rupees(revenue)} gross
            </p>
            <IndianRupee size={90} className="absolute -bottom-4 -right-3 text-white/[0.06]" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            {stat("Active listings", active.length, "text-navy", () => { setTab("listings"); setFilter("Approved"); })}
            {stat("Pending review", pending, "text-[#A8730A]", () => { setTab("listings"); setFilter("Pending Review"); })}
            {stat("Total orders", received.length, "text-brand", () => setTab("orders"))}
            {stat("Completed sales", completed.length, "text-ok", () => setTab("sales"))}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <button onClick={() => nav("/sell")} className="flex items-center gap-2.5 rounded-[20px] bg-lav p-3.5 text-left">
              <Package size={19} className="text-brand" />
              <span className="text-[13px] font-semibold text-navy">List an item</span>
            </button>
            <button onClick={() => nav("/sell/notes")} className="flex items-center gap-2.5 rounded-[20px] bg-sun-50 p-3.5 text-left">
              <Upload size={19} className="text-[#A8730A]" />
              <span className="text-[13px] font-semibold text-navy">Upload notes</span>
            </button>
          </div>
          {received.length > 0 && (
            <div className="rounded-[20px] bg-white p-4 shadow-card">
              <div className="mb-1 flex items-center justify-between">
                <h3 className="font-display text-[15px] font-semibold text-navy">Latest order</h3>
                <button onClick={() => setTab("orders")} className="text-[12.5px] font-semibold text-brand">
                  All orders
                </button>
              </div>
              <OrderLine o={received[0]} />
            </div>
          )}
          <div className="rounded-[20px] bg-white p-4 shadow-card">
            <h3 className="font-display text-[15px] font-semibold text-navy">Store settings</h3>
            <label className="mt-2 flex items-center justify-between py-1.5 text-[13.5px] text-ink">
              <span>
                Vacation mode
                <span className="block text-[12px] text-ink-soft">Hide all listings while you're away</span>
              </span>
              <input type="checkbox" checked={vacation} onChange={(e) => { setVacation(e.target.checked); toast(e.target.checked ? "Listings hidden" : "Listings visible again", "info"); }} className="h-5 w-5 accent-brand" />
            </label>
            <Link to="/profile" className="flex items-center justify-between border-t border-line pt-2.5 text-[13.5px] text-ink">
              Payout account and profile <ChevronRight size={16} className="text-ink-faint" />
            </Link>
          </div>
        </div>
      )}

      {tab === "listings" && (
        <div className="pt-4">
          <div className="no-scrollbar flex gap-2 overflow-x-auto px-5">
            {["All", "Approved", "Pending Review", "Draft", "Rejected", "Sold", "Inactive"].map((s) => (
              <Chip key={s} active={filter === s} onClick={() => setFilter(s)}>
                {s === "Approved" ? "Live" : s} ({s === "All" ? mine.length : mine.filter((p) => p.status === s).length})
              </Chip>
            ))}
          </div>
          <div className="space-y-2.5 px-5 pt-3">
            {list.length === 0 && <EmptyState icon={<Package size={28} />} title="No listings here" body="Listings with this status will show up here." action={<Button onClick={() => nav("/sell")}>List an item</Button>} />}
            {list.map((p) => (
              <button key={p.id} onClick={() => setMenu(p)} className="flex w-full gap-3 rounded-[20px] bg-white p-2.5 text-left shadow-card">
                <ProductArt art={p.art} tint={p.tint} images={p.images} className="h-[72px] w-[72px] shrink-0" rounded="rounded-[14px]" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13.5px] font-semibold text-ink">{p.title}</p>
                  <p className="text-[12px] text-ink-soft">
                    {p.category} • {shortDate(p.createdAt)}
                  </p>
                  <div className="mt-1.5 flex items-center gap-2">
                    <span className="text-[14px] font-bold text-navy">{rupees(p.price)}</span>
                    <StatusBadge status={p.status} />
                  </div>
                  {p.status === "Rejected" && p.rejectReason && <p className="mt-1 text-[11.5px] text-bad">Reason: {p.rejectReason}</p>}
                </div>
                <ChevronRight size={18} className="mt-6 text-ink-faint" />
              </button>
            ))}
            {filter === "All" && myNotes.length > 0 && (
              <>
                <p className="pt-3 text-[13px] font-semibold text-navy">Notes you uploaded</p>
                {myNotes.map((n) => (
                  <div key={n.id} className="flex gap-3 rounded-[20px] bg-white p-2.5 shadow-card">
                    <NoteCover color={n.color} subject={n.subject} cls={n.cls} className="h-[72px] w-[58px]" small />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13.5px] font-semibold text-ink">{n.title}</p>
                      <p className="text-[12px] text-ink-soft">
                        Class {n.cls} • {n.subject}
                      </p>
                      <div className="mt-1.5 flex items-center gap-2">
                        <span className="text-[14px] font-bold text-navy">{n.price ? rupees(n.price) : "Free"}</span>
                        <StatusBadge status={n.status} />
                      </div>
                    </div>
                  </div>
                ))}
              </>
            )}
          </div>
        </div>
      )}

      {tab === "orders" && (
        <div className="space-y-2.5 px-5 pt-4">
          {received.length === 0 ? (
            <EmptyState icon={<Package size={28} />} title="No orders yet" body="When someone buys your listing, it shows up here with what to do next." />
          ) : (
            received.map((o) => (
              <div key={o.id} className="rounded-[20px] bg-white p-3.5 shadow-card">
                <OrderLine o={o} />
                {o.status !== "Delivered" && o.status !== "Cancelled" && (
                  <Button
                    size="sm"
                    variant="secondary"
                    className="mt-3 w-full"
                    icon={<CheckCircle2 size={15} />}
                    onClick={() => {
                      advanceOrder(o.id);
                      toast("Buyer notified");
                    }}
                  >
                    {o.status === "Placed" ? "Confirm order" : o.status === "Confirmed" ? "Mark as packed" : o.status === "Processing" ? (o.method === "Pickup" ? "Mark ready for pickup" : "Mark as shipped") : "Mark as handed over"}
                  </Button>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {tab === "sales" && (
        <div className="px-5 pt-4">
          <div className="rounded-[20px] bg-white shadow-card">
            {completed.length === 0 && <p className="p-5 text-center text-[13px] text-ink-soft">Completed sales appear here once buyers receive their items.</p>}
            {completed.map((o) => {
              const gross = o.items.filter((i) => myIds.has(i.refId)).reduce((s, i) => s + i.unitPrice * i.qty, 0);
              return (
                <div key={o.id} className="flex items-center gap-3 border-b border-line p-3.5 last:border-0">
                  <span className="grid h-9 w-9 place-items-center rounded-xl bg-ok-50 text-ok">
                    <IndianRupee size={16} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13.5px] font-semibold text-ink">{o.items[0].title}</p>
                    <p className="text-[12px] text-ink-soft">
                      {o.buyerName} • {shortDate(o.createdAt)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[14px] font-bold text-ok">+{rupees(Math.round(gross * (1 - COMMISSION)))}</p>
                    <p className="text-[11px] text-ink-faint">fee {rupees(Math.round(gross * COMMISSION))}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <Sheet open={!!menu} onClose={() => setMenu(null)} title={menu?.title}>
        {menu && (
          <div className="space-y-1 pb-2">
            {[
              { l: "View listing", I: Eye, f: () => nav(`/buy/${menu.id}`) },
              { l: "Change price", I: Edit3, f: () => { setPrice(String(menu.price)); setEditPrice(menu); }, show: menu.status !== "Sold" },
              { l: "Submit for review", I: Send, f: () => { updateListing(menu.id, { status: "Pending Review", rejectReason: undefined }); toast("Sent for review"); }, show: menu.status === "Draft" || menu.status === "Rejected" },
              { l: "Mark as sold", I: CheckCircle2, f: () => { updateListing(menu.id, { status: "Sold", stock: 0 }); toast("Marked as sold"); }, show: menu.status === "Approved" },
              { l: menu.status === "Inactive" ? "Show listing again" : "Hide listing", I: menu.status === "Inactive" ? Eye : EyeOff, f: () => { updateListing(menu.id, { status: menu.status === "Inactive" ? "Approved" : "Inactive" }); toast(menu.status === "Inactive" ? "Listing is live again" : "Listing hidden", "info"); }, show: menu.status === "Approved" || menu.status === "Inactive" },
              { l: "Delete listing", I: Trash2, f: () => { deleteListing(menu.id); toast("Listing deleted", "info"); }, danger: true, show: menu.status !== "Sold" },
            ]
              .filter((a) => a.show !== false)
              .map(({ l, I, f, danger }) => (
                <button
                  key={l}
                  onClick={() => {
                    setMenu(null);
                    f();
                  }}
                  className={cx("flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-left text-[14px] font-medium hover:bg-canvas", danger ? "text-bad" : "text-ink")}
                >
                  <I size={18} /> {l}
                </button>
              ))}
          </div>
        )}
      </Sheet>
      <Sheet open={!!editPrice} onClose={() => setEditPrice(null)} title="Change price">
        <Field label="New price">
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 font-semibold text-ink-soft">₹</span>
            <Input value={price} onChange={(e) => setPrice(e.target.value)} inputMode="numeric" className="pl-8" />
          </div>
        </Field>
        <Button
          block
          className="mt-4"
          disabled={!Number(price)}
          onClick={() => {
            updateListing(editPrice!.id, { price: Number(price) });
            setEditPrice(null);
            toast("Price updated");
          }}
        >
          Save price
        </Button>
      </Sheet>
    </div>
  );
}

function OrderLine({ o }: { o: import("../data/types").Order }) {
  return (
    <div className="flex items-start gap-3">
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-lav text-brand">
        <Package size={18} />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <p className="truncate text-[13.5px] font-semibold text-ink">{o.items[0].title}</p>
          <StatusBadge status={o.status} />
        </div>
        <p className="text-[12px] text-ink-soft">
          {o.buyerName} • {o.method} • {timeAgo(o.createdAt)}
        </p>
        <p className="mt-0.5 text-[13px] font-semibold text-navy">{rupees(o.items[0].unitPrice * o.items[0].qty)}</p>
      </div>
    </div>
  );
}
