import { SEVERITY, severityOf } from "@/lib/scoring";

export function Radar({
  data,
}: {
  data: { label: string; pct: number; color: string }[];
}) {
  const n = data.length;
  if (n < 3) return null;
  const cx = 200;
  const cy = 170;
  const R = 105;
  const pt = (i: number, r: number) => {
    const a = (Math.PI * 2 * i) / n - Math.PI / 2;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)] as const;
  };
  const ring = (lvl: number) =>
    data.map((_, i) => pt(i, (R * lvl) / 100).join(",")).join(" ");
  const poly = data.map((d, i) => pt(i, (R * d.pct) / 100).join(",")).join(" ");
  return (
    <svg viewBox="0 0 400 340" className="mx-auto w-full max-w-md">
      {[25, 50, 75, 100].map((l) => (
        <polygon key={l} points={ring(l)} fill={l === 100 ? "#f8fafc" : "none"} stroke="#cbd5e1" strokeWidth={1} />
      ))}
      {data.map((_, i) => {
        const [x, y] = pt(i, R);
        return <line key={i} x1={cx} y1={cy} x2={x} y2={y} stroke="#e2e8f0" />;
      })}
      <polygon points={poly} fill="rgba(79,70,229,0.25)" stroke="#4f46e5" strokeWidth={2.5} />
      {data.map((d, i) => {
        const [x, y] = pt(i, (R * d.pct) / 100);
        const [lx, ly] = pt(i, R + 26);
        const anchor = lx < cx - 10 ? "end" : lx > cx + 10 ? "start" : "middle";
        return (
          <g key={d.label}>
            <circle cx={x} cy={y} r={4.5} fill={d.color} stroke="#fff" strokeWidth={1.5} />
            <text x={lx} y={ly - 2} textAnchor={anchor} fontSize={11} fontWeight={700} fill="#334155">
              {d.label}
            </text>
            <text x={lx} y={ly + 11} textAnchor={anchor} fontSize={11} fill="#64748b">
              {d.pct}%
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export function Gauge({ pct, size = 150 }: { pct: number; size?: number }) {
  const sev = SEVERITY[severityOf(pct)];
  const r = 52;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg viewBox="0 0 120 120" width={size} height={size} className="-rotate-90">
        <circle cx={60} cy={60} r={r} fill="none" stroke="#e2e8f0" strokeWidth={11} />
        <circle
          cx={60}
          cy={60}
          r={r}
          fill="none"
          stroke={sev.color}
          strokeWidth={11}
          strokeLinecap="round"
          strokeDasharray={`${(c * pct) / 100} ${c}`}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <div className="text-3xl font-extrabold" style={{ color: sev.color }}>
          {pct}%
        </div>
        <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">ümumi</div>
      </div>
    </div>
  );
}

export function Bar({ pct, color }: { pct: number; color?: string }) {
  const sev = SEVERITY[severityOf(pct)];
  return (
    <div className="relative h-3 w-full overflow-hidden rounded-full bg-slate-100">
      <div className="h-full rounded-full" style={{ width: `${Math.max(2, pct)}%`, background: color ?? sev.color }} />
      <div className="absolute inset-y-0 left-[70%] w-px bg-slate-400/60" />
      <div className="absolute inset-y-0 left-[85%] w-px bg-slate-400/60" />
    </div>
  );
}

export function Badge({ pct }: { pct: number }) {
  const sev = SEVERITY[severityOf(pct)];
  return (
    <span
      className="inline-block rounded-full border px-2.5 py-0.5 text-xs font-bold"
      style={{ background: sev.bg, color: sev.color, borderColor: sev.border }}
    >
      {sev.label}
    </span>
  );
}
