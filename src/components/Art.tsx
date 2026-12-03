import { useId } from "react";
import type { ArtKey } from "../data/types";
import { cx } from "../lib/format";

const O = "#29205B"; // outline
/* Keep "relative" unless the caller positions the element absolutely */
const pos = (c?: string) => (c && /(^|\s)absolute(\s|$)/.test(c) ? "" : "relative");
const SW = 2.6;

function Illo({ art }: { art: ArtKey }) {
  const id = useId().replace(/:/g, "");
  const common = { stroke: O, strokeWidth: SW, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
  switch (art) {
    case "shirt":
      return (
        <g {...common}>
          <path d="M35 20 L21 27 L11 44 L22 51 L28 43 L28 84 L72 84 L72 43 L78 51 L89 44 L79 27 L65 20 Q50 31 35 20Z" fill="#fff" />
          <path d="M35 20 L43 34 L50 27 L57 34 L65 20" fill="#EEF2F8" />
          <path d="M50 30 V82" strokeWidth={1.6} />
          <circle cx="50" cy="44" r="1.6" fill={O} stroke="none" />
          <circle cx="50" cy="56" r="1.6" fill={O} stroke="none" />
          <circle cx="50" cy="68" r="1.6" fill={O} stroke="none" />
          <rect x="57" y="46" width="10" height="10" rx="1.5" fill="#fff" strokeWidth={1.8} />
          <path d="M60 50 L62 48 L64 50 L62 53Z" fill="#6037C7" stroke="none" />
        </g>
      );
    case "uniform":
      return (
        <g {...common}>
          <path d="M60 42 L84 42 L88 90 L77 90 L72 60 L67 90 L56 90Z" fill="#29205B" />
          <path d="M28 16 L17 21 L9 35 L18 40 L22 34 L22 68 L56 68 L56 34 L60 40 L69 35 L61 21 L50 16 Q39 25 28 16Z" fill="#BFD8F5" />
          <path d="M28 16 L34 27 L39 22 L44 27 L50 16" fill="#E2EEFB" />
          <path d="M39 25 V66" strokeWidth={1.4} />
        </g>
      );
    case "blazer":
      return (
        <g {...common}>
          <path d="M35 18 L20 25 L12 80 L24 82 L28 46 L28 86 L72 86 L72 46 L76 82 L88 80 L80 25 L65 18 Z" fill="#2F2A63" />
          <path d="M41 18 L50 36 L59 18Z" fill="#fff" />
          <path d="M35 18 L50 58 L44 40 L38 36 L41 26Z" fill="#3D3780" />
          <path d="M65 18 L50 58 L56 40 L62 36 L59 26Z" fill="#3D3780" />
          <circle cx="50" cy="66" r="2.6" fill="#F6B93B" stroke="none" />
          <circle cx="50" cy="76" r="2.6" fill="#F6B93B" stroke="none" />
          <path d="M33 50 h9 v6 q-4.5 5 -9 0Z" fill="#F6B93B" strokeWidth={1.4} />
        </g>
      );
    case "trousers":
      return <path {...common} d="M32 14 L68 14 L74 88 L58 88 L50 40 L42 88 L26 88Z" fill="#29205B" />;
    case "skirt":
      return (
        <g {...common}>
          <path d="M38 12 V30 M62 12 V30" strokeWidth={5} stroke="#8E2F2F" />
          <path d="M33 30 L67 30 L70 46 L85 88 L15 88 L30 46Z" fill="#B23A3A" />
          <path d="M30 46 L70 46" />
          <path d="M40 46 L32 88 M50 46 V88 M60 46 L68 88" strokeWidth={1.6} stroke="#7A2323" />
          <rect x="44" y="34" width="12" height="7" rx="2" fill="#F6B93B" strokeWidth={1.4} />
        </g>
      );
    case "sweater":
      return (
        <g {...common}>
          <path d="M36 18 L20 24 L12 74 L23 76 L28 44 L28 84 L72 84 L72 44 L77 76 L88 74 L80 24 L64 18 Q50 22 36 18Z" fill="#A6ACBC" />
          <path d="M36 18 L50 42 L64 18" fill="#fff" />
          <path d="M36 18 L50 42 L64 18" stroke="#6037C7" strokeWidth={4} fill="none" />
          <path d="M28 78 H72 M14 70 L22 71 M78 71 L86 70" strokeWidth={1.4} />
        </g>
      );
    case "tie":
      return (
        <g {...common}>
          <defs>
            <clipPath id={`t${id}`}>
              <path d="M43 26 L57 26 L64 74 L50 90 L36 74Z" />
            </clipPath>
          </defs>
          <path d="M43 26 L57 26 L64 74 L50 90 L36 74Z" fill="#29205B" />
          <g clipPath={`url(#t${id})`} stroke="#F6B93B" strokeWidth={4}>
            <path d="M30 44 L70 30 M30 58 L70 44 M30 72 L70 58 M30 86 L70 72" />
          </g>
          <path d="M43 26 L57 26 L64 74 L50 90 L36 74Z" fill="none" />
          <path d="M42 12 L58 12 L57 26 L43 26Z" fill="#29205B" />
        </g>
      );
    case "shoes":
      return (
        <g {...common}>
          <path d="M12 60 Q12 46 24 44 L40 42 Q46 28 60 32 L62 44 Q78 48 87 57 Q91 62 89 68 L12 68Z" fill="#2A2933" />
          <rect x="12" y="68" width="77" height="7" rx="3" fill="#6E6C7C" />
          <path d="M44 40 L56 44 M42 46 L54 49 M40 52 L52 54" stroke="#fff" strokeWidth={1.8} />
          <path d="M70 50 Q78 53 82 58" stroke="#5A5867" strokeWidth={1.4} />
        </g>
      );
    case "socks":
      return (
        <g {...common}>
          <path d="M36 12 L58 12 L58 56 Q58 64 67 66 L80 70 Q90 74 86 84 Q82 91 70 88 L44 82 Q36 80 35 70Z" fill="#fff" />
          <path d="M36 20 H58 M36 27 H58" stroke="#6037C7" strokeWidth={3.4} />
          <path d="M72 70 Q66 80 74 88" strokeWidth={1.6} />
        </g>
      );
    case "book":
      return (
        <g {...common}>
          <path d="M30 18 H76 V80 H30Z" fill="#fff" />
          <path d="M24 14 H70 Q74 14 74 18 V76 H28 Q24 76 24 80Z" fill="#F6B93B" />
          <path d="M24 14 V84 Q24 88 28 88 H76 V80 H30" fill="#fff" />
          <path d="M24 80 Q24 76 28 76 H74" fill="none" />
          <rect x="36" y="28" width="28" height="12" rx="2" fill="#fff" strokeWidth={1.8} />
          <path d="M40 34 H60" strokeWidth={1.6} />
          <path d="M36 52 L52 52" strokeWidth={1.6} stroke="#7A5A10" />
        </g>
      );
    case "geometry":
      return (
        <g {...common}>
          <path d="M14 76 A34 34 0 0 1 82 76Z" fill="#F6B93B" fillOpacity={0.35} />
          <path d="M30 76 A18 18 0 0 1 66 76" fill="none" strokeWidth={1.8} />
          <path d="M48 42 V48 M28 50 L32 54 M68 50 L64 54 M18 62 L24 64 M78 62 L72 64" strokeWidth={1.6} />
          <rect x="52" y="20" width="12" height="62" rx="2" transform="rotate(28 58 51)" fill="#fff" />
          <path d="M66 28 l4 2 M63 34 l4 2 M60 40 l6 3 M57 46 l4 2 M54 52 l4 2 M51 58 l6 3" transform="rotate(0)" strokeWidth={1.4} />
        </g>
      );
    case "backpack":
      return (
        <g {...common}>
          <path d="M40 22 Q40 10 50 10 Q60 10 60 22" fill="none" strokeWidth={3.4} />
          <rect x="24" y="22" width="52" height="66" rx="16" fill="#2E9E6A" />
          <rect x="32" y="56" width="36" height="24" rx="8" fill="#23845A" />
          <path d="M38 64 H62" strokeWidth={1.8} />
          <path d="M34 34 Q50 42 66 34" fill="none" strokeWidth={1.8} />
          <circle cx="50" cy="64" r="2" fill="#F6B93B" stroke="none" />
        </g>
      );
    case "bottle":
      return (
        <g {...common}>
          <rect x="40" y="8" width="20" height="10" rx="3" fill="#29205B" />
          <path d="M42 18 H58 V24 Q68 26 68 36 V84 Q68 92 60 92 H40 Q32 92 32 84 V36 Q32 26 42 24Z" fill="#1E9E8A" />
          <rect x="32" y="48" width="36" height="16" fill="#fff" />
          <path d="M40 56 H60" stroke="#1E9E8A" strokeWidth={3} />
        </g>
      );
    case "lunchbox":
      return (
        <g {...common}>
          <path d="M36 32 Q36 22 50 22 Q64 22 64 32" fill="none" strokeWidth={3.2} />
          <rect x="14" y="34" width="72" height="50" rx="12" fill="#F2994A" />
          <path d="M14 50 H86" />
          <rect x="44" y="44" width="12" height="10" rx="2" fill="#fff" strokeWidth={1.8} />
          <path d="M30 64 H70 M30 72 H58" stroke="#fff" strokeWidth={2.4} />
        </g>
      );
    case "calculator":
      return (
        <g {...common}>
          <rect x="26" y="10" width="48" height="80" rx="9" fill="#3A3850" />
          <rect x="33" y="18" width="34" height="16" rx="3" fill="#CFE8D4" />
          <path d="M55 26 H62" stroke="#2B4A33" strokeWidth={2} />
          {[0, 1, 2].map((r) =>
            [0, 1, 2].map((c) => <circle key={`${r}${c}`} cx={38 + c * 12} cy={46 + r * 12} r="3.6" fill="#fff" strokeWidth={1.2} />),
          )}
          <rect x="33" y="78" width="34" height="6" rx="3" fill="#F6B93B" strokeWidth={1.2} />
        </g>
      );
    case "notebook":
      return (
        <g {...common}>
          <rect x="30" y="20" width="48" height="66" rx="4" fill="#8562DE" transform="rotate(8 54 53)" />
          <rect x="22" y="14" width="48" height="68" rx="4" fill="#2E9E6A" />
          <rect x="32" y="28" width="30" height="16" rx="2" fill="#fff" strokeWidth={1.8} />
          <path d="M36 34 H58 M36 39 H52" strokeWidth={1.4} />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <circle key={i} cx="22" cy={22 + i * 11} r="2.4" fill="#fff" strokeWidth={1.4} />
          ))}
        </g>
      );
    case "pencil":
    default:
      return (
        <g {...common}>
          <path d="M22 78 L66 34 L76 44 L32 88 L18 92Z" fill="#F6B93B" />
          <path d="M66 34 L72 28 Q76 24 80 28 L82 30 Q86 34 82 38 L76 44Z" fill="#E78C9D" />
          <path d="M22 78 L32 88" />
        </g>
      );
  }
}

export function ProductArt({ art, tint, className, images, rounded = "rounded-2xl" }: { art: ArtKey; tint: string; className?: string; images?: string[]; rounded?: string }) {
  if (images && images.length > 0) {
    return (
      <div className={cx(pos(className), "overflow-hidden", rounded, className)} style={{ background: tint }}>
        <img src={images[0]} alt="" className="absolute inset-0 h-full w-full object-cover" />
      </div>
    );
  }
  return (
    <div className={cx(pos(className), "overflow-hidden", rounded, className)} style={{ background: tint }}>
      {rounded !== "rounded-none" && (
        <>
          <div className="absolute -right-6 -top-6 h-20 w-20 rounded-full bg-white/50" />
          <div className="absolute -bottom-8 -left-4 h-16 w-24 rounded-full bg-white/40" />
        </>
      )}
      <svg viewBox="0 0 100 100" className="absolute inset-[14%] h-[72%] w-[72%] drop-shadow-[0_6px_6px_rgba(41,32,91,0.12)]" aria-hidden>
        <Illo art={art} />
      </svg>
    </div>
  );
}

/* Notes look like real exercise-book covers: binding strip, stitched spine, ruled label. */
export function NoteCover({ color, subject, cls, className, small }: { color: string; subject: string; cls: string; className?: string; small?: boolean }) {
  return (
    <div className={cx(pos(className), "overflow-hidden rounded-xl", className)} style={{ background: color }}>
      <div className="absolute inset-y-0 left-0 w-[14%] bg-black/20" />
      <div
        className="absolute inset-y-2 left-[7%] w-px"
        style={{ backgroundImage: "linear-gradient(to bottom, rgba(255,255,255,.7) 50%, transparent 50%)", backgroundSize: "1px 6px" }}
      />
      <div
        className="absolute inset-0 opacity-[0.08]"
        style={{ backgroundImage: "radial-gradient(circle at 1px 1px, #fff 1px, transparent 0)", backgroundSize: "6px 6px" }}
      />
      <div className={cx("absolute left-[24%] right-[10%] rounded-md bg-white shadow-sm", small ? "top-[26%] px-1.5 py-1" : "top-[24%] px-2 py-1.5")}>
        <div className={cx("font-display font-semibold leading-tight text-navy truncate", small ? "text-[8px]" : "text-[11px]")}>{subject}</div>
        <div className={cx("text-ink-soft", small ? "text-[7px]" : "text-[9px]")}>Class {cls}</div>
        <div className="mt-1 space-y-[3px]">
          <div className="h-px bg-[#C9DDF5]" />
          <div className="h-px bg-[#C9DDF5]" />
          {!small && <div className="h-px bg-[#C9DDF5]" />}
        </div>
      </div>
      <div className={cx("absolute bottom-[8%] right-[10%] rounded bg-white/90 font-bold text-navy", small ? "px-1 text-[6px]" : "px-1.5 py-0.5 text-[8px]")}>PDF</div>
    </div>
  );
}

export function SchoolBadge({ short, color, size = 40 }: { short: string; color: string; size?: number }) {
  return (
    <div
      className="relative grid shrink-0 place-items-center rounded-xl font-display font-bold text-white"
      style={{ width: size, height: size, background: color, fontSize: size * 0.32 }}
    >
      <span className="relative">{short}</span>
      <span className="absolute -bottom-0.5 left-1/2 h-1.5 w-1/2 -translate-x-1/2 rounded-t bg-white/35" />
    </div>
  );
}

export function LogoMark({ size = 36, onDark = false }: { size?: number; onDark?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden>
      <rect width="64" height="64" rx="16" fill={onDark ? "#fff" : "#29205B"} />
      <path d="M14 24 32 16l18 8-18 8z" fill="#F6B93B" />
      <path d="M22 28v6c0 2.5 4.5 4.5 10 4.5s10-2 10-4.5v-6" fill="none" stroke="#F6B93B" strokeWidth="3" />
      <path d="M14 40h5l4 10h20l4-8H22" fill="none" stroke={onDark ? "#29205B" : "#fff"} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="26" cy="54" r="2.6" fill={onDark ? "#29205B" : "#fff"} />
      <circle cx="41" cy="54" r="2.6" fill={onDark ? "#29205B" : "#fff"} />
    </svg>
  );
}

export function Logo({ onDark = false, size = 32 }: { onDark?: boolean; size?: number }) {
  return (
    <div className="flex items-center gap-2">
      <LogoMark size={size} onDark={onDark} />
      <span className={cx("font-display text-[19px] font-bold tracking-tight", onDark ? "text-white" : "text-navy")}>SchoolKart</span>
    </div>
  );
}

export function Avatar({ name, size = 40, color = "#6037C7" }: { name: string; size?: number; color?: string }) {
  const ini = name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("");
  return (
    <div className="grid shrink-0 place-items-center rounded-full font-display font-semibold text-white" style={{ width: size, height: size, background: color, fontSize: size * 0.36 }}>
      {ini}
    </div>
  );
}
