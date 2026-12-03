import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { BadgeCheck, Clock, Flag, MapPin, PackageX, Search, ShieldCheck, ShoppingCart, SlidersHorizontal, Store, Truck, User as UserIcon } from "lucide-react";
import { useStore } from "../store/store";
import { CATEGORIES, SCHOOLS, VENDORS } from "../data/seed";
import { Avatar, ProductArt } from "../components/Art";
import { Button, Chip, EmptyState, IconBtn, Qty, SectionHead, Sheet, Stars, StatusBadge, TopBar, WishBtn, useToast } from "../components/ui";
import { ConditionTag, ProductCard } from "../components/Cards";
import { FilterGroup, NotFound, ReportSheet } from "./Learn";
import { addDays, cx, pctOff, rupees, shortDate } from "../lib/format";
import type { Condition } from "../data/types";

type Sort = "relevance" | "low" | "high" | "new" | "rating";
const PRICE_BANDS = [
  { k: "all", l: "Any price", min: 0, max: Infinity },
  { k: "u300", l: "Under ₹300", min: 0, max: 299 },
  { k: "300", l: "₹300 – ₹700", min: 300, max: 700 },
  { k: "700", l: "Above ₹700", min: 701, max: Infinity },
];

export function Buy() {
  const nav = useNavigate();
  const [params] = useSearchParams();
  const { products, schoolId, cart } = useStore();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState(params.get("cat") ?? "All");
  const [type, setType] = useState<"All" | "Vendor" | "Student">((params.get("type") as "Student") ?? "All");
  const [seller] = useState(params.get("seller"));
  const [school, setSchool] = useState("All");
  const [conds, setConds] = useState<Condition[]>([]);
  const [band, setBand] = useState("all");
  const [inStock, setInStock] = useState(true);
  const [sort, setSort] = useState<Sort>("relevance");
  const [sheet, setSheet] = useState(false);
  const [page, setPage] = useState(1);

  useEffect(() => {
    setCat(params.get("cat") ?? "All");
    setType((params.get("type") as "Student" | "Vendor") ?? "All");
  }, [params]);

  const list = useMemo(() => {
    const b = PRICE_BANDS.find((x) => x.k === band)!;
    const r = products.filter(
      (p) =>
        p.status === "Approved" &&
        (cat === "All" || p.category === cat) &&
        (type === "All" || p.sellerType === type) &&
        (!seller || p.sellerId === seller) &&
        (school === "All" || p.schoolId === school || (school !== "All" && p.schoolId === null)) &&
        (conds.length === 0 || conds.includes(p.condition)) &&
        p.price >= b.min &&
        p.price <= b.max &&
        (!inStock || p.stock > 0) &&
        (!q.trim() || `${p.title} ${p.category} ${p.sellerName}`.toLowerCase().includes(q.trim().toLowerCase())),
    );
    const s = [...r];
    if (sort === "relevance") s.sort((a, b) => Number(b.schoolId === schoolId) - Number(a.schoolId === schoolId) || +new Date(b.createdAt) - +new Date(a.createdAt));
    if (sort === "low") s.sort((a, b) => a.price - b.price);
    if (sort === "high") s.sort((a, b) => b.price - a.price);
    if (sort === "new") s.sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
    if (sort === "rating") s.sort((a, b) => b.rating - a.rating);
    return s;
  }, [products, cat, type, seller, school, conds, band, inStock, q, sort, schoolId]);

  const active = (school !== "All" ? 1 : 0) + conds.length + (band !== "all" ? 1 : 0) + (sort !== "relevance" ? 1 : 0) + (type !== "All" ? 1 : 0);
  const shown = list.slice(0, page * 8);
  const vendor = seller ? VENDORS.find((v) => v.id === seller) : null;

  return (
    <div className="pb-6">
      <header className="flex items-start justify-between px-5 pb-2 pt-3">
        <div>
          <h1 className="font-display text-[26px] font-bold text-navy">{vendor ? vendor.name : "Buy"}</h1>
          <p className="text-[13px] text-ink-soft">{vendor ? `${vendor.speciality} • ${vendor.area}` : "New and pre-owned school supplies"}</p>
        </div>
        <IconBtn label="Cart" badge={cart.length} onClick={() => nav("/cart")}>
          <ShoppingCart size={19} />
        </IconBtn>
      </header>

      <div className="sticky top-0 z-10 space-y-2.5 bg-canvas/95 pb-3 pt-2 backdrop-blur">
        <div className="flex gap-2 px-5">
          <div className="relative flex-1">
            <Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-soft" />
            <input
              value={q}
              onChange={(e) => { setQ(e.target.value); setPage(1); }}
              placeholder={cat === "All" ? "Search products" : `Search in ${cat}`}
              aria-label="Search products"
              className="h-11 w-full rounded-2xl border border-line bg-white pl-10 pr-3 text-[14px] outline-none focus:border-brand focus:ring-4 focus:ring-brand/10"
            />
          </div>
          <button onClick={() => setSheet(true)} aria-label="Filters and sort" className="relative grid h-11 w-11 place-items-center rounded-2xl bg-navy text-white">
            <SlidersHorizontal size={18} />
            {active > 0 && <span className="absolute -right-1 -top-1 grid h-5 w-5 place-items-center rounded-full border-2 border-canvas bg-sun text-[10px] font-bold text-navy">{active}</span>}
          </button>
        </div>
        <div className="no-scrollbar flex gap-2 overflow-x-auto px-5">
          <Chip active={cat === "All"} onClick={() => { setCat("All"); setPage(1); }}>All</Chip>
          {CATEGORIES.map((c) => (
            <Chip key={c.key} active={cat === c.key} onClick={() => { setCat(c.key); setPage(1); }}>
              {c.key}
            </Chip>
          ))}
        </div>
        <div className="flex gap-1 px-5">
          {(["All", "Vendor", "Student"] as const).map((t) => (
            <button key={t} onClick={() => setType(t)} aria-pressed={type === t} className={cx("h-8 whitespace-nowrap rounded-xl px-3 text-[12.5px] font-medium", type === t ? "bg-lav text-brand-700" : "text-ink-soft")}>
              {t === "All" ? "Everything" : t === "Vendor" ? "New from stores" : "Pre-owned"}
            </button>
          ))}
        </div>
      </div>

      <p className="px-5 pb-3 pt-1 text-[13px] text-ink-soft">
        <span className="font-semibold text-ink">{list.length}</span> products {cat !== "All" && <>in {cat}</>}
      </p>

      {list.length === 0 ? (
        <EmptyState
          icon={<PackageX size={30} />}
          title="Nothing here yet"
          body="No listings match these filters. Clear them, or list one of your own."
          action={
            <div className="flex gap-2">
              <Button variant="secondary" onClick={() => { setCat("All"); setType("All"); setConds([]); setBand("all"); setSchool("All"); setQ(""); }}>
                Clear filters
              </Button>
              <Button onClick={() => nav("/sell")}>List an item</Button>
            </div>
          }
        />
      ) : (
        <div className="grid grid-cols-2 gap-3 px-5">
          {shown.map((p) => (
            <ProductCard key={p.id} p={p} />
          ))}
        </div>
      )}
      {shown.length < list.length && (
        <div className="px-5 pt-4">
          <Button block variant="ghost" onClick={() => setPage(page + 1)}>
            Show more ({list.length - shown.length} left)
          </Button>
        </div>
      )}

      <Sheet
        open={sheet}
        onClose={() => setSheet(false)}
        title="Filter & sort"
        footer={
          <div className="flex gap-2">
            <Button variant="ghost" className="flex-1" onClick={() => { setSchool("All"); setConds([]); setBand("all"); setSort("relevance"); setType("All"); setInStock(true); }}>
              Reset
            </Button>
            <Button className="flex-[2]" onClick={() => setSheet(false)}>
              Show {list.length} products
            </Button>
          </div>
        }
      >
        <FilterGroup label="Sort by">
          {([["relevance", "Best match"], ["low", "Price: low to high"], ["high", "Price: high to low"], ["new", "Newest"], ["rating", "Top rated"]] as const).map(([v, l]) => (
            <Chip key={v} active={sort === v} onClick={() => setSort(v)}>{l}</Chip>
          ))}
        </FilterGroup>
        <FilterGroup label="School">
          <Chip active={school === "All"} onClick={() => setSchool("All")}>All schools</Chip>
          {SCHOOLS.map((s) => (
            <Chip key={s.id} active={school === s.id} onClick={() => setSchool(s.id)}>{s.id === schoolId ? `${s.short} (mine)` : s.short}</Chip>
          ))}
        </FilterGroup>
        <FilterGroup label="Condition">
          {(["New", "Like New", "Good", "Acceptable"] as Condition[]).map((c) => (
            <Chip key={c} active={conds.includes(c)} onClick={() => setConds(conds.includes(c) ? conds.filter((x) => x !== c) : [...conds, c])}>{c}</Chip>
          ))}
        </FilterGroup>
        <FilterGroup label="Price">
          {PRICE_BANDS.map((b) => (
            <Chip key={b.k} active={band === b.k} onClick={() => setBand(b.k)}>{b.l}</Chip>
          ))}
        </FilterGroup>
        <FilterGroup label="Seller">
          {(["All", "Vendor", "Student"] as const).map((t) => (
            <Chip key={t} active={type === t} onClick={() => setType(t)}>{t === "All" ? "Anyone" : t === "Vendor" ? "Stores" : "Students"}</Chip>
          ))}
        </FilterGroup>
        <FilterGroup label="Availability">
          <Chip active={inStock} onClick={() => setInStock(!inStock)}>In stock only</Chip>
        </FilterGroup>
      </Sheet>
    </div>
  );
}

const REVIEWS = [
  { n: "Kavya S.", r: 5, t: "Exactly as described. Fit my son perfectly and the fabric feels sturdy." },
  { n: "Rahul P.", r: 4, t: "Good quality for the price. Pickup at the school gate was easy." },
];

export function ProductDetail() {
  const { id } = useParams();
  const nav = useNavigate();
  const toast = useToast();
  const { products, user, addToCart, viewProduct, cart, can } = useStore();
  const p = products.find((x) => x.id === id);
  const [size, setSize] = useState<string | undefined>(p?.sizes?.length === 1 ? p.sizes[0] : undefined);
  const [qty, setQty] = useState(1);
  const [sizeErr, setSizeErr] = useState(false);
  const [img, setImg] = useState(0);
  const [report, setReport] = useState(false);

  useEffect(() => {
    if (p) viewProduct(p.id);
  }, [p?.id]); // eslint-disable-line

  if (!p) return <NotFound what="products" />;
  const school = SCHOOLS.find((s) => s.id === p.schoolId);
  const off = pctOff(p.price, p.originalPrice);
  const mine = user && p.sellerId === user.id;
  const similar = products.filter((x) => x.id !== p.id && x.status === "Approved" && x.category === p.category).slice(0, 6);
  const inCart = cart.filter((c) => c.refId === p.id).reduce((a, c) => a + c.qty, 0);
  const vendor = VENDORS.find((v) => v.id === p.sellerId);

  const validate = () => {
    if (!user) {
      toast("Sign in to buy", "info");
      nav("/login", { state: { from: `/buy/${p.id}` } });
      return false;
    }
    if (!can("buy")) {
      toast("Admin accounts can't place orders", "bad");
      return false;
    }
    if (p.sizes && !size) {
      setSizeErr(true);
      toast("Pick a size first", "bad");
      return false;
    }
    return true;
  };

  return (
    <div>
      <div className="relative" style={{ background: p.tint }}>
        <TopBar
          transparent
          right={
            <div className="flex gap-2">
              <WishBtn k={`p:${p.id}`} className="h-10 w-10" size={18} />
              <IconBtn label="Cart" badge={cart.length} onClick={() => nav("/cart")}>
                <ShoppingCart size={18} />
              </IconBtn>
            </div>
          }
        />
        <ProductArt art={p.art} tint={p.tint} images={p.images ? [p.images[img]] : undefined} className="mx-auto aspect-square w-[78%]" rounded="rounded-none" />
        {p.images && p.images.length > 1 && (
          <div className="flex justify-center gap-2 pb-4">
            {p.images.map((src, i) => (
              <button key={i} onClick={() => setImg(i)} aria-label={`Photo ${i + 1}`} className={cx("h-12 w-12 overflow-hidden rounded-xl border-2", img === i ? "border-brand" : "border-white")}>
                <img src={src} alt="" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="-mt-6 relative rounded-t-[28px] bg-canvas px-5 pt-5">
        {p.status !== "Approved" && (
          <div className="mb-3 flex items-center gap-2 rounded-2xl bg-sun-50 px-3 py-2.5 text-[12.5px] text-[#8A5D06]">
            <Clock size={15} /> <StatusBadge status={p.status} /> Not visible to buyers yet.
          </div>
        )}
        <div className="flex items-center gap-2">
          <ConditionTag c={p.condition} />
          <span className="inline-flex items-center gap-1 text-[12px] font-medium text-ink-soft">
            {p.sellerType === "Vendor" ? <Store size={13} /> : <UserIcon size={13} />}
            {p.sellerType === "Vendor" ? "New from a local store" : "Pre-owned, from a student"}
          </span>
        </div>
        <h1 className="mt-2 font-display text-[21px] font-bold leading-tight text-navy">{p.title}</h1>
        {school && (
          <Link to={`/schools/${school.id}`} className="mt-0.5 block text-[13px] font-medium text-brand">
            For {school.name}
          </Link>
        )}
        <div className="mt-2">
          <Stars rating={p.rating} count={p.reviews} size={13} />
        </div>
        <div className="mt-3 flex items-baseline gap-2">
          <span className="font-display text-[26px] font-bold text-navy">{rupees(p.price)}</span>
          {off > 0 && (
            <>
              <span className="text-[14px] text-ink-faint line-through">{rupees(p.originalPrice!)}</span>
              <span className="rounded-lg bg-ok-50 px-2 py-0.5 text-[12px] font-bold text-ok">{off}% off</span>
            </>
          )}
        </div>
        <p className="text-[11.5px] text-ink-soft">Inclusive of all taxes</p>

        {p.sizes && (
          <div className="mt-5">
            <div className="mb-2 flex items-center justify-between">
              <p className={cx("text-[13px] font-semibold", sizeErr ? "text-bad" : "text-navy")}>{sizeErr ? "Pick a size" : "Size"}</p>
              <button onClick={() => toast("Measure chest width in inches for shirts, waist for trousers", "info")} className="text-[12px] font-semibold text-brand">
                Size guide
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {p.sizes.map((s) => (
                <button
                  key={s}
                  onClick={() => { setSize(s); setSizeErr(false); }}
                  aria-pressed={size === s}
                  className={cx("h-11 min-w-[48px] rounded-xl border-2 px-3 text-[14px] font-semibold transition", size === s ? "border-navy bg-navy text-white" : sizeErr ? "border-bad/40 bg-white" : "border-line bg-white text-ink")}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {p.stock > 1 && (
          <div className="mt-5 flex items-center justify-between">
            <div>
              <p className="text-[13px] font-semibold text-navy">Quantity</p>
              <p className={cx("text-[12px]", p.stock < 10 ? "text-warn" : "text-ok")}>{p.stock < 10 ? `Only ${p.stock} left` : "In stock"}</p>
            </div>
            <Qty value={qty} onChange={setQty} max={Math.min(5, p.stock)} />
          </div>
        )}
        {p.stock === 0 && <p className="mt-4 rounded-xl bg-bad-50 px-3 py-2.5 text-[13px] font-medium text-bad">Sold out. Save it to your wishlist and we'll tell you if it's back.</p>}

        <div className="mt-5 space-y-3 rounded-[20px] bg-white p-4 shadow-card">
          {p.delivery !== "Pickup" && (
            <div className="flex gap-3">
              <Truck size={18} className="mt-0.5 shrink-0 text-brand" />
              <div>
                <p className="text-[13.5px] font-semibold text-ink">Delivery by {addDays(new Date().toISOString(), p.sellerType === "Vendor" ? 3 : 4)}</p>
                <p className="text-[12px] text-ink-soft">Free on orders above ₹499</p>
              </div>
            </div>
          )}
          {p.delivery !== "Delivery" && (
            <div className="flex gap-3">
              <MapPin size={18} className="mt-0.5 shrink-0 text-brand" />
              <div>
                <p className="text-[13.5px] font-semibold text-ink">Pickup at an approved point</p>
                <p className="text-[12px] text-ink-soft">School gate or a partner store, during daylight hours</p>
              </div>
            </div>
          )}
          <div className="flex gap-3">
            <ShieldCheck size={18} className="mt-0.5 shrink-0 text-ok" />
            <div>
              <p className="text-[13.5px] font-semibold text-ink">Payment held until you receive it</p>
              <p className="text-[12px] text-ink-soft">Raise an issue within 48 hours for a refund</p>
            </div>
          </div>
        </div>

        <h2 className="mb-1.5 mt-6 font-display text-[16px] font-semibold text-navy">About this item</h2>
        <p className="text-[14px] leading-relaxed text-ink">{p.description}</p>

        <dl className="mt-4 divide-y divide-line rounded-[20px] bg-white px-4 shadow-card">
          {[
            ["Category", p.category],
            ["Condition", p.condition],
            p.brand && ["Brand", p.brand],
            p.sizes && ["Sizes", p.sizes.join(", ")],
            p.cls && ["Class", p.cls],
            ["School", school?.name ?? "Fits most schools"],
            ["Listed on", shortDate(p.createdAt)],
          ]
            .filter(Boolean)
            .map((row) => {
              const [k, v] = row as string[];
              return (
                <div key={k} className="flex justify-between gap-4 py-2.5 text-[13px]">
                  <dt className="text-ink-soft">{k}</dt>
                  <dd className="text-right font-medium text-ink">{v}</dd>
                </div>
              );
            })}
        </dl>

        <div className="mt-5 flex items-center gap-3 rounded-[20px] bg-white p-3.5 shadow-card">
          <Avatar name={p.sellerName} size={44} color={vendor?.color ?? "#29205B"} />
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-1 truncate text-[14px] font-semibold text-ink">
              {p.sellerName} <BadgeCheck size={15} className="shrink-0 text-info" />
            </p>
            <p className="text-[12px] text-ink-soft">{p.sellerType === "Vendor" ? `Verified store • ${vendor?.area ?? ""}` : `Student seller${school ? ` at ${school.short}` : ""}`}</p>
          </div>
          {vendor && (
            <Link to={`/buy?seller=${vendor.id}`} className="rounded-xl bg-lav px-3 py-2 text-[12px] font-semibold text-brand-700">
              Visit store
            </Link>
          )}
        </div>
        <p className="mt-2 px-1 text-[11.5px] text-ink-faint">Contact details stay private. Chat and handover happen through SchoolKart.</p>

        {p.reviews > 0 && (
          <>
            <h2 className="mb-2 mt-6 font-display text-[16px] font-semibold text-navy">Reviews</h2>
            <div className="space-y-2.5">
              {REVIEWS.slice(0, p.reviews > 3 ? 2 : 1).map((r) => (
                <div key={r.n} className="rounded-[20px] bg-white p-3.5 shadow-card">
                  <div className="flex items-center justify-between">
                    <span className="text-[13px] font-semibold text-ink">{r.n}</span>
                    <Stars rating={r.r} />
                  </div>
                  <p className="mt-1 text-[13px] leading-relaxed text-ink-soft">{r.t}</p>
                </div>
              ))}
            </div>
          </>
        )}

        <button onClick={() => setReport(true)} className="mt-5 inline-flex items-center gap-1.5 text-[12.5px] font-medium text-ink-soft hover:text-bad">
          <Flag size={13} /> Report this listing
        </button>
      </div>

      {similar.length > 0 && (
        <section className="pt-6">
          <SectionHead title="You might also need" />
          <div className="no-scrollbar flex gap-3 overflow-x-auto px-5 pb-2">
            {similar.map((x) => (
              <ProductCard key={x.id} p={x} className="w-[150px] shrink-0" />
            ))}
          </div>
        </section>
      )}

      <div className="sticky bottom-0 z-10 mt-4 flex gap-2.5 border-t border-line bg-white/95 px-5 pb-6 pt-3 backdrop-blur">
        {mine ? (
          <Button block size="lg" variant="dark" onClick={() => nav("/seller")}>
            This is your listing. Manage it
          </Button>
        ) : (
          <>
            <Button
              variant="secondary"
              size="lg"
              className="flex-1"
              disabled={p.stock === 0 || p.status !== "Approved"}
              onClick={() => {
                if (!validate()) return;
                addToCart({ kind: "product", refId: p.id, qty, size });
                toast(inCart ? "Updated quantity in cart" : "Added to cart");
              }}
            >
              {inCart ? `In cart (${inCart})` : "Add to cart"}
            </Button>
            <Button
              size="lg"
              className="flex-1"
              disabled={p.stock === 0 || p.status !== "Approved"}
              onClick={() => {
                if (!validate()) return;
                nav("/checkout", { state: { items: [{ key: `product:${p.id}:${size ?? ""}`, kind: "product", refId: p.id, qty, size }] } });
              }}
            >
              Buy now
            </Button>
          </>
        )}
      </div>
      <ReportSheet open={report} onClose={() => setReport(false)} what="listing" />
    </div>
  );
}
