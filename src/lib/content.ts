// LoqopedPRO – qiymətləndirmə məzmunu (tapşırıqlar, orofasial müayinə)
// Yaş hədləri təxmini inkişaf normalarına əsaslanır və skrininq xarakterlidir.

export type ItemKind = "binary" | "score3" | "sound" | "fluency";

export type Item = {
  id: string;
  sub: string;
  kind: ItemKind;
  /** tapşırığın uyğun olduğu minimum yaş (il) */
  minAge: number;
  prompt: string;
  stimulus?: string;
  emoji?: string;
  expected?: string;
  sound?: string;
  pos?: string;
  word?: string;
  passage?: string;
};

export type Domain = {
  id: string;
  name: string;
  term: string;
  icon: string;
  color: string;
  desc: string;
  /** tövsiyə olunan minimum yaş */
  recommendedAge: number;
  items: Item[];
};

export function maxPoints(item: Item): number {
  return item.kind === "score3" || item.kind === "fluency" ? 2 : 1;
}

const b = (
  id: string,
  sub: string,
  minAge: number,
  prompt: string,
  extra: Partial<Item> = {},
): Item => ({ id, sub, kind: "binary", minAge, prompt, ...extra });

const s3 = (
  id: string,
  sub: string,
  minAge: number,
  prompt: string,
  extra: Partial<Item> = {},
): Item => ({ id, sub, kind: "score3", minAge, prompt, ...extra });

const snd = (
  sound: string,
  word: string,
  emoji: string,
  pos: string,
  minAge: number,
): Item => ({
  id: `dis_${sound}_${pos}`,
  sub: soundGroup(sound),
  kind: "sound",
  minAge,
  sound,
  word,
  emoji,
  pos,
  prompt: `Şəkli göstərin: «${word}». Uşaqdan sözü təkrar demək və ya adlandırmasını istəyin.`,
});

export function soundGroup(s: string): string {
  if ("mpbfv".includes(s)) return "Dodaq səsləri";
  if ("tdnlr".includes(s)) return "Dil ucu səsləri";
  if ("sz".includes(s)) return "Islıq səsləri (s, z)";
  if (["ş", "j", "ç", "c"].includes(s)) return "Fısıltı səsləri (ş, j, ç, c)";
  if (["k", "g", "x", "q", "ğ", "h"].includes(s)) return "Arxa dil və qırtlaq səsləri";
  return "Sait və y səsləri";
}

export const PASSAGE =
  "Bakıda yaz gəlmişdi. Günəş parlayırdı, quşlar ağacların budaqlarında oxuyurdu. Aysel və qardaşı Kamran bağçaya çıxdılar. Onlar gül əkdilər və hər gün suvardılar. Bir neçə həftədən sonra gözəl çiçəklər açdı.";

export const PASSAGE_WORDS = PASSAGE.split(/\s+/).length;

const nitq: Domain = {
  id: "nitq",
  name: "Nitq inkişafı",
  term: "Danışma və anlama",
  icon: "💬",
  color: "#0ea5e9",
  desc: "Nitqin anlaşılması (reseptiv), ifadə (ekspressiv), lüğət, qrammatika və sosial ünsiyyət bacarıqları.",
  recommendedAge: 2,
  items: [
    // Anlama
    s3("nit_a1", "Anlama", 2, "Bir addımlı əmr verin: «Topu mənə ver», «Qapını göstər». Uşaq jestsiz yerinə yetirirmi?"),
    s3("nit_a2", "Anlama", 2, "Bədən üzvlərini göstərməsini istəyin: burun, göz, qulaq, ağız, əl."),
    s3("nit_a3", "Anlama", 3, "Yer anlayışları: «Qələmi qutunun içinə qoy», «Topu stulun altına qoy»."),
    s3("nit_a4", "Anlama", 3, "Sadə suallar: «Nə ilə yazırlar?», «Harada yatırlar?», «Kim süd verir?»"),
    s3("nit_a5", "Anlama", 4, "İki–üç addımlı əmr: «Kitabı götür, stolun üstünə qoy və qapını bağla»."),
    s3("nit_a6", "Anlama", 5, "Zidd anlayışlar: uzun–qısa, böyük–kiçik, isti–soyuq, yuxarı–aşağı, ağır–yüngül.", {
      expected: "5 cütdən ən azı 4-nü bilməlidir",
    }),
    s3("nit_a7", "Anlama", 6, "Qısa hekayə oxuyun və 3 sual verin (kim, harada, nə baş verdi). Cavabların düzgünlüyünü qiymətləndirin."),
    s3("nit_a8", "Anlama", 7, "Mürəkkəb suallar: «Nə üçün?», «Əgər yağış yağsa, nə olar?», «Bu iki əşyanın nə fərqi var?»"),
    // Lüğət
    s3("nit_l1", "Lüğət", 2, "Şəkillərdən 5 gündəlik əşyanı adlandırmasını istəyin (alma, top, it, çay, ayaqqabı).", {
      expected: "En azı 4–5 söz",
    }),
    s3("nit_l2", "Lüğət", 3, "10 gündəlik əşya (mebel, geyim, heyvan) adlandırır."),
    s3("nit_l3", "Lüğət", 4, "Kateqoriyalar: «Meyvə, heyvan və geyim adlarından 3-ər nümunə say»."),
    s3("nit_l4", "Lüğət", 5, "Söz izahı: «Alma nədir?», «Stul nə üçündür?», «Həkim nə edir?»"),
    s3("nit_l5", "Lüğət", 7, "Sinonim və antonim: «böyük» sözünün əksi nədir? «Gözəl» sözünün oxşar mənalı sözü?"),
    // İfadə
    s3("nit_e1", "İfadə", 2, "İki sözü birləşdirir («Ana su», «Daha ver», «Bu nədir?»)."),
    s3("nit_e2", "İfadə", 3, "3–4 sözdən ibarət cümlə qurur («Mən top oynayıram»)."),
    s3("nit_e3", "İfadə", 4, "Şəkli təsvir edir (tam cümlələrlə): «Şəkildə nə görürsən?»"),
    s3("nit_e4", "İfadə", 4, "Keçmiş zaman: «Dünən nə etdin?», «Səhər nə yedin?»"),
    s3("nit_e5", "İfadə", 5, "Qısa hekayəni ardıcıllıqla (əvvəl–sonra) yenidən danışır."),
    s3("nit_e6", "İfadə", 6, "4 şəkildən ibarət ardıcıl hekayə qurur."),
    s3("nit_e7", "İfadə", 7, "Mürəkkəb cümlələr işlədir (çünki, ona görə ki, əgər, amma)."),
    // Qrammatika
    s3("nit_g1", "Qrammatika", 3, "Cəm şəkilçisi: «Bir kitab, iki …?»", { expected: "kitablar" }),
    s3("nit_g2", "Qrammatika", 4, "Hal şəkilçiləri: «Uşaq məktəb___ gedir», «Topu stol___ altına qoydu».", { expected: "məktəbə; stolun" }),
    s3("nit_g3", "Qrammatika", 5, "Şəxs şəkilçiləri: «Mən gedirəm, sən …, o …, biz …»", { expected: "gedirsən, gedir, gedirik" }),
    s3("nit_g4", "Qrammatika", 6, "Gələcək zaman: «Sabah nə edəcəksən?» (-acaq/-əcək).", { expected: "...edəcəm" }),
    // Pragmatika
    s3("nit_p1", "Sosial ünsiyyət", 3, "Göz təması, növbə ilə ünsiyyət, adı çəkiləndə reaksiya (müşahidə)."),
    s3("nit_p2", "Sosial ünsiyyət", 5, "Mövzuya uyğun söhbəti davam etdirir, sual verir."),
    s3("nit_p3", "Sosial ünsiyyət", 3, "Nitqin yad şəxslər üçün anlaşıqlığı: 2 = ~75%+ anlaşılır, 1 = 50–75%, 0 = 50%-dən az."),
  ],
};

const dislaliya: Domain = {
  id: "dislaliya",
  name: "Dislaliya",
  term: "Səslərin tələffüzü",
  icon: "👄",
  color: "#f43f5e",
  desc: "Azərbaycan dili samit və sait səslərinin söz başında, ortasında və sonunda düzgün tələffüzü; xəta tipləri (əvəzetmə, buraxma, təhrif).",
  recommendedAge: 3,
  items: [
    snd("m", "maşın", "🚗", "başlanğıc", 2.5),
    snd("p", "pişik", "🐱", "başlanğıc", 3),
    snd("b", "balıq", "🐟", "başlanğıc", 3),
    snd("t", "tülkü", "🦊", "başlanğıc", 3),
    snd("d", "dovşan", "🐰", "başlanğıc", 3),
    snd("n", "nənə", "👵", "başlanğıc", 3),
    snd("ə", "əl", "✋", "başlanğıc", 3),
    snd("ö", "ördək", "🦆", "başlanğıc", 4),
    snd("ü", "üzüm", "🍇", "başlanğıc", 4),
    snd("k", "kitab", "📖", "başlanğıc", 3.5),
    snd("g", "gül", "🌹", "başlanğıc", 3.5),
    snd("y", "yumurta", "🥚", "başlanğıc", 4),
    snd("f", "fil", "🐘", "başlanğıc", 4),
    snd("v", "vedrə", "🪣", "başlanğıc", 4),
    snd("h", "hörümçək", "🕷️", "başlanğıc", 4),
    snd("k", "çörək", "🥖", "son", 4),
    snd("x", "xiyar", "🥒", "başlanğıc", 4.5),
    snd("q", "qarpız", "🍉", "başlanğıc", 4.5),
    snd("ğ", "dağ", "⛰️", "son", 5),
    snd("l", "limon", "🍋", "başlanğıc", 5),
    snd("l", "alma", "🍎", "orta", 5),
    snd("l", "bal", "🍯", "son", 5),
    snd("s", "saat", "⏰", "başlanğıc", 5),
    snd("s", "masa", "🍽️", "orta", 5),
    snd("z", "zürafə", "🦒", "başlanğıc", 5),
    snd("z", "göz", "👁️", "son", 5),
    snd("ş", "şar", "🎈", "başlanğıc", 5.5),
    snd("ş", "quş", "🐦", "son", 5.5),
    snd("ç", "çiçək", "🌸", "başlanğıc", 5.5),
    snd("c", "cücə", "🐥", "başlanğıc", 5.5),
    snd("j", "jurnal", "📰", "başlanğıc", 6),
    snd("r", "robot", "🤖", "başlanğıc", 6),
    snd("r", "armud", "🍐", "orta", 6),
    snd("r", "dəftər", "📓", "son", 6),
  ],
};

const disleksiya: Domain = {
  id: "disleksiya",
  name: "Disleksiya",
  term: "Oxuma bacarıqları",
  icon: "📖",
  color: "#8b5cf6",
  desc: "Hərf tanıma, heca və söz oxuma, uydurma söz oxuma (dekodlaşdırma), oxu sürəti, dəqiqlik və oxuduğunu anlama.",
  recommendedAge: 5.5,
  items: [
    s3("dsk_1", "Hərf tanıma", 5, "Böyük hərflərin adını/səsini deməsini istəyin.", {
      stimulus: "A   M   S   K   O   T   B   R",
      expected: "8 hərfdən 7–8 → 2 xal, 5–6 → 1 xal",
    }),
    s3("dsk_2", "Hərf tanıma", 5.5, "Azərbaycan əlifbasına xas hərflər: səsini söyləsin.", {
      stimulus: "ş   ç   ğ   ı   ə   ö   ü   j",
      expected: "8 hərfdən 7–8 → 2 xal, 5–6 → 1 xal",
    }),
    s3("dsk_3", "Hərf tanıma", 5.5, "Vizual/akustik oxşar hərfləri fərqləndirmə (hərfi göstərin, adını soruşun).", {
      stimulus: "b   p   d   q   g   ş   ç   n   m",
      expected: "Qarışdırma (b–p, q–g, ş–ç) → xal azalır",
    }),
    s3("dsk_4", "Heca oxuma", 6, "Açıq və qapalı hecaları oxusun.", {
      stimulus: "ma   ta   ra   şı   gü   qa   çə   nı   lar   dəl",
      expected: "10 hecadan 9–10 → 2 xal, 6–8 → 1 xal",
    }),
    s3("dsk_5", "Söz oxuma", 6, "İki hecalı sadə sözlər oxusun.", {
      stimulus: "ana   baba   masa   kitab   balıq   dəniz",
      expected: "6 sözdən 5–6 → 2 xal, 3–4 → 1 xal",
    }),
    s3("dsk_6", "Söz oxuma", 7, "Çoxhecalı sözlər oxusun.", {
      stimulus: "məktəbli   müəllim   televizor   ağaclıq   Azərbaycan   kompüter",
      expected: "6 sözdən 5–6 → 2 xal, 3–4 → 1 xal",
    }),
    s3("dsk_7", "Uydurma söz oxuma", 6.5, "Mənasız (uydurma) sözləri oxusun – dekodlaşdırma bacarığının ən təmiz göstəricisi.", {
      stimulus: "tamu   şeri   bukal   nirat   dömak   çalıq",
      expected: "6 sözdən 5–6 → 2 xal, 3–4 → 1 xal",
    }),
    s3("dsk_8", "Cümlə oxuma", 7, "Cümləni oxusun (hecalayaraq, təkrarla, sözləri buraxaraq oxumasına diqqət yetirin).", {
      stimulus: "Ali topu qapıya atdı, sonra isə bağçaya qaçdı.",
    }),
    {
      id: "dsk_9",
      sub: "Oxu sürəti",
      kind: "fluency",
      minAge: 7,
      prompt:
        "Mətni ucadan oxumasını istəyin. «Başla» düyməsi ilə vaxtı ölçün, bitirəndə «Dayan» basın və səhvlərin sayını daxil edin.",
      passage: PASSAGE,
    },
    s3("dsk_10", "Anlama", 7, "Mətni oxuduqdan sonra 3 sual verin: «Hansı fəsil gəlmişdi?», «Aysel və Kamran nə əkdilər?», «Çiçəklər nə vaxt açdı?»"),
    s3("dsk_11", "Oxu davranışı", 7, "Müşahidə: sətri itirir, barmaqla izləyir, təkrar oxuyur, hecalayaraq oxuyur, tərs oxuyur? (2 = yoxdur, 0 = tez-tez)"),
  ],
};

const disqrafiya: Domain = {
  id: "disqrafiya",
  name: "Disqrafiya",
  term: "Yazı bacarıqları",
  icon: "✍️",
  color: "#f59e0b",
  desc: "Qələm tutma, hərf forması, yazının oxunaqlığı, diktə və kopyalama, orfoqrafiya və sərbəst yazı.",
  recommendedAge: 6,
  items: [
    s3("dsq_1", "Motor əsas", 4, "Qələmin tutuluşu (üç barmaq tutuşu), əl təzyiqi, əlin yorulması (müşahidə)."),
    s3("dsq_2", "Motor əsas", 5, "Fiqur kopyalama: dairə, kvadrat, üçbucaq, xaç.", { stimulus: "○   □   △   +" }),
    s3("dsq_3", "Motor əsas", 5, "Öz adını yazır (hərflərin ardıcıllığı və forması)."),
    s3("dsq_4", "Hərf yazısı", 6, "Verilmiş hərfləri kopyalayır: formanın düzgünlüyü.", { stimulus: "A  M  ş  ç  ğ  ə  ö  ü" }),
    s3("dsq_5", "Hərf yazısı", 6, "Hərflərin ölçüsü, xətt üstündə yerləşməsi və aralıq (müşahidə)."),
    s3("dsq_6", "Hərf yazısı", 6.5, "Hərf diktəsi: səsə görə hərf yazır.", { stimulus: "m   s   ş   ç   ğ   ə" }),
    s3("dsq_7", "Hərf yazısı", 7, "Güzgü yazı, hərf çevirmə, b–d/p–q qarışdırma (2 = yoxdur, 0 = tez-tez)."),
    s3("dsq_8", "Söz yazısı", 7, "Söz diktəsi: ana, masa, kitab, məktəb, çiçək, ağac.", {
      stimulus: "ana · masa · kitab · məktəb · çiçək · ağac",
      expected: "6 sözdən 5–6 düz → 2 xal, 3–4 → 1 xal",
    }),
    s3("dsq_9", "Söz yazısı", 7, "Hərf buraxma, artırma, yerdəyişmə və əvəzetmə xətaları (2 = yoxdur, 0 = çoxlu)."),
    s3("dsq_10", "Cümlə yazısı", 7, "Cümləni lövhədən/kitabdan kopyalayır.", { stimulus: "Aysel bağçada gül əkir." }),
    s3("dsq_11", "Cümlə yazısı", 7, "Cümlə diktəsi.", { stimulus: "Ayşən kitab oxuyur, qardaşı isə şəkil çəkir." }),
    s3("dsq_12", "Cümlə yazısı", 8, "Böyük hərf, nöqtə və sözlər arasında boşluq qaydalarına riayət."),
    s3("dsq_13", "Sərbəst yazı", 8, "Sərbəst yazı: «Sevdiyin oyuncaq haqqında 2–3 cümlə yaz»: məzmun və ardıcıllıq."),
    s3("dsq_14", "Sürət və oxunaqlıq", 7, "Yazının ümumi oxunaqlığı (başqa şəxs oxuya bilirmi?)."),
    s3("dsq_15", "Sürət və oxunaqlıq", 8, "Yazı sürəti və yorğunluq: 3 dəqiqə kopyalama zamanı tempi, təkrar silmələr."),
  ],
};

const diskalkuliya: Domain = {
  id: "diskalkuliya",
  name: "Diskalkuliya",
  term: "Riyazi bacarıqlar",
  icon: "🔢",
  color: "#10b981",
  desc: "Say hissi, say və rəqəm münasibəti, hesab əməlləri, mövqe dəyəri, məsələ həlli və gündəlik riyaziyyat.",
  recommendedAge: 5,
  items: [
    b("dkl_1", "Say hissi", 3.5, "1-dən 10-a qədər sayır.", { expected: "Qüsursuz ardıcıllıq" }),
    b("dkl_2", "Say hissi", 4, "Obyektləri bir-bir uyğunluqla sayır.", { stimulus: "🔴🔴🔴🔴🔴🔴🔴", expected: "7" }),
    b("dkl_3", "Say hissi", 4, "Subitizasiya: saymadan, bir baxışda neçə olduğunu deyir (2 saniyə göstərin).", { stimulus: "● ● ●", expected: "3" }),
    b("dkl_4", "Say hissi", 5, "Hansı çoxdur?", { stimulus: "7        4", expected: "7" }),
    b("dkl_5", "Say hissi", 5, "Rəqəmləri tanıyır.", { stimulus: "3   8   6   9   2", expected: "5 rəqəmin hamısı" }),
    b("dkl_6", "Say hissi", 5.5, "Geriyə sayır: 10-dan 1-ə.", { expected: "10, 9, 8, 7, 6, 5, 4, 3, 2, 1" }),
    b("dkl_7", "Hesab əməlləri", 6, "Toplama (əşyalarla və ya şifahi).", { stimulus: "3 + 2 = ?", expected: "5" }),
    b("dkl_8", "Hesab əməlləri", 6, "Çıxma.", { stimulus: "7 − 3 = ?", expected: "4" }),
    b("dkl_9", "Say və rəqəm", 6, "İkilik və onluq sayma: 2, 4, 6, … və 10, 20, 30, …", { expected: "2-4-6-8-10 və 10-20-30-40" }),
    b("dkl_10", "Say və rəqəm", 6.5, "Rəqəm diktəsi (uşaq yazır).", { stimulus: "14   27", expected: "14 və 27 düzgün yazılır" }),
    b("dkl_11", "Hesab əməlləri", 7, "Keçidli toplama.", { stimulus: "8 + 7 = ?", expected: "15" }),
    b("dkl_12", "Hesab əməlləri", 7, "Keçidli çıxma.", { stimulus: "15 − 8 = ?", expected: "7" }),
    b("dkl_13", "Say və rəqəm", 7, "Mövqe dəyəri: «47 ədədində 4 rəqəmi nəyi bildirir?»", { stimulus: "47", expected: "4 onluq (40)" }),
    b("dkl_14", "Say və rəqəm", 7, "Say ardıcıllığı: boşluğu doldur.", { stimulus: "2, 4, 6, __, 10", expected: "8" }),
    b("dkl_15", "Məsələ və tətbiq", 7, "Sözlü məsələ.", {
      stimulus: "Aysəlin 5 alması var idi. Ona 3 alma da verdilər. Onun neçə alması oldu?",
      expected: "8",
    }),
    b("dkl_16", "Hesab əməlləri", 7.5, "Vurma.", { stimulus: "6 × 3 = ?", expected: "18" }),
    b("dkl_17", "Hesab əməlləri", 8, "Vurma cədvəli (avtomatlaşma, 5 san. ərzində).", { stimulus: "7 × 8 = ?", expected: "56" }),
    b("dkl_18", "Hesab əməlləri", 8, "Bölmə.", { stimulus: "24 ÷ 4 = ?", expected: "6" }),
    b("dkl_19", "Məsələ və tətbiq", 8, "Saat oxuma.", { stimulus: "🕞 (3:30)", expected: "üçü yarım / 3:30" }),
    b("dkl_20", "Hesab əməlləri", 9, "Çoxrəqəmli toplama (yazılı).", { stimulus: "345 + 278 = ?", expected: "623" }),
    b("dkl_21", "Say və rəqəm", 9, "Kəsrlər: hansı böyükdür, ½ yoxsa ¼?", { stimulus: "½      ¼", expected: "½" }),
    b("dkl_22", "Məsələ və tətbiq", 9, "Pul hesabı.", { stimulus: "1 manat 50 qəpik + 75 qəpik = ?", expected: "2 manat 25 qəpik" }),
  ],
};

const fonematik: Domain = {
  id: "fonematik",
  name: "Fonematik qavrama",
  term: "Nitq səslərinin fərqləndirilməsi",
  icon: "👂",
  color: "#06b6d4",
  desc: "Minimal cütlərin fərqləndirilməsi, səs və heca analizi, səs birləşdirmə, səs silmə və qafiyə – oxu-yazı üçün əsas fonoloji bacarıqlar.",
  recommendedAge: 3.5,
  items: [
    b("fon_1", "Eyni / fərqli", 3.5, "Cütü yüksək səslə deyin (uşaq üzünüzü görməsin). Uşaq «eyni» yoxsa «fərqli» deyir?", { stimulus: "bal – pal", expected: "fərqli" }),
    b("fon_2", "Eyni / fərqli", 3.5, "Cütü deyin.", { stimulus: "qaz – qaz", expected: "eyni" }),
    b("fon_3", "Eyni / fərqli", 4, "Cütü deyin.", { stimulus: "tar – dar", expected: "fərqli" }),
    b("fon_4", "Eyni / fərqli", 4, "Cütü deyin.", { stimulus: "sən – şən", expected: "fərqli" }),
    b("fon_5", "Eyni / fərqli", 4, "Cütü deyin.", { stimulus: "mal – mal", expected: "eyni" }),
    b("fon_6", "Eyni / fərqli", 4.5, "Cütü deyin.", { stimulus: "xala – qala", expected: "fərqli" }),
    b("fon_7", "Eyni / fərqli", 4.5, "Cütü deyin.", { stimulus: "cam – çam", expected: "fərqli" }),
    b("fon_8", "Eyni / fərqli", 4.5, "Cütü deyin.", { stimulus: "zil – sil", expected: "fərqli" }),
    b("fon_9", "Heca analizi", 4.5, "Əl çalaraq hecalara bölsün: neçə heca var?", { stimulus: "kitab", expected: "2 heca (ki-tab)" }),
    b("fon_10", "Heca analizi", 5, "Əl çalaraq hecalara bölsün.", { stimulus: "televizor", expected: "4 heca (te-le-vi-zor)" }),
    b("fon_11", "Qafiyə", 5, "«mal» sözü ilə qafiyəli söz tapsın.", { stimulus: "mal – ?", expected: "sal, al, bal, qal…" }),
    b("fon_12", "Səs ayırma", 5, "Sözün ilk səsini desin.", { stimulus: "top", expected: "t" }),
    b("fon_13", "Səs ayırma", 5.5, "Sözün ilk səsini desin.", { stimulus: "şar", expected: "ş" }),
    b("fon_14", "Səs ayırma", 6, "Sözün son səsini desin.", { stimulus: "qar", expected: "r" }),
    b("fon_15", "Səs ayırma", 6, "Sözün son səsini desin.", { stimulus: "göl", expected: "l" }),
    b("fon_16", "Səs birləşdirmə", 5.5, "Səsləri ayrı-ayrı deyin, uşaq sözü birləşdirsin.", { stimulus: "m – a – l", expected: "mal" }),
    b("fon_17", "Səs birləşdirmə", 6, "Səsləri ayrı-ayrı deyin.", { stimulus: "ş – a – r", expected: "şar" }),
    b("fon_18", "Səs birləşdirmə", 6.5, "Səsləri ayrı-ayrı deyin.", { stimulus: "q – a – p – ı", expected: "qapı" }),
    b("fon_19", "Səs sayı", 6.5, "Sözdə neçə səs var?", { stimulus: "ana", expected: "3" }),
    b("fon_20", "Səs sayı", 7, "Sözdə neçə səs var?", { stimulus: "qapı", expected: "4" }),
    b("fon_21", "Səs silmə", 7, "Birinci səsi atsa, nə qalır?", { stimulus: "sal  (s-sız)", expected: "al" }),
    b("fon_22", "Səs silmə", 7, "Birinci səsi atsa, nə qalır?", { stimulus: "qar  (q-suz)", expected: "ar" }),
    b("fon_23", "Səs silmə", 7.5, "Sondakı səsi atsa, nə qalır?", { stimulus: "dağ  (ğ-suz)", expected: "da" }),
    b("fon_24", "Səs ardıcıllığı", 5, "Heca ardıcıllığını təkrar etsin.", { stimulus: "pa – ta – ka", expected: "pa-ta-ka (düzgün ardıcıllıq)" }),
    b("fon_25", "Səs ardıcıllığı", 6, "Uydurma sözü təkrar etsin.", { stimulus: "bətalu", expected: "bətalu" }),
    b("fon_26", "Səs ardıcıllığı", 7, "Uydurma sözü təkrar etsin.", { stimulus: "mirsatka", expected: "mirsatka" }),
  ],
};

export const DOMAINS: Domain[] = [nitq, dislaliya, fonematik, disleksiya, disqrafiya, diskalkuliya];

export function getDomain(id: string): Domain | undefined {
  return DOMAINS.find((d) => d.id === id);
}

export function itemsForAge(domain: Domain, ageYears: number): Item[] {
  return domain.items.filter((i) => i.minAge <= ageYears + 0.34);
}

// ---------------------------------------------------------------------------
// Orofasial müayinə
// ---------------------------------------------------------------------------

export type OroOption = {
  id: string;
  label: string;
  /** 0 = norma, 1 = diqqət, 2 = problem */
  level: 0 | 1 | 2;
  impact?: string;
  refer?: string;
};

export type OroField = {
  id: string;
  label: string;
  multi?: boolean;
  options: OroOption[];
};

export type OroSection = {
  id: string;
  title: string;
  icon: string;
  how: string;
  fields: OroField[];
};

const o = (
  id: string,
  label: string,
  level: 0 | 1 | 2,
  impact?: string,
  refer?: string,
): OroOption => ({ id, label, level, impact, refer });

export const ORO_SECTIONS: OroSection[] = [
  {
    id: "face",
    title: "Üz quruluşu",
    icon: "🙂",
    how: "Uşağı istirahət vəziyyətində, düz oturdaraq qarşıdan və profildən müşahidə edin.",
    fields: [
      {
        id: "face_sym",
        label: "Üzün simmetriyası",
        options: [
          o("sym0", "Simmetrikdir", 0),
          o("sym1", "Yüngül asimmetriya", 1, "Üz əzələlərinin qeyri-bərabər işləməsi artikulyasiyanın dəqiqliyinə təsir edə bilər.", "Nevroloq"),
          o("sym2", "Nəzərəçarpan asimmetriya", 2, "Üz sinirinin zəifliyi və ya çənə anomaliyası ola bilər; dodaq və yanaq hərəkətləri pozula bilər.", "Nevroloq"),
        ],
      },
      {
        id: "face_profile",
        label: "Profil",
        options: [
          o("prof0", "Düz profil", 0),
          o("prof1", "Qabarıq profil (alt çənə geridə – distal)", 1, "Dodaq-diş səsləri (f, v) və dodaq bağlanması çətinləşə bilər.", "Ortodont"),
          o("prof2", "Çökük profil (alt çənə önə – mesial)", 2, "Ş, s, z, t, d səslərinin tələffüzünə təsir edə bilər.", "Ortodont"),
        ],
      },
      {
        id: "face_lower",
        label: "Üzün aşağı üçdəbiri",
        options: [
          o("low0", "Normal", 0),
          o("low1", "Uzunlaşmış (uzun üz sindromu)", 1, "Ağızla nəfəs alma ilə əlaqəli ola bilər.", "LOR (otorinolaringoloq)"),
          o("low2", "Qısalmış", 1),
        ],
      },
      {
        id: "face_expr",
        label: "Mimika",
        options: [
          o("expr0", "Canlı, ifadəli", 0),
          o("expr1", "Zəif mimika", 1, "Hipotoniya və ya emosional-ünsiyyət çətinliyi ola bilər."),
          o("expr2", "Maska kimi (hipomimiya)", 2, "Əzələ tonusu və ya nevroloji pozğunluq şübhəsi.", "Nevroloq"),
        ],
      },
      {
        id: "face_breath",
        label: "Tənəffüs tipi",
        options: [
          o("br0", "Burunla", 0),
          o("br1", "Qarışıq (burun + ağız)", 1, "Burun tənəffüsünün çətinliyi udma və artikulyasiya vərdişlərini dəyişə bilər.", "LOR (otorinolaringoloq)"),
          o("br2", "Əsasən ağızla", 2, "Quru dodaqlar, dil mövqeyinin aşağı düşməsi, dişlərin və çənənin inkişaf pozuntuları, dislaliya riski.", "LOR (otorinolaringoloq)"),
        ],
      },
      {
        id: "face_mouth",
        label: "İstirahətdə ağız",
        options: [
          o("mo0", "Bağlıdır", 0),
          o("mo1", "Yarıaçıq", 1, "Dodaq tonusunun zəifliyi və ağızla tənəffüs əlaməti."),
          o("mo2", "Daim açıqdır", 2, "Mütləq LOR və miofunksional qiymətləndirmə tövsiyə olunur.", "LOR (otorinolaringoloq)"),
        ],
      },
    ],
  },
  {
    id: "lips",
    title: "Dodaqlar",
    icon: "👄",
    how: "Dodaqların istirahət vəziyyəti, bağlanması, «u» – «i» keçidi, irəli uzatma hərəkətlərini yoxlayın.",
    fields: [
      {
        id: "lip_close",
        label: "Dodaqların bağlanması",
        options: [
          o("lc0", "Rahat və tam bağlanır", 0),
          o("lc1", "Səylə bağlanır", 1, "P, b, m səslərinin zəif, dodaq hərəkətlərinin yorucu olması.", "Logoped (miofunksional məşqlər)"),
          o("lc2", "Tam bağlanmır", 2, "P, b, m, f, v səslərində təhriflər, salivasiya.", "Logoped (miofunksional məşqlər)"),
        ],
      },
      {
        id: "lip_shape",
        label: "Forma və ölçü",
        multi: true,
        options: [
          o("ls0", "Normal", 0),
          o("ls1", "Qısa yuxarı dodaq", 1, "Dodaq bağlanması və bilabial səslərin tələffüzü çətinləşə bilər.", "Ortodont"),
          o("ls2", "Qalın / çıxıq aşağı dodaq", 1, "F, v səslərinin tələffüzünə təsir edə bilər."),
          o("ls3", "Nazik gərgin dodaqlar", 1, "O, u, ö, ü sait səslərinin dəqiqliyi azala bilər."),
          o("ls4", "Yarıq dodaq izi / əməliyyat sonrası çapıq", 2, "Nitqdə burun çalarlığı və bilabial səslərdə pozulma riski.", "Plastik/üz-çənə cərrahı"),
        ],
      },
      {
        id: "lip_tone",
        label: "Tonus",
        options: [
          o("lt0", "Normal", 0),
          o("lt1", "Hipotonus (boş, sallaq)", 1, "Salivasiya, zəif səs, dodaq səslərinin zəifliyi.", "Logoped (miofunksional məşqlər)"),
          o("lt2", "Hipertonus (gərgin)", 1, "Mimika və artikulyasiyada gərginlik."),
        ],
      },
      {
        id: "lip_move",
        label: "Hərəkət: «u» və «i» vəziyyətləri",
        options: [
          o("lm0", "Dəqiq və sürətli", 0),
          o("lm1", "Yavaş / qeyri-dəqiq", 1, "Sait səslərin fərqləndirilməsi və ardıcıl nitq çətinləşə bilər."),
          o("lm2", "Yerinə yetirə bilmir", 2, "Orofasial apraksiya və ya parez şübhəsi.", "Nevroloq"),
        ],
      },
      {
        id: "lip_saliva",
        label: "Salivasiya (selaxma)",
        options: [
          o("sv0", "Yoxdur", 0),
          o("sv1", "Bəzən (yorğun, fəal oyun zamanı)", 1),
          o("sv2", "Daimi", 2, "Orofasial hipotoniya və ya inkişaf gecikməsi əlaməti ola bilər.", "Nevroloq"),
        ],
      },
    ],
  },
  {
    id: "teeth",
    title: "Dişlər və dişləmə",
    icon: "🦷",
    how: "Dişlərin üzərinə yan tərəfdən baxın; uşaqdan dişlərini sıxmasını və «i» deməsini xahiş edin. Süd/daimi diş dövrünü qeyd edin.",
    fields: [
      {
        id: "teeth_stage",
        label: "Diş dövrü",
        options: [
          o("st0", "Süd dişləri", 0),
          o("st1", "Qarışıq dövr", 0, "Ön dişlərin itkisi (6–8 yaş) müvəqqəti olaraq s, z, ş, t, d səslərində zəifliyə səbəb ola bilər."),
          o("st2", "Daimi dişlər", 0),
        ],
      },
      {
        id: "teeth_bite",
        label: "Dişləmə (okkluziya)",
        options: [
          o("bt0", "Normal dişləmə", 0),
          o("bt1", "Dərin dişləmə", 1, "Alt çənənin hərəkəti məhdudlaşa bilər.", "Ortodont"),
          o("bt2", "Açıq dişləmə (ön dişlər arasında boşluq)", 2, "S, z, ş, j, ç, c, t, d, n, l səslərində interdental (dil dişlər arasında) tələffüz – sigmatizm riski yüksəkdir.", "Ortodont"),
          o("bt3", "Çarpaz dişləmə", 2, "Çənənin yana sürüşməsi, assimetrik çeynəmə və səslərin təhrifi.", "Ortodont"),
          o("bt4", "Mesial dişləmə (alt çənə önə)", 2, "Ş, s, z, f, v səslərinin düzgün formalaşması çətinləşir.", "Ortodont"),
          o("bt5", "Distal dişləmə (yuxarı dişlər önə çıxıq)", 2, "F, v, p, b, m səslərində dodaq mövqeyinin pozulması.", "Ortodont"),
        ],
      },
      {
        id: "teeth_arr",
        label: "Dişlərin düzülüşü",
        multi: true,
        options: [
          o("ta0", "Düz, nizamlı", 0),
          o("ta1", "Sıx, üst-üstə düşmüş (kəskin sıxlıq)", 1, "Dilin dəqiq mövqe tutmasına mane ola bilər.", "Ortodont"),
          o("ta2", "Aralı (diastema, boşluqlar)", 1, "Hava axını sızır, s və z səsləri fısıltılı eşidilə bilər.", "Ortodont"),
          o("ta3", "Dönmüş / yerdəyişmiş dişlər", 1, "Artikulyasiya nöqtələrinin dəyişməsi.", "Ortodont"),
        ],
      },
      {
        id: "teeth_loss",
        label: "Qüsurlar",
        multi: true,
        options: [
          o("tl0", "Yoxdur", 0),
          o("tl1", "Ön dişlər çatışmır", 1, "Hava axınının sızması səbəbi ilə s, z, ş, t, d, f, v səsləri təsirlənə bilər.", "Stomatoloq"),
          o("tl2", "Çoxlu çürük / zədələnmiş dişlər", 1, "Ağrı səbəbindən nitq və çeynəmə vərdişləri dəyişə bilər.", "Stomatoloq"),
          o("tl3", "Ortodontik aparat var", 1, "Aparat müvəqqəti tələffüz dəyişikliyi yarada bilər; uyğunlaşma dövrü gözlənilir."),
        ],
      },
    ],
  },
  {
    id: "tongue",
    title: "Dil",
    icon: "👅",
    how: "Dilin ölçüsünü, frenulumu (dilaltı bağ), hərəkət diapazonunu və səthini yoxlayın: çölə çıxarma, yuxarı qaldırma, yanlara hərəkət, damağa toxunma.",
    fields: [
      {
        id: "tg_size",
        label: "Dilin ölçüsü",
        options: [
          o("sz0", "Normal", 0),
          o("sz1", "İri (makroqlossiya), dişlərin izləri var", 2, "Səslərin yayğın, qeyri-dəqiq tələffüzü, interdental sigmatizm.", "Pediatr / LOR"),
          o("sz2", "Kiçik", 1),
        ],
      },
      {
        id: "tg_frenulum",
        label: "Dilaltı bağ (frenulum)",
        options: [
          o("fr0", "Normal uzunluqda", 0),
          o("fr1", "Qismən qısa", 1, "R, l, t, d, n, s, ş səslərində çətinlik və yuxarı qalxmada məhdudiyyət riski.", "Stomatoloq / logoped"),
          o("fr2", "Qısa (ankiloqlossiya)", 2, "Dilin yuxarı qaldırılması məhdudlaşır; r, l, t, d, n, s, z, ş, j tələffüzü çətinləşir.", "Stomatoloq / uşaq cərrahı"),
        ],
      },
      {
        id: "tg_rest",
        label: "Dilin istirahət mövqeyi",
        options: [
          o("rp0", "Damaqda / ağız boşluğunda normal", 0),
          o("rp1", "Alt dişlərə dayanır", 1),
          o("rp2", "Dişlər arasında (interdental)", 2, "Dil itələmə, açıq dişləmə və interdental sigmatizmin səbəbi ola bilər.", "Logoped (miofunksional terapiya)"),
        ],
      },
      {
        id: "tg_out",
        label: "Dili çölə çıxarma",
        options: [
          o("ot0", "Düz, uzun çıxır", 0),
          o("ot1", "Yana əyilir", 1, "Dilin bir tərəfinin zəifliyi və ya frenulum məsələsi."),
          o("ot2", "Ürək formasında ucu çöküb", 2, "Frenulumun qısalığının tipik əlaməti.", "Stomatoloq / uşaq cərrahı"),
          o("ot3", "Çətinliklə çıxır", 2, "Hipotonus və ya apraksiya.", "Nevroloq"),
        ],
      },
      {
        id: "tg_up",
        label: "Dil ucunu yuxarı (damağa) qaldırma",
        options: [
          o("up0", "Asanlıqla qaldırır", 0),
          o("up1", "Qismən", 1, "R, l, t, d, n səslərinin formalaşmasında çətinlik.", "Logoped"),
          o("up2", "Qaldıra bilmir", 2, "R, l, t, d, n, ş, j təhrif və ya buraxılma riski yüksəkdir.", "Stomatoloq / logoped"),
        ],
      },
      {
        id: "tg_side",
        label: "Dilin yanlara hərəkəti",
        options: [
          o("sd0", "Dəqiq, sürətli", 0),
          o("sd1", "Yavaş / qeyri-bərabər", 1, "Yan səslər (ş, ç, c) və çeynəmənin keyfiyyəti zəifləyə bilər."),
          o("sd2", "Yerinə yetirə bilmir", 2, "Orofasial praksis pozğunluğu.", "Nevroloq / logoped"),
        ],
      },
      {
        id: "tg_surface",
        label: "Dilin səthi",
        multi: true,
        options: [
          o("sf0", "Normal", 0),
          o("sf1", "Ərp (ağ/sarı)", 1, "Ağız gigiyenası və ya həzm problemləri.", "Pediatr / stomatoloq"),
          o("sf2", "Coğrafi dil", 1),
          o("sf3", "Titrəmə (tremor)", 2, "Nevroloji qiymətləndirmə tələb edir.", "Nevroloq"),
        ],
      },
    ],
  },
  {
    id: "cheeks",
    title: "Yanaqlar",
    icon: "😊",
    how: "Yanaqları şişirmə, içəri çəkmə, hava saxlama (5 san.) və sağ-sol keçirmə testləri aparın.",
    fields: [
      {
        id: "ch_tone",
        label: "Yanaq tonusu",
        options: [
          o("ct0", "Normal", 0),
          o("ct1", "Zəif (sallaq)", 1, "Hava təzyiqi tələb edən səslər (p, b, f) zəif olur.", "Logoped (miofunksional məşqlər)"),
          o("ct2", "Gərgin", 1),
        ],
      },
      {
        id: "ch_blow",
        label: "Yanaqları şişirib hava saxlama (5 san.)",
        options: [
          o("cb0", "Saxlayır", 0),
          o("cb1", "Qismən saxlayır", 1, "Zəif ağız təzyiqi: partlayıcı samitlərin zəif tələffüzü.", "Logoped (miofunksional məşqlər)"),
          o("cb2", "Saxlaya bilmir (hava burundan və ya dodaqdan çıxır)", 2, "Velofaringeal çatışmazlıq və ya dodaq zəifliyi şübhəsi.", "LOR (otorinolaringoloq)"),
        ],
      },
      {
        id: "ch_sym",
        label: "Simmetriya və hərəkətlilik",
        options: [
          o("cs0", "Simmetrik, aktiv", 0),
          o("cs1", "Qeyri-simmetrik", 1, "Bir tərəfli əzələ zəifliyi və ya çeynəmə vərdişi.", "Nevroloq / ortodont"),
        ],
      },
      {
        id: "ch_pull",
        label: "Yanaqları içəri çəkmə («balıq üzü»)",
        options: [
          o("cp0", "Asanlıqla edir", 0),
          o("cp1", "Çətinliklə", 1),
          o("cp2", "Edə bilmir", 2, "Orofasial praksis çətinliyi.", "Logoped / nevroloq"),
        ],
      },
    ],
  },
  {
    id: "palate",
    title: "Damaq və boğaz",
    icon: "🔦",
    how: "Fənərlə baxın, «a-a-a» desin və yumşaq damağın qalxmasını izləyin. Nitqdə burun çalarlığına qulaq asın.",
    fields: [
      {
        id: "pl_hard",
        label: "Sərt damaq",
        options: [
          o("hd0", "Normal (qübbəli)", 0),
          o("hd1", "Yüksək / dar (qotik)", 1, "Dil mövqeyi və tənəffüs vərdişləri ilə əlaqəli ola bilər.", "Ortodont / LOR"),
          o("hd2", "Yarıq / submukoz yarıq şübhəsi", 2, "Hipernazallıq və səslərin burun yolu ilə sızması.", "Plastik/üz-çənə cərrahı"),
        ],
      },
      {
        id: "pl_soft",
        label: "Yumşaq damaq («a» deyərkən)",
        options: [
          o("sp0", "Simmetrik qalxır", 0),
          o("sp1", "Zəif qalxır", 1, "Burun çalarlığı riski.", "LOR (otorinolaringoloq)"),
          o("sp2", "Qalxmır / asimmetrik", 2, "Velofaringeal çatışmazlıq və ya parez.", "LOR / nevroloq"),
        ],
      },
      {
        id: "pl_uvula",
        label: "Dilçək (uvula)",
        options: [
          o("uv0", "Normal", 0),
          o("uv1", "Qısa", 1),
          o("uv2", "İkiyə bölünmüş", 2, "Submukoz yarığın işarəsi ola bilər.", "LOR (otorinolaringoloq)"),
        ],
      },
      {
        id: "pl_tonsil",
        label: "Badamcıqlar / adenoid",
        options: [
          o("tn0", "Normal", 0),
          o("tn1", "Böyümüş", 1, "Hiponazallıq, xoruldama, ağızla tənəffüs və eşitmə problemləri.", "LOR (otorinolaringoloq)"),
        ],
      },
      {
        id: "pl_nasal",
        label: "Nitqdə burun çalarlığı",
        options: [
          o("na0", "Yoxdur", 0),
          o("na1", "Hiponazal (sanki burun tutulub)", 1, "Adenoid, allergik rinit.", "LOR (otorinolaringoloq)"),
          o("na2", "Hipernazal (burundan səslənir)", 2, "Velofaringeal çatışmazlıq şübhəsi.", "LOR (otorinolaringoloq)"),
        ],
      },
    ],
  },
  {
    id: "function",
    title: "Funksiyalar və vərdişlər",
    icon: "🍽️",
    how: "Valideyndən məlumat alın, uşağın su içərək udmasını və çeynəməsini müşahidə edin.",
    fields: [
      {
        id: "fn_swallow",
        label: "Udma",
        options: [
          o("sw0", "Normal", 0),
          o("sw1", "Dil dişlərə dayanır / uşaq tipli udma", 2, "Dil itələmə, açıq dişləmə, interdental sigmatizm.", "Logoped (miofunksional terapiya)"),
        ],
      },
      {
        id: "fn_chew",
        label: "Çeynəmə",
        options: [
          o("cw0", "Normal", 0),
          o("cw1", "Çətinlik / yalnız yumşaq qida", 1, "Orofasial tonus zəifliyi.", "Pediatr / logoped"),
        ],
      },
      {
        id: "fn_voice",
        label: "Səs keyfiyyəti",
        options: [
          o("vc0", "Normal", 0),
          o("vc1", "Boğuq / xırıltılı", 1, "Səs tellərinin vəziyyətini yoxlamaq lazımdır.", "LOR (otorinolaringoloq)"),
        ],
      },
      {
        id: "fn_habits",
        label: "Zərərli vərdişlər",
        multi: true,
        options: [
          o("hb0", "Yoxdur", 0),
          o("hb1", "Barmaq əmmə", 1, "Açıq dişləmə, yuxarı damağın deformasiyası və interdental sigmatizm riski.", "Ortodont"),
          o("hb2", "Əmzik istifadəsi (3 yaşdan sonra)", 1, "Diş və çənə inkişafına təsir edir.", "Ortodont"),
          o("hb3", "Dırnaq / dodaq gəmirmə", 1),
          o("hb4", "Dişləri qıcırtma (bruksizm)", 1, "", "Stomatoloq"),
        ],
      },
    ],
  },
];

export function getOroOption(fieldId: string, optionId: string) {
  for (const s of ORO_SECTIONS) {
    for (const f of s.fields) {
      if (f.id === fieldId) {
        const opt = f.options.find((x) => x.id === optionId);
        if (opt) return { section: s, field: f, option: opt };
      }
    }
  }
  return null;
}
