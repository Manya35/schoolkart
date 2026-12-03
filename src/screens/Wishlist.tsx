import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Heart, ShoppingCart, Trash2 } from "lucide-react";
import { useStore } from "../store/store";
import { NoteCover, ProductArt } from "../components/Art";
import { Button, EmptyState, Segmented, TopBar, useToast } from "../components/ui";
import { inr, rupees } from "../lib/format";

export default function Wishlist() {
  const nav = useNavigate();
  const toast = useToast();
  const { wishlist, products, notes, toggleWishlist, addToCart, library } = useStore();
  const [tab, setTab] = useState<"all" | "n" | "p">("all");
  const items = wishlist
    .map((k) => {
      const [t, id] = k.split(":");
      if (t === "p") {
        const p = products.find((x) => x.id === id);
        return p ? { k, t: "p" as const, p } : null;
      }
      const n = notes.find((x) => x.id === id);
      return n ? { k, t: "n" as const, n } : null;
    })
    .filter(Boolean) as Array<{ k: string; t: "p" | "n"; p?: any; n?: any }>;
  const list = items.filter((i) => tab === "all" || i.t === tab);

  return (
    <div className="pb-6">
      <TopBar title="Wishlist" subtitle={`${items.length} saved`} />
      <div className="px-5 pt-3">
        <Segmented
          value={tab}
          onChange={setTab}
          options={[
            { v: "all", label: "All", count: items.length },
            { v: "n", label: "Notes", count: items.filter((i) => i.t === "n").length },
            { v: "p", label: "Products", count: items.filter((i) => i.t === "p").length },
          ]}
        />
      </div>
      {list.length === 0 ? (
        <EmptyState icon={<Heart size={30} />} title="Nothing saved yet" body="Tap the heart on any notes or product to keep it here for later." action={<Button onClick={() => nav("/buy")}>Browse products</Button>} />
      ) : (
        <div className="space-y-2.5 px-5 pt-4">
          {list.map((i) => {
            const isP = i.t === "p";
            const title = isP ? i.p.title : i.n.title;
            const price = isP ? i.p.price : i.n.price;
            const unavailable = isP && (i.p.stock === 0 || i.p.status !== "Approved");
            const owned = !isP && library.includes(i.n.id);
            return (
              <div key={i.k} className="flex gap-3 rounded-[20px] bg-white p-2.5 shadow-card">
                <Link to={isP ? `/buy/${i.p.id}` : `/learn/${i.n.id}`} className="shrink-0">
                  {isP ? <ProductArt art={i.p.art} tint={i.p.tint} images={i.p.images} className="h-[84px] w-[84px]" rounded="rounded-[14px]" /> : <NoteCover color={i.n.color} subject={i.n.subject} cls={i.n.cls} className="h-[84px] w-[68px]" small />}
                </Link>
                <div className="min-w-0 flex-1">
                  <Link to={isP ? `/buy/${i.p.id}` : `/learn/${i.n.id}`} className="line-clamp-2 text-[13.5px] font-semibold leading-snug text-ink">
                    {title}
                  </Link>
                  <p className="mt-0.5 text-[15px] font-bold text-navy">{isP ? rupees(price) : inr(price)}</p>
                  <div className="mt-2 flex gap-2">
                    {owned ? (
                      <Button size="sm" variant="secondary" onClick={() => nav(`/library/${i.n.id}`)}>
                        Read
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        variant="secondary"
                        disabled={unavailable}
                        icon={<ShoppingCart size={14} />}
                        onClick={() => {
                          if (isP && i.p.sizes?.length > 1) {
                            toast("Pick a size first", "info");
                            nav(`/buy/${i.p.id}`);
                            return;
                          }
                          addToCart({ kind: isP ? "product" : "note", refId: isP ? i.p.id : i.n.id, qty: 1, size: isP ? i.p.sizes?.[0] : undefined });
                          toggleWishlist(i.k);
                          toast("Moved to cart");
                        }}
                      >
                        {unavailable ? "Sold out" : "Move to cart"}
                      </Button>
                    )}
                    <button
                      aria-label={`Remove ${title}`}
                      onClick={() => {
                        toggleWishlist(i.k);
                        toast("Removed from wishlist", "info");
                      }}
                      className="grid h-9 w-9 place-items-center rounded-xl border border-line text-ink-soft hover:text-bad"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
