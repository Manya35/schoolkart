import { useMemo, useState } from "react";
import { Link, Navigate, useLocation, useNavigate, useParams } from "react-router-dom";
import { AlertTriangle, Banknote, Check, CreditCard, Landmark, Loader2, MapPin, Plus, ShoppingCart, Smartphone, Store, Tag, Trash2, Truck, X } from "lucide-react";
import { COUPONS, useStore } from "../store/store";
import { NoteCover, ProductArt } from "../components/Art";
import { Button, EmptyState, Field, Input, Qty, Stepper, TopBar, useToast } from "../components/ui";
import { addDays, cx, rupees } from "../lib/format";
import type { Address, CartItem } from "../data/types";

function useLines(items: CartItem[]) {
  const { products, notes } = useStore();
  return items
    .map((it) => {
      if (it.kind === "product") {
        const p = products.find((x) => x.id === it.refId);
        return p ? { it, kind: "product" as const, p, title: p.title, price: p.price, orig: p.originalPrice, seller: p.sellerName, unavailable: p.stock < it.qty || p.status !== "Approved" } : null;
      }
      const n = notes.find((x) => x.id === it.refId);
      return n ? { it, kind: "note" as const, n, title: n.title, price: n.price, orig: undefined, seller: n.uploader, unavailable: false } : null;
    })
    .filter(Boolean) as Array<{ it: CartItem; kind: "product" | "note"; p?: any; n?: any; title: string; price: number; orig?: number; seller: string; unavailable: boolean }>;
}

function Summary({ items, method }: { items: CartItem[]; method: "Delivery" | "Pickup" }) {
  const { totals, coupon } = useStore();
  const t = totals(items, method);
  const row = (k: string, v: string, cls?: string) => (
    <div className="flex justify-between py-1 text-[13.5px]">
      <span className="text-ink-soft">{k}</span>
      <span className={cx("font-medium text-ink", cls)}>{v}</span>
    </div>
  );
  return (
    <div className="rounded-[22px] bg-white p-4 shadow-card">
      <h3 className="mb-1.5 font-display text-[15px] font-semibold text-navy">Price details</h3>
      {row(`Subtotal (${items.length} item${items.length > 1 ? "s" : ""})`, rupees(t.subtotal))}
      {t.mrpSavings > 0 && row("Savings on MRP", `−${rupees(t.mrpSavings)}`, "text-ok")}
      {t.discount > 0 && row(`Coupon ${coupon}`, `−${rupees(t.discount)}`, "text-ok")}
      {t.hasPhysical && row("Delivery", t.deliveryFee ? rupees(t.deliveryFee) : "Free", t.deliveryFee ? "" : "text-ok")}
      {row("Taxes", "Included")}
      <div className="mt-2 flex justify-between border-t border-dashed border-line pt-3">
        <span className="font-display text-[15px] font-semibold text-navy">Total</span>
        <span className="font-display text-[18px] font-bold text-navy">{rupees(t.total)}</span>
      </div>
    </div>
  );
}

export function Cart() {
  const nav = useNavigate();
  const toast = useToast();
  const { cart, setQty, removeFromCart, totals, applyCoupon, coupon, removeCoupon } = useStore();
  const lines = useLines(cart);
  const [code, setCode] = useState("");
  const [codeErr, setCodeErr] = useState("");
  const t = totals();

  if (cart.length === 0)
    return (
      <div>
        <TopBar title="Cart" />
        <EmptyState
          icon={<ShoppingCart size={30} />}
          title="Your cart is empty"
          body="Add notes, uniforms or books and they'll wait here until you're ready."
          action={
            <div className="flex gap-2">
              <Button variant="secondary" onClick={() => nav("/learn")}>Browse notes</Button>
              <Button onClick={() => nav("/buy")}>Shop products</Button>
            </div>
          }
        />
      </div>
    );

  return (
    <div className="flex min-h-full flex-col">
      <TopBar title="Cart" subtitle={`${cart.length} item${cart.length > 1 ? "s" : ""}`} />
      <div className="flex-1 space-y-2.5 px-5 pt-4">
        {lines.map((l) => (
          <div key={l.it.key} className={cx("flex gap-3 rounded-[20px] bg-white p-2.5 shadow-card", l.unavailable && "ring-2 ring-bad/30")}>
            <Link to={l.kind === "product" ? `/buy/${l.p.id}` : `/learn/${l.n.id}`} className="shrink-0">
              {l.kind === "product" ? <ProductArt art={l.p.art} tint={l.p.tint} images={l.p.images} className="h-[84px] w-[84px]" rounded="rounded-[14px]" /> : <NoteCover color={l.n.color} subject={l.n.subject} cls={l.n.cls} className="h-[84px] w-[68px]" small />}
            </Link>
            <div className="min-w-0 flex-1">
              <div className="flex items-start gap-2">
                <p className="line-clamp-2 flex-1 text-[13.5px] font-semibold leading-snug text-ink">{l.title}</p>
                <button onClick={() => { removeFromCart(l.it.key); toast("Removed from cart", "info"); }} aria-label={`Remove ${l.title}`} className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-ink-faint hover:bg-bad-50 hover:text-bad">
                  <Trash2 size={15} />
                </button>
              </div>
              <p className="mt-0.5 text-[11.5px] text-ink-soft">
                {l.seller}
                {l.it.size && ` • Size ${l.it.size}`}
                {l.kind === "note" && " • PDF"}
              </p>
              {l.unavailable && (
                <p className="mt-1 flex items-center gap-1 text-[11.5px] font-medium text-bad">
                  <AlertTriangle size={12} /> No longer available in this quantity
                </p>
              )}
              <div className="mt-2 flex items-center justify-between">
                <span className="text-[15px] font-bold text-navy">{rupees(l.price * l.it.qty)}</span>
                {l.kind === "product" && l.p.stock > 1 ? <Qty value={l.it.qty} onChange={(n) => setQty(l.it.key, n)} max={Math.min(5, l.p.stock)} /> : <span className="text-[11.5px] text-ink-faint">Qty 1</span>}
              </div>
            </div>
          </div>
        ))}

        <div className="rounded-[20px] bg-white p-3.5 shadow-card">
          {coupon ? (
            <div className="flex items-center gap-3">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-ok-50 text-ok">
                <Tag size={17} />
              </span>
              <div className="flex-1">
                <p className="text-[13.5px] font-semibold text-ink">{coupon} applied</p>
                <p className="text-[12px] text-ok">You save {rupees(t.discount)}</p>
              </div>
              <button onClick={removeCoupon} aria-label="Remove coupon" className="grid h-8 w-8 place-items-center rounded-full bg-canvas text-ink-soft">
                <X size={15} />
              </button>
            </div>
          ) : (
            <>
              <div className="flex gap-2">
                <Input value={code} onChange={(e) => { setCode(e.target.value); setCodeErr(""); }} placeholder="Coupon code" invalid={!!codeErr} className="h-11 uppercase" />
                <Button
                  variant="dark"
                  className="h-11"
                  onClick={() => {
                    if (applyCoupon(code)) { toast("Coupon applied"); setCode(""); }
                    else setCodeErr("That code isn't valid. Try SCHOOL10.");
                  }}
                >
                  Apply
                </Button>
              </div>
              {codeErr ? <p className="mt-1.5 text-[12px] text-bad">{codeErr}</p> : <p className="mt-1.5 text-[12px] text-ink-soft">Try SCHOOL10 for {COUPONS.SCHOOL10.label}</p>}
            </>
          )}
        </div>

        <Summary items={cart} method="Delivery" />
        {t.hasPhysical && t.subtotal < 499 && <p className="px-1 text-[12px] text-ink-soft">Add {rupees(499 - t.subtotal)} more for free delivery.</p>}
      </div>
      <div className="sticky bottom-0 mt-4 flex items-center gap-4 border-t border-line bg-white/95 px-5 pb-6 pt-3 backdrop-blur">
        <div>
          <p className="text-[11px] text-ink-soft">Total</p>
          <p className="font-display text-[20px] font-bold text-navy">{rupees(t.total)}</p>
        </div>
        <Button size="lg" className="flex-1" disabled={t.outOfStock} onClick={() => nav("/checkout")}>
          {t.outOfStock ? "Remove unavailable items" : "Proceed to checkout"}
        </Button>
      </div>
    </div>
  );
}

const PICKUP_POINTS = ["Main school gate (4–6 pm)", "Pencil Box Stationers, partner store", "School library reception"];

export function Checkout() {
  const nav = useNavigate();
  const loc = useLocation();
  const toast = useToast();
  const { cart, addresses, saveAddress, placeOrder, totals, user } = useStore();
  const items: CartItem[] = (loc.state as { items?: CartItem[] } | null)?.items ?? cart;
  const t0 = totals(items);
  const physical = t0.hasPhysical;
  const steps = physical ? ["Address", "Delivery", "Payment"] : ["Payment"];
  const [step, setStep] = useState(0);
  const [addrIdx, setAddrIdx] = useState(addresses.length ? 0 : -1);
  const [adding, setAdding] = useState(addresses.length === 0);
  const [a, setA] = useState<Address>({ name: user?.name ?? "", phone: user?.phone ?? "", line: "", city: "", state: "", pin: "" });
  const [save, setSave] = useState(true);
  const [aErr, setAErr] = useState<Partial<Record<keyof Address, string>>>({});
  const [method, setMethod] = useState<"Delivery" | "Pickup">("Delivery");
  const [pickup, setPickup] = useState(PICKUP_POINTS[0]);
  const [pay, setPay] = useState("UPI");
  const [busy, setBusy] = useState(false);
  const lines = useLines(items);
  const t = useMemo(() => totals(items, method), [items, method, totals]);

  if (items.length === 0) return <Navigate to="/cart" replace />;

  const current = steps[step];
  const next = () => {
    if (current === "Address") {
      if (adding) {
        const er: typeof aErr = {};
        if (!a.name.trim()) er.name = "Enter the recipient's name";
        if (!/^\d{10}$/.test(a.phone.replace(/\s/g, ""))) er.phone = "Enter a 10-digit number";
        if (a.line.trim().length < 5) er.line = "Enter house number and street";
        if (!a.city.trim()) er.city = "Enter a city";
        if (!a.state.trim()) er.state = "Enter a state";
        if (!/^\d{6}$/.test(a.pin)) er.pin = "PIN code has 6 digits";
        setAErr(er);
        if (Object.keys(er).length) return;
        if (save) saveAddress(a);
        setAdding(false);
        setAddrIdx(0);
      } else if (addrIdx < 0) return toast("Choose an address", "bad");
    }
    setStep(step + 1);
  };

  const place = () => {
    setBusy(true);
    setTimeout(() => {
      const address = physical && method === "Delivery" ? (adding ? a : addresses[addrIdx]) : undefined;
      const o = placeOrder({ items, method: physical ? method : "Delivery", address, paymentMethod: pay });
      nav(`/order-success/${o.id}`, { replace: true });
    }, 1400);
  };

  const field = (k: keyof Address, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <Field label={label} error={aErr[k]}>
      <Input value={a[k]} invalid={!!aErr[k]} onChange={(e) => setA({ ...a, [k]: e.target.value })} {...props} />
    </Field>
  );

  return (
    <div className="flex min-h-full flex-col">
      <TopBar title="Checkout" onBack={() => (step > 0 ? setStep(step - 1) : nav(-1))} />
      {steps.length > 1 && <Stepper steps={steps} current={step} />}
      <div className="flex-1 space-y-3 px-5 pt-2">
        {current === "Address" && (
          <>
            <h2 className="font-display text-[17px] font-semibold text-navy">Where should we deliver?</h2>
            {!adding &&
              addresses.map((ad, i) => (
                <button key={ad.line} onClick={() => setAddrIdx(i)} aria-pressed={addrIdx === i} className={cx("flex w-full gap-3 rounded-[20px] border-2 bg-white p-4 text-left", addrIdx === i ? "border-brand" : "border-transparent shadow-card")}>
                  <MapPin size={18} className="mt-0.5 shrink-0 text-brand" />
                  <span className="flex-1">
                    <span className="block text-[14px] font-semibold text-ink">{ad.name}</span>
                    <span className="mt-0.5 block text-[12.5px] leading-snug text-ink-soft">
                      {ad.line}, {ad.city}, {ad.state} {ad.pin}
                    </span>
                    <span className="mt-0.5 block text-[12.5px] text-ink-soft">+91 {ad.phone}</span>
                  </span>
                  <span className={cx("mt-0.5 h-5 w-5 rounded-full border-2", addrIdx === i ? "border-[6px] border-brand" : "border-line")} />
                </button>
              ))}
            {adding ? (
              <div className="space-y-3 rounded-[20px] bg-white p-4 shadow-card">
                {field("name", "Recipient name", { autoComplete: "name" })}
                {field("phone", "Contact number", { inputMode: "numeric", placeholder: "10-digit mobile" })}
                {field("line", "House number, street, area")}
                <div className="grid grid-cols-2 gap-3">
                  {field("city", "City")}
                  {field("state", "State")}
                </div>
                {field("pin", "PIN code", { inputMode: "numeric", maxLength: 6 })}
                <label className="flex items-center gap-2 text-[13px] text-ink">
                  <input type="checkbox" checked={save} onChange={(e) => setSave(e.target.checked)} className="h-4 w-4 accent-brand" />
                  Save this address for next time
                </label>
                {addresses.length > 0 && (
                  <button onClick={() => setAdding(false)} className="text-[13px] font-semibold text-ink-soft">
                    Use a saved address
                  </button>
                )}
              </div>
            ) : (
              <button onClick={() => setAdding(true)} className="flex w-full items-center justify-center gap-2 rounded-[20px] border-2 border-dashed border-brand-200 py-3.5 text-[13.5px] font-semibold text-brand">
                <Plus size={17} /> Add a new address
              </button>
            )}
          </>
        )}

        {current === "Delivery" && (
          <>
            <h2 className="font-display text-[17px] font-semibold text-navy">How do you want it?</h2>
            {(
              [
                { k: "Delivery", t: "Home delivery", d: `Arrives by ${addDays(new Date().toISOString(), 4)}`, fee: totals(items, "Delivery").deliveryFee, Icon: Truck },
                { k: "Pickup", t: "Pickup at an approved point", d: "Ready in 1–2 days. Bring the pickup code.", fee: 0, Icon: Store },
              ] as const
            ).map(({ k, t: title, d, fee, Icon }) => (
              <button key={k} onClick={() => setMethod(k)} aria-pressed={method === k} className={cx("flex w-full items-center gap-3 rounded-[20px] border-2 bg-white p-4 text-left", method === k ? "border-brand" : "border-transparent shadow-card")}>
                <span className="grid h-11 w-11 place-items-center rounded-2xl bg-lav text-brand">
                  <Icon size={20} />
                </span>
                <span className="flex-1">
                  <span className="block text-[14px] font-semibold text-ink">{title}</span>
                  <span className="block text-[12.5px] text-ink-soft">{d}</span>
                </span>
                <span className={cx("text-[13px] font-semibold", fee ? "text-ink" : "text-ok")}>{fee ? rupees(fee) : "Free"}</span>
              </button>
            ))}
            {method === "Pickup" && (
              <div className="rounded-[20px] bg-white p-4 shadow-card">
                <p className="mb-2 text-[13px] font-semibold text-navy">Pickup point</p>
                {PICKUP_POINTS.map((pp) => (
                  <label key={pp} className="flex items-center gap-2.5 py-1.5 text-[13.5px] text-ink">
                    <input type="radio" checked={pickup === pp} onChange={() => setPickup(pp)} className="h-4 w-4 accent-brand" />
                    {pp}
                  </label>
                ))}
              </div>
            )}
          </>
        )}

        {current === "Payment" && (
          <>
            <h2 className="font-display text-[17px] font-semibold text-navy">Pay for your order</h2>
            {[
              { k: "UPI", l: "UPI", d: "GPay, PhonePe, Paytm", Icon: Smartphone },
              { k: "Card", l: "Debit or credit card", d: "Visa, Mastercard, RuPay", Icon: CreditCard },
              { k: "Net banking", l: "Net banking", d: "All major banks", Icon: Landmark },
              ...(physical ? [{ k: "Cash on delivery", l: "Cash on delivery", d: "Pay when you receive it", Icon: Banknote }] : []),
            ].map(({ k, l, d, Icon }) => (
              <button key={k} onClick={() => setPay(k)} aria-pressed={pay === k} className={cx("flex w-full items-center gap-3 rounded-[20px] border-2 bg-white p-3.5 text-left", pay === k ? "border-brand" : "border-transparent shadow-card")}>
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-lav text-brand">
                  <Icon size={18} />
                </span>
                <span className="flex-1">
                  <span className="block text-[14px] font-semibold text-ink">{l}</span>
                  <span className="block text-[12px] text-ink-soft">{d}</span>
                </span>
                <span className={cx("h-5 w-5 rounded-full border-2", pay === k ? "border-[6px] border-brand" : "border-line")} />
              </button>
            ))}
            <div className="rounded-[20px] bg-white p-4 shadow-card">
              <p className="mb-2 font-display text-[15px] font-semibold text-navy">Order summary</p>
              {lines.map((l) => (
                <div key={l.it.key} className="flex justify-between gap-3 py-1 text-[13px]">
                  <span className="truncate text-ink">
                    {l.title}
                    {l.it.qty > 1 && ` × ${l.it.qty}`}
                  </span>
                  <span className="shrink-0 font-medium">{rupees(l.price * l.it.qty)}</span>
                </div>
              ))}
              {physical && (
                <p className="mt-2 border-t border-line pt-2 text-[12px] text-ink-soft">
                  {method === "Pickup" ? `Pickup: ${pickup}` : `Deliver to ${(adding ? a : addresses[addrIdx])?.line ?? ""}`}
                </p>
              )}
            </div>
            <Summary items={items} method={method} />
            <p className="rounded-xl bg-sun-50 px-3 py-2.5 text-[12px] leading-relaxed text-[#8A5D06]">Prototype payment: no money is charged. The live app hands off to a verified payment provider and never stores card or UPI details.</p>
          </>
        )}
      </div>
      <div className="sticky bottom-0 mt-4 flex items-center gap-4 border-t border-line bg-white/95 px-5 pb-6 pt-3 backdrop-blur">
        <div>
          <p className="text-[11px] text-ink-soft">Total</p>
          <p className="font-display text-[20px] font-bold text-navy">{rupees(t.total)}</p>
        </div>
        {current === "Payment" ? (
          <Button size="lg" className="flex-1" disabled={busy} onClick={place}>
            {busy && <Loader2 size={18} className="animate-spin" />}
            {busy ? "Placing order" : pay === "Cash on delivery" ? "Place order" : `Pay ${rupees(t.total)}`}
          </Button>
        ) : (
          <Button size="lg" className="flex-1" onClick={next}>
            Continue
          </Button>
        )}
      </div>
    </div>
  );
}

export function OrderSuccess() {
  const { id } = useParams();
  const nav = useNavigate();
  const { orders } = useStore();
  const o = orders.find((x) => x.id === id);
  if (!o) return null;
  const hasNotes = o.items.some((i) => i.kind === "note");
  const hasPhysical = o.items.some((i) => i.kind === "product");
  return (
    <div className="flex min-h-full flex-col bg-white px-6 pb-8 pt-12">
      <div className="mx-auto grid h-24 w-24 place-items-center rounded-full bg-ok-50">
        <div className="animate-pop grid h-16 w-16 place-items-center rounded-full bg-ok text-white">
          <Check size={34} strokeWidth={3} />
        </div>
      </div>
      <h1 className="mt-6 text-center font-display text-[24px] font-bold text-navy">Order placed</h1>
      <p className="mt-1 text-center text-[14px] text-ink-soft">
        {hasPhysical ? (o.method === "Pickup" ? "We'll notify you when it's ready for pickup." : `Expected by ${addDays(o.createdAt, 4)}.`) : "Your notes are ready to read now."}
      </p>
      <div className="mt-7 rounded-[22px] bg-canvas p-4">
        <div className="flex justify-between text-[13px]">
          <span className="text-ink-soft">Order number</span>
          <span className="font-semibold text-ink">{o.number}</span>
        </div>
        <div className="mt-2 flex justify-between text-[13px]">
          <span className="text-ink-soft">Payment</span>
          <span className={cx("font-semibold", o.paymentStatus === "Paid" ? "text-ok" : "text-[#A8730A]")}>
            {o.paymentStatus === "Paid" ? `Paid by ${o.paymentMethod}` : o.paymentStatus}
          </span>
        </div>
        <div className="mt-2 flex justify-between text-[13px]">
          <span className="text-ink-soft">Amount</span>
          <span className="font-semibold text-ink">{rupees(o.total)}</span>
        </div>
        <div className="mt-3 border-t border-line pt-3">
          {o.items.map((i) => (
            <p key={i.refId + (i.size ?? "")} className="truncate py-0.5 text-[13px] text-ink">
              {i.title}
              {i.qty > 1 && ` × ${i.qty}`}
            </p>
          ))}
        </div>
      </div>
      <div className="mt-auto space-y-2.5 pt-8">
        {hasNotes && (
          <Button block size="lg" onClick={() => nav("/library", { replace: true })}>
            Open My Library
          </Button>
        )}
        <Button block size="lg" variant={hasNotes ? "ghost" : "primary"} onClick={() => nav(`/orders/${o.id}`, { replace: true })}>
          Track order
        </Button>
        <Button block size="lg" variant="ghost" onClick={() => nav("/home", { replace: true })}>
          Continue shopping
        </Button>
      </div>
    </div>
  );
}
