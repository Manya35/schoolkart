export const inr = (n: number) => (n === 0 ? "Free" : "₹" + n.toLocaleString("en-IN"));
export const rupees = (n: number) => "₹" + n.toLocaleString("en-IN");

export const timeAgo = (iso: string) => {
  const diff = (Date.now() - new Date(iso).getTime()) / 1000;
  if (diff < 60) return "Just now";
  if (diff < 3600) return `${Math.floor(diff / 60)} min ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} h ago`;
  const d = Math.floor(diff / 86400);
  if (d === 1) return "Yesterday";
  if (d < 7) return `${d} days ago`;
  return new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
};

export const shortDate = (iso: string) => new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

export const addDays = (iso: string, d: number) => {
  const t = new Date(iso);
  t.setDate(t.getDate() + d);
  return t.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
};

export const pctOff = (price: number, orig?: number) => (orig && orig > price ? Math.round(((orig - price) / orig) * 100) : 0);

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");
