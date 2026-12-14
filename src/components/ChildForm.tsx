"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function ChildForm() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const fd = new FormData(e.currentTarget);
    const body = Object.fromEntries(fd.entries());
    const res = await fetch("/api/children", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    setBusy(false);
    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      setError(j.error ?? "Xəta baş verdi");
      return;
    }
    const row = await res.json();
    router.push(`/children/${row.id}`);
    router.refresh();
  }

  if (!open) {
    return (
      <button className="btn" onClick={() => setOpen(true)}>
        ＋ Yeni uşaq əlavə et
      </button>
    );
  }

  return (
    <form onSubmit={submit} className="card space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="h-section !mb-0">Yeni uşaq</h2>
        <button type="button" className="text-sm text-slate-500 hover:text-slate-800" onClick={() => setOpen(false)}>
          Bağla ✕
        </button>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        <div className="md:col-span-2">
          <label className="label">Soyad, ad, ata adı *</label>
          <input name="fullName" required className="input" placeholder="Məs.: Məmmədova Aysel" />
        </div>
        <div>
          <label className="label">Doğum tarixi *</label>
          <input name="birthDate" type="date" required max={new Date().toISOString().slice(0, 10)} className="input" />
        </div>
        <div>
          <label className="label">Cins</label>
          <select name="gender" className="input">
            <option value="oğlan">Oğlan</option>
            <option value="qız">Qız</option>
          </select>
        </div>
        <div>
          <label className="label">Valideyn</label>
          <input name="parentName" className="input" />
        </div>
        <div>
          <label className="label">Telefon</label>
          <input name="phone" className="input" placeholder="+994 ..." />
        </div>
        <div>
          <label className="label">Məktəb / bağça</label>
          <input name="school" className="input" />
        </div>
        <div>
          <label className="label">Sinif / qrup</label>
          <input name="grade" className="input" placeholder="Məs.: 2-ci sinif" />
        </div>
        <div>
          <label className="label">Ana dili</label>
          <input name="language" className="input" defaultValue="Azərbaycan dili" />
        </div>
        <div className="md:col-span-3">
          <label className="label">Anamnez və şikayətlər</label>
          <textarea
            name="history"
            rows={3}
            className="input"
            placeholder="Hamiləlik/doğuş, erkən inkişaf, eşitmə, keçirilmiş xəstəliklər, valideyn şikayətləri..."
          />
        </div>
      </div>
      {error && <p className="text-sm font-medium text-red-600">{error}</p>}
      <div className="flex gap-3">
        <button className="btn" disabled={busy}>
          {busy ? "Saxlanılır..." : "Saxla"}
        </button>
        <button type="button" className="btn-ghost" onClick={() => setOpen(false)}>
          Ləğv et
        </button>
      </div>
    </form>
  );
}
