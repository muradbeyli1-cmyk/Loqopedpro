import Link from "next/link";

const GROUPS: {
  icon: string;
  title: string;
  color: string;
  tools: { name: string; origin: string; what: string }[];
  taken: string;
}[] = [
  {
    icon: "💬",
    title: "Nitq-dil inkişafı",
    color: "#0ea5e9",
    tools: [
      { name: "CELF-5 (Clinical Evaluation of Language Fundamentals)", origin: "ABŞ · Pearson", what: "5–21 yaş; qəbul və ifadə dili, qrammatika, lüğət və yaddaş alt testləri. Rəqəmsal versiyası Q-interactive platformasındadır." },
      { name: "PLS-5 (Preschool Language Scale)", origin: "ABŞ · Pearson", what: "Doğuşdan 7 yaş 11 aya qədər; «Eşitmə anlaması» və «İfadəli ünsiyyət» şkalaları." },
      { name: "TEDİL – Türkçe Erken Dil Gelişimi Testi", origin: "Türkiyə", what: "2–7 yaş türkdilli uşaqlarda alıcı və ifadə dili qiymətləndirməsi; aqqlütinativ dillərə uyğun qrammatik şəkilçilər." },
    ],
    taken: "Anlama / lüğət / ifadə / qrammatika / sosial ünsiyyət alt sahələri, yaşa görə tapşırıq seçimi, aqqlütinativ şəkilçilərin (hal, cəm, zaman) ayrıca yoxlanması.",
  },
  {
    icon: "👄",
    title: "Artikulyasiya və fonologiya (dislaliya)",
    color: "#f43f5e",
    tools: [
      { name: "GFTA-3 (Goldman-Fristoe Test of Articulation)", origin: "ABŞ · Pearson", what: "2–21 yaş; «sözlərdə səslər» yanaşması – hər səs söz başında, ortasında, sonunda şəkillə yoxlanılır." },
      { name: "DEAP (Diagnostic Evaluation of Articulation and Phonology)", origin: "Böyük Britaniya", what: "Artikulyasiya və fonoloji proseslərin (sadələşdirmə) ayrıca təhlili." },
      { name: "Ankara Articulation Test", origin: "Türkiyə", what: "Türk dilinin səs sisteminə uyğunlaşdırılmış artikulyasiya testi." },
      { name: "Rus loqopediyası: Filiçeva–Çirkina, Fotekova sxemləri", origin: "Rusiya/MDB", what: "Səs tələffüzü, fonematik eşitmə və heca quruluşunun ardıcıl müayinəsi; «əvəzetmə, buraxma, təhrif» təsnifatı." },
    ],
    taken: "Səs × mövqe (başlanğıc/orta/son) şəkil adlandırma, xəta tipləri (əvəzetmə, buraxma, təhrif), səs qrupları üzrə təhlil, səs xəritəsi.",
  },
  {
    icon: "👂",
    title: "Fonematik qavrama və fonoloji bacarıqlar",
    color: "#06b6d4",
    tools: [
      { name: "CTOPP-2 (Comprehensive Test of Phonological Processing)", origin: "ABŞ · PRO-ED", what: "4–24 yaş; fonoloji məlumatlılıq, fonoloji yaddaş, sürətli adlandırma." },
      { name: "LAC-3 (Lindamood Auditory Conceptualization Test)", origin: "ABŞ", what: "Səs ardıcıllığının və sayının eşitmə yolu ilə analizi." },
      { name: "Elkonin səs-analiz metodu", origin: "Rusiya", what: "Rəngli fişkalarla söz sxemi üzrə səs analizi – dünyada geniş tətbiq olunur." },
    ],
    taken: "Eyni/fərqli (minimal cütlər), heca bölmə, səs ayırma, birləşdirmə, silmə, qafiyə və uydurma sözlərin təkrarı (non-word repetition).",
  },
  {
    icon: "📖",
    title: "Oxuma (disleksiya)",
    color: "#8b5cf6",
    tools: [
      { name: "TOWRE-2 (Test of Word Reading Efficiency)", origin: "ABŞ · PRO-ED", what: "Tanış sözlər və uydurma sözlərin (fonemik dekodlaşdırma) 45 saniyədə oxunması." },
      { name: "DIBELS 8 (Dynamic Indicators of Basic Early Literacy Skills)", origin: "ABŞ · Univ. of Oregon / Amplify", what: "Hərf adlandırma, fonemik seqmentasiya, uydurma söz və şifahi oxu sürəti – qısa skrininq vahidləri." },
      { name: "Dyslexia Screening Test (DST-J / DST-S)", origin: "Böyük Britaniya", what: "Oxu, yazı, fonoloji emal, yaddaş və tarazlıq testləri ilə risk profili." },
      { name: "Dytective", origin: "İspaniya · Luz Rello", what: "Maşın öyrənməsinə əsaslanan, oyun formasında rəqəmsal disleksiya skrininqi (dillər üzrə uyğunlaşdırılıb)." },
      { name: "GraphoGame", origin: "Finlandiya", what: "Hərf-səs uyğunluğunu oyunla öyrədən rəqəmsal proqram." },
    ],
    taken: "Hərf tanıma, heca/söz/uydurma söz oxuma, ölçülən oxu sürəti (söz/dəq.) və dəqiqliyi, oxuduğunu anlama, yaşa görə təxmini normalar.",
  },
  {
    icon: "✍️",
    title: "Yazı (disqrafiya)",
    color: "#f59e0b",
    tools: [
      { name: "Beery-Buktenica VMI", origin: "ABŞ", what: "Vizual-motor inteqrasiya: fiqurların kopyalanması." },
      { name: "ETCH (Evaluation Tool of Children's Handwriting)", origin: "ABŞ", what: "Hərf formasının, ölçüsünün, aralığın və oxunaqlığın ölçülməsi." },
      { name: "DASH (Detailed Assessment of Speed of Handwriting)", origin: "Böyük Britaniya", what: "Yazı sürəti və oxunaqlıq üzrə normativ testlər." },
    ],
    taken: "Qələm tutma, fiqur kopyalama, hərf/söz/cümlə diktəsi və kopyalama, oxunaqlıq, yazı sürəti və səhv növləri.",
  },
  {
    icon: "🔢",
    title: "Riyazi bacarıqlar (diskalkuliya)",
    color: "#10b981",
    tools: [
      { name: "Dyscalculia Screener", origin: "Böyük Britaniya · B. Butterworth, GL Assessment", what: "Kompüter əsaslı: nöqtələrin sayılması (subitizasiya), say müqayisəsi, sadə hesab – cavab sürəti də ölçülür." },
      { name: "TEMA-3 (Test of Early Mathematics Ability)", origin: "ABŞ", what: "3–8 yaş; qeyri-formal və formal riyazi bacarıqlar." },
      { name: "KeyMath-3", origin: "ABŞ · Pearson", what: "Əsas anlayışlar, əməllər və tətbiqlər üzrə geniş diaqnostik test." },
    ],
    taken: "Say hissi (subitizasiya, müqayisə), say-rəqəm uyğunluğu, hesab əməlləri və avtomatlaşma, mövqe dəyəri, məsələ və gündəlik tətbiqlər.",
  },
  {
    icon: "🦷",
    title: "Orofasial və miofunksional müayinə",
    color: "#ec4899",
    tools: [
      { name: "NOT-S (Nordic Orofacial Test – Screening)", origin: "Skandinaviya · Bakke et al.", what: "Sensor funksiya, tənəffüs, çeynəmə, udma, nitq, mimika, dodaq-dil hərəkətləri üzrə struktur müsahibə və müayinə." },
      { name: "OMES / AMIOFE – Orofacial Myofunctional Evaluation with Scores", origin: "Braziliya · Felício & Ferreira", what: "Dodaq, yanaq, dil, damaq, dişlər və funksiyalar üzrə ballı müayinə." },
      { name: "HATLFF (Hazelbaker Assessment Tool for Lingual Frenulum Function)", origin: "ABŞ", what: "Dilaltı bağın görünüşü və funksiyasını (qaldırma, yanlara, çıxarma) qiymətləndirmə." },
      { name: "Frenchay Dysarthria Assessment", origin: "Böyük Britaniya", what: "Dodaq, dil, damaq, çənə hərəkətlərinin nevroloji nitq pozuntuları üçün yoxlanılması." },
    ],
    taken: "7 bölmə (üz, dodaq, dişlər, dil, yanaq, damaq, funksiyalar); hər tapıntı norma/diqqət/problem səviyyəsi ilə qeyd olunur, səs xətaları ilə əlaqələndirilir və mütəxəssisə yönləndirmə təklif edilir.",
  },
];

export default function ResearchPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold">Beynəlxalq təcrübə və metodologiya</h1>
        <p className="mt-1 max-w-3xl text-slate-600">
          LoqopedPRO dünyada geniş istifadə olunan standartlaşdırılmış testlərin və skrininq alətlərinin əsas prinsiplərini
          Azərbaycan dilinin xüsusiyyətlərinə (əlifba, səs sistemi, aqqlütinativ qrammatika) uyğunlaşdıraraq tək rəqəmsal
          mühitdə birləşdirir.
        </p>
      </div>

      <div className="grid gap-5">
        {GROUPS.map((g) => (
          <section key={g.title} className="card border-l-4" style={{ borderLeftColor: g.color }}>
            <h2 className="text-lg font-bold">
              {g.icon} {g.title}
            </h2>
            <div className="mt-3 grid gap-3 md:grid-cols-2">
              {g.tools.map((t) => (
                <div key={t.name} className="rounded-xl bg-slate-50 p-3 text-sm">
                  <div className="font-semibold">{t.name}</div>
                  <div className="text-xs font-medium text-indigo-600">{t.origin}</div>
                  <p className="mt-1 text-slate-600">{t.what}</p>
                </div>
              ))}
            </div>
            <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-900">
              <b>LoqopedPRO-da tətbiq: </b>
              {g.taken}
            </div>
          </section>
        ))}
      </div>

      <section className="card">
        <h2 className="h-section">Qiymətləndirmə və hesablama məntiqi</h2>
        <ul className="list-disc space-y-2 pl-5 text-sm text-slate-700">
          <li>
            <b>Yaşa uyğun tapşırıqlar:</b> hər tapşırığın minimum yaşı var; uşağa yalnız yaşına uyğun tapşırıqlar göstərilir
            (dislaliyada səslərin yaşa görə mənimsənilmə ardıcıllığı nəzərə alınır).
          </li>
          <li>
            <b>Xal sistemi:</b> ikili (0/1), üçpilləli (0/1/2) və səs xətası (düzgün / əvəzetmə / buraxma / təhrif) formatları; sahə
            nəticəsi faizlə ifadə olunur.
          </li>
          <li>
            <b>Təsnifat:</b> ≥85% yaşa uyğun · 70–84% yüngül risk · 50–69% orta dərəcəli çətinlik · &lt;50% əhəmiyyətli çətinlik.
          </li>
          <li>
            <b>Oxu sürəti:</b> mətnin oxunma vaxtı və səhvlər qeydə alınır, düzgün oxunmuş söz/dəqiqə (WCPM) hesablanır və yaşa görə
            təxmini norma ilə müqayisə edilir.
          </li>
          <li>
            <b>Çarpaz təhlil:</b> fonematik qavrama + oxuma, nitq + oxu-yazı, orofasial tapıntılar + səs xətaları kimi
            kombinasiyalar avtomatik şərh olunur.
          </li>
          <li>
            <b>Dinamika:</b> eyni uşağın əvvəlki qiymətləndirmələri ilə müqayisə aparılır.
          </li>
        </ul>
        <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <b>Vacib qeyd:</b> Yuxarıdakı beynəlxalq testlər lisenziyalı və yerli əhali üzərində normalaşdırılmışdır. LoqopedPRO
          tapşırıqları həmin alətlərin <i>prinsiplərinə</i> əsaslanan skrininq vasitəsidir; yaş hədləri ədəbiyyatdakı təxmini
          inkişaf göstəricilərinə söykənir və Azərbaycan əhalisi üzərində hələ rəsmi standartlaşdırma aparılmayıb. Nəticələr
          klinik diaqnoz əvəz etmir, loqopedin peşəkar rəyini tamamlayır. Gələcəkdə yerli normativ nümunə toplanması tövsiyə olunur.
        </div>
      </section>

      <div className="text-center">
        <Link href="/assessments/new" className="btn !px-6 !py-3">
          ▶ Qiymətləndirməyə başla
        </Link>
      </div>
    </div>
  );
}
