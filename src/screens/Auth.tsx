import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { Check, Eye, EyeOff, GraduationCap, Loader2, Search, ShieldCheck, Store, Users } from "lucide-react";
import { useStore } from "../store/store";
import { CLASSES, DEMO_USERS, SCHOOLS } from "../data/seed";
import { Logo, LogoMark, NoteCover, ProductArt, SchoolBadge } from "../components/Art";
import { Button, Field, Input, Sheet, TopBar, useToast } from "../components/ui";
import { cx } from "../lib/format";
import type { Role } from "../data/types";

const DEMO_PASSWORD = "demo1234";

/* Registration draft carried across the sign-up steps */
const draft: { name: string; email: string; phone: string; role: Role } = { name: "", email: "", phone: "", role: "student" };

export function Splash() {
  const nav = useNavigate();
  const { onboarded, user } = useStore();
  useEffect(() => {
    const t = setTimeout(() => nav(!onboarded ? "/onboarding" : user?.role === "admin" ? "/admin" : "/home", { replace: true }), 1700);
    return () => clearTimeout(t);
  }, []); // eslint-disable-line
  return (
    <div className="ruled relative flex h-full flex-col items-center justify-center bg-navy text-white">
      <div className="animate-rise">
        <svg width="112" height="112" viewBox="0 0 64 64" aria-hidden>
          <rect width="64" height="64" rx="18" fill="#fff" fillOpacity=".08" />
          <path d="M14 24 32 16l18 8-18 8z" fill="#F6B93B" />
          <path d="M22 28v6c0 2.5 4.5 4.5 10 4.5s10-2 10-4.5v-6" fill="none" stroke="#F6B93B" strokeWidth="3" />
          <path d="M14 40h5l4 10h20l4-8H22" fill="none" stroke="#fff" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="60" className="animate-draw" />
          <circle cx="26" cy="54" r="2.6" fill="#fff" />
          <circle cx="41" cy="54" r="2.6" fill="#fff" />
        </svg>
      </div>
      <h1 className="animate-rise mt-6 font-display text-[34px] font-bold tracking-tight [animation-delay:.15s]">SchoolKart</h1>
      <p className="animate-rise mt-1 text-[14px] text-white/65 [animation-delay:.3s]">Your school needs, all in one cart</p>
      <div className="absolute bottom-14 flex gap-1.5">
        {[0, 1, 2].map((i) => (
          <span key={i} className="h-1.5 w-1.5 animate-pulse rounded-full bg-sun" style={{ animationDelay: `${i * 0.2}s` }} />
        ))}
      </div>
    </div>
  );
}

const SLIDES = [
  {
    title: "Notes from students at your school",
    body: "Find revision notes by class and subject, preview a few pages, and keep what you buy in your library.",
    art: (
      <div className="relative h-56 w-64">
        <NoteCover color="#2878D0" subject="Physics" cls="12" className="absolute left-2 top-6 h-44 w-32 -rotate-[10deg] shadow-lift" />
        <NoteCover color="#219653" subject="Science" cls="10" className="absolute right-2 top-6 h-44 w-32 rotate-[9deg] shadow-lift" />
        <NoteCover color="#6037C7" subject="Mathematics" cls="10" className="absolute left-1/2 top-0 h-48 w-36 -translate-x-1/2 shadow-lift" />
      </div>
    ),
  },
  {
    title: "Uniforms, books and supplies for your school",
    body: "Shop the right uniform for your school from local stores, or pick up a barely-used one for less.",
    art: (
      <div className="grid w-64 grid-cols-2 gap-3">
        <ProductArt art="blazer" tint="#EAE2FF" className="aspect-square -rotate-3 shadow-lift" />
        <ProductArt art="shoes" tint="#FFF6E3" className="mt-6 aspect-square rotate-3 shadow-lift" />
        <ProductArt art="book" tint="#E8F6EE" className="-mt-4 aspect-square rotate-2 shadow-lift" />
        <ProductArt art="backpack" tint="#E8F1FB" className="mt-2 aspect-square -rotate-2 shadow-lift" />
      </div>
    ),
  },
  {
    title: "Sell what you've outgrown",
    body: "List a blazer or last year's textbooks in a minute. A moderator checks every listing before it goes live.",
    art: (
      <div className="relative w-60 rounded-[22px] bg-white p-3 shadow-lift">
        <ProductArt art="book" tint="#FFF6E3" className="aspect-[4/3] w-full" />
        <div className="mt-3 flex items-center justify-between">
          <div>
            <div className="text-[13px] font-semibold text-ink">Maths Textbook – Class 10</div>
            <div className="text-[12px] text-ink-soft">Good condition</div>
          </div>
          <div className="font-display text-[18px] font-bold text-navy">₹180</div>
        </div>
        <div className="absolute -right-4 -top-4 rotate-6 rounded-xl bg-sun px-3 py-1.5 text-[12px] font-bold text-navy shadow-card">Listed!</div>
      </div>
    ),
  },
];

export function Onboarding() {
  const [i, setI] = useState(0);
  const nav = useNavigate();
  const { completeOnboarding } = useStore();
  const last = i === SLIDES.length - 1;
  const finish = (to: string) => {
    completeOnboarding();
    nav(to);
  };
  return (
    <div className="flex h-full flex-col bg-white">
      <div className="ruled relative flex h-[54%] items-center justify-center overflow-hidden rounded-b-[40px] bg-navy">
        <button onClick={() => finish("/home")} className="absolute right-5 top-3 rounded-full bg-white/10 px-3.5 py-1.5 text-[13px] font-semibold text-white hover:bg-white/20">
          Skip
        </button>
        <div key={i} className="animate-rise">
          {SLIDES[i].art}
        </div>
      </div>
      <div className="flex flex-1 flex-col px-7 pb-8 pt-7">
        <div className="mb-4 flex gap-1.5">
          {SLIDES.map((_, k) => (
            <button key={k} aria-label={`Slide ${k + 1}`} onClick={() => setI(k)} className={cx("h-1.5 rounded-full transition-all", k === i ? "w-7 bg-brand" : "w-1.5 bg-line")} />
          ))}
        </div>
        <h1 key={`t${i}`} className="animate-rise font-display text-[25px] font-bold leading-tight text-navy">
          {SLIDES[i].title}
        </h1>
        <p className="mt-2.5 text-[14.5px] leading-relaxed text-ink-soft">{SLIDES[i].body}</p>
        <div className="mt-auto space-y-2.5">
          {last ? (
            <>
              <Button block size="lg" onClick={() => finish("/register")}>
                Create an account
              </Button>
              <Button block size="lg" variant="ghost" onClick={() => finish("/login")}>
                I already have an account
              </Button>
            </>
          ) : (
            <Button block size="lg" onClick={() => setI(i + 1)}>
              Next
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

export function Login() {
  const nav = useNavigate();
  const loc = useLocation();
  const toast = useToast();
  const { login } = useStore();
  const [id, setId] = useState("");
  const [pw, setPw] = useState("");
  const [show, setShow] = useState(false);
  const [remember, setRemember] = useState(true);
  const [errors, setErrors] = useState<{ id?: string; pw?: string; form?: string }>({});
  const [loading, setLoading] = useState(false);
  const [forgot, setForgot] = useState(false);
  const from = (loc.state as { from?: string } | null)?.from;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const er: typeof errors = {};
    if (!id.trim()) er.id = "Enter your email or mobile number";
    if (!pw) er.pw = "Enter your password";
    else if (pw.length < 6) er.pw = "Password has at least 6 characters";
    setErrors(er);
    if (Object.keys(er).length) return;
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      if (pw !== DEMO_PASSWORD) {
        setErrors({ form: "That email and password don't match. Demo accounts use demo1234." });
        return;
      }
      const u = login(id);
      if (!u) {
        setErrors({ form: "No account found with that email or number. Try a demo account below." });
        return;
      }
      toast(`Welcome back, ${u.name.split(" ")[0]}`);
      nav(u.role === "admin" ? "/admin" : from ?? "/home", { replace: true });
    }, 700);
  };

  const fill = (email: string) => {
    setId(email);
    setPw(DEMO_PASSWORD);
    setErrors({});
  };

  return (
    <div className="min-h-full bg-white">
      <div className="ruled relative overflow-hidden rounded-b-[36px] bg-navy px-6 pb-8 pt-5 text-white">
        <Logo onDark />
        <h1 className="mt-8 font-display text-[28px] font-bold leading-tight">Welcome back</h1>
        <p className="mt-1 text-[14px] text-white/65">Sign in to see your school's notes, orders and listings.</p>
        <div className="absolute -right-6 bottom-3 h-28 w-24 rotate-12 opacity-90">
          <NoteCover color="#F6B93B" subject="Science" cls="9" className="h-full w-full" small />
        </div>
      </div>
      <form onSubmit={submit} noValidate className="space-y-4 px-6 pt-6">
        {errors.form && <div className="rounded-2xl border border-bad/20 bg-bad-50 px-4 py-3 text-[13px] text-bad">{errors.form}</div>}
        <Field label="Email or mobile number" error={errors.id}>
          <Input autoComplete="username" value={id} invalid={!!errors.id} onChange={(e) => setId(e.target.value)} placeholder="you@example.com" />
        </Field>
        <Field label="Password" error={errors.pw}>
          <div className="relative">
            <Input type={show ? "text" : "password"} autoComplete="current-password" value={pw} invalid={!!errors.pw} onChange={(e) => setPw(e.target.value)} placeholder="Your password" className="pr-12" />
            <button type="button" onClick={() => setShow(!show)} aria-label={show ? "Hide password" : "Show password"} className="absolute right-2 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full text-ink-soft hover:bg-canvas">
              {show ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </Field>
        <div className="flex items-center justify-between">
          <label className="flex cursor-pointer items-center gap-2 text-[13px] text-ink">
            <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="h-4 w-4 accent-brand" />
            Remember me
          </label>
          <button type="button" onClick={() => setForgot(true)} className="text-[13px] font-semibold text-brand">
            Forgot password?
          </button>
        </div>
        <Button type="submit" block size="lg" disabled={loading}>
          {loading ? <Loader2 size={18} className="animate-spin" /> : null}
          {loading ? "Signing in" : "Sign in"}
        </Button>
        <p className="text-center text-[13px] text-ink-soft">
          New to SchoolKart?{" "}
          <button type="button" onClick={() => nav("/register")} className="font-semibold text-brand">
            Create an account
          </button>
        </p>
      </form>

      <div className="mx-6 mb-8 mt-7 rounded-[22px] bg-canvas p-4">
        <p className="text-[13px] font-semibold text-navy">Try a demo account</p>
        <p className="mt-0.5 text-[12px] text-ink-soft">Tap one to fill in the form, then sign in.</p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {[
            { u: DEMO_USERS[0], label: "Student seller", Icon: GraduationCap },
            { u: DEMO_USERS[1], label: "Parent", Icon: Users },
            { u: DEMO_USERS[2], label: "Vendor", Icon: Store },
            { u: DEMO_USERS[3], label: "Admin", Icon: ShieldCheck },
          ].map(({ u, label, Icon }) => (
            <button key={u.id} type="button" onClick={() => fill(u.email)} className={cx("flex items-center gap-2 rounded-2xl border bg-white px-3 py-2.5 text-left transition", id === u.email ? "border-brand ring-2 ring-brand/15" : "border-line")}>
              <Icon size={17} className="text-brand" />
              <span className="min-w-0">
                <span className="block text-[12.5px] font-semibold text-ink">{label}</span>
                <span className="block truncate text-[11px] text-ink-soft">{u.name}</span>
              </span>
            </button>
          ))}
        </div>
        <button type="button" onClick={() => nav("/home")} className="mt-3 w-full text-center text-[13px] font-semibold text-ink-soft hover:text-navy">
          Browse as a guest instead
        </button>
      </div>

      <Sheet open={forgot} onClose={() => setForgot(false)} title="Reset your password">
        <ForgotForm onDone={() => setForgot(false)} />
      </Sheet>
    </div>
  );
}

function ForgotForm({ onDone }: { onDone: () => void }) {
  const [v, setV] = useState("");
  const [err, setErr] = useState("");
  const toast = useToast();
  return (
    <div className="space-y-4 pt-1">
      <p className="text-[13.5px] text-ink-soft">We'll send a reset link to the email or a code to the mobile number on your account.</p>
      <Field label="Email or mobile number" error={err}>
        <Input value={v} onChange={(e) => setV(e.target.value)} invalid={!!err} placeholder="you@example.com" />
      </Field>
      <Button
        block
        onClick={() => {
          if (!v.trim()) return setErr("Enter the email or number you signed up with");
          toast("Reset link sent");
          onDone();
        }}
      >
        Send reset link
      </Button>
    </div>
  );
}

export function Register() {
  const nav = useNavigate();
  const [f, setF] = useState({ name: "", email: "", phone: "", pw: "" });
  const [consent, setConsent] = useState(false);
  const [under18, setUnder18] = useState(true);
  const [err, setErr] = useState<Record<string, string>>({});
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: e.target.value });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (f.name.trim().length < 2) er.name = "Enter your full name";
    if (!/^\S+@\S+\.\S+$/.test(f.email)) er.email = "Enter a valid email address";
    if (!/^\d{10}$/.test(f.phone.replace(/\s/g, ""))) er.phone = "Enter a 10-digit mobile number";
    if (f.pw.length < 8) er.pw = "Use at least 8 characters";
    if (under18 && !consent) er.consent = "A parent or guardian needs to agree before you continue";
    setErr(er);
    if (Object.keys(er).length) return;
    Object.assign(draft, { name: f.name.trim(), email: f.email.trim(), phone: f.phone.trim() });
    nav("/verify");
  };

  return (
    <div className="min-h-full bg-white">
      <TopBar title="Create your account" subtitle="Step 1 of 4" />
      <form onSubmit={submit} noValidate className="space-y-4 px-6 pb-10 pt-4">
        <Field label="Full name" error={err.name}>
          <Input value={f.name} onChange={set("name")} invalid={!!err.name} placeholder="Aarav Mehta" autoComplete="name" />
        </Field>
        <Field label="Email" error={err.email}>
          <Input value={f.email} onChange={set("email")} invalid={!!err.email} placeholder="you@example.com" type="email" autoComplete="email" />
        </Field>
        <Field label="Mobile number" error={err.phone} hint="We'll send a one-time code to verify it">
          <div className="flex gap-2">
            <span className="grid h-12 place-items-center rounded-2xl border border-line bg-canvas px-3 text-[14px] font-medium text-ink">+91</span>
            <Input value={f.phone} onChange={set("phone")} invalid={!!err.phone} placeholder="98100 12345" inputMode="numeric" autoComplete="tel" />
          </div>
        </Field>
        <Field label="Password" error={err.pw} hint="At least 8 characters">
          <Input value={f.pw} onChange={set("pw")} invalid={!!err.pw} type="password" placeholder="Create a password" autoComplete="new-password" />
        </Field>
        <div className="rounded-2xl bg-canvas p-4">
          <label className="flex items-center justify-between gap-3 text-[13.5px] font-medium text-ink">
            I'm under 18
            <input type="checkbox" checked={under18} onChange={(e) => setUnder18(e.target.checked)} className="h-5 w-5 accent-brand" />
          </label>
          {under18 && (
            <label className="mt-3 flex items-start gap-2.5 border-t border-line pt-3 text-[12.5px] leading-relaxed text-ink-soft">
              <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 h-4 w-4 shrink-0 accent-brand" />
              My parent or guardian has read the Terms and Privacy Policy and agrees to me using SchoolKart, including selling items.
            </label>
          )}
          {err.consent && <p className="mt-2 text-[12px] text-bad">{err.consent}</p>}
        </div>
        <Button type="submit" block size="lg">
          Continue
        </Button>
        <p className="text-center text-[13px] text-ink-soft">
          Already have an account?{" "}
          <button type="button" onClick={() => nav("/login")} className="font-semibold text-brand">
            Sign in
          </button>
        </p>
      </form>
    </div>
  );
}

export function Verify() {
  const nav = useNavigate();
  const toast = useToast();
  const [code, setCode] = useState(["", "", "", "", "", ""]);
  const [err, setErr] = useState("");
  const [secs, setSecs] = useState(30);
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  useEffect(() => {
    if (secs <= 0) return;
    const t = setTimeout(() => setSecs(secs - 1), 1000);
    return () => clearTimeout(t);
  }, [secs]);
  useEffect(() => refs.current[0]?.focus(), []);
  const setDigit = (i: number, v: string) => {
    const d = v.replace(/\D/g, "").slice(-1);
    const next = [...code];
    next[i] = d;
    setCode(next);
    setErr("");
    if (d && i < 5) refs.current[i + 1]?.focus();
  };
  const verify = () => {
    if (code.join("").length < 6) return setErr("Enter all 6 digits");
    nav("/role");
  };
  return (
    <div className="min-h-full bg-white">
      <TopBar title="Verify your number" subtitle="Step 2 of 4" />
      <div className="px-6 pt-6">
        <p className="text-[14px] leading-relaxed text-ink-soft">
          Enter the 6-digit code sent to <span className="font-semibold text-ink">+91 {draft.phone || "98100 12345"}</span>.
        </p>
        <div className="mt-6 flex justify-between gap-2">
          {code.map((c, i) => (
            <input
              key={i}
              ref={(el) => (refs.current[i] = el)}
              value={c}
              inputMode="numeric"
              aria-label={`Digit ${i + 1}`}
              onChange={(e) => setDigit(i, e.target.value)}
              onKeyDown={(e) => e.key === "Backspace" && !c && i > 0 && refs.current[i - 1]?.focus()}
              className={cx("h-14 w-12 rounded-2xl border bg-white text-center font-display text-[22px] font-semibold text-navy outline-none focus:border-brand focus:ring-4 focus:ring-brand/10", err ? "border-bad" : "border-line")}
            />
          ))}
        </div>
        {err && <p className="mt-2 text-[12px] text-bad">{err}</p>}
        <button onClick={() => setCode("482916".split(""))} className="mt-4 rounded-xl bg-lav px-3 py-2 text-[12.5px] font-semibold text-brand-700">
          Demo: fill code 482916
        </button>
        <Button block size="lg" className="mt-8" onClick={verify}>
          Verify
        </Button>
        <p className="mt-4 text-center text-[13px] text-ink-soft">
          {secs > 0 ? (
            <>Resend code in 0:{String(secs).padStart(2, "0")}</>
          ) : (
            <button onClick={() => { setSecs(30); toast("New code sent"); }} className="font-semibold text-brand">
              Resend code
            </button>
          )}
        </p>
      </div>
    </div>
  );
}

export function RoleSelect() {
  const nav = useNavigate();
  const [role, setRole] = useState<Role>("student");
  const opts: { r: Role; title: string; body: string; Icon: typeof Users }[] = [
    { r: "student", title: "Student", body: "Buy notes and supplies, and sell what you've outgrown.", Icon: GraduationCap },
    { r: "parent", title: "Parent or guardian", body: "Shop uniforms and books for your child's school.", Icon: Users },
    { r: "vendor", title: "Local store", body: "List new uniforms and supplies for nearby schools. Needs business verification.", Icon: Store },
  ];
  return (
    <div className="flex min-h-full flex-col bg-white">
      <TopBar title="How will you use SchoolKart?" subtitle="Step 3 of 4" />
      <div className="flex-1 space-y-3 px-6 pt-4">
        {opts.map(({ r, title, body, Icon }) => (
          <button
            key={r}
            onClick={() => setRole(r)}
            aria-pressed={role === r}
            className={cx("flex w-full items-start gap-4 rounded-[22px] border-2 p-4 text-left transition", role === r ? "border-brand bg-brand-50" : "border-line bg-white")}
          >
            <span className={cx("grid h-12 w-12 shrink-0 place-items-center rounded-2xl", role === r ? "bg-brand text-white" : "bg-canvas text-navy")}>
              <Icon size={22} />
            </span>
            <span className="flex-1">
              <span className="block font-display text-[15.5px] font-semibold text-navy">{title}</span>
              <span className="mt-0.5 block text-[13px] leading-snug text-ink-soft">{body}</span>
            </span>
            <span className={cx("mt-1 grid h-5 w-5 place-items-center rounded-full border-2", role === r ? "border-brand bg-brand text-white" : "border-line")}>{role === r && <Check size={12} strokeWidth={3} />}</span>
          </button>
        ))}
      </div>
      <div className="px-6 pb-8 pt-4">
        <Button
          block
          size="lg"
          onClick={() => {
            draft.role = role;
            nav("/select-school");
          }}
        >
          Continue
        </Button>
      </div>
    </div>
  );
}

export function SchoolSelect() {
  const nav = useNavigate();
  const [params] = useSearchParams();
  const from = params.get("from");
  const toast = useToast();
  const { schoolId, setSchool, register, user } = useStore();
  const [q, setQ] = useState("");
  const [sel, setSel] = useState<string | null>(schoolId);
  const list = useMemo(() => SCHOOLS.filter((s) => (s.name + s.city + s.board).toLowerCase().includes(q.toLowerCase())), [q]);
  const confirm = () => {
    if (!sel) return;
    if (!from && !user && draft.email) {
      register({ name: draft.name, email: draft.email, phone: draft.phone, role: draft.role, schoolId: sel, canSell: draft.role !== "parent" });
    }
    setSchool(sel);
    if (from) {
      toast(`Showing listings for ${SCHOOLS.find((s) => s.id === sel)?.short}`);
      nav(from, { replace: true });
    } else nav("/select-class");
  };
  return (
    <div className="flex min-h-full flex-col bg-white">
      <TopBar title="Choose your school" subtitle={from ? "We'll show notes and listings from this school first" : "Step 4 of 4"} />
      <div className="sticky top-14 z-10 bg-white px-6 pb-3 pt-3">
        <div className="relative">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-faint" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by school name or city" className="pl-11" />
        </div>
      </div>
      <div className="flex-1 space-y-2 px-6">
        {list.map((s) => (
          <button
            key={s.id}
            onClick={() => setSel(s.id)}
            aria-pressed={sel === s.id}
            className={cx("flex w-full items-center gap-3 rounded-[20px] border-2 p-3 text-left transition", sel === s.id ? "border-brand bg-brand-50" : "border-transparent bg-canvas")}
          >
            <SchoolBadge short={s.short} color={s.color} size={44} />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[14px] font-semibold text-ink">{s.name}</span>
              <span className="block text-[12px] text-ink-soft">
                {s.city}, {s.state} • {s.board}
              </span>
            </span>
            {sel === s.id && (
              <span className="grid h-6 w-6 place-items-center rounded-full bg-brand text-white">
                <Check size={14} strokeWidth={3} />
              </span>
            )}
          </button>
        ))}
        {list.length === 0 && <p className="py-10 text-center text-[13px] text-ink-soft">No schools match “{q}”. Try a city name instead.</p>}
        <p className="px-1 pb-2 pt-3 text-[11.5px] leading-relaxed text-ink-faint">Schools shown are demonstration records, not verified partnerships.</p>
      </div>
      <div className="sticky bottom-0 bg-white/95 px-6 pb-8 pt-3 backdrop-blur">
        <Button block size="lg" disabled={!sel} onClick={confirm}>
          {from ? "Use this school" : "Continue"}
        </Button>
      </div>
    </div>
  );
}

export function ClassSelect() {
  const nav = useNavigate();
  const toast = useToast();
  const { user, updateUser } = useStore();
  const [cls, setCls] = useState<string | null>(user?.cls ?? null);
  const [sec, setSec] = useState<string>("A");
  const isParent = user?.role === "parent";
  return (
    <div className="flex min-h-full flex-col bg-white">
      <TopBar title={isParent ? "Which class is your child in?" : "Which class are you in?"} subtitle="Used to recommend the right notes" />
      <div className="flex-1 px-6 pt-5">
        <div className="grid grid-cols-4 gap-2.5">
          {["1", "2", "3", "4", "5", ...CLASSES].map((c) => (
            <button
              key={c}
              onClick={() => setCls(c)}
              aria-pressed={cls === c}
              className={cx("h-14 rounded-2xl font-display text-[18px] font-semibold transition", cls === c ? "bg-navy text-white shadow-lift" : "bg-canvas text-navy hover:bg-lav")}
            >
              {c}
            </button>
          ))}
        </div>
        <p className="mb-2 mt-6 text-[13px] font-medium text-ink">Section</p>
        <div className="flex gap-2">
          {["A", "B", "C", "D", "E"].map((s) => (
            <button key={s} onClick={() => setSec(s)} aria-pressed={sec === s} className={cx("h-11 flex-1 rounded-xl text-[14px] font-semibold", sec === s ? "bg-brand text-white" : "bg-canvas text-ink")}>
              {s}
            </button>
          ))}
        </div>
      </div>
      <div className="px-6 pb-8 pt-4">
        <Button
          block
          size="lg"
          disabled={!cls}
          onClick={() => {
            updateUser({ cls, section: sec });
            toast("You're all set");
            nav("/home", { replace: true });
          }}
        >
          Start exploring
        </Button>
        <button onClick={() => nav("/home")} className="mt-3 w-full text-[13px] font-semibold text-ink-soft">
          Skip for now
        </button>
      </div>
    </div>
  );
}

export { LogoMark };
