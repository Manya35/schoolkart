import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, Camera, Check, Clock, FileText, ImagePlus, MapPin, Truck, Upload, X } from "lucide-react";
import { useStore } from "../store/store";
import { CLASSES, SCHOOLS, SUBJECTS } from "../data/seed";
import { Avatar, ProductArt } from "../components/Art";
import { Button, Chip, Field, Input, Sheet, Stepper, TextArea, TopBar, useToast } from "../components/ui";
import { ConditionTag } from "../components/Cards";
import { cx, rupees } from "../lib/format";
import type { ArtKey, Condition, Product } from "../data/types";

const CATS: { key: string; art: ArtKey; tint: string; hint: string }[] = [
  { key: "Books", art: "book", tint: "#FFF6E3", hint: "Textbooks, guides, readers" },
  { key: "Uniforms", art: "shirt", tint: "#E8F1FB", hint: "Shirts, blazers, sweaters" },
  { key: "Footwear", art: "shoes", tint: "#EDEBF3", hint: "School and sports shoes" },
  { key: "Accessories", art: "tie", tint: "#FEF1E6", hint: "Ties, belts, badges" },
  { key: "Stationery", art: "geometry", tint: "#F4F0FF", hint: "Geometry sets, calculators" },
  { key: "Bags", art: "backpack", tint: "#E8F6EE", hint: "Bags, tiffins, bottles" },
];

const STEPS = ["Category", "Photos", "Details", "Handover", "Preview"];

/* Shrink photos before keeping them, so the demo stays light in browser storage */
const downscale = (file: File): Promise<string> =>
  new Promise((res, rej) => {
    const r = new FileReader();
    r.onerror = rej;
    r.onload = () => {
      const img = new Image();
      img.onload = () => {
        const max = 520;
        const s = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement("canvas");
        c.width = img.width * s;
        c.height = img.height * s;
        c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
        res(c.toDataURL("image/jpeg", 0.72));
      };
      img.onerror = rej;
      img.src = r.result as string;
    };
    r.readAsDataURL(file);
  });

export function Sell() {
  const nav = useNavigate();
  const toast = useToast();
  const { user, addListing } = useStore();
  const [step, setStep] = useState(0);
  const [cat, setCat] = useState<(typeof CATS)[number] | null>(null);
  const [photos, setPhotos] = useState<string[]>([]);
  const [useIllustration, setUseIllustration] = useState(false);
  const [drag, setDrag] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const blank = { title: "", description: "", schoolId: user?.schoolId ?? "", cls: "", condition: "" as Condition | "", brand: "", size: "", qty: "1", price: "", orig: "" };
  const [f, setF] = useState(blank);
  const [err, setErr] = useState<Record<string, string>>({});
  const [delivery, setDelivery] = useState<Product["delivery"]>("Delivery or pickup");
  const [done, setDone] = useState<null | "Pending Review" | "Draft">(null);
  const [cancel, setCancel] = useState(false);

  const addFiles = async (files: FileList | null) => {
    if (!files) return;
    const arr = Array.from(files);
    const bad = arr.find((x) => !x.type.startsWith("image/"));
    if (bad) return toast("Only photos can be added here (JPG, PNG, WEBP)", "bad");
    const big = arr.find((x) => x.size > 8 * 1024 * 1024);
    if (big) return toast("Each photo must be under 8 MB", "bad");
    if (photos.length + arr.length > 6) return toast("You can add up to 6 photos", "bad");
    const urls = await Promise.all(arr.map(downscale));
    setPhotos((p) => [...p, ...urls]);
    setUseIllustration(false);
  };

  const validateDetails = () => {
    const e: Record<string, string> = {};
    if (f.title.trim().length < 6) e.title = "Give it a clear title, at least 6 characters";
    if (f.description.trim().length < 15) e.description = "Describe the condition in a sentence or two";
    if (!f.condition) e.condition = "Choose a condition";
    const price = Number(f.price);
    if (!price || price < 10) e.price = "Enter a price of ₹10 or more";
    if (f.orig && Number(f.orig) <= price) e.orig = "Original price should be higher than your price";
    if (!Number(f.qty) || Number(f.qty) < 1) e.qty = "At least 1";
    setErr(e);
    return Object.keys(e).length === 0;
  };

  const next = () => {
    if (step === 0 && !cat) return toast("Pick a category to continue", "bad");
    if (step === 1 && photos.length === 0 && !useIllustration) return toast("Add at least one photo", "bad");
    if (step === 2 && !validateDetails()) return;
    setStep(step + 1);
  };

  const submit = (status: "Pending Review" | "Draft") => {
    addListing({
      title: f.title.trim(),
      description: f.description.trim(),
      category: cat!.key,
      art: cat!.art,
      tint: cat!.tint,
      schoolId: f.schoolId || null,
      cls: f.cls || undefined,
      condition: f.condition as Condition,
      brand: f.brand || undefined,
      sizes: f.size ? [f.size] : undefined,
      stock: Number(f.qty),
      price: Number(f.price),
      originalPrice: f.orig ? Number(f.orig) : undefined,
      delivery,
      status,
      images: photos.length ? photos : undefined,
    });
    setDone(status);
  };

  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value });

  if (done)
    return (
      <div className="flex min-h-full flex-col bg-white px-6 pb-8 pt-14 text-center">
        <div className={cx("mx-auto grid h-20 w-20 place-items-center rounded-[28px]", done === "Draft" ? "bg-canvas text-ink-soft" : "bg-sun-50 text-[#A8730A]")}>{done === "Draft" ? <FileText size={34} /> : <Clock size={34} />}</div>
        <h1 className="mt-6 font-display text-[24px] font-bold text-navy">{done === "Draft" ? "Saved as a draft" : "Sent for review"}</h1>
        <p className="mx-auto mt-2 max-w-[280px] text-[14px] leading-relaxed text-ink-soft">
          {done === "Draft" ? "Only you can see it. Finish and submit it from your seller dashboard." : "A moderator checks every listing to keep SchoolKart safe. Yours usually goes live within a few hours, and we'll notify you."}
        </p>
        <div className="mx-auto mt-8 w-full max-w-[260px] rounded-[20px] bg-canvas p-3 text-left">
          <ProductArt art={cat!.art} tint={cat!.tint} images={photos} className="aspect-[4/3] w-full" rounded="rounded-[14px]" />
          <p className="mt-2 truncate text-[14px] font-semibold text-ink">{f.title}</p>
          <p className="text-[14px] font-bold text-navy">{rupees(Number(f.price))}</p>
        </div>
        <div className="mt-auto space-y-2.5 pt-8">
          <Button block size="lg" onClick={() => nav("/seller", { replace: true })}>
            Go to seller dashboard
          </Button>
          <Button block size="lg" variant="ghost" onClick={() => { setDone(null); setStep(0); setCat(null); setPhotos([]); setUseIllustration(false); setF(blank); setErr({}); }}>
            List another item
          </Button>
        </div>
      </div>
    );

  return (
    <div className="flex min-h-full flex-col">
      <TopBar title="List an item" subtitle={`Step ${step + 1} of ${STEPS.length}`} onBack={() => (step > 0 ? setStep(step - 1) : setCancel(true))} />
      <Stepper steps={STEPS} current={step} />

      <div className="flex-1 px-5 pb-4 pt-1">
        {step === 0 && (
          <>
            <h2 className="font-display text-[19px] font-semibold text-navy">What are you selling?</h2>
            <div className="mt-4 grid grid-cols-2 gap-3">
              {CATS.map((c) => (
                <button key={c.key} onClick={() => setCat(c)} aria-pressed={cat?.key === c.key} className={cx("rounded-[22px] border-2 bg-white p-3 text-left transition", cat?.key === c.key ? "border-brand shadow-lift" : "border-transparent shadow-card")}>
                  <ProductArt art={c.art} tint={c.tint} className="aspect-[4/3] w-full" rounded="rounded-[14px]" />
                  <p className="mt-2 text-[14px] font-semibold text-ink">{c.key}</p>
                  <p className="text-[11.5px] text-ink-soft">{c.hint}</p>
                </button>
              ))}
            </div>
            <button onClick={() => nav("/sell/notes")} className="mt-4 flex w-full items-center gap-3 rounded-[20px] bg-navy p-4 text-left text-white">
              <span className="grid h-10 w-10 place-items-center rounded-2xl bg-white/10 text-sun">
                <FileText size={19} />
              </span>
              <span className="flex-1">
                <span className="block text-[14px] font-semibold">Selling your notes?</span>
                <span className="block text-[12px] text-white/60">Upload a PDF instead</span>
              </span>
              <ArrowRight size={18} />
            </button>
          </>
        )}

        {step === 1 && (
          <>
            <h2 className="font-display text-[19px] font-semibold text-navy">Add photos</h2>
            <p className="mt-1 text-[13px] text-ink-soft">Clear photos in daylight sell faster. The first photo is the cover.</p>
            <input ref={fileRef} type="file" accept="image/*" multiple hidden onChange={(e) => { addFiles(e.target.files); e.target.value = ""; }} />
            <button
              onClick={() => fileRef.current?.click()}
              onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
              onDragLeave={() => setDrag(false)}
              onDrop={(e) => { e.preventDefault(); setDrag(false); addFiles(e.dataTransfer.files); }}
              className={cx("mt-4 flex w-full flex-col items-center rounded-[24px] border-2 border-dashed py-8 transition", drag ? "border-brand bg-brand-50" : "border-brand-200 bg-white")}
            >
              <span className="grid h-14 w-14 place-items-center rounded-2xl bg-lav text-brand">
                <Camera size={24} />
              </span>
              <span className="mt-3 text-[14px] font-semibold text-navy">Take or choose photos</span>
              <span className="mt-0.5 text-[12px] text-ink-soft">Up to 6 photos, JPG or PNG. You can drag them here too.</span>
            </button>
            {photos.length > 0 && (
              <div className="mt-4 grid grid-cols-3 gap-2.5">
                {photos.map((src, i) => (
                  <div key={i} className="relative aspect-square overflow-hidden rounded-2xl bg-canvas">
                    <img src={src} alt={`Photo ${i + 1}`} className="h-full w-full object-cover" />
                    {i === 0 ? (
                      <span className="absolute bottom-1.5 left-1.5 rounded-md bg-navy px-1.5 py-0.5 text-[10px] font-bold text-white">Cover</span>
                    ) : (
                      <button onClick={() => setPhotos([src, ...photos.filter((_, k) => k !== i)])} className="absolute bottom-1.5 left-1.5 rounded-md bg-white/90 px-1.5 py-0.5 text-[10px] font-bold text-navy">
                        Make cover
                      </button>
                    )}
                    <button onClick={() => setPhotos(photos.filter((_, k) => k !== i))} aria-label={`Remove photo ${i + 1}`} className="absolute right-1.5 top-1.5 grid h-6 w-6 place-items-center rounded-full bg-navy/80 text-white">
                      <X size={13} />
                    </button>
                  </div>
                ))}
                {photos.length < 6 && (
                  <button onClick={() => fileRef.current?.click()} aria-label="Add more photos" className="grid aspect-square place-items-center rounded-2xl border-2 border-dashed border-line text-ink-faint">
                    <ImagePlus size={22} />
                  </button>
                )}
              </div>
            )}
            {photos.length === 0 && (
              <button onClick={() => setUseIllustration(!useIllustration)} className={cx("mt-4 flex w-full items-center gap-3 rounded-2xl border-2 p-3 text-left", useIllustration ? "border-brand bg-brand-50" : "border-line bg-white")}>
                <ProductArt art={cat!.art} tint={cat!.tint} className="h-12 w-12" rounded="rounded-xl" />
                <span className="flex-1 text-[13px] text-ink">
                  <span className="block font-semibold">No photo handy?</span>
                  <span className="text-ink-soft">Use a sample image for this demo</span>
                </span>
                {useIllustration && <Check size={18} className="text-brand" />}
              </button>
            )}
          </>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <h2 className="font-display text-[19px] font-semibold text-navy">Tell buyers about it</h2>
            <Field label="Title" error={err.title}>
              <Input value={f.title} onChange={set("title")} invalid={!!err.title} placeholder={cat?.key === "Books" ? "e.g. NCERT Maths Textbook – Class 10" : "e.g. DPS Navy Blazer, size 36"} maxLength={60} />
            </Field>
            <Field label="Description" error={err.description} hint={`${f.description.length}/300`}>
              <TextArea rows={3} value={f.description} onChange={set("description")} maxLength={300} placeholder="Mention wear, missing pages, stains, how long it was used" className={err.description ? "border-bad" : ""} />
            </Field>
            <div>
              <p className={cx("mb-2 text-[13px] font-medium", err.condition ? "text-bad" : "text-ink")}>{err.condition ?? "Condition"}</p>
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    ["New", "Unused, tags or packaging intact"],
                    ["Like New", "Used briefly, no visible wear"],
                    ["Good", "Some signs of use, fully usable"],
                    ["Acceptable", "Visible wear, still works"],
                  ] as const
                ).map(([c, d]) => (
                  <button key={c} onClick={() => { setF({ ...f, condition: c }); setErr({ ...err, condition: "" }); }} aria-pressed={f.condition === c} className={cx("rounded-2xl border-2 p-2.5 text-left", f.condition === c ? "border-brand bg-brand-50" : "border-line bg-white")}>
                    <span className="block text-[13px] font-semibold text-ink">{c}</span>
                    <span className="block text-[11px] leading-snug text-ink-soft">{d}</span>
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Field label="School">
                <select value={f.schoolId} onChange={set("schoolId")} className="h-12 w-full rounded-2xl border border-line bg-white px-3 text-[14px] outline-none focus:border-brand">
                  <option value="">Any school</option>
                  {SCHOOLS.map((s) => (
                    <option key={s.id} value={s.id}>{s.short} – {s.city}</option>
                  ))}
                </select>
              </Field>
              <Field label="Class (optional)">
                <select value={f.cls} onChange={set("cls")} className="h-12 w-full rounded-2xl border border-line bg-white px-3 text-[14px] outline-none focus:border-brand">
                  <option value="">—</option>
                  {["1", "2", "3", "4", "5", ...CLASSES].map((c) => (
                    <option key={c} value={c}>Class {c}</option>
                  ))}
                </select>
              </Field>
              <Field label="Brand (optional)">
                <Input value={f.brand} onChange={set("brand")} placeholder="e.g. NCERT" />
              </Field>
              <Field label="Size (optional)">
                <Input value={f.size} onChange={set("size")} placeholder="e.g. 34" />
              </Field>
              <Field label="Your price" error={err.price}>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[14px] font-semibold text-ink-soft">₹</span>
                  <Input value={f.price} onChange={set("price")} invalid={!!err.price} inputMode="numeric" className="pl-8" placeholder="180" />
                </div>
              </Field>
              <Field label="Original price" error={err.orig} hint="Optional">
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[14px] font-semibold text-ink-soft">₹</span>
                  <Input value={f.orig} onChange={set("orig")} invalid={!!err.orig} inputMode="numeric" className="pl-8" placeholder="340" />
                </div>
              </Field>
            </div>
            <Field label="Quantity" error={err.qty}>
              <Input value={f.qty} onChange={set("qty")} invalid={!!err.qty} inputMode="numeric" className="w-24" />
            </Field>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <h2 className="font-display text-[19px] font-semibold text-navy">How will the buyer get it?</h2>
            <div className="flex items-center gap-3 rounded-[20px] bg-white p-3.5 shadow-card">
              <Avatar name={user!.name} size={44} />
              <div>
                <p className="text-[14px] font-semibold text-ink">{user!.name}</p>
                <p className="text-[12px] text-ink-soft">
                  {user!.role === "vendor" ? "Verified store" : `Student seller${user!.schoolId ? ` at ${SCHOOLS.find((s) => s.id === user!.schoolId)?.short}` : ""}`}
                </p>
              </div>
            </div>
            {(
              [
                ["Delivery or pickup", "Let the buyer choose", Truck],
                ["Pickup", "Hand over at an approved pickup point", MapPin],
                ["Delivery", "SchoolKart partner collects and delivers", Truck],
              ] as const
            ).map(([k, d, Icon]) => (
              <button key={k} onClick={() => setDelivery(k)} aria-pressed={delivery === k} className={cx("flex w-full items-center gap-3 rounded-[20px] border-2 bg-white p-4 text-left", delivery === k ? "border-brand" : "border-transparent shadow-card")}>
                <span className="grid h-10 w-10 place-items-center rounded-2xl bg-lav text-brand">
                  <Icon size={19} />
                </span>
                <span className="flex-1">
                  <span className="block text-[14px] font-semibold text-ink">{k}</span>
                  <span className="block text-[12px] text-ink-soft">{d}</span>
                </span>
                <span className={cx("h-5 w-5 rounded-full border-2", delivery === k ? "border-[6px] border-brand" : "border-line")} />
              </button>
            ))}
            <p className="rounded-xl bg-info-50 px-3 py-2.5 text-[12px] leading-relaxed text-info">Your phone number and address are never shown to buyers. Pickups happen at school gates or partner stores during daylight hours.</p>
          </div>
        )}

        {step === 4 && (
          <div>
            <h2 className="font-display text-[19px] font-semibold text-navy">Check your listing</h2>
            <p className="mt-1 text-[13px] text-ink-soft">This is how buyers will see it.</p>
            <div className="mt-4 rounded-[22px] bg-white p-2.5 shadow-card">
              <div className="relative">
                <ProductArt art={cat!.art} tint={cat!.tint} images={photos} className="aspect-[4/3] w-full" rounded="rounded-[16px]" />
                <div className="absolute left-2.5 top-2.5">{f.condition && <ConditionTag c={f.condition as Condition} />}</div>
              </div>
              <div className="px-1.5 pb-1 pt-3">
                <p className="text-[11.5px] text-ink-soft">
                  {cat!.key}
                  {f.schoolId && ` • ${SCHOOLS.find((s) => s.id === f.schoolId)?.name}`}
                </p>
                <p className="mt-0.5 font-display text-[17px] font-semibold text-navy">{f.title}</p>
                <div className="mt-1 flex items-baseline gap-2">
                  <span className="text-[18px] font-bold text-navy">{rupees(Number(f.price))}</span>
                  {f.orig && <span className="text-[13px] text-ink-faint line-through">{rupees(Number(f.orig))}</span>}
                </div>
                <p className="mt-2 text-[13px] leading-relaxed text-ink">{f.description}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {[delivery, f.size && `Size ${f.size}`, f.cls && `Class ${f.cls}`, `Qty ${f.qty}`].filter(Boolean).map((t) => (
                    <span key={t as string} className="rounded-lg bg-canvas px-2 py-1 text-[11.5px] font-medium text-ink">{t}</span>
                  ))}
                </div>
              </div>
            </div>
            <p className="mt-3 text-[12px] leading-relaxed text-ink-soft">By submitting you confirm this item is yours to sell and follows the seller guidelines. Listings with phone numbers or prohibited items are rejected.</p>
          </div>
        )}
      </div>

      <div className="sticky bottom-0 border-t border-line bg-white/95 px-5 pb-6 pt-3 backdrop-blur">
        {step < 4 ? (
          <div className="flex gap-2.5">
            {step > 0 && (
              <Button variant="ghost" size="lg" onClick={() => setStep(step - 1)} aria-label="Previous step">
                <ArrowLeft size={18} />
              </Button>
            )}
            <Button size="lg" className="flex-1" onClick={next}>
              Continue
            </Button>
          </div>
        ) : (
          <div className="space-y-2">
            <Button block size="lg" onClick={() => submit("Pending Review")}>
              Submit for approval
            </Button>
            <div className="flex gap-2">
              <Button variant="ghost" className="flex-1" onClick={() => submit("Draft")}>
                Save as draft
              </Button>
              <Button variant="ghost" className="flex-1" onClick={() => setCancel(true)}>
                Cancel
              </Button>
            </div>
          </div>
        )}
      </div>

      <Sheet open={cancel} onClose={() => setCancel(false)} title="Discard this listing?">
        <p className="text-[13.5px] text-ink-soft">What you've entered so far won't be saved.</p>
        <div className="mt-5 flex gap-2">
          <Button variant="ghost" className="flex-1" onClick={() => setCancel(false)}>
            Keep editing
          </Button>
          <Button variant="danger" className="flex-1" onClick={() => nav(-1)}>
            Discard
          </Button>
        </div>
      </Sheet>
    </div>
  );
}

export function UploadNotes() {
  const nav = useNavigate();
  const toast = useToast();
  const { user, addNoteUpload } = useStore();
  const fileRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<{ name: string; size: number } | null>(null);
  const [f, setF] = useState({ title: "", cls: user?.cls ?? "10", subject: "Mathematics", schoolId: user?.schoolId ?? "dps", description: "", price: "49", chapters: "" });
  const [free, setFree] = useState(false);
  const [own, setOwn] = useState(false);
  const [err, setErr] = useState<Record<string, string>>({});
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value });

  const pick = (fl: FileList | null) => {
    const x = fl?.[0];
    if (!x) return;
    if (x.type !== "application/pdf") return setErr({ ...err, file: "Upload a PDF file" });
    if (x.size > 20 * 1024 * 1024) return setErr({ ...err, file: "PDF must be under 20 MB" });
    setFile({ name: x.name, size: x.size });
    setErr({ ...err, file: "" });
  };

  const submit = () => {
    const e: Record<string, string> = {};
    if (!file) e.file = "Add the PDF of your notes";
    if (f.title.trim().length < 6) e.title = "Add a descriptive title";
    if (f.description.trim().length < 15) e.description = "Say what the notes cover";
    if (!free && (!Number(f.price) || Number(f.price) < 10)) e.price = "Set a price of ₹10 or more, or make it free";
    if (!own) e.own = "Confirm these are your own notes";
    setErr(e);
    if (Object.values(e).some(Boolean)) return;
    addNoteUpload({
      title: f.title.trim(),
      cls: f.cls,
      subject: f.subject,
      schoolId: f.schoolId,
      description: f.description.trim(),
      price: free ? 0 : Number(f.price),
      pages: 24,
      sizeMb: Math.max(0.1, Math.round((file!.size / 1024 / 1024) * 10) / 10),
      board: SCHOOLS.find((s) => s.id === f.schoolId)?.board ?? "CBSE",
      chapters: f.chapters ? f.chapters.split(",").map((c) => c.trim()).filter(Boolean) : ["Chapter 1", "Chapter 2", "Chapter 3"],
    });
    toast("Notes sent for review");
    nav("/seller", { replace: true });
  };

  return (
    <div className="flex min-h-full flex-col">
      <TopBar title="Upload notes" subtitle="PDF only, reviewed before going live" />
      <div className="flex-1 space-y-4 px-5 pb-4 pt-4">
        <input ref={fileRef} type="file" accept="application/pdf" hidden onChange={(e) => pick(e.target.files)} />
        {file ? (
          <div className="flex items-center gap-3 rounded-[20px] bg-white p-3.5 shadow-card">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-bad-50 text-bad">
              <FileText size={20} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13.5px] font-semibold text-ink">{file.name}</p>
              <p className="text-[12px] text-ink-soft">{(file.size / 1024 / 1024).toFixed(1)} MB • Ready to upload</p>
            </div>
            <button onClick={() => setFile(null)} aria-label="Remove file" className="grid h-8 w-8 place-items-center rounded-full bg-canvas text-ink-soft">
              <X size={15} />
            </button>
          </div>
        ) : (
          <div>
            <button onClick={() => fileRef.current?.click()} className={cx("flex w-full flex-col items-center rounded-[24px] border-2 border-dashed bg-white py-7", err.file ? "border-bad/50" : "border-brand-200")}>
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-lav text-brand">
                <Upload size={22} />
              </span>
              <span className="mt-2.5 text-[14px] font-semibold text-navy">Choose a PDF</span>
              <span className="text-[12px] text-ink-soft">Up to 20 MB</span>
            </button>
            {err.file && <p className="mt-1.5 text-[12px] text-bad">{err.file}</p>}
            <button onClick={() => setFile({ name: "my-notes-sample.pdf", size: 2.4 * 1024 * 1024 })} className="mt-2 text-[12.5px] font-semibold text-brand">
              Demo: use a sample PDF
            </button>
          </div>
        )}
        <Field label="Title" error={err.title}>
          <Input value={f.title} onChange={set("title")} invalid={!!err.title} placeholder="e.g. Trigonometry Short Notes" />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Class">
            <select value={f.cls} onChange={set("cls")} className="h-12 w-full rounded-2xl border border-line bg-white px-3 text-[14px]">
              {CLASSES.map((c) => (
                <option key={c} value={c}>Class {c}</option>
              ))}
            </select>
          </Field>
          <Field label="Subject">
            <select value={f.subject} onChange={set("subject")} className="h-12 w-full rounded-2xl border border-line bg-white px-3 text-[14px]">
              {SUBJECTS.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </Field>
        </div>
        <Field label="School">
          <select value={f.schoolId} onChange={set("schoolId")} className="h-12 w-full rounded-2xl border border-line bg-white px-3 text-[14px]">
            {SCHOOLS.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
        </Field>
        <Field label="What do they cover?" error={err.description}>
          <TextArea rows={3} value={f.description} onChange={set("description")} placeholder="Chapters, solved questions, diagrams…" className={err.description ? "border-bad" : ""} />
        </Field>
        <Field label="Chapters (optional)" hint="Separate with commas">
          <Input value={f.chapters} onChange={set("chapters")} placeholder="Ratios, Identities, Heights & Distances" />
        </Field>
        <div>
          <div className="flex gap-2">
            <Chip active={!free} onClick={() => setFree(false)}>Paid</Chip>
            <Chip active={free} onClick={() => setFree(true)}>Free</Chip>
          </div>
          {!free && (
            <div className="mt-3">
              <Field label="Price" error={err.price} hint="Most notes sell for ₹29–₹69. You keep 80% of each sale.">
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[14px] font-semibold text-ink-soft">₹</span>
                  <Input value={f.price} onChange={set("price")} invalid={!!err.price} inputMode="numeric" className="pl-8" />
                </div>
              </Field>
            </div>
          )}
        </div>
        <label className={cx("flex items-start gap-2.5 rounded-2xl p-3 text-[12.5px] leading-relaxed", err.own ? "bg-bad-50 text-bad" : "bg-canvas text-ink-soft")}>
          <input type="checkbox" checked={own} onChange={(e) => setOwn(e.target.checked)} className="mt-0.5 h-4 w-4 shrink-0 accent-brand" />
          These are my own notes. They aren't copied from a textbook, guide or another student.
        </label>
      </div>
      <div className="sticky bottom-0 border-t border-line bg-white/95 px-5 pb-6 pt-3 backdrop-blur">
        <Button block size="lg" onClick={submit}>
          Submit for review
        </Button>
      </div>
    </div>
  );
}
