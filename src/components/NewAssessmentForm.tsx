"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { DOMAINS, itemsForAge } from "@/lib/content";

type C = { id: number; name: string; ageMonths: number; ageLabel: string };

export default function NewAssessmentForm({ kids, initialId }: { kids: C[]; initialId?: number }) {
  const router = useRouter();
  const [childId, setChildId] = useState<number | "">(initialId ?? "");
  const [examiner, setExaminer] = useState("");
  const [oro, setOro] = useState(true);
  const [picked, setPicked] = useState<Record<string, boolean | undefined>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const child = kids.find((k) => k.id === childId);
  const age = child ? child.ageMonths / 12 : 0;

  const selected = useMemo(() => {
    const s: Record<string, boolean> = {};
    for (const d of DOMAINS) {
      s[d.id] = picked[d.id] ?? (child ? age >= d.recommendedAge : false);
    }
    return s;
  }, [picked, child, age]);

  async function start() {
    if (!child) {
      setError("Əvvəlcə uşağı seçin");
      return;
    }
    const domains = DOMAINS.filter((d) => selected[d.id]).map((d) => d.id);
    if (domains.length === 0 && !oro) {
      setError("Ən azı bir bölmə seçin");
      return;
    }
    setBusy(true);
    setError("");
    const res = await fetch("/api/assessments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ childId: child.id, domains, oro, examiner }),
    });
    setBusy(false);
    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      setError(j.error ?? "Xəta baş verdi");
      return;
    }
    const row = await res.json();
    router.push(`/assessments/${row.id}`);
  }

  return (
    <div className="space-y-6">
      <div className="card grid gap-4 md:grid-cols-2">
        <div>
          <label className="label">Uşaq</label>
          <select
            className="input"
            value={childId}
            onChange={(e) => {
              setChildId(e.target.value ? Number(e.target.value) : "");
              setPicked({});
            }}
          >
            <option value="">— seçin —</option>
            {kids.map((k) => (
              <option key={k.id} value={k.id}>
                {k.name} ({k.ageLabel})
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Mütəxəssis (loqoped)</label>
          <input className="input" value={examiner} onChange={(e) => setExaminer(e.target.value)} placeholder="Ad, soyad" />
        </div>
      </div>

      <div>
        <h2 className="h-section">Qiymətləndirmə bölmələri</h2>
        <p className="mb-3 text-sm text-slate-500">
          Uşağın yaşına görə tövsiyə olunan bölmələr avtomatik seçilir. Tapşırıqlar yaşa uyğun süzgəcdən keçirilir.
        </p>
        <div className="grid gap-3 md:grid-cols-2">
          {DOMAINS.map((d) => {
            const count = child ? itemsForAge(d, age).length : d.items.length;
            const on = selected[d.id];
            return (
              <label
                key={d.id}
                className={`card flex cursor-pointer items-start gap-3 !p-4 transition ${
                  on ? "ring-2 ring-indigo-400" : "opacity-80"
                }`}
              >
                <input
                  type="checkbox"
                  className="mt-1 h-4 w-4"
                  checked={on}
                  onChange={(e) => setPicked({ ...picked, [d.id]: e.target.checked })}
                />
                <span className="text-2xl">{d.icon}</span>
                <span className="flex-1">
                  <span className="block font-semibold">{d.name}</span>
                  <span className="block text-xs text-slate-500">{d.term}</span>
                  <span className="mt-1 block text-xs text-slate-400">
                    {count} tapşırıq{child && age < d.recommendedAge ? ` · tövsiyə yaşı ${d.recommendedAge}+` : ""}
                  </span>
                </span>
              </label>
            );
          })}
          <label
            className={`card flex cursor-pointer items-start gap-3 !p-4 transition ${oro ? "ring-2 ring-pink-400" : "opacity-80"}`}
          >
            <input type="checkbox" className="mt-1 h-4 w-4" checked={oro} onChange={(e) => setOro(e.target.checked)} />
            <span className="text-2xl">🦷</span>
            <span className="flex-1">
              <span className="block font-semibold">Orofasial müayinə</span>
              <span className="block text-xs text-slate-500">Üz quruluşu, dodaqlar, dişlər, dil, yanaqlar, damaq</span>
              <span className="mt-1 block text-xs text-slate-400">7 bölmə</span>
            </span>
          </label>
        </div>
      </div>

      {error && <p className="text-sm font-medium text-red-600">{error}</p>}
      <button className="btn !px-6 !py-3" onClick={start} disabled={busy}>
        {busy ? "Yaradılır..." : "Qiymətləndirməni başlat →"}
      </button>
    </div>
  );
}
