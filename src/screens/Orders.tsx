import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Check, FileText, HelpCircle, MapPin, Package, Receipt, Star, Store, Wand2 } from "lucide-react";
import { ORDER_FLOW, useStore } from "../store/store";
import { NoteCover, ProductArt } from "../components/Art";
import { Button, EmptyState, Segmented, Sheet, StatusBadge, TopBar, useToast } from "../components/ui";
import { addDays, cx, rupees, shortDate, timeAgo } from "../lib/format";
import type { Order } from "../data/types";

function Thumb({ o }: { o: Order }) {
  const { products, notes } = useStore();
  const first = o.items[0];
  if (first.kind === "note") {
    const n = notes.find((x) => x.id === first.refId);
    return <NoteCover color={n?.color ?? "#6037C7"} subject={n?.subject ?? "Notes"} cls={n?.cls ?? ""} className="h-16 w-[52px]" small />;
  }
  const p = products.find((x) => x.id === first.refId);
  return <ProductArt art={p?.art ?? "book"} tint={p?.tint ?? "#F4F0FF"} images={p?.images} className="h-16 w-16" rounded="rounded-xl" />;
}

export function Orders() {
  const nav = useNavigate();
  const { orders, user } = useStore();
  const [tab, setTab] = useState<"all" | "active" | "done">("all");
  const mine = orders.filter((o) => o.buyerId === user?.id);
  const list = mine.filter((o) => (tab === "all" ? true : tab === "active" ? !["Delivered", "Cancelled", "Refunded"].includes(o.status) : ["Delivered", "Cancelled", "Refunded"].includes(o.status)));
  return (
    <div className="pb-6">
      <TopBar title="My orders" subtitle={`${mine.length} orders`} />
      <div className="px-5 pt-3">
        <Segmented
          value={tab}
          onChange={setTab}
          options={[
            { v: "all", label: "All" },
            { v: "active", label: "In progress" },
            { v: "done", label: "Completed" },
          ]}
        />
      </div>
      {list.length === 0 ? (
        <EmptyState icon={<Receipt size={30} />} title={tab === "active" ? "Nothing on the way" : "No orders yet"} body="When you buy notes or products, you can track them here." action={<Button onClick={() => nav("/buy")}>Start shopping</Button>} />
      ) : (
        <div className="space-y-2.5 px-5 pt-4">
          {list.map((o) => (
            <Link key={o.id} to={`/orders/${o.id}`} className="block rounded-[20px] bg-white p-3.5 shadow-card">
              <div className="flex items-center justify-between">
                <span className="text-[12px] font-semibold text-ink-soft">{o.number}</span>
                <StatusBadge status={o.items.every((i) => i.kind === "note") && o.status === "Delivered" ? "Delivered" : o.status} />
              </div>
              <div className="mt-2.5 flex items-center gap-3">
                <Thumb o={o} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[14px] font-semibold text-ink">{o.items[0].title}</p>
                  {o.items.length > 1 && <p className="text-[12px] text-ink-soft">+ {o.items.length - 1} more item{o.items.length > 2 ? "s" : ""}</p>}
                  <p className="mt-0.5 text-[12px] text-ink-soft">
                    {shortDate(o.createdAt)} • {o.paymentStatus}
                  </p>
                </div>
                <span className="font-display text-[15px] font-bold text-navy">{rupees(o.total)}</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export function OrderDetail() {
  const { id } = useParams();
  const nav = useNavigate();
  const toast = useToast();
  const { orders, cancelOrder, advanceOrder } = useStore();
  const [confirm, setConfirm] = useState(false);
  const [rate, setRate] = useState(0);
  const o = orders.find((x) => x.id === id);
  if (!o) return null;
  const digitalOnly = o.items.every((i) => i.kind === "note");
  const idx = ORDER_FLOW.indexOf(o.status);
  const cancelled = o.status === "Cancelled" || o.status === "Refunded";
  const canCancel = !digitalOnly && (o.status === "Placed" || o.status === "Confirmed");
  const labels: Record<string, string> = {
    Placed: "Order placed",
    Confirmed: "Seller confirmed",
    Processing: o.method === "Pickup" ? "Being packed for pickup" : "Being packed",
    Shipped: o.method === "Pickup" ? "Ready for pickup" : "Shipped",
    Delivered: o.method === "Pickup" ? "Picked up" : "Delivered",
  };

  return (
    <div className="pb-8">
      <TopBar title={`Order ${o.number}`} subtitle={`Placed ${timeAgo(o.createdAt)}`} />
      <div className="space-y-3 px-5 pt-4">
        {!digitalOnly && (
          <div className="rounded-[22px] bg-white p-4 shadow-card">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-display text-[15px] font-semibold text-navy">{cancelled ? "Order cancelled" : o.status === "Delivered" ? "Order complete" : `Expected by ${addDays(o.createdAt, 4)}`}</h2>
              <StatusBadge status={o.status} />
            </div>
            {cancelled ? (
              <p className="text-[13px] text-ink-soft">{o.paymentStatus === "Refunded" ? "Your refund is on its way and should reach you in 3–5 working days." : "This order was cancelled before payment."}</p>
            ) : (
              <ol className="relative ml-1">
                {ORDER_FLOW.map((s, i) => {
                  const done = i <= idx;
                  return (
                    <li key={s} className="relative flex gap-3 pb-4 last:pb-0">
                      {i < ORDER_FLOW.length - 1 && <span className={cx("absolute left-[11px] top-6 h-[calc(100%-20px)] w-0.5", i < idx ? "bg-ok" : "bg-line")} />}
                      <span className={cx("relative z-10 grid h-6 w-6 shrink-0 place-items-center rounded-full", done ? "bg-ok text-white" : "border-2 border-line bg-white")}>{done && <Check size={13} strokeWidth={3} />}</span>
                      <div>
                        <p className={cx("text-[13.5px] font-semibold", done ? "text-ink" : "text-ink-faint")}>{labels[s]}</p>
                        {i === idx && <p className="text-[12px] text-ink-soft">{i === 0 ? shortDate(o.createdAt) : "Latest update"}</p>}
                      </div>
                    </li>
                  );
                })}
              </ol>
            )}
            {!cancelled && o.status !== "Delivered" && (
              <button
                onClick={() => {
                  advanceOrder(o.id);
                  toast("Status updated", "info");
                }}
                className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-lav px-3 py-2 text-[12px] font-semibold text-brand-700"
              >
                <Wand2 size={13} /> Demo: move to next status
              </button>
            )}
          </div>
        )}

        <div className="rounded-[22px] bg-white p-4 shadow-card">
          <h2 className="mb-2 font-display text-[15px] font-semibold text-navy">Items</h2>
          {o.items.map((i) => (
            <div key={i.refId + (i.size ?? "")} className="flex items-center gap-3 border-b border-line py-2.5 last:border-0">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-canvas text-brand">{i.kind === "note" ? <FileText size={17} /> : <Package size={17} />}</span>
              <div className="min-w-0 flex-1">
                <Link to={i.kind === "note" ? `/learn/${i.refId}` : `/buy/${i.refId}`} className="block truncate text-[13.5px] font-semibold text-ink">
                  {i.title}
                </Link>
                <p className="text-[12px] text-ink-soft">
                  {i.sellerName}
                  {i.size && ` • Size ${i.size}`} • Qty {i.qty}
                </p>
                {i.kind === "note" && (
                  <button onClick={() => nav(`/library/${i.refId}`)} className="mt-0.5 text-[12px] font-semibold text-ok">
                    Delivered digitally • Open in library
                  </button>
                )}
              </div>
              <span className="text-[13.5px] font-semibold">{rupees(i.unitPrice * i.qty)}</span>
            </div>
          ))}
        </div>

        {!digitalOnly && (
          <div className="rounded-[22px] bg-white p-4 shadow-card">
            <h2 className="mb-2 flex items-center gap-2 font-display text-[15px] font-semibold text-navy">
              {o.method === "Pickup" ? <Store size={16} /> : <MapPin size={16} />} {o.method === "Pickup" ? "Pickup" : "Delivery address"}
            </h2>
            {o.address ? (
              <p className="text-[13px] leading-relaxed text-ink-soft">
                <span className="font-semibold text-ink">{o.address.name}</span>
                <br />
                {o.address.line}, {o.address.city}, {o.address.state} {o.address.pin}
              </p>
            ) : (
              <p className="text-[13px] text-ink-soft">
                Show pickup code <span className="font-mono font-bold tracking-widest text-navy">{o.number.slice(-4)}</span> at the approved pickup point.
              </p>
            )}
          </div>
        )}

        <div className="rounded-[22px] bg-white p-4 shadow-card">
          <h2 className="mb-2 font-display text-[15px] font-semibold text-navy">Payment</h2>
          {[
            ["Subtotal", rupees(o.subtotal)],
            o.discount ? ["Discount", `−${rupees(o.discount)}`] : null,
            !digitalOnly ? ["Delivery", o.deliveryFee ? rupees(o.deliveryFee) : "Free"] : null,
            ["Total", rupees(o.total)],
            ["Method", o.paymentMethod],
          ]
            .filter(Boolean)
            .map((r) => {
              const [k, v] = r as string[];
              return (
                <div key={k} className={cx("flex justify-between py-1 text-[13px]", k === "Total" && "font-semibold")}>
                  <span className="text-ink-soft">{k}</span>
                  <span className="text-ink">{v}</span>
                </div>
              );
            })}
          <div className="mt-1 flex items-center justify-between">
            <span className="text-[13px] text-ink-soft">Status</span>
            <StatusBadge status={o.paymentStatus} />
          </div>
        </div>

        {o.status === "Delivered" && !digitalOnly && (
          <div className="rounded-[22px] bg-white p-4 shadow-card">
            <h2 className="font-display text-[15px] font-semibold text-navy">How was it?</h2>
            <div className="mt-2 flex gap-1.5">
              {[1, 2, 3, 4, 5].map((s) => (
                <button
                  key={s}
                  aria-label={`${s} star`}
                  onClick={() => {
                    setRate(s);
                    toast("Thanks for the review");
                  }}
                >
                  <Star size={28} className={s <= rate ? "fill-sun text-sun" : "text-line"} />
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="flex gap-2.5 pt-1">
          <Button variant="ghost" className="flex-1" icon={<HelpCircle size={17} />} onClick={() => nav("/support")}>
            Get help
          </Button>
          {canCancel && (
            <Button variant="danger" className="flex-1" onClick={() => setConfirm(true)}>
              Cancel order
            </Button>
          )}
        </div>
      </div>

      <Sheet open={confirm} onClose={() => setConfirm(false)} title="Cancel this order?">
        <p className="text-[13.5px] leading-relaxed text-ink-soft">
          {o.paymentStatus === "Paid" ? `${rupees(o.total)} will be refunded to your ${o.paymentMethod} account in 3–5 working days.` : "Nothing has been charged, so there's no refund to process."}
        </p>
        <div className="mt-5 flex gap-2">
          <Button variant="ghost" className="flex-1" onClick={() => setConfirm(false)}>
            Keep order
          </Button>
          <Button
            variant="danger"
            className="flex-1"
            onClick={() => {
              cancelOrder(o.id);
              setConfirm(false);
              toast("Order cancelled", "info");
            }}
          >
            Cancel order
          </Button>
        </div>
      </Sheet>
    </div>
  );
}
