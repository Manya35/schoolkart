import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { Address, CartItem, Note, Notification, Order, Product, Role, Ticket, User } from "../data/types";
import { DEMO_USERS, NOTES, PRODUCTS, SELLER_SEED, SEED_NOTIFICATIONS, SEED_ORDERS, SEED_TICKETS } from "../data/seed";

const KEY = "schoolkart-demo-v1";

export interface AuditEntry {
  id: string;
  at: string;
  action: string;
}

export interface State {
  onboarded: boolean;
  user: User | null;
  guestSchoolId: string | null;
  products: Product[];
  notes: Note[];
  cart: CartItem[];
  wishlist: string[];
  library: string[];
  orders: Order[];
  notifications: Notification[];
  tickets: Ticket[];
  recentSearches: string[];
  recentlyViewed: string[];
  addresses: Address[];
  audit: AuditEntry[];
  coupon: string | null;
}

const initial = (): State => ({
  onboarded: false,
  user: null,
  guestSchoolId: null,
  products: [...PRODUCTS, ...SELLER_SEED],
  notes: NOTES,
  cart: [],
  wishlist: ["p:p3", "n:n1"],
  library: ["n3", "n6"],
  orders: SEED_ORDERS,
  notifications: SEED_NOTIFICATIONS,
  tickets: SEED_TICKETS,
  recentSearches: ["Class 10 maths", "blazer", "geometry box"],
  recentlyViewed: ["p1", "p5", "p11"],
  addresses: [{ name: "Aarav Mehta", phone: "98100 12345", line: "B-42, Green Park Extension", city: "New Delhi", state: "Delhi", pin: "110016" }],
  audit: [],
  coupon: null,
});

const load = (): State => {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...initial(), ...JSON.parse(raw) };
  } catch {
    /* storage unavailable */
  }
  return initial();
};

const uid = (p: string) => `${p}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

export const COUPONS: Record<string, { pct: number; cap: number; label: string }> = {
  SCHOOL10: { pct: 10, cap: 100, label: "10% off, up to ₹100" },
  NEWKART: { pct: 15, cap: 150, label: "15% off your first order, up to ₹150" },
};

export interface Totals {
  subtotal: number;
  mrpSavings: number;
  discount: number;
  deliveryFee: number;
  tax: number;
  total: number;
  hasPhysical: boolean;
  outOfStock: boolean;
}

interface Ctx extends State {
  schoolId: string | null;
  completeOnboarding: () => void;
  login: (email: string) => User | null;
  loginAs: (u: User) => void;
  register: (u: Partial<User> & { name: string; email: string; phone: string }) => void;
  updateUser: (patch: Partial<User>) => void;
  logout: () => void;
  setSchool: (id: string) => void;
  toggleWishlist: (key: string) => boolean;
  inWishlist: (key: string) => boolean;
  addToCart: (item: Omit<CartItem, "key">) => void;
  setQty: (key: string, qty: number) => void;
  removeFromCart: (key: string) => void;
  clearCart: () => void;
  applyCoupon: (code: string) => boolean;
  removeCoupon: () => void;
  totals: (items?: CartItem[], method?: "Delivery" | "Pickup") => Totals;
  placeOrder: (opts: { items: CartItem[]; method: "Delivery" | "Pickup"; address?: Address; paymentMethod: string }) => Order;
  buyNoteNow: (noteId: string, paymentMethod: string) => Order;
  addListing: (p: Omit<Product, "id" | "createdAt" | "rating" | "reviews" | "sellerId" | "sellerName" | "sellerType">) => Product;
  updateListing: (id: string, patch: Partial<Product>) => void;
  deleteListing: (id: string) => void;
  moderate: (id: string, approve: boolean, reason?: string) => void;
  addNoteUpload: (n: Omit<Note, "id" | "rating" | "reviews" | "sold" | "uploader" | "status" | "color" | "format">) => void;
  moderateNote: (id: string, approve: boolean) => void;
  markAllRead: () => void;
  markRead: (id: string) => void;
  pushNotification: (n: Omit<Notification, "id" | "at" | "read">) => void;
  addTicket: (t: Omit<Ticket, "id" | "createdAt" | "status">) => void;
  addSearch: (q: string) => void;
  clearSearches: () => void;
  viewProduct: (id: string) => void;
  advanceOrder: (id: string) => void;
  cancelOrder: (id: string) => void;
  saveAddress: (a: Address) => void;
  resetDemo: () => void;
  can: (action: "buy" | "sell" | "admin") => boolean;
}

const StoreCtx = createContext<Ctx | null>(null);

export const ORDER_FLOW: Order["status"][] = ["Placed", "Confirmed", "Processing", "Shipped", "Delivered"];

export function StoreProvider({ children }: { children: ReactNode }) {
  const [s, setS] = useState<State>(load);
  const ref = useRef(s);
  ref.current = s;

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(s));
    } catch {
      /* ignore quota */
    }
  }, [s]);

  const up = useCallback((fn: (p: State) => Partial<State>) => setS((p) => ({ ...p, ...fn(p) })), []);

  const audit = (p: State, action: string): AuditEntry[] => [{ id: uid("a"), at: new Date().toISOString(), action }, ...p.audit].slice(0, 40);

  const notif = (p: State, n: Omit<Notification, "id" | "at" | "read">): Notification[] => [
    { ...n, id: uid("nt"), at: new Date().toISOString(), read: false },
    ...p.notifications,
  ];

  const totals = useCallback((items?: CartItem[], method: "Delivery" | "Pickup" = "Delivery"): Totals => {
    const st = ref.current;
    const list = items ?? st.cart;
    let subtotal = 0;
    let mrp = 0;
    let hasPhysical = false;
    let outOfStock = false;
    for (const it of list) {
      if (it.kind === "product") {
        const pr = st.products.find((x) => x.id === it.refId);
        if (!pr) continue;
        hasPhysical = true;
        if (pr.stock < it.qty || pr.status !== "Approved") outOfStock = true;
        subtotal += pr.price * it.qty;
        mrp += (pr.originalPrice ?? pr.price) * it.qty;
      } else {
        const n = st.notes.find((x) => x.id === it.refId);
        if (!n) continue;
        subtotal += n.price;
        mrp += n.price;
      }
    }
    const c = st.coupon ? COUPONS[st.coupon] : null;
    const discount = c ? Math.min(Math.round((subtotal * c.pct) / 100), c.cap) : 0;
    const deliveryFee = !hasPhysical || method === "Pickup" ? 0 : subtotal >= 499 ? 0 : 40;
    const tax = 0; // prices are GST-inclusive in the demo
    return { subtotal, mrpSavings: mrp - subtotal, discount, deliveryFee, tax, total: subtotal - discount + deliveryFee + tax, hasPhysical, outOfStock };
  }, []);

  const api: Ctx = useMemo(() => {
    const schoolId = s.user?.schoolId ?? s.guestSchoolId;
    return {
      ...s,
      schoolId,
      completeOnboarding: () => up(() => ({ onboarded: true })),
      login: (email) => {
        const u = DEMO_USERS.find((d) => d.email.toLowerCase() === email.trim().toLowerCase() || d.phone.replace(/\s/g, "") === email.replace(/\s/g, ""));
        if (u) up(() => ({ user: u, onboarded: true }));
        return u ?? null;
      },
      loginAs: (u) => up(() => ({ user: u, onboarded: true })),
      register: (u) =>
        up((p) => ({
          onboarded: true,
          user: {
            id: uid("u-"),
            role: "student" as Role,
            schoolId: p.guestSchoolId,
            cls: null,
            canSell: true,
            ...u,
          },
          notifications: notif(p, { kind: "account", title: "Welcome to SchoolKart", body: "Your account is ready. Pick your school to see notes and listings from your classmates.", link: "/home" }),
        })),
      updateUser: (patch) => up((p) => ({ user: p.user ? { ...p.user, ...patch } : p.user })),
      logout: () => up(() => ({ user: null, cart: [], coupon: null })),
      setSchool: (id) => up((p) => (p.user ? { user: { ...p.user, schoolId: id } } : { guestSchoolId: id })),
      toggleWishlist: (key) => {
        const has = ref.current.wishlist.includes(key);
        up((p) => ({ wishlist: has ? p.wishlist.filter((k) => k !== key) : [key, ...p.wishlist] }));
        return !has;
      },
      inWishlist: (key) => s.wishlist.includes(key),
      addToCart: (item) =>
        up((p) => {
          const key = `${item.kind}:${item.refId}:${item.size ?? ""}`;
          const ex = p.cart.find((c) => c.key === key);
          if (ex) {
            if (item.kind === "note") return {};
            return { cart: p.cart.map((c) => (c.key === key ? { ...c, qty: c.qty + item.qty } : c)) };
          }
          return { cart: [...p.cart, { ...item, key }] };
        }),
      setQty: (key, qty) => up((p) => ({ cart: p.cart.map((c) => (c.key === key ? { ...c, qty: Math.max(1, qty) } : c)) })),
      removeFromCart: (key) => up((p) => ({ cart: p.cart.filter((c) => c.key !== key) })),
      clearCart: () => up(() => ({ cart: [], coupon: null })),
      applyCoupon: (code) => {
        const c = code.trim().toUpperCase();
        if (!COUPONS[c]) return false;
        up(() => ({ coupon: c }));
        return true;
      },
      removeCoupon: () => up(() => ({ coupon: null })),
      totals,
      placeOrder: ({ items, method, address, paymentMethod }) => {
        const st = ref.current;
        const t = totals(items, method);
        const orderItems = items.map((it) => {
          if (it.kind === "product") {
            const pr = st.products.find((x) => x.id === it.refId)!;
            return { kind: it.kind, refId: it.refId, title: pr.title, qty: it.qty, unitPrice: pr.price, size: it.size, sellerName: pr.sellerName };
          }
          const n = st.notes.find((x) => x.id === it.refId)!;
          return { kind: it.kind, refId: it.refId, title: n.title, qty: 1, unitPrice: n.price, sellerName: n.uploader };
        });
        const cod = paymentMethod === "Cash on delivery";
        const onlyNotes = !t.hasPhysical;
        const order: Order = {
          id: uid("o"),
          number: `SK-${Math.floor(241300 + Math.random() * 8000)}`,
          buyerId: st.user?.id ?? "guest",
          buyerName: st.user?.name ?? "Guest",
          items: orderItems,
          ...t,
          paymentMethod,
          paymentStatus: cod ? "Cash on delivery" : "Paid",
          status: onlyNotes ? "Delivered" : "Confirmed",
          method,
          address,
          createdAt: new Date().toISOString(),
        };
        const noteIds = items.filter((i) => i.kind === "note").map((i) => i.refId);
        up((p) => ({
          orders: [order, ...p.orders],
          cart: p.cart.filter((c) => !items.some((i) => i.key === c.key)),
          coupon: null,
          library: Array.from(new Set([...noteIds, ...p.library])),
          products: p.products.map((pr) => {
            const it = items.find((i) => i.kind === "product" && i.refId === pr.id);
            if (!it) return pr;
            const stock = Math.max(0, pr.stock - it.qty);
            return { ...pr, stock, status: stock === 0 && pr.sellerType === "Student" ? "Sold" : pr.status };
          }),
          notifications: notif(
            { ...p, notifications: noteIds.length ? notif(p, { kind: "payment", title: "Notes added to your library", body: `${noteIds.length} PDF${noteIds.length > 1 ? "s are" : " is"} ready to read in My Library.`, link: "/library" }) : p.notifications },
            { kind: "order", title: `Order ${order.number} confirmed`, body: `₹${order.total} • ${orderItems.length} item${orderItems.length > 1 ? "s" : ""}. We'll keep you posted here.`, link: `/orders/${order.id}` },
          ),
        }));
        return order;
      },
      buyNoteNow: (noteId, paymentMethod) => {
        const item: CartItem = { key: `note:${noteId}:`, kind: "note", refId: noteId, qty: 1 };
        return api.placeOrder({ items: [item], method: "Delivery", paymentMethod });
      },
      addListing: (pr) => {
        const st = ref.current;
        const u = st.user!;
        const np: Product = {
          ...pr,
          id: uid("l"),
          createdAt: new Date().toISOString(),
          rating: 0,
          reviews: 0,
          sellerId: u.id,
          sellerName: u.name,
          sellerType: u.role === "vendor" ? "Vendor" : "Student",
        };
        up((p) => ({
          products: [np, ...p.products],
          notifications:
            np.status === "Pending Review"
              ? notif(p, { kind: "listing", title: "Listing sent for review", body: `${np.title} will go live once a moderator approves it, usually within a few hours.`, link: "/seller" })
              : p.notifications,
        }));
        return np;
      },
      updateListing: (id, patch) => up((p) => ({ products: p.products.map((x) => (x.id === id ? { ...x, ...patch } : x)) })),
      deleteListing: (id) => up((p) => ({ products: p.products.filter((x) => x.id !== id) })),
      moderate: (id, approve, reason) =>
        up((p) => {
          const pr = p.products.find((x) => x.id === id);
          if (!pr) return {};
          return {
            products: p.products.map((x) => (x.id === id ? { ...x, status: approve ? "Approved" : "Rejected", rejectReason: approve ? undefined : reason } : x)),
            audit: audit(p, `${approve ? "Approved" : "Rejected"} listing “${pr.title}”${reason ? ` – ${reason}` : ""}`),
            // In this single-device demo, notifications are addressed to the seller of the listing.
            notifications: notif(p, {
              kind: "listing",
              title: approve ? "Your listing is live" : "Your listing needs changes",
              body: approve ? `${pr.title} is now visible to buyers.` : `${pr.title} was not approved: ${reason ?? "see seller guidelines"}.`,
              link: approve ? `/buy/${pr.id}` : "/seller",
            }),
          };
        }),
      addNoteUpload: (n) =>
        up((p) => {
          const u = p.user!;
          const nn: Note = {
            ...n,
            id: uid("n"),
            rating: 0,
            reviews: 0,
            sold: 0,
            uploader: u.name.split(" ")[0] + " " + (u.name.split(" ")[1]?.[0] ?? "") + ".",
            status: "Pending Review",
            color: "#6037C7",
            format: "PDF",
          };
          return {
            notes: [nn, ...p.notes],
            notifications: notif(p, { kind: "listing", title: "Notes sent for review", body: `${nn.title} will appear in Learn after a moderator checks it.`, link: "/seller" }),
          };
        }),
      moderateNote: (id, approve) =>
        up((p) => {
          const n = p.notes.find((x) => x.id === id);
          return {
            notes: p.notes.map((x) => (x.id === id ? { ...x, status: approve ? "Approved" : "Rejected" } : x)),
            audit: audit(p, `${approve ? "Approved" : "Rejected"} notes “${n?.title}”`),
          };
        }),
      markAllRead: () => up((p) => ({ notifications: p.notifications.map((n) => ({ ...n, read: true })) })),
      markRead: (id) => up((p) => ({ notifications: p.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)) })),
      pushNotification: (n) => up((p) => ({ notifications: notif(p, n) })),
      addTicket: (t) =>
        up((p) => ({
          tickets: [{ ...t, id: uid("t"), status: "Open", createdAt: new Date().toISOString() }, ...p.tickets],
          notifications: notif(p, { kind: "account", title: "Support ticket raised", body: `We've received “${t.subject}”. A support agent replies within 24 hours.`, link: "/support" }),
        })),
      addSearch: (q) => up((p) => ({ recentSearches: [q, ...p.recentSearches.filter((x) => x.toLowerCase() !== q.toLowerCase())].slice(0, 6) })),
      clearSearches: () => up(() => ({ recentSearches: [] })),
      viewProduct: (id) => up((p) => ({ recentlyViewed: [id, ...p.recentlyViewed.filter((x) => x !== id)].slice(0, 8) })),
      advanceOrder: (id) =>
        up((p) => ({
          orders: p.orders.map((o) => {
            if (o.id !== id) return o;
            const i = ORDER_FLOW.indexOf(o.status);
            const next = ORDER_FLOW[Math.min(ORDER_FLOW.length - 1, i + 1)];
            return { ...o, status: next, paymentStatus: next === "Delivered" && o.paymentStatus === "Cash on delivery" ? "Paid" : o.paymentStatus };
          }),
          audit: audit(p, `Advanced order ${p.orders.find((o) => o.id === id)?.number}`),
        })),
      cancelOrder: (id) =>
        up((p) => ({
          orders: p.orders.map((o) => (o.id === id ? { ...o, status: "Cancelled", paymentStatus: o.paymentStatus === "Paid" ? "Refunded" : o.paymentStatus } : o)),
          notifications: notif(p, { kind: "refund", title: "Order cancelled", body: "If you paid online, the refund reaches your account in 3–5 working days.", link: `/orders/${id}` }),
        })),
      saveAddress: (a) => up((p) => ({ addresses: [a, ...p.addresses.filter((x) => x.line !== a.line)] })),
      resetDemo: () => {
        try {
          localStorage.removeItem(KEY);
        } catch {
          /* ignore */
        }
        setS({ ...initial(), onboarded: true });
      },
      can: (action) => {
        const r = s.user?.role;
        if (action === "admin") return r === "admin";
        if (action === "buy") return !!r && r !== "admin";
        return !!s.user && s.user.canSell;
      },
    };
  }, [s, up, totals]);

  return <StoreCtx.Provider value={api}>{children}</StoreCtx.Provider>;
}

export const useStore = () => {
  const c = useContext(StoreCtx);
  if (!c) throw new Error("useStore outside provider");
  return c;
};
