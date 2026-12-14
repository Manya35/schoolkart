import { Link, useNavigate } from "react-router-dom";
import { Bell, BookOpen, ChevronDown, ChevronRight, Heart, MapPin, Search, ShoppingBag, ShoppingCart, Star, Tag } from "lucide-react";
import { useStore } from "../store/store";
import { CATEGORIES, SCHOOLS, VENDORS } from "../data/seed";
import { Avatar, NoteCover, ProductArt, SchoolBadge } from "../components/Art";
import { Button, IconBtn, SectionHead } from "../components/ui";
import { NoteCard, ProductCard } from "../components/Cards";
import type { ArtKey } from "../data/types";

const REVIEWS = [
  {
    name: "Ananya Iyer",
    role: "Student",
    detail: "Class 10, Delhi Public School",
    stars: 5,
    text: "Ordered a geometry box, notebooks and pens for my exams and got them in two days. Finding everything for my school in one app is so easy.",
    color: "#6037C7",
    tone: "bg-lav text-brand-700",
  },
  {
    name: "Kabir Sethi",
    role: "Student",
    detail: "Class 12, Modern School",
    stars: 5,
    text: "Bought the topper's Physics notes for ₹59. Short, exam-focused and they opened in my library right after paying.",
    color: "#2878D0",
    tone: "bg-lav text-brand-700",
  },
  {
    name: "Arjun Nair",
    role: "Student seller",
    detail: "Class 11, St. Xavier's School",
    stars: 5,
    text: "Sold last year's books and stationery within a week to a verified buyer from my school. Listing took two minutes.",
    color: "#F2994A",
    tone: "bg-sun-50 text-[#A8730A]",
  },
  {
    name: "Rohit Malhotra",
    role: "Parent",
    detail: "Parent of a Class 6 student, KV",
    stars: 5,
    text: "A much-needed platform for parents. No more running between shops for uniforms and books every April.",
    color: "#219653",
    tone: "bg-ok-50 text-ok",
  },
  {
    name: "Sunita Sharma",
    role: "Teacher",
    detail: "Hindi teacher, Kendriya Vidyalaya",
    stars: 5,
    lang: "hi",
    text: "बच्चों और अभिभावकों के लिए बहुत ज़रूरी प्लेटफ़ॉर्म है। ऐप चलाना आसान है और टॉपर्स के नोट्स एक ही जगह मिल जाते हैं।",
    color: "#D64545",
    tone: "bg-info-50 text-info",
  },
];

export default function Home() {
  const nav = useNavigate();
  const { user, schoolId, cart, notifications, notes, products, recentlyViewed, library } = useStore();
  const school = SCHOOLS.find((s) => s.id === schoolId);
  const unread = notifications.filter((n) => !n.read).length;
  const live = products.filter((p) => p.status === "Approved");
  const approvedNotes = notes.filter((n) => n.status === "Approved");

  const recNotes = [...approvedNotes].sort((a, b) => score(b) - score(a)).slice(0, 6);
  function score(n: (typeof notes)[number]) {
    return (n.schoolId === schoolId ? 3 : 0) + (user?.cls && n.cls === user.cls ? 2 : 0) + n.rating / 5;
  }
  const uniforms = live.filter((p) => p.category === "Uniforms" && p.sellerType === "Vendor").sort((a, b) => Number(b.schoolId === schoolId) - Number(a.schoolId === schoolId)).slice(0, 4);
  const secondHand = live.filter((p) => p.sellerType === "Student").sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)).slice(0, 6);
  const booksStationery = live.filter((p) => p.category === "Books" || p.category === "Stationery").slice(0, 6);
  const recent = recentlyViewed.map((id) => products.find((p) => p.id === id)).filter(Boolean).slice(0, 6) as typeof products;
  const hour = new Date().getHours();
  const greet = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  return (
    <div className="pb-6">
      {/* Header */}
      <header className="sticky top-0 z-20 bg-canvas/90 px-5 pb-3 pt-2 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <button onClick={() => nav(user ? "/profile" : "/login")} aria-label="Account">
            {user ? <Avatar name={user.name} size={42} /> : <div className="grid h-[42px] w-[42px] place-items-center rounded-full bg-lav font-display text-[13px] font-semibold text-brand">Hi</div>}
          </button>
          <div className="min-w-0 flex-1">
            <p className="text-[12px] text-ink-soft">{user ? `${greet}, ${user.name.split(" ")[0]}` : "Welcome, guest"}</p>
            <button onClick={() => nav("/select-school?from=/home")} className="flex max-w-full items-center gap-1 font-display text-[15px] font-semibold text-navy">
              <MapPin size={14} className="shrink-0 text-brand" />
              <span className="truncate">{school ? school.name : "Choose your school"}</span>
              <ChevronDown size={15} className="shrink-0" />
            </button>
          </div>
          <IconBtn label="Notifications" badge={user ? unread : 0} onClick={() => nav(user ? "/notifications" : "/login")}>
            <Bell size={19} />
          </IconBtn>
          <IconBtn label="Cart" badge={cart.length} onClick={() => nav("/cart")}>
            <ShoppingCart size={19} />
          </IconBtn>
        </div>
        <button onClick={() => nav("/search")} className="mt-3 flex h-12 w-full items-center gap-3 rounded-2xl border border-line bg-white px-4 text-left text-[14px] text-ink-faint shadow-card">
          <Search size={18} className="text-ink-soft" />
          Search notes, uniforms, books
        </button>
      </header>

      {/* Hero */}
      <section className="px-5 pt-2">
        <div className="ruled relative overflow-hidden rounded-[28px] bg-navy p-5 text-white">
          <div className="relative z-10 max-w-[200px]">
            <h1 className="font-display text-[21px] font-bold leading-[1.2]">Everything your school needs, in one place</h1>
            <p className="mt-2 text-[12.5px] leading-relaxed text-white/65">Notes, uniforms and books from classmates and local stores.</p>
          </div>
          <div className="relative z-10 mt-4 flex gap-2">
            <Button size="sm" variant="sun" onClick={() => nav("/buy")}>
              Explore products
            </Button>
            <Button size="sm" className="bg-white/10 text-white shadow-none backdrop-blur hover:bg-white/20" onClick={() => nav("/sell")}>
              Start selling
            </Button>
          </div>
          <div className="pointer-events-none absolute right-0 top-3 h-[150px] w-[128px]">
            <NoteCover color="#6037C7" subject="Mathematics" cls="10" className="absolute right-9 top-1 h-[112px] w-[84px] -rotate-6 shadow-lift" small />
            <ProductArt art="blazer" tint="#F6B93B" className="absolute bottom-0 right-3 h-[70px] w-[70px] rotate-6 shadow-lift" />
          </div>
        </div>
      </section>

      {/* Learn / Buy / Sell */}
      <section className="grid grid-cols-3 gap-2.5 px-5 pt-4">
        <Link to="/learn" className="rounded-[22px] bg-lav p-3.5 transition active:scale-[0.98]">
          <span className="grid h-10 w-10 place-items-center rounded-2xl bg-brand text-white">
            <BookOpen size={19} />
          </span>
          <span className="mt-3 block font-display text-[15px] font-semibold text-navy">Learn</span>
          <span className="block text-[11.5px] leading-snug text-ink-soft">{approvedNotes.length} sets of notes</span>
        </Link>
        <Link to="/buy" className="rounded-[22px] bg-sun-50 p-3.5 transition active:scale-[0.98]">
          <span className="grid h-10 w-10 place-items-center rounded-2xl bg-sun text-navy">
            <ShoppingBag size={19} />
          </span>
          <span className="mt-3 block font-display text-[15px] font-semibold text-navy">Buy</span>
          <span className="block text-[11.5px] leading-snug text-ink-soft">New & pre-owned</span>
        </Link>
        <Link to="/sell" className="rounded-[22px] bg-ok-50 p-3.5 transition active:scale-[0.98]">
          <span className="grid h-10 w-10 place-items-center rounded-2xl bg-ok text-white">
            <Tag size={19} />
          </span>
          <span className="mt-3 block font-display text-[15px] font-semibold text-navy">Sell</span>
          <span className="block text-[11.5px] leading-snug text-ink-soft">List in a minute</span>
        </Link>
      </section>

      {/* Categories */}
      <section className="pt-7">
        <SectionHead title="Shop by category" action="See all" onAction={() => nav("/buy")} />
        <div className="no-scrollbar flex gap-3 overflow-x-auto px-5">
          {CATEGORIES.map((c) => (
            <Link key={c.key} to={`/buy?cat=${encodeURIComponent(c.key)}`} className="w-[74px] shrink-0 text-center">
              <ProductArt art={c.art as ArtKey} tint={c.tint} className="mx-auto h-[70px] w-[70px]" rounded="rounded-[22px]" />
              <span className="mt-1.5 block text-[11.5px] font-medium leading-tight text-ink">{c.key}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Notes */}
      <section className="pt-7">
        <SectionHead title={user?.cls ? `Notes for Class ${user.cls}` : "Recommended notes"} action="See all" onAction={() => nav("/learn")} />
        <div className="no-scrollbar flex gap-3 overflow-x-auto px-5 pb-1">
          {recNotes.map((n) => (
            <NoteCard key={n.id} n={n} owned={library.includes(n.id)} className="w-[148px] shrink-0" />
          ))}
        </div>
      </section>

      {/* Uniforms */}
      <section className="pt-7">
        <SectionHead title={school ? `${school.short} uniforms` : "Trending uniforms"} action="See all" onAction={() => nav("/buy?cat=Uniforms")} />
        <div className="grid grid-cols-2 gap-3 px-5">
          {uniforms.map((p) => (
            <ProductCard key={p.id} p={p} />
          ))}
        </div>
      </section>

      {/* Second hand */}
      <section className="pt-7">
        <SectionHead title="Pre-owned, from students" action="See all" onAction={() => nav("/buy?type=Student")} />
        <div className="no-scrollbar flex gap-3 overflow-x-auto px-5 pb-1">
          {secondHand.map((p) => (
            <ProductCard key={p.id} p={p} className="w-[150px] shrink-0" />
          ))}
        </div>
      </section>

      {/* Sell CTA */}
      <section className="px-5 pt-7">
        <div className="relative overflow-hidden rounded-[26px] bg-sun p-5">
          <h3 className="max-w-[200px] font-display text-[18px] font-bold leading-tight text-navy">Got last year's books lying around?</h3>
          <p className="mt-1.5 max-w-[190px] text-[12.5px] leading-snug text-navy/75">A junior at your school is probably looking for them.</p>
          <Button size="sm" variant="dark" className="mt-4" onClick={() => nav("/sell")}>
            List an item
          </Button>
          <ProductArt art="book" tint="#FFFFFF" className="absolute -right-3 bottom-4 h-[108px] w-[108px] rotate-[8deg] shadow-lift" />
        </div>
      </section>

      {/* Books & stationery */}
      <section className="pt-7">
        <SectionHead title="Books & stationery" action="See all" onAction={() => nav("/buy?cat=Books")} />
        <div className="no-scrollbar flex gap-3 overflow-x-auto px-5 pb-1">
          {booksStationery.map((p) => (
            <ProductCard key={p.id} p={p} className="w-[150px] shrink-0" />
          ))}
        </div>
      </section>

      {/* Vendors */}
      <section className="pt-7">
        <SectionHead title="Local stores near schools" />
        <div className="space-y-2.5 px-5">
          {VENDORS.slice(0, 3).map((v) => (
            <Link key={v.id} to={`/buy?seller=${v.id}`} className="flex items-center gap-3 rounded-[20px] bg-white p-3 shadow-card">
              <SchoolBadge short={v.name.split(" ").map((w) => w[0]).slice(0, 2).join("")} color={v.color} size={44} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[14px] font-semibold text-ink">{v.name}</p>
                <p className="truncate text-[12px] text-ink-soft">
                  {v.speciality} • {v.area}
                </p>
              </div>
              <span className="inline-flex items-center gap-1 rounded-lg bg-sun-50 px-2 py-1 text-[12px] font-semibold text-ink">
                <Star size={12} className="fill-sun text-sun" />
                {v.rating}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Recently viewed */}
      {recent.length > 0 && (
        <section className="pt-7">
          <SectionHead title="Recently viewed" />
          <div className="no-scrollbar flex gap-3 overflow-x-auto px-5 pb-1">
            {recent.map((p) => (
              <ProductCard key={p.id} p={p} className="w-[150px] shrink-0" />
            ))}
          </div>
        </section>
      )}

      {/* Reviews */}
      <section className="pt-8">
        <SectionHead title="What students, parents and teachers say" />
        <div className="no-scrollbar flex snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto px-5 pb-1">
          {REVIEWS.map((r) => (
            <figure key={r.name} className="flex w-[262px] shrink-0 snap-start flex-col rounded-[22px] bg-white p-4 shadow-card">
              <div className="flex items-center justify-between">
                <div className="flex gap-0.5" aria-label={`${r.stars} out of 5 stars`}>
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star key={s} size={14} className={s <= r.stars ? "fill-sun text-sun" : "text-line"} />
                  ))}
                </div>
                <span className={`rounded-md px-2 py-0.5 text-[10.5px] font-bold ${r.tone}`}>{r.role}</span>
              </div>
              <blockquote lang={r.lang ?? "en"} className={`mt-2.5 flex-1 text-[13.5px] text-ink ${r.lang === "hi" ? "leading-[1.75]" : "leading-relaxed"}`}>{r.text}</blockquote>
              <figcaption className="mt-3.5 flex items-center gap-2.5 border-t border-line pt-3">
                <Avatar name={r.name} size={34} color={r.color} />
                <div className="min-w-0">
                  <p className="truncate text-[13px] font-semibold text-ink">{r.name}</p>
                  <p className="truncate text-[11.5px] text-ink-soft">{r.detail}</p>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
        <p className="px-5 pt-2 text-[11px] text-ink-faint">Sample reviews for this prototype</p>
      </section>

      {/* How it works — a real sequence */}
      <section className="px-5 pt-8">
        <div className="rounded-[26px] border border-line bg-white p-5">
          <h2 className="font-display text-[17px] font-semibold text-navy">How SchoolKart works</h2>
          <ol className="mt-4 space-y-4">
            {[
              ["Pick your school", "We show notes, uniforms and listings from your school first."],
              ["Buy or list", "Pay safely in the app, or list an item with a few photos."],
              ["Pick up or get it delivered", "Meet at an approved pickup point, or choose home delivery."],
            ].map(([t, b], i) => (
              <li key={t} className="flex gap-3">
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-navy font-display text-[13px] font-semibold text-sun">{i + 1}</span>
                <div>
                  <p className="text-[14px] font-semibold text-ink">{t}</p>
                  <p className="text-[12.5px] leading-snug text-ink-soft">{b}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Footer */}
      <footer className="px-5 pb-4 pt-8">
        <div className="flex flex-wrap gap-x-4 gap-y-2 text-[12px] text-ink-soft">
          {["About SchoolKart", "Help centre", "FAQs", "Privacy policy", "Terms", "Seller guidelines", "Refunds & cancellations"].map((l) => (
            <button key={l} onClick={() => nav("/support")} className="hover:text-navy">
              {l}
            </button>
          ))}
        </div>
        <p className="mt-4 flex items-center gap-1 text-[11.5px] text-ink-faint">
          © 2026 SchoolKart. Made for students, with <Heart size={11} className="fill-bad text-bad" /> in India.
        </p>
        <Link to="/schools" className="mt-3 inline-flex items-center gap-1 text-[12.5px] font-semibold text-brand">
          Browse all schools <ChevronRight size={14} />
        </Link>
      </footer>
    </div>
  );
}
