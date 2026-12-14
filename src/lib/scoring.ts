import type { AnswerMap, OroMap } from "@/db/schema";
import {
  DOMAINS,
  ORO_SECTIONS,
  getDomain,
  itemsForAge,
  maxPoints,
  PASSAGE_WORDS,
  soundGroup,
  type Item,
} from "./content";

// ---------------------------------------------------------------------------
// Ümumi köməkçilər
// ---------------------------------------------------------------------------

export function ageMonthsFrom(birthDate: string, at: Date = new Date()): number {
  const b = new Date(birthDate);
  let m = (at.getFullYear() - b.getFullYear()) * 12 + (at.getMonth() - b.getMonth());
  if (at.getDate() < b.getDate()) m -= 1;
  return Math.max(0, m);
}

export function ageText(months: number): string {
  const y = Math.floor(months / 12);
  const m = months % 12;
  if (y === 0) return `${m} ay`;
  return m === 0 ? `${y} yaş` : `${y} yaş ${m} ay`;
}

export type SeverityKey = "normal" | "mild" | "moderate" | "severe";

export const SEVERITY: Record<
  SeverityKey,
  { label: string; color: string; bg: string; border: string; freq: string }
> = {
  normal: {
    label: "Yaşa uyğun",
    color: "#047857",
    bg: "#d1fae5",
    border: "#6ee7b7",
    freq: "Müdaxilə tələb olunmur. 6–12 aydan sonra monitorinq tövsiyə olunur.",
  },
  mild: {
    label: "Yüngül risk",
    color: "#a16207",
    bg: "#fef9c3",
    border: "#fde047",
    freq: "Həftədə 1–2 seans (30–40 dəq.), 8–12 həftə; ev məşqləri gündə 10 dəq.",
  },
  moderate: {
    label: "Orta dərəcəli çətinlik",
    color: "#c2410c",
    bg: "#ffedd5",
    border: "#fdba74",
    freq: "Həftədə 2–3 seans (40 dəq.), 3–6 ay; ev məşqləri gündə 15 dəq.",
  },
  severe: {
    label: "Əhəmiyyətli çətinlik",
    color: "#b91c1c",
    bg: "#fee2e2",
    border: "#fca5a5",
    freq: "Həftədə 3 seans, 6 aydan çox; ətraflı klinik müayinə və multidissiplinar komanda (loqoped, psixoloq, nevroloq).",
  },
};

export function severityOf(pct: number): SeverityKey {
  if (pct >= 85) return "normal";
  if (pct >= 70) return "mild";
  if (pct >= 50) return "moderate";
  return "severe";
}

// ---------------------------------------------------------------------------
// Oxu sürəti
// ---------------------------------------------------------------------------

export function expectedWpm(ageYears: number): number {
  if (ageYears < 7.5) return 20;
  if (ageYears < 8.5) return 40;
  if (ageYears < 9.5) return 60;
  if (ageYears < 10.5) return 75;
  return 90;
}

export function scoreFluency(ageYears: number, seconds: number, errors: number) {
  const words = PASSAGE_WORDS;
  const correct = Math.max(0, words - errors);
  const accuracy = words > 0 ? correct / words : 0;
  const wpm = seconds > 0 ? Math.round((correct / seconds) * 60) : 0;
  const exp = expectedWpm(ageYears);
  const ratio = wpm / exp;
  let v = 0;
  if (ratio >= 0.8 && accuracy >= 0.9) v = 2;
  else if (ratio >= 0.5 && accuracy >= 0.75) v = 1;
  return { v, wpm, accuracy: Math.round(accuracy * 100), words, expected: exp };
}

// ---------------------------------------------------------------------------
// Nəticələr
// ---------------------------------------------------------------------------

export type SubScore = { name: string; score: number; max: number; pct: number };

export type Row = {
  id: string;
  sub: string;
  label: string;
  v: number;
  max: number;
  note?: string;
};

export type DomainResult = {
  id: string;
  name: string;
  term: string;
  icon: string;
  color: string;
  score: number;
  max: number;
  pct: number;
  severity: SeverityKey;
  answered: number;
  total: number;
  subs: SubScore[];
  rows: Row[];
  weak: string[];
  dislaliya?: {
    sounds: { sound: string; word: string; emoji: string; pos: string; ok: boolean; type?: string }[];
    errorTypes: Record<string, number>;
    groups: { name: string; ok: number; total: number }[];
    wrong: string[];
    positions: { pos: string; ok: number; total: number }[];
  };
  fluency?: { wpm: number; accuracy: number; errors: number; seconds: number; words: number; expected: number };
};

function labelOf(item: Item): string {
  if (item.kind === "sound") return `/${item.sound}/ – ${item.word} (${item.pos})`;
  if (item.stimulus) return item.stimulus.replace(/\s{2,}/g, " ");
  return item.prompt.length > 90 ? item.prompt.slice(0, 88) + "…" : item.prompt;
}

export function computeDomain(
  domainId: string,
  answers: AnswerMap,
  ageMonths: number,
): DomainResult | null {
  const domain = getDomain(domainId);
  if (!domain) return null;
  const items = itemsForAge(domain, ageMonths / 12);
  let score = 0;
  let max = 0;
  let answered = 0;
  const subMap = new Map<string, { s: number; m: number }>();
  const rows: Row[] = [];
  for (const it of items) {
    const a = answers[it.id];
    if (!a) continue;
    answered++;
    const m = maxPoints(it);
    score += a.v;
    max += m;
    const cur = subMap.get(it.sub) ?? { s: 0, m: 0 };
    cur.s += a.v;
    cur.m += m;
    subMap.set(it.sub, cur);
    rows.push({
      id: it.id,
      sub: it.sub,
      label: labelOf(it),
      v: a.v,
      max: m,
      note: a.t,
    });
  }
  const subs: SubScore[] = [...subMap.entries()].map(([name, x]) => ({
    name,
    score: x.s,
    max: x.m,
    pct: x.m ? Math.round((x.s / x.m) * 100) : 0,
  }));
  const pct = max ? Math.round((score / max) * 100) : 0;
  const result: DomainResult = {
    id: domain.id,
    name: domain.name,
    term: domain.term,
    icon: domain.icon,
    color: domain.color,
    score,
    max,
    pct,
    severity: severityOf(pct),
    answered,
    total: items.length,
    subs,
    rows,
    weak: subs.filter((s) => s.pct < 70).sort((a, b) => a.pct - b.pct).map((s) => s.name),
  };

  if (domain.id === "dislaliya") {
    const sounds = items
      .filter((i) => answers[i.id])
      .map((i) => ({
        sound: i.sound!,
        word: i.word!,
        emoji: i.emoji ?? "",
        pos: i.pos!,
        ok: answers[i.id].v === 1,
        type: answers[i.id].t,
      }));
    const errorTypes: Record<string, number> = {};
    sounds.filter((s) => !s.ok).forEach((s) => {
      const t = s.type ?? "Təhrif";
      errorTypes[t] = (errorTypes[t] ?? 0) + 1;
    });
    const gm = new Map<string, { ok: number; total: number }>();
    const pm = new Map<string, { ok: number; total: number }>();
    for (const s of sounds) {
      const g = gm.get(soundGroup(s.sound)) ?? { ok: 0, total: 0 };
      g.total++;
      if (s.ok) g.ok++;
      gm.set(soundGroup(s.sound), g);
      const p = pm.get(s.pos) ?? { ok: 0, total: 0 };
      p.total++;
      if (s.ok) p.ok++;
      pm.set(s.pos, p);
    }
    result.dislaliya = {
      sounds,
      errorTypes,
      groups: [...gm.entries()].map(([name, v]) => ({ name, ...v })),
      wrong: [...new Set(sounds.filter((s) => !s.ok).map((s) => s.sound))],
      positions: [...pm.entries()].map(([pos, v]) => ({ pos, ...v })),
    };
  }

  if (domain.id === "disleksiya") {
    const a = answers["dsk_9"];
    if (a?.m) {
      result.fluency = {
        wpm: Number(a.m.wpm ?? 0),
        accuracy: Number(a.m.accuracy ?? 0),
        errors: Number(a.m.errors ?? 0),
        seconds: Number(a.m.seconds ?? 0),
        words: Number(a.m.words ?? PASSAGE_WORDS),
        expected: Number(a.m.expected ?? expectedWpm(ageMonths / 12)),
      };
    }
  }
  return result;
}

// ---------------------------------------------------------------------------
// Orofasial nəticələr
// ---------------------------------------------------------------------------

export type OroFinding = {
  section: string;
  sectionIcon: string;
  field: string;
  option: string;
  optionId: string;
  level: 0 | 1 | 2;
  impact?: string;
  refer?: string;
};

export type OroResult = {
  findings: OroFinding[];
  flagged: OroFinding[];
  sections: { id: string; title: string; icon: string; level1: number; level2: number; examined: number; total: number }[];
  referrals: { who: string; reasons: string[] }[];
  examined: number;
  total: number;
};

export function computeOro(oro: OroMap): OroResult {
  const findings: OroFinding[] = [];
  const sections: OroResult["sections"] = [];
  let examined = 0;
  let total = 0;
  for (const s of ORO_SECTIONS) {
    let l1 = 0;
    let l2 = 0;
    let ex = 0;
    for (const f of s.fields) {
      total++;
      const sel = oro[f.id];
      if (!sel || sel.length === 0) continue;
      ex++;
      examined++;
      for (const oid of sel) {
        const opt = f.options.find((x) => x.id === oid);
        if (!opt) continue;
        findings.push({
          section: s.title,
          sectionIcon: s.icon,
          field: f.label,
          option: opt.label,
          optionId: opt.id,
          level: opt.level,
          impact: opt.impact,
          refer: opt.refer,
        });
        if (opt.level === 1) l1++;
        if (opt.level === 2) l2++;
      }
    }
    sections.push({
      id: s.id,
      title: s.title,
      icon: s.icon,
      level1: l1,
      level2: l2,
      examined: ex,
      total: s.fields.length,
    });
  }
  const flagged = findings.filter((f) => f.level > 0).sort((a, b) => b.level - a.level);
  const refMap = new Map<string, Set<string>>();
  for (const f of flagged) {
    if (!f.refer) continue;
    const set = refMap.get(f.refer) ?? new Set<string>();
    set.add(`${f.field}: ${f.option}`);
    refMap.set(f.refer, set);
  }
  const referrals = [...refMap.entries()].map(([who, set]) => ({ who, reasons: [...set] }));
  return { findings, flagged, sections, referrals, examined, total };
}

/** orofasial tapıntıların təsir göstərə biləcəyi səslər */
const OPTION_SOUNDS: Record<string, { sounds: string[]; label: string }> = {
  bt2: { sounds: ["s", "z", "ş", "j", "ç", "c", "t", "d", "n", "l"], label: "açıq dişləmə" },
  bt4: { sounds: ["ş", "s", "z", "f", "v"], label: "mesial dişləmə" },
  bt5: { sounds: ["f", "v", "p", "b", "m"], label: "distal dişləmə" },
  fr1: { sounds: ["r", "l", "t", "d", "n", "s", "ş"], label: "qismən qısa dilaltı bağ" },
  fr2: { sounds: ["r", "l", "t", "d", "n", "s", "z", "ş", "j"], label: "qısa dilaltı bağ" },
  up1: { sounds: ["r", "l", "t", "d", "n"], label: "dil ucunun məhdud qalxması" },
  up2: { sounds: ["r", "l", "t", "d", "n", "ş", "j"], label: "dil ucunun qalxa bilməməsi" },
  rp2: { sounds: ["s", "z", "ş", "t", "d", "n", "l"], label: "dilin dişlər arasında istirahət mövqeyi" },
  sw1: { sounds: ["s", "z", "ş", "t", "d", "n", "l"], label: "dil itələyən udma" },
  lc1: { sounds: ["p", "b", "m"], label: "dodaq bağlanmasının çətinliyi" },
  lc2: { sounds: ["p", "b", "m", "f", "v"], label: "dodaqların tam bağlanmaması" },
  lt1: { sounds: ["p", "b", "m", "f", "v"], label: "dodaq hipotonusu" },
  tl1: { sounds: ["s", "z", "ş", "t", "d", "f", "v"], label: "ön dişlərin çatışmazlığı" },
  ta2: { sounds: ["s", "z"], label: "dişlər arası boşluqlar" },
  ls2: { sounds: ["f", "v"], label: "çıxıq aşağı dodaq" },
  sz1: { sounds: ["s", "z", "ş", "r", "l"], label: "iri dil" },
  bt3: { sounds: ["s", "z", "ş", "ç", "c"], label: "çarpaz dişləmə" },
};

export function oroSoundLinks(oro: OroMap, wrongSounds: string[]) {
  const links: { label: string; sounds: string[] }[] = [];
  const selected = new Set(Object.values(oro).flat());
  for (const [id, info] of Object.entries(OPTION_SOUNDS)) {
    if (!selected.has(id)) continue;
    const hit = info.sounds.filter((s) => wrongSounds.includes(s));
    if (hit.length > 0) links.push({ label: info.label, sounds: hit });
  }
  return links;
}

// ---------------------------------------------------------------------------
// Şərh və fərdi plan
// ---------------------------------------------------------------------------

type PlanBlock = { goals: string[]; exercises: string[]; home: string[] };

export const PLANS: Record<string, PlanBlock> = {
  nitq: {
    goals: [
      "Lüğət ehtiyatının genişləndirilməsi və kateqoriyalaşdırma",
      "Cümlə quruluşu və qrammatik şəkilçilərin (hal, cəm, zaman, şəxs) avtomatlaşdırılması",
      "Dinləmə-anlama və çoxaddımlı təlimatlara əməl",
      "Ardıcıl nitq və hekayə qurma",
    ],
    exercises: [
      "Şəkil kartları ilə «Kim? Nə? Harada? Nə üçün?» sual-cavab oyunları",
      "Rollu oyunlar və gündəlik situasiyalarla dialoq (mağaza, həkim)",
      "Hekayə şəkillərinin ardıcıl düzülüşü və nağıl danışma",
      "Genişləndirmə (expansion) və yenidən formalaşdırma (recasting) texnikaları",
    ],
    home: [
      "Gündə 15–20 dəqiqə birgə kitab oxuyun və suallar verin.",
      "Uşaq danışarkən cümləni bir söz əlavə edərək doğru formada təkrar edin («Ana su» → «Ana, mənə su ver»).",
      "Ekran vaxtını məhdudlaşdırın, canlı söhbəti artırın.",
    ],
  },
  dislaliya: {
    goals: [
      "Hədəf səslərin izolə halda düzgün formalaşdırılması",
      "Səsin hecada → sözdə → cümlədə avtomatlaşdırılması",
      "Səsi eşidib ayırd etmə (özünə nəzarət)",
      "Spontan nitqə keçid və bərkitmə",
    ],
    exercises: [
      "Artikulyasiya gimnastikası: «fincan», «at çapır», «saat», «göbələk», «təpik», «dil ilə qaşıq»",
      "Güzgü qarşısında səs qoyma (təqlid, mexaniki və ya köməkçi üsulla)",
      "Heca zəncirləri, sözlər, cümlələr, tapmacalar və cızma-qaralarla avtomatlaşdırma",
      "Üfürmə məşqləri (pipetka, pambıq, kağız qayıq) – hava axınının idarəsi",
    ],
    home: [
      "Gündə 2–3 dəfə 5 dəqiqəlik güzgü məşqləri (oyun formasında).",
      "Xətanı tənqid etməyin; düzgün modeli yumşaq şəkildə təkrarlayın.",
      "Yalnız loqopedin təyin etdiyi hədəf səs üzərində işləyin.",
    ],
  },
  fonematik: {
    goals: [
      "Eşitmə diqqəti və yaddaşın inkişafı",
    "Minimal cütlərin (bal–pal, sən–şən) fərqləndirilməsi",
      "Heca və səs analizi, sintezi",
      "Fonoloji yaddaş və səs ardıcıllığının təkrarı",
    ],
    exercises: [
      "«Eyni–fərqli» oyunları; təsvirli minimal cütlər (bal–pal, qaz–gaz) ilə seçim",
      "Əl çalma, addımlama ilə heca bölmə",
      "Elkonin xanaları (səs sxemləri) və rəngli fişkalar ilə səs analizi",
      "Qafiyə, «sözdə səsi tap», «səsi at» oyunları",
    ],
    home: [
      "Qafiyəli şeirlər, laylalar və tapmacalar oxuyun.",
      "Yolda «‘s’ səsi ilə başlayan söz tap» oyunu oynayın.",
      "Səsli kitablar və musiqi ritm oyunları ilə eşitmə diqqətini inkişaf etdirin.",
    ],
  },
  disleksiya: {
    goals: [
      "Hərf–səs uyğunluğunun möhkəmləndirilməsi",
      "Heca → söz → cümlə üzrə dekodlaşdırma",
      "Oxu sürəti və dəqiqliyinin artırılması",
      "Oxuduğunu anlama strategiyaları",
    ],
    exercises: [
      "Multisensor (Orton–Gillingham tipli) yanaşma: hərfi görmək, eşitmək, yazmaq və toxunmaq",
      "Heca cədvəlləri və rəngli hecalarla oxu",
      "Təkrarlı oxu (repeated reading) və cütlükdə oxu",
      "Mətn bölmələri üzrə sual-cavab və xülasə",
    ],
    home: [
      "Gündə 10–15 dəqiqə ucadan oxuyun; səhv olduqda düzgün sözü birlikdə təkrar edin.",
      "Uşağı başqaları ilə müqayisə etməyin, hər kiçik irəliləyişi qeyd edin.",
      "Mətni böyük şriftlə, geniş aralıqla çap edin; oxunan sətri xətkeşlə izləyin.",
    ],
  },
  disqrafiya: {
    goals: [
      "Qələm tutuşu və incə motorikanın inkişafı",
      "Hərf formalarının və birləşmələrin avtomatlaşdırılması",
      "Orfoqrafiya qaydaları və yazı səliqəsi",
      "Fikri yazılı şəkildə ifadə etmə",
    ],
    exercises: [
      "Plastilin, kəsmə, muncuq düzmə, çimdikləmə (incə motorika)",
      "Qum, duz və ya jelatin üzərində hərf yazma",
      "Xətli dəftərdə ölçü və aralıq üzrə təlimlər",
      "Diktə → özünütəsdiq (yazıb yoxlama) və kopyalama",
    ],
    home: [
      "Rahat qələm tutacağı (grip) istifadə edin.",
      "Qısa və tez-tez yazı tapşırıqları verin; kamil nəticə tələb etməyin.",
      "Zərurət olduqda klaviatura və şifahi cavab kimi alternativ vasitələr tətbiq edin.",
    ],
  },
  diskalkuliya: {
    goals: [
      "Say hissi və miqdar anlayışının möhkəmləndirilməsi",
      "Say–rəqəm uyğunluğu və mövqe dəyəri",
      "Əməlləri konkretdən mücərrədə keçidlə mənimsəmə",
      "Vurma cədvəli və məsələ həlli strategiyaları",
    ],
    exercises: [
      "Konkret materiallar: sayma dənələri, onluq bloklar, Cuisenaire çubuqları",
      "Say xətti və 10-luq çərçivələr (ten-frame)",
      "Zər, kart və lotto oyunları ilə say hissinin inkişafı",
      "Məsələnin şəkillə, sxemlə təsvir edilməsi",
    ],
    home: [
      "Gündəlik həyatda sayma (pilləkən, alma, pul, saat).",
      "Ailəvi riyaziyyat oyunları (domino, kart, zər).",
      "Riyaziyyat narahatlığının qarşısını almaq üçün səhvləri normal qəbul edin.",
    ],
  },
};

export function interpretDomain(r: DomainResult, ageYears: number): string {
  const sev = SEVERITY[r.severity].label.toLowerCase();
  let t = `${r.name} üzrə nəticə ${r.pct}% təşkil edir (${r.score}/${r.max} xal); bu, ${sev} kimi qiymətləndirilir.`;
  if (r.weak.length > 0) {
    t += ` Zəif sahələr: ${r.weak.join(", ")}.`;
  } else if (r.max > 0) {
    t += " Alt sahələrin hamısı yaş normasına uyğundur.";
  }
  if (r.dislaliya) {
    const d = r.dislaliya;
    if (d.wrong.length > 0) {
      t += ` Düzgün tələffüz olunmayan səslər: ${d.wrong.map((s) => `/${s}/`).join(", ")}.`;
      const types = Object.entries(d.errorTypes)
        .map(([k, v]) => `${k.toLowerCase()} – ${v}`)
        .join(", ");
      t += ` Xəta tipləri: ${types}.`;
      const bad = d.positions.filter((p) => p.total >= 2 && p.ok / p.total < 0.6);
      if (bad.length) t += ` Xətalar daha çox «${bad.map((b) => b.pos).join(", ")}» mövqedə müşahidə olunur.`;
      if (d.wrong.length >= 6) t += " Çoxsaylı səs xətası fonoloji proseslərin (sadələşdirmə) davam etdiyini göstərə bilər.";
    } else {
      t += " Yoxlanılan səslərin hamısı düzgün tələffüz olunub.";
    }
  }
  if (r.fluency) {
    const f = r.fluency;
    t += ` Oxu sürəti dəqiqədə ${f.wpm} düzgün söz (yaş üçün təxmini norma ≈ ${f.expected}), oxu dəqiqliyi ${f.accuracy}% təşkil edir.`;
  }
  if (ageYears < 5 && ["disleksiya", "disqrafiya", "diskalkuliya"].includes(r.id)) {
    t += " Qeyd: bu sahə üzrə qiymətləndirmə erkən yaşda yalnız hazırlıq (prekursor) bacarıqlarını əks etdirir.";
  }
  return t;
}

export type Insight = { title: string; text: string; level: "info" | "warn" | "alert" };

export function crossInsights(
  results: DomainResult[],
  oro: OroResult,
  ageYears: number,
): Insight[] {
  const by = Object.fromEntries(results.map((r) => [r.id, r]));
  const low = (id: string, t = 70) => by[id] && by[id].pct < t;
  const out: Insight[] = [];

  if (low("fonematik") && low("disleksiya")) {
    out.push({
      level: "alert",
      title: "Fonoloji tipli disleksiya riski",
      text: "Fonematik qavrama və oxuma bacarıqları eyni anda zəifdir. Beynəlxalq tədqiqatlar fonoloji emalın disleksiyanın əsas göstəricisi olduğunu göstərir. Fonoloji məşqlər və sistemli oxu təlimi (multisensor üsul) təcili tövsiyə olunur.",
    });
  }
  if (low("fonematik") && low("dislaliya")) {
    out.push({
      level: "warn",
      title: "Fonoloji (fonematik) əsaslı tələffüz pozuntusu",
      text: "Səsləri eşidib ayırd etmə çətinliyi tələffüzdəki xətalarla birlikdə müşahidə olunur. Bu halda yalnız artikulyasiya məşqləri kifayət etmir – eşitmə diqqəti və fonematik fərqləndirmə işi əvvəl aparılmalıdır. Eşitmə testi (odiometriya) tövsiyə olunur.",
    });
  }
  if (low("disleksiya") && low("disqrafiya")) {
    out.push({
      level: "warn",
      title: "Oxu-yazı birgə çətinliyi",
      text: "Həm oxuma, həm yazı çətinliyi qeydə alınıb. Bu, dilin yazılı formasının öyrənilməsində ümumi çətinliyi (disleksiya + disorfoqrafiya) göstərə bilər. Nitq-dil inkişafı ilə birlikdə izlənməlidir.",
    });
  }
  if (low("disqrafiya") && !low("disleksiya") && by["disqrafiya"]) {
    out.push({
      level: "info",
      title: "Yazı çətinliyi motor komponentlə bağlı ola bilər",
      text: "Oxuma saxlanılıb, lakin yazıda çətinlik var. Bu, incə motorika və qrafomotor koordinasiya (disqrafiyanın motor tipi) ilə əlaqəli ola bilər; ergoterapevt rəyi faydalıdır.",
    });
  }
  if (low("nitq", 70) && results.length > 1) {
    out.push({
      level: "alert",
      title: "Ümumi nitq-dil inkişafında gerilik (DLD riski)",
      text: "Nitq inkişafı sahəsində göstərici yaş normasından aşağıdır. Gələcək oxu-yazı çətinlikləri riski yüksəkdir; erkən loqopedik müdaxilə, eşitmə və nevroloji müayinə tövsiyə olunur.",
    });
  }
  if (low("diskalkuliya") && low("disleksiya")) {
    out.push({
      level: "info",
      title: "Oxu və riyazi çətinliklərin birgə rastlanması",
      text: "Diskalkuliya və disleksiya çox vaxt birlikdə rast gəlinir (komorbidlik). Bu, ümumi işçi yaddaş və ardıcıllıq emalı zəifliyi ilə əlaqəli ola bilər. Psixoloji-pedaqoji qiymətləndirmə tövsiyə olunur.",
    });
  } else if (low("diskalkuliya")) {
    out.push({
      level: "info",
      title: "İzolə riyazi çətinlik",
      text: "Riyazi bacarıqlarda gerilik müşahidə olunur. Say hissi (miqdarı qiymətləndirmə), say xətti və əməllərin avtomatlaşması üzrə dəstək tələb edilir.",
    });
  }
  const severeOro = oro.flagged.filter((f) => f.level === 2).length;
  const d = by["dislaliya"];
  if (d && d.dislaliya && d.dislaliya.wrong.length > 0) {
    if (severeOro > 0) {
      out.push({
        level: "warn",
        title: "Mexaniki (orqanik) dislaliya şübhəsi",
        text: `Orofasial müayinədə ${severeOro} nəzərəçarpan anatomik/funksional uyğunsuzluq aşkarlanıb və tələffüz xətaları qeydə alınıb. Tələffüz pozuntusu qismən anatomik səbəblərlə əlaqəli ola bilər. Loqopedik terapiyaya başlamazdan əvvəl və ya paralel olaraq müvafiq mütəxəssis (ortodont, stomatoloq, LOR) rəyi alınmalıdır.`,
      });
    } else if (oro.examined > 0) {
      out.push({
        level: "info",
        title: "Funksional dislaliya ehtimalı",
        text: "Orofasial müayinədə əhəmiyyətli anatomik maneə aşkarlanmayıb. Səs xətaları daha çox funksional (öyrənmə, eşitmə, motor planlama) xarakter daşıyır.",
      });
    }
  }
  if (ageYears < 3 && results.length > 0) {
    out.push({
      level: "info",
      title: "Erkən yaş",
      text: "3 yaşdan kiçik uşaqlarda nəticələr yalnız ilkin təsəvvür verir; 3–6 ay sonra təkrar qiymətləndirmə məsləhətdir.",
    });
  }
  return out;
}

export function extraReferrals(results: DomainResult[]): { who: string; reason: string }[] {
  const out: { who: string; reason: string }[] = [];
  const by = Object.fromEntries(results.map((r) => [r.id, r]));
  const low = (id: string, t = 70) => by[id] && by[id].pct < t;
  if (low("fonematik") || low("nitq") || low("dislaliya", 60)) {
    out.push({
      who: "Odioloq / Eşitmə testi",
      reason: "Eşitmə itkisi və orta qulaq problemləri (seroz otit) nitq və fonematik qavrama çətinliyinin ən çox rast gəlinən qaytarılabilən səbəbidir.",
    });
  }
  if (low("disleksiya") || low("disqrafiya")) {
    out.push({
      who: "Oftalmoloq",
      reason: "Oxu-yazı çətinliklərində görmə itiliyi, yaxın fokus və göz hərəkətləri yoxlanılmalıdır.",
    });
  }
  if (results.filter((r) => r.pct < 70).length >= 2 || low("nitq", 50)) {
    out.push({
      who: "Psixoloq / Nevroloq",
      reason: "Ümumi öyrənmə, diqqət (DEHB) və koqnitiv inkişafın qiymətləndirilməsi; çoxsahəli çətinlik zamanı fərqli diaqnostika.",
    });
  }
  if (low("disqrafiya")) {
    out.push({ who: "Ergoterapevt", reason: "Qrafomotor və incə motorika qiymətləndirməsi, yazı alətlərinin uyğunlaşdırılması." });
  }
  return out;
}

export type ReportData = {
  results: DomainResult[];
  oro: OroResult;
  overallPct: number;
  overallSeverity: SeverityKey;
  insights: Insight[];
  extra: { who: string; reason: string }[];
  interpretations: Record<string, string>;
  oroLinks: { label: string; sounds: string[] }[];
};

export function buildReport(
  domains: string[],
  answers: AnswerMap,
  oroMap: OroMap,
  ageMonths: number,
): ReportData {
  const ageYears = ageMonths / 12;
  const results = DOMAINS.filter((d) => domains.includes(d.id))
    .map((d) => computeDomain(d.id, answers, ageMonths))
    .filter((r): r is DomainResult => !!r && r.answered > 0);
  const oro = computeOro(oroMap);
  const totalMax = results.reduce((s, r) => s + r.max, 0);
  const totalScore = results.reduce((s, r) => s + r.score, 0);
  const overallPct = results.length
    ? Math.round(results.reduce((s, r) => s + r.pct, 0) / results.length)
    : 0;
  void totalMax;
  void totalScore;
  const interpretations: Record<string, string> = {};
  for (const r of results) interpretations[r.id] = interpretDomain(r, ageYears);
  const dis = results.find((r) => r.id === "dislaliya");
  return {
    results,
    oro,
    overallPct,
    overallSeverity: severityOf(overallPct),
    insights: crossInsights(results, oro, ageYears),
    extra: extraReferrals(results),
    interpretations,
    oroLinks: dis?.dislaliya ? oroSoundLinks(oroMap, dis.dislaliya.wrong) : [],
  };
}
