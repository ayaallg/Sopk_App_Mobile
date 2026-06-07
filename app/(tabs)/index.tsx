
// ┌──────────────────────────────────────────────────────────────────────────┐
// │ SECTION 1 — IMPORTS                                                     │
// │ Bibliothèques React Native nécessaires au fonctionnement de l'app.      │
// │ Aucune dépendance externe (pas d'AsyncStorage, pas d'API).              │
// └──────────────────────────────────────────────────────────────────────────┘
import React, { useState, useEffect, useRef, createContext, useContext } from 'react';
import {
  Animated,       // Animations fluides (Welcome, accordéons FAQ)
  Dimensions,     // Dimensions de l'écran pour le responsive
  Easing,         // Courbes d'accélération pour les animations
  Linking,        // Ouverture de liens externes (articles, ressources)
  SafeAreaView,   // Zone sécurisée (encoche, barre de navigation)
  ScrollView,     // Défilement vertical et horizontal
  StatusBar,      // Barre d'état du téléphone
  StyleSheet,     // Feuilles de style optimisées
  Text,           // Composant texte
  TouchableOpacity, // Bouton tactile avec retour visuel
  View,           // Conteneur de mise en page
} from 'react-native';

const { width, height } = Dimensions.get('window');


// ┌──────────────────────────────────────────────────────────────────────────┐
// │ SECTION 2 — PALETTE DE COULEURS                                         │
// │ Design language « Clinical Warmth » : fond beige, accent teal médical,  │
// │ tons chauds pour la bienveillance.                                      │
// └──────────────────────────────────────────────────────────────────────────┘
const C = {
  bg:        '#F9F5F0',   // Fond général — beige clair chaleureux
  card:      '#FFFFFF',   // Cartes et surfaces — blanc pur
  dark:      '#2A1F14',   // Texte principal — brun foncé
  rose:      '#C07A42',   // Accent secondaire — terracotta/caramel
  roseMuted: '#F5EAD8',   // Fond atténué pour avatars
  roseDark:  '#8A4A1A',   // Variante foncée
  teal:      '#4E9A85',   // Accent principal — teal médical
  tealMuted: '#D4EDE6',   // Fond teal léger (badges, tips)
  tealDark:  '#3A7A68',   // Teal foncé (texte sur fond teal)
  gold:      '#C9A96E',   // Étoiles, accents dorés
  sand:      '#F2EBE0',   // Fond sable (darija box, footer)
  textMuted: '#9A8070',   // Texte secondaire / muted
  border:    '#E8DDD0',   // Bordures subtiles
  white:     '#FFFFFF',
};


// ┌──────────────────────────────────────────────────────────────────────────┐
// │ SECTION 3 — INTERNATIONALISATION (i18n)                                 │
// │                                                                         │
// │ Système trilingue avec Context API React.                               │
// │ - Français (fr) : langue principale                                     │
// │ - English (en) : accessibilité internationale                           │
// │ - Arabe/Darija (ar) : différenciateur culturel pour le Maghreb          │
// │                                                                         │
// │ Le support RTL (right-to-left) est intégré pour l'arabe.                │
// └──────────────────────────────────────────────────────────────────────────┘
type Lang = 'fr' | 'en' | 'ar';

/**
 * Dictionnaire de traduction — chaque clé correspond à un élément d'interface.
 * L'app utilise useT() pour accéder aux traductions dans chaque composant.
 */
const T: Record<Lang, Record<string, string>> = {
  fr: {
    // Welcome
    tagline: 'Prendre soin de soi,\nune hormone à la fois.',
    sub: 'Ton espace bienveillant pour comprendre,\nsuivre et apprivoiser le SOPK.',
    start: 'COMMENCER',
    // Navigation (barre d'onglets)
    nav_articles: 'Articles', nav_faq: 'FAQ', nav_mood: 'Mood',
    nav_comm: 'Comm.', nav_stats: 'Stats',
    // Actions
    back: '← Retour', read_source: 'Lire la source → ',
    read_more: 'Lire →', open: 'Ouvrir →',
    // Articles
    articles_title: 'Articles',
    articles_sub: 'Tout comprendre sur le SOPK, simplement.',
    filter_all: 'TOUS', min_read: 'de lecture · ',
    // Mood
    mood_title: 'Mood Check',
    mood_sub: "Comment vous sentez-vous aujourd'hui ?",
    your_mood: 'VOTRE HUMEUR',
    your_symptoms: 'VOS SYMPTÔMES DU JOUR',
    select_all: "Sélectionnez tout ce qui s'applique",
    reco: 'Recommandations du jour',
    logged: "Entrée enregistrée pour aujourd'hui",
    // Communauté
    comm_title: 'Communauté', comm_sub: 'Ressources et liens utiles.',
    not_alone: "Vous n'êtes pas seule.",
    not_alone_txt: "1 femme sur 10 est atteinte du SOPK. En Algérie, la plupart restent sans diagnostic pendant des années.",
    resources: 'RESSOURCES & LIENS',
    footer_comm: 'Ressources sélectionnées pour leur qualité. NissaIA ne promeut aucun produit payant.',
    // Stats
    stats_title: 'Statistiques', stats_sub: 'Données de la communauté NissaIA.',
    most_read: 'ARTICLES LES PLUS LUS',
    most_sym: 'SYMPTÔMES LES PLUS SIGNALÉS',
    most_mood: 'HUMEURS LES PLUS FRÉQUENTES',
    stats_note: 'Données anonymisées · Mise à jour hebdomadaire.',
    visitors: 'Visiteuses', art_read: 'Articles lus',
    mood_logs: 'Mood logs', sym_log: 'Symptômes',
    // FAQ
    faq_title: 'FAQ',
    faq_sub: 'Les questions les plus fréquentes sur le SOPK',
    faq_tap: 'Touchez une question pour voir la réponse',
    faq_tips: 'Conseils pratiques',
    faq_footer: 'Informations éducatives — ne remplacent pas une consultation médicale.',
    disclaimer: '⚕️ Information éducative — ne remplace pas un avis médical.',
    in_darija: 'بالدارجة',
    // Catégories FAQ
    cat_gen: 'Général', cat_body: 'Corps & Symptômes',
    cat_nut: 'Nutrition', cat_mental: 'Mental',
    cat_fert: 'Fertilité', cat_pra: 'Pratique',
  },
  en: {
    tagline: 'Taking care of yourself,\none hormone at a time.',
    sub: 'Your caring space to understand,\ntrack and tame PCOS.',
    start: 'GET STARTED',
    nav_articles: 'Articles', nav_faq: 'FAQ', nav_mood: 'Mood',
    nav_comm: 'Comm.', nav_stats: 'Stats',
    back: '← Back', read_source: 'Read source → ',
    read_more: 'Read →', open: 'Open →',
    articles_title: 'Articles', articles_sub: 'Understanding PCOS, simply.',
    filter_all: 'ALL', min_read: 'read · ',
    mood_title: 'Mood Check', mood_sub: 'How are you feeling today?',
    your_mood: 'YOUR MOOD', your_symptoms: "TODAY'S SYMPTOMS",
    select_all: 'Select all that apply',
    reco: "Today's recommendations", logged: 'Entry saved for today',
    comm_title: 'Community', comm_sub: 'Resources and useful links.',
    not_alone: 'You are not alone.',
    not_alone_txt: '1 in 10 women has PCOS. Many go undiagnosed for years.',
    resources: 'RESOURCES & LINKS',
    footer_comm: 'Resources selected for quality. NissaIA does not promote paid products.',
    stats_title: 'Statistics', stats_sub: 'NissaIA community data.',
    most_read: 'MOST READ', most_sym: 'MOST REPORTED SYMPTOMS',
    most_mood: 'MOST FREQUENT MOODS',
    stats_note: 'Anonymized data · Updated weekly.',
    visitors: 'Visitors', art_read: 'Articles read',
    mood_logs: 'Mood logs', sym_log: 'Symptoms',
    faq_title: 'FAQ', faq_sub: 'Most asked questions about PCOS',
    faq_tap: 'Tap a question to see the answer',
    faq_tips: 'Practical tips',
    faq_footer: 'Educational info — does not replace medical advice.',
    disclaimer: '⚕️ Educational — not a substitute for medical advice.',
    in_darija: 'بالدارجة',
    cat_gen: 'General', cat_body: 'Body & Symptoms',
    cat_nut: 'Nutrition', cat_mental: 'Mental',
    cat_fert: 'Fertility', cat_pra: 'Practical',
  },
  ar: {
    tagline: 'اعتني بنفسك،\nهرمون واحد في كل مرة.',
    sub: 'مساحتك الآمنة لفهم\nومتابعة تكيس المبايض.',
    start: 'ابدأي',
    nav_articles: 'مقالات', nav_faq: 'أسئلة', nav_mood: 'مزاج',
    nav_comm: 'مجتمع', nav_stats: 'إحصاء',
    back: 'رجوع →', read_source: 'اقرأي المصدر ← ',
    read_more: 'اقرأي ←', open: 'افتحي ←',
    articles_title: 'مقالات', articles_sub: 'افهمي تكيس المبايض بسهولة.',
    filter_all: 'الكل', min_read: 'قراءة · ',
    mood_title: 'كيف مزاجك؟', mood_sub: 'كيف تحسي اليوم؟',
    your_mood: 'مزاجك', your_symptoms: 'أعراضك اليوم',
    select_all: 'اختاري كل ما ينطبق',
    reco: 'توصيات اليوم', logged: 'تم تسجيل اليوم',
    comm_title: 'المجتمع', comm_sub: 'موارد وروابط مفيدة.',
    not_alone: 'أنت لست وحدك.',
    not_alone_txt: 'واحدة من كل 10 نساء عندها تكيس المبايض.',
    resources: 'الموارد والروابط',
    footer_comm: 'موارد مختارة بعناية.',
    stats_title: 'إحصائيات', stats_sub: 'بيانات مجتمع NissaIA.',
    most_read: 'أكثر المقالات قراءة', most_sym: 'أكثر الأعراض',
    most_mood: 'أكثر المزاجات شيوعاً',
    stats_note: 'بيانات مجهولة · تحديث أسبوعي.',
    visitors: 'زائرات', art_read: 'مقالات مقروءة',
    mood_logs: 'تسجيلات مزاج', sym_log: 'أعراض',
    faq_title: 'الأسئلة الشائعة',
    faq_sub: 'أكثر الأسئلة تكراراً حول تكيس المبايض',
    faq_tap: 'اضغطي على سؤال لترى الجواب',
    faq_tips: 'نصائح عملية',
    faq_footer: 'معلومات تثقيفية لا تعوض استشارة الطبيب.',
    disclaimer: '⚕️ تثقيفية — لا تعوض رأي الطبيب.',
    in_darija: 'بالدارجة',
    cat_gen: 'عام', cat_body: 'الجسم والأعراض',
    cat_nut: 'التغذية', cat_mental: 'الصحة النفسية',
    cat_fert: 'الخصوبة', cat_pra: 'عملي',
  },
};

// Context React pour propager la langue dans toute l'arborescence
const LangContext = createContext<{ lang: Lang; setLang: (l: Lang) => void }>({
  lang: 'fr', setLang: () => {},
});
const useLang = () => useContext(LangContext);

// Hook utilitaire — retourne une fonction t('clé') → traduction
const useT = () => {
  const { lang } = useLang();
  return (key: string) => T[lang][key] ?? T['fr'][key] ?? key;
};

// Détection du mode RTL (right-to-left) pour l'arabe
const isRTL = (lang: Lang) => lang === 'ar';


// ┌──────────────────────────────────────────────────────────────────────────┐
// │ SECTION 4 — SÉLECTEUR DE LANGUE                                         │
// │ Deux variantes : sombre (Welcome) et claire (Header app).               │
// └──────────────────────────────────────────────────────────────────────────┘
const LANG_OPTIONS: { code: Lang; label: string }[] = [
  { code: 'fr', label: 'FR' },
  { code: 'en', label: 'EN' },
  { code: 'ar', label: 'ع' },
];

/** Version sombre — utilisée sur le Welcome (fond noir) */
const LangSwitcher = () => {
  const { lang, setLang } = useLang();
  return (
    <View style={{ flexDirection: 'row', gap: 4 }}>
      {LANG_OPTIONS.map(({ code, label }) => (
        <TouchableOpacity
          key={code}
          style={{
            paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8,
            backgroundColor: lang === code ? C.teal : 'rgba(255,255,255,0.12)',
            borderWidth: 1,
            borderColor: lang === code ? C.teal : 'rgba(255,255,255,0.2)',
          }}
          onPress={() => setLang(code)}
        >
          <Text style={{
            fontSize: 11, fontWeight: '700',
            color: lang === code ? C.white : 'rgba(255,255,255,0.6)',
          }}>{label}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
};

/** Version claire — utilisée dans le header de l'app (fond beige) */
const LangSwitcherLight = () => {
  const { lang, setLang } = useLang();
  return (
    <View style={{ flexDirection: 'row', gap: 4 }}>
      {LANG_OPTIONS.map(({ code, label }) => (
        <TouchableOpacity
          key={code}
          style={{
            paddingHorizontal: 9, paddingVertical: 4, borderRadius: 7,
            backgroundColor: lang === code ? C.teal : C.sand,
            borderWidth: 1,
            borderColor: lang === code ? C.teal : C.border,
          }}
          onPress={() => setLang(code)}
        >
          <Text style={{
            fontSize: 11, fontWeight: '700',
            color: lang === code ? C.white : C.textMuted,
          }}>{label}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
};


// ┌──────────────────────────────────────────────────────────────────────────┐
// │ SECTION 5 — DONNÉES DE L'APPLICATION                                    │
// │                                                                         │
// │ Toutes les données sont stockées localement (pas de backend).           │
// │ Chaque entrée est trilingue : { fr, en, ar }.                           │
// │                                                                         │
// │ 5.1 — Articles éducatifs (11 articles, 11 catégories médicales)         │
// │ 5.2 — Humeurs et symptômes (mood tracking)                              │
// │ 5.3 — Recommandations personnalisées par humeur et par symptôme         │
// │ 5.4 — Statistiques communautaires (données simulées)                    │
// │ 5.5 — Ressources externes (YouTube, TikTok, forums, podcasts)           │
// └──────────────────────────────────────────────────────────────────────────┘

// ── 5.1 Articles éducatifs ──────────────────────────────────────────────────
interface Article {
  id: number;
  cat: string;
  title: Record<Lang, string>;
  resume: Record<Lang, string>;
  lien: string;
  source: string;
  temps: Record<Lang, string>;
}

const ARTICLES: Article[] = [
  { id: 1,  cat: 'COMPRENDRE',  title: { fr: "Le SOPK, c'est quoi exactement ?",               en: "What exactly is PCOS?",                        ar: "ما هو تكيس المبايض؟" },              resume: { fr: "Le syndrome des ovaires polykystiques est un déséquilibre hormonal qui touche 1 femme sur 10.",                       en: "Polycystic ovary syndrome is a hormonal imbalance affecting 1 in 10 women.",                       ar: "تكيس المبايض اضطراب هرموني يصيب واحدة من كل 10 نساء." },              lien: 'https://www.ameli.fr/assure/sante/themes/sopk',     source: 'Ameli.fr',        temps: { fr: '3 min', en: '3 min', ar: '٣ دق' } },
  { id: 2,  cat: 'NUTRITION',   title: { fr: "Alimentation & SOPK : par où commencer ?",        en: "Diet & PCOS: where to start?",                 ar: "التغذية والتكيس: من أين نبدأ؟" },     resume: { fr: "Réduire les aliments à index glycémique élevé aide à diminuer l'insuline en excès.",                                  en: "Reducing high GI foods helps lower excess insulin.",                                               ar: "تقليل الأطعمة ذات المؤشر الجلايسيمي المرتفع يساعد." },               lien: 'https://www.passeportsante.net',                    source: 'PasseportSanté',  temps: { fr: '5 min', en: '5 min', ar: '٥ دق' } },
  { id: 3,  cat: 'HORMONES',    title: { fr: "Insuline & SOPK : le lien caché",                 en: "Insulin & PCOS: the hidden link",               ar: "الأنسولين والتكيس: الرابط الخفي" },   resume: { fr: "70% des femmes SOPK ont une résistance à l'insuline qui stimule la production de testostérone.",                      en: "70% of PCOS women have insulin resistance stimulating testosterone.",                              ar: "70٪ من نساء التكيس لديهن مقاومة للأنسولين." },                        lien: 'https://www.vidal.fr',                              source: 'Vidal',           temps: { fr: '4 min', en: '4 min', ar: '٤ دق' } },
  { id: 4,  cat: 'FERTILITÉ',   title: { fr: "SOPK et grossesse : ce qu'il faut savoir",        en: "PCOS and pregnancy: what to know",              ar: "التكيس والحمل: ما يجب معرفته" },      resume: { fr: "Le SOPK est une cause fréquente d'infertilité mais pas une fatalité.",                                                en: "PCOS is a common cause of infertility but not a fatality.",                                       ar: "التكيس سبب شائع للعقم لكنه ليس نهاية." },                             lien: 'https://www.cngof.fr',                              source: 'CNGOF',           temps: { fr: '6 min', en: '6 min', ar: '٦ دق' } },
  { id: 5,  cat: 'MENTAL',      title: { fr: "SOPK et santé mentale : le côté invisible",       en: "PCOS and mental health: the invisible side",    ar: "التكيس والصحة النفسية" },             resume: { fr: "L'anxiété et la dépression sont 2 à 3 fois plus fréquentes avec le SOPK.",                                           en: "Anxiety and depression are 2-3 times more common with PCOS.",                                     ar: "القلق والاكتئاب أكثر شيوعاً مع التكيس." },                            lien: 'https://www.psychologies.com',                      source: 'Psychologies',    temps: { fr: '5 min', en: '5 min', ar: '٥ دق' } },
  { id: 6,  cat: 'SPORT',       title: { fr: "Bouger avec le SOPK",                             en: "Exercising with PCOS",                          ar: "الرياضة مع التكيس" },                 resume: { fr: "30 min de marche après un repas réduisent la glycémie de 20 à 30%.",                                                 en: "30 min walking after a meal reduces blood sugar by 20-30%.",                                      ar: "30 دقيقة مشي بعد الأكل تخفض السكر." },                                lien: 'https://www.santemagazine.fr',                      source: 'Santé Mag',       temps: { fr: '4 min', en: '4 min', ar: '٤ دق' } },
  { id: 7,  cat: 'DIAGNOSTIC',  title: { fr: "Les critères de Rotterdam simplement",             en: "Rotterdam criteria simply",                     ar: "معايير روتردام ببساطة" },              resume: { fr: "2 critères sur 3 suffisent : cycles irréguliers, androgènes, ou échographie.",                                        en: "2 out of 3 criteria: irregular cycles, androgens, or ultrasound.",                                ar: "معيارين من ثلاثة يكفي للتشخيص." },                                    lien: 'https://www.has-sante.fr',                          source: 'HAS',             temps: { fr: '5 min', en: '5 min', ar: '٥ دق' } },
  { id: 8,  cat: 'COMPLÉMENTS', title: { fr: "Inositol, oméga-3, magnésium",                    en: "Inositol, omega-3, magnesium",                  ar: "الإنوزيتول، أوميغا-3، المغنيسيوم" },  resume: { fr: "Certains compléments ont des bénéfices prouvés pour le SOPK.",                                                        en: "Some supplements have proven benefits for PCOS.",                                                 ar: "بعض المكملات أثبتت فائدة للتكيس." },                                   lien: 'https://pubmed.ncbi.nlm.nih.gov',                   source: 'PubMed',          temps: { fr: '6 min', en: '6 min', ar: '٦ دق' } },
  { id: 9,  cat: 'PEAU',        title: { fr: "Acné hormonale et chute de cheveux",               en: "Hormonal acne and hair loss",                   ar: "حب الشباب وتساقط الشعر" },            resume: { fr: "L'excès de testostérone provoque acné et chute de cheveux.",                                                          en: "Excess testosterone causes acne and hair loss.",                                                  ar: "زيادة التستوستيرون تسبب حب شباب وتساقط شعر." },                        lien: 'https://www.dermato-info.fr',                       source: 'SFD Dermato',     temps: { fr: '4 min', en: '4 min', ar: '٤ دق' } },
  { id: 10, cat: 'CYCLES',      title: { fr: "Cycles irréguliers : les comprendre",              en: "Irregular cycles: understanding them",           ar: "الدورات غير المنتظمة" },              resume: { fr: "Avec le SOPK, les cycles peuvent durer 35 à 90+ jours.",                                                             en: "With PCOS, cycles can last 35 to 90+ days.",                                                     ar: "مع التكيس قد تمتد الدورة حتى 90 يوماً." },                            lien: 'https://helloclue.com',                             source: 'Clue',            temps: { fr: '4 min', en: '4 min', ar: '٤ دق' } },
  { id: 11, cat: 'ALGÉRIE',     title: { fr: "Se soigner pour le SOPK en Algérie",               en: "PCOS treatment in Algeria",                     ar: "العلاج في الجزائر" },                 resume: { fr: "Gynécologues et endocrinologues prennent en charge le SOPK en Algérie.",                                              en: "Gynecologists and endocrinologists manage PCOS in Algeria.",                                      ar: "أطباء النساء والغدد يعالجون التكيس." },                                lien: 'https://www.sante.gov.dz',                          source: 'Min. Santé DZ',   temps: { fr: '3 min', en: '3 min', ar: '٣ دق' } },
];

// ── 5.2 Humeurs (6 états émotionnels) ───────────────────────────────────────
const HUMEURS = [
  { id: 'sereine',   label: { fr: 'Sereine',   en: 'Calm',      ar: 'هادئة'   }, emoji: '🌿', color: '#4E9A85', bg: '#D4EDE6' },
  { id: 'stable',    label: { fr: 'Stable',    en: 'Stable',    ar: 'مستقرة'  }, emoji: '☁️',  color: '#7A8FA6', bg: '#DDE8F0' },
  { id: 'anxieuse',  label: { fr: 'Anxieuse',  en: 'Anxious',   ar: 'قلقة'    }, emoji: '🌊', color: '#C9A96E', bg: '#F5ECD9' },
  { id: 'fatiguee',  label: { fr: 'Fatiguée',  en: 'Tired',     ar: 'متعبة'   }, emoji: '🍂', color: '#A0887E', bg: '#F0E8E5' },
  { id: 'irritable', label: { fr: 'Irritable', en: 'Irritable', ar: 'متوترة'  }, emoji: '🌋', color: '#C07A42', bg: '#F5E4D0' },
  { id: 'triste',    label: { fr: 'Triste',    en: 'Sad',       ar: 'حزينة'   }, emoji: '🌧️', color: '#6A7FA6', bg: '#DDE6F5' },
];

// ── 5.2b Symptômes physiques (8 symptômes courants du SOPK) ─────────────────
const SYMPTOMES = [
  { id: 'ballonnements', label: { fr: 'Ballonnements', en: 'Bloating',       ar: 'انتفاخ'      } },
  { id: 'acne',          label: { fr: 'Acné',          en: 'Acne',           ar: 'حب الشباب'   } },
  { id: 'fatigue',       label: { fr: 'Fatigue',       en: 'Fatigue',        ar: 'تعب'         } },
  { id: 'douleurs',      label: { fr: 'Douleurs',      en: 'Pain',           ar: 'آلام'        } },
  { id: 'stress',        label: { fr: 'Stress',        en: 'Stress',         ar: 'توتر'        } },
  { id: 'insomnie',      label: { fr: 'Insomnie',      en: 'Insomnia',       ar: 'أرق'         } },
  { id: 'cheveuxpeau',   label: { fr: 'Cheveux / Peau',en: 'Hair / Skin',    ar: 'شعر / بشرة' } },
  { id: 'cravings',      label: { fr: 'Envies sucrées',en: 'Sugar cravings', ar: 'شهوة السكر' } },
];

// ── 5.3 Recommandations — moteur de suggestions basé sur l'humeur/symptômes ─
const RECO_MOOD: Record<string, { texte: Record<Lang, string>; todos: Record<Lang, string[]> }> = {
  sereine:   { texte: { fr: "Bon équilibre aujourd'hui.",                            en: "Good balance today.",                      ar: "توازن جيد اليوم."                         }, todos: { fr: ["Journal de gratitude", "Manger coloré"],                    en: ["Gratitude journal", "Eat colorfully"],                 ar: ["دفتر امتنان", "طعام ملوّن"]                } },
  stable:    { texte: { fr: "Journée neutre, c'est normal.",                         en: "Neutral day, that's fine.",                ar: "يوم عادي، هذا طبيعي."                     }, todos: { fr: ["Marche 15 min", "Hydratation"],                             en: ["Walk 15 min", "Stay hydrated"],                        ar: ["مشي 15 دقيقة", "اشربي ماء"]                } },
  anxieuse:  { texte: { fr: "L'anxiété est fréquente avec le SOPK.",                 en: "Anxiety is common with PCOS.",             ar: "القلق شائع مع التكيس."                    }, todos: { fr: ["Cohérence cardiaque 5 min", "Infusion camomille"],          en: ["5 min breathing", "Chamomile tea"],                    ar: ["تنفس 5 دقائق", "شاي بابونج"]               } },
  fatiguee:  { texte: { fr: "Fatigue peut signaler résistance à l'insuline.",        en: "Fatigue may signal insulin resistance.",    ar: "التعب قد يشير لمقاومة الأنسولين."          }, todos: { fr: ["Sieste courte", "Repas protéiné"],                          en: ["Short nap", "Protein meal"],                           ar: ["قيلولة قصيرة", "وجبة بروتين"]              } },
  irritable: { texte: { fr: "L'irritabilité androgénique est réelle.",                en: "Androgen irritability is real.",            ar: "التوتر الهرموني حقيقي."                    }, todos: { fr: ["Marche 10 min", "Magnésium le soir"],                      en: ["Walk 10 min", "Magnesium evening"],                    ar: ["مشي 10 دقائق", "مغنيسيوم مساءً"]           } },
  triste:    { texte: { fr: "Tristesse persistante mérite attention.",                en: "Persistent sadness deserves attention.",    ar: "الحزن المستمر يستحق اهتماماً."             }, todos: { fr: ["Appelez une amie", "Lumière naturelle 10 min"],             en: ["Call a friend", "10 min natural light"],               ar: ["اتصلي بصديقة", "10 دقائق ضوء"]             } },
};

const RECO_SYMPTOMES: Record<string, { texte: Record<Lang, string>; todos: Record<Lang, string[]> }> = {
  ballonnements: { texte: { fr: "Inflammation de bas grade fréquente.",     en: "Low-grade inflammation common.",       ar: "التهاب بسيط شائع."             }, todos: { fr: ["Infusion menthe", "Éviter gluten/lactose"],         en: ["Peppermint tea", "Avoid gluten/dairy"],       ar: ["شاي نعناع", "تجنبي الجلوتين"]     } },
  acne:          { texte: { fr: "Acné hormonale, pas d'hygiène.",           en: "Hormonal acne, not hygiene.",          ar: "هرموني وليس نظافة."            }, todos: { fr: ["Nettoyant doux", "Zinc 15mg"],                     en: ["Gentle cleanser", "Zinc 15mg"],               ar: ["غسول لطيف", "زنك 15 مج"]          } },
  fatigue:       { texte: { fr: "Glycémie instable souvent en cause.",      en: "Unstable blood sugar often the cause.",ar: "عدم استقرار السكر غالباً."      }, todos: { fr: ["Petit-déjeuner protéiné", "Pas de sucre seul"],    en: ["Protein breakfast", "No sugar alone"],         ar: ["فطور بروتين", "لا سكر منفرداً"]   } },
  douleurs:      { texte: { fr: "Inflammation ou follicules en cause.",     en: "Inflammation or follicles involved.",  ar: "التهاب أو جريبات."              }, todos: { fr: ["Bouillotte", "Curcuma tisane"],                    en: ["Hot bottle", "Turmeric tea"],                 ar: ["كمادة دافئة", "شاي كركم"]         } },
  stress:        { texte: { fr: "Cortisol aggrave résistance insuline.",    en: "Cortisol worsens insulin resistance.", ar: "الكورتيزول يزيد مقاومة الأنسولين."}, todos: { fr: ["Respiration 5 min", "Coupure écrans"],             en: ["Breathing 5 min", "Screen break"],             ar: ["تنفس 5 دقائق", "لا شاشات"]       } },
  insomnie:      { texte: { fr: "Sommeil dérègle cortisol et insuline.",    en: "Sleep disrupts cortisol and insulin.", ar: "النوم يعطل الهرمونات."           }, todos: { fr: ["Même heure lever", "Magnésium soir"],              en: ["Same wake time", "Magnesium evening"],         ar: ["نفس وقت الاستيقاظ", "مغنيسيوم"]  } },
  cheveuxpeau:   { texte: { fr: "Androgènes élevés en cause.",              en: "High androgens involved.",             ar: "أندروجينات مرتفعة."             }, todos: { fr: ["Bilan testostérone", "Shampooing sans sulfates"],   en: ["Testosterone panel", "Sulfate-free shampoo"],  ar: ["تحليل تستوستيرون", "شامبو لطيف"] } },
  cravings:      { texte: { fr: "Glycémie instable, pas volonté.",          en: "Blood sugar, not willpower.",          ar: "سكر غير مستقر."                 }, todos: { fr: ["Protéines chaque repas", "Fruit + noix"],          en: ["Protein every meal", "Fruit + nuts"],          ar: ["بروتين كل وجبة", "فاكهة + مكسرات"]} },
};

// ── 5.4 Statistiques communautaires (données simulées pour le prototype) ────
const STATS = {
  top_articles: [
    { titre: { fr: "Le SOPK, c'est quoi ?", en: "What is PCOS?",    ar: "ما هو التكيس؟"       }, lectures: 412 },
    { titre: { fr: "Insuline & SOPK",        en: "Insulin & PCOS",   ar: "الأنسولين والتكيس"   }, lectures: 387 },
    { titre: { fr: "Acné hormonale",          en: "Hormonal acne",    ar: "حب الشباب"           }, lectures: 341 },
    { titre: { fr: "Fertilité",               en: "Fertility",        ar: "الخصوبة"             }, lectures: 298 },
    { titre: { fr: "Compléments",             en: "Supplements",      ar: "المكملات"            }, lectures: 267 },
  ],
  top_symptomes: [
    { label: { fr: 'Fatigue',       en: 'Fatigue',    ar: 'تعب'       }, pct: 78 },
    { label: { fr: 'Stress',        en: 'Stress',     ar: 'توتر'      }, pct: 71 },
    { label: { fr: 'Ballonnements', en: 'Bloating',   ar: 'انتفاخ'    }, pct: 64 },
    { label: { fr: 'Acné',          en: 'Acne',       ar: 'حب الشباب' }, pct: 59 },
    { label: { fr: 'Insomnie',      en: 'Insomnia',   ar: 'أرق'       }, pct: 48 },
  ],
  top_moods: [
    { label: { fr: 'Fatiguée', en: 'Tired',     ar: 'متعبة'  }, emoji: '🍂', pct: 35 },
    { label: { fr: 'Anxieuse', en: 'Anxious',   ar: 'قلقة'   }, emoji: '🌊', pct: 28 },
    { label: { fr: 'Stable',   en: 'Stable',    ar: 'مستقرة' }, emoji: '☁️',  pct: 19 },
    { label: { fr: 'Irritable',en: 'Irritable', ar: 'متوترة' }, emoji: '🌋', pct: 11 },
    { label: { fr: 'Sereine',  en: 'Calm',      ar: 'هادئة'  }, emoji: '🌿', pct: 7  },
  ],
};

// ── 5.5 Ressources communautaires (liens vers contenus externes) ────────────
const RESSOURCES = [
  { id: 1, titre: "SOPK expliqué par une gynécologue", auteur: 'Dr Nadia Benhammou', plateforme: 'YouTube',   lien: 'https://www.youtube.com/results?search_query=sopk+gynécologue',                         description: { fr: "Explication claire du SOPK.", en: "Clear PCOS explanation.", ar: "شرح واضح للتكيس." } },
  { id: 2, titre: "Mon quotidien avec le SOPK",        auteur: '@sopk.sisterhood',    plateforme: 'TikTok',    lien: 'https://www.tiktok.com/search?q=sopk',                                                  description: { fr: "Routines et victoires.",      en: "Daily routines.",         ar: "روتين يومي."         } },
  { id: 3, titre: "Forum SOPK francophone",             auteur: 'Communauté',          plateforme: 'Forum',     lien: 'https://forum.doctissimo.fr/sante/gynecologie/sopk-liste_sujet-1.htm',                   description: { fr: "Entraide entre femmes.",       en: "Women helping each other.",ar: "نساء يتعاونن."       } },
  { id: 4, titre: "Podcast Médecine & Hormones",        auteur: 'Dr Sophie Laurent',   plateforme: 'Podcast',   lien: 'https://www.youtube.com/results?search_query=sopk+podcast',                              description: { fr: "Podcast dédié aux femmes.",    en: "Podcast for women.",      ar: "بودكاست للنساء."      } },
  { id: 5, titre: "@pcos.naturellement",                 auteur: 'Diététicienne SOPK',  plateforme: 'Instagram', lien: 'https://www.instagram.com/explore/tags/sopk/',                                           description: { fr: "Conseils nutritionnels.",      en: "Nutrition tips.",         ar: "نصائح تغذية."        } },
];

const PLATEFORME_COLORS: Record<string, { bg: string; color: string }> = {
  YouTube:   { bg: '#FEE2E2', color: '#DC2626' },
  TikTok:    { bg: C.tealMuted, color: C.teal },
  Forum:     { bg: '#F5ECD9', color: '#C9A96E' },
  Podcast:   { bg: '#F5E4D0', color: '#C07A42' },
  Instagram: { bg: '#FCE7F3', color: '#9D174D' },
};


// ┌──────────────────────────────────────────────────────────────────────────┐
// │ SECTION 6 — FAQ (Questions / Réponses)                                   │
// │                                                                         │
// │ 18 questions fréquentes réparties en 6 catégories.                       │
// │ Chaque entrée contient :                                                 │
// │   - q : la question (trilingue)                                          │
// │   - a : la réponse (trilingue)                                           │
// │   - darija : réponse en dialecte algérien (différenciateur culturel)     │
// │   - tips : conseils pratiques (trilingue)                                │
// │                                                                         │
// │ Interface accordion : l'utilisatrice ne saisit rien, elle clique.       │
// └──────────────────────────────────────────────────────────────────────────┘
interface FaqItem {
  id: number;
  cat: string;                    // Catégorie (gen, body, nut, mental, fert, pra)
  q: Record<Lang, string>;        // Question trilingue
  a: Record<Lang, string>;        // Réponse trilingue
  darija: string;                  // Réponse en darija algérien
  tips: Record<Lang, string[]>;   // Conseils pratiques trilingues
}

const FAQ: FaqItem[] = [
  // ── Catégorie : Général (3 questions) ─────────────────────────────────
  { id: 0, cat: 'gen', q: { fr: "C'est quoi exactement le SOPK ?", en: "What exactly is PCOS?", ar: "واش هو تكيس المبايض بالضبط؟" }, a: { fr: "Le SOPK est un déséquilibre hormonal touchant 1 femme sur 10. Ce n'est pas grave mais un trouble endocrinien affectant cycles, peau, poids et fertilité. Il se gère très bien avec un bon suivi.", en: "PCOS is a hormonal imbalance affecting 1 in 10 women. Not a serious disease but an endocrine disorder. Very manageable with good care.", ar: "تكيس المبايض اضطراب هرموني يصيب واحدة من 10 نساء. ماشي مرض خطير لكنه يأثر على الدورة والبشرة والوزن." }, darija: 'تكيس المبايض هو اضطراب هرموني يأثر على الدورة، البشرة والوزن. ماشي مرض خطير بصح لازم متابعة. يقدر يتحسن بزاف.', tips: { fr: ['Consultez un gynécologue ou endocrinologue', 'Bilan hormonal complet en première étape', 'Le SOPK se gère très bien avec un bon suivi'], en: ['See a gynecologist or endocrinologist', 'Full hormonal panel as first step', 'Very manageable with good care'], ar: ['راجعي طبيب النساء أو الغدد', 'تحاليل هرمونية كاملة أول خطوة', 'التكيس يتحسن مع المتابعة'] } },
  { id: 1, cat: 'gen', q: { fr: "Comment on diagnostique le SOPK ?", en: "How is PCOS diagnosed?", ar: "كيفاش يتشخص التكيس؟" }, a: { fr: "Le diagnostic suit les critères de Rotterdam : au moins 2 sur 3 — cycles irréguliers, signes d'hyperandrogénie, ou ovaires polykystiques à l'échographie.", en: "Diagnosis follows Rotterdam criteria: at least 2 of 3 — irregular cycles, androgen signs, or polycystic ovaries on ultrasound.", ar: "التشخيص يتبع معايير روتردام: معيارين من ثلاثة." }, darija: 'باش يعرفوا عندك SOPK لازم على الأقل 2 من 3 معايير : دورة مش منتظمة، حبوب أو شعر زايد، أو إيكو يبين تكيسات.', tips: { fr: ['Bilan : FSH, LH, testostérone, AMH', 'Glycémie à jeun + insuline', 'Échographie pelvienne', 'TSH pour exclure la thyroïde'], en: ['Panel: FSH, LH, testosterone, AMH', 'Fasting glucose + insulin', 'Pelvic ultrasound', 'TSH to rule out thyroid'], ar: ['تحاليل: FSH, LH, تستوستيرون, AMH', 'سكر وأنسولين صايمة', 'إيكو للمبايض', 'تحاليل الغدة الدرقية'] } },
  { id: 2, cat: 'gen', q: { fr: "Le SOPK, ça se guérit ?", en: "Can PCOS be cured?", ar: "واش التكيس يبرا نهائياً؟" }, a: { fr: "Le SOPK est chronique mais ses symptômes se contrôlent très bien avec une bonne hygiène de vie et un suivi médical.", en: "PCOS is chronic but symptoms are very controllable with good lifestyle and medical care.", ar: "التكيس مزمن لكن الأعراض تتحسن بزاف مع نمط حياة صحي ومتابعة." }, darija: 'التكيس ما يبراش نهائياً بصح الأعراض تتحسن بزاف مع الماكلة الصحية والمشي والمتابعة.', tips: { fr: ['Le mode de vie est le pilier du traitement', 'Les symptômes évoluent avec l\'âge', 'Suivi régulier pour adapter le traitement'], en: ['Lifestyle is the treatment pillar', 'Symptoms evolve with age', 'Regular follow-up to adjust'], ar: ['نمط الحياة أساس العلاج', 'الأعراض تتغير مع العمر', 'متابعة منتظمة'] } },

  // ── Catégorie : Corps & Symptômes (4 questions) ───────────────────────
  { id: 3, cat: 'body', q: { fr: "Pourquoi j'ai de l'acné à l'âge adulte ?", en: "Why do I have acne as an adult?", ar: "علاش عندي حبوب وأنا كبيرة؟" }, a: { fr: "L'acné du SOPK vient de l'excès de testostérone. Elle apparaît sur le menton, la mâchoire et le cou — signature hormonale. Pas un problème d'hygiène.", en: "PCOS acne comes from excess testosterone. Appears on chin, jaw and neck. Not a hygiene problem.", ar: "حب الشباب الهرموني سببه زيادة التستوستيرون. يظهر في الذقن. ماشي مشكل نظافة." }, darija: 'الحبوب لي تطلع في الذقن والرقبة غالباً سببها هرمونات ذكورية زايدة. ماشي نقص نظافة.', tips: { fr: ['Nettoyant doux sans savon', 'Zinc 15-30mg', 'Réduisez les produits laitiers', 'Consultez un dermatologue'], en: ['Gentle soap-free cleanser', 'Zinc 15-30mg', 'Reduce dairy', 'See a dermatologist'], ar: ['غسول لطيف بلا صابون', 'زنك 15-30 مج', 'قللي الحليب', 'روحي لطبيب الجلد'] } },
  { id: 4, cat: 'body', q: { fr: "Mes cheveux tombent beaucoup, c'est le SOPK ?", en: "Is my hair loss linked to PCOS?", ar: "شعري يطيح بزاف، من التكيس؟" }, a: { fr: "Oui, causé par la DHT (dérivé de testostérone). Éclaircissement au sommet du crâne. Solutions existent mais patience nécessaire.", en: "Yes, caused by DHT. Thinning at crown. Solutions exist but require patience.", ar: "نعم، سببه DHT. يظهر كخفة في أعلى الرأس. فيه حلول بصح تحتاج صبر." }, darija: 'الشعر يطيح بسبب الهرمونات الذكورية الزايدة. فيه حلول بصح لازم صبر.', tips: { fr: ['Bilan testostérone totale + libre', 'Zinc + biotine', 'Shampooing sans sulfates'], en: ['Total + free testosterone panel', 'Zinc + biotin', 'Sulfate-free shampoo'], ar: ['تحليل تستوستيرون', 'زنك + بيوتين', 'شامبو لطيف'] } },
  { id: 5, cat: 'body', q: { fr: "La pilosité excessive, c'est normal ?", en: "Is excess hair growth normal?", ar: "الشعر الزائد عادي مع التكيس؟" }, a: { fr: "Oui, l'hirsutisme touche 70% des femmes SOPK. C'est hormonal, pas un défaut.", en: "Yes, hirsutism affects 70%. It's hormonal, not a flaw.", ar: "نعم، يصيب 70٪. هرموني وليس عيباً." }, darija: 'الشعر الزائد سببه الهرمونات ماشي عيب. بزاف نساء عندهم نفس المشكل.', tips: { fr: ["L'épilation laser peut être efficace", "Traitements anti-androgènes (avis médical)", "Ce n'est pas un défaut"], en: ['Laser can help', 'Anti-androgen treatments exist', "It's not a flaw"], ar: ['الليزر فعال', 'علاجات مضادة للأندروجين', 'ماشي عيب'] } },
  { id: 6, cat: 'body', q: { fr: "Je suis toujours fatiguée, c'est le SOPK ?", en: "Always tired, is it PCOS?", ar: "ديما عيانة، من التكيس؟" }, a: { fr: "Très probablement. Le SOPK perturbe le sommeil via le cortisol et la glycémie instable.", en: "Very likely. PCOS disrupts sleep through cortisol and unstable blood sugar.", ar: "على الأرجح. التكيس يعطل النوم عبر الكورتيزول." }, darija: 'التعب المزمن مع SOPK عادي لأن الهرمونات يخلوك ما ترتاحيش مليح.', tips: { fr: ['Même heure coucher/lever', 'Pas d\'écran 1h avant', 'Magnésium 300-400mg le soir'], en: ['Same bed/wake time', 'No screens 1h before', 'Magnesium 300-400mg'], ar: ['نفس مواعيد النوم', 'بلا شاشات ساعة قبل', 'مغنيسيوم مساءً'] } },

  // ── Catégorie : Nutrition (4 questions) ────────────────────────────────
  { id: 7,  cat: 'nut', q: { fr: "Quel est le lien entre insuline et SOPK ?", en: "What's the insulin-PCOS link?", ar: "واش العلاقة بين الأنسولين والتكيس؟" }, a: { fr: "70% des femmes SOPK ont une résistance à l'insuline. Trop d'insuline → plus de testostérone. Cercle vicieux brisable.", en: "70% have insulin resistance. Too much insulin → more testosterone. Breakable cycle.", ar: "70٪ لديهن مقاومة للأنسولين تدفع لإنتاج المزيد من التستوستيرون." }, darija: 'الجسم يفرز بزاف الأنسولين وهذا يخلي المبايض تنتج هرمونات ذكورية زايدة.', tips: { fr: ['Glucides complexes (légumineuses, avoine)', 'Marche 10-15 min après chaque repas', 'Myo-inositol (avis médical)'], en: ['Complex carbs', 'Walk after meals', 'Myo-inositol (ask doctor)'], ar: ['كربوهيدرات معقدة', 'مشي بعد الأكل', 'إنوزيتول'] } },
  { id: 8,  cat: 'nut', q: { fr: "Quelle alimentation adopter ?", en: "What diet should I follow?", ar: "واش الماكلة المناسبة؟" }, a: { fr: "Pas de régime miracle : réduire l'index glycémique, augmenter protéines et bons gras. Petits changements > régime strict.", en: "No miracle diet: reduce GI, increase proteins. Small changes > strict diet.", ar: "لا حمية سحرية: قللي المؤشر الجلايسيمي، زيدي البروتين." }, darija: 'ماشي ريجيم قاسح، غير بدّلي شوية : قللي الخبز الأبيض، زيدي البروتين والخضرة.', tips: { fr: ['Petit-déjeuner protéiné', 'Pain complet plutôt que blanc', 'Légumineuses à chaque repas'], en: ['Protein breakfast', 'Whole bread', 'Legumes every meal'], ar: ['فطور بروتين', 'خبز كامل', 'بقوليات كل وجبة'] } },
  { id: 9,  cat: 'nut', q: { fr: "Pourquoi je grossis facilement ?", en: "Why do I gain weight easily?", ar: "علاش نزيد في الوزن بسهولة؟" }, a: { fr: "C'est la résistance à l'insuline, pas un manque de volonté. Les régimes restrictifs aggravent.", en: "It's insulin resistance, not willpower. Restrictive diets worsen it.", ar: "مقاومة الأنسولين وليس ضعف إرادة." }, darija: 'الزيادة في الوزن سببها الأنسولين ماشي لأنك تاكلي بزاف. الحل تنظيم الأكل والمشي.', tips: { fr: ['PAS de régimes restrictifs', 'Marche régulière > cardio intense', 'Le sommeil compte autant'], en: ['NO restrictive diets', 'Walking > intense cardio', 'Sleep matters too'], ar: ['لا حميات قاسية', 'المشي أفضل', 'النوم مهم'] } },
  { id: 10, cat: 'nut', q: { fr: "Quels compléments alimentaires prendre ?", en: "What supplements help?", ar: "واش المكملات لي تنفع؟" }, a: { fr: "Certains ont des bénéfices prouvés. Ils complètent mais ne remplacent pas un traitement médical.", en: "Some have proven benefits. They complement, not replace treatment.", ar: "بعض المكملات مفيدة. تكمل العلاج لكن لا تعوضه." }, darija: 'المكملات تساعد بصح ماتبدليش الدواء. استشيري الطبيب.', tips: { fr: ['Myo-inositol : ovulation + insuline', 'Magnésium : sommeil + stress', 'Zinc : acné + cheveux', 'Oméga-3 : anti-inflammatoire', 'Vitamine D : souvent en carence'], en: ['Myo-inositol: ovulation + insulin', 'Magnesium: sleep + stress', 'Zinc: acne + hair', 'Omega-3: anti-inflammatory', 'Vitamin D: often deficient'], ar: ['إنوزيتول', 'مغنيسيوم', 'زنك', 'أوميغا-3', 'فيتامين د'] } },

  // ── Catégorie : Mental (2 questions) ──────────────────────────────────
  { id: 11, cat: 'mental', q: { fr: "Le SOPK cause-t-il anxiété et dépression ?", en: "Does PCOS cause anxiety/depression?", ar: "واش التكيس يسبب القلق والاكتئاب؟" }, a: { fr: "Oui. Anxiété et dépression sont 2-3 fois plus fréquentes. C'est lié aux hormones. Votre souffrance est réelle.", en: "Yes. 2-3x more common. Linked to hormones. Your suffering is real.", ar: "نعم. أكثر بمرتين. مرتبط بالهرمونات. معاناتك حقيقية." }, darija: 'لو حاسة بالحزن والقلق بزاف، هذا عادي مع التكيس. ما تحشميش تطلبي المساعدة.', tips: { fr: ['Un psychologue peut beaucoup aider', 'Activité physique douce', 'Parlez à votre entourage'], en: ['A psychologist can help', 'Gentle exercise', 'Talk to people around you'], ar: ['طبيب نفسي يساعد بزاف', 'رياضة خفيفة', 'هدري مع المقربين'] } },
  { id: 12, cat: 'mental', q: { fr: "Comment gérer le stress avec le SOPK ?", en: "How to manage stress with PCOS?", ar: "كيفاش ندير مع التوتر؟" }, a: { fr: "Le stress augmente le cortisol qui aggrave tout. Gérer le stress = soigner le SOPK. C'est thérapeutique.", en: "Stress raises cortisol worsening everything. Managing stress = treating PCOS.", ar: "التوتر يرفع الكورتيزول. إدارة التوتر = علاج التكيس." }, darija: 'التوتر يزيد الكورتيزول لي يخلي الأعراض تزيد. لازم تهدّي على روحك.', tips: { fr: ['Cohérence cardiaque 5 min/jour', 'Réduisez la caféine', 'Magnésium bisglycinate le soir'], en: ['5 min breathing daily', 'Reduce caffeine', 'Magnesium evening'], ar: ['تنفس 5 دقائق يومياً', 'قللي الكافيين', 'مغنيسيوم مساءً'] } },

  // ── Catégorie : Fertilité (2 questions) ───────────────────────────────
  { id: 13, cat: 'fert', q: { fr: "Le SOPK empêche-t-il de tomber enceinte ?", en: "Does PCOS prevent pregnancy?", ar: "واش التكيس يمنع الحمل؟" }, a: { fr: "Cause N°1 d'infertilité ovulatoire MAIS la majorité des femmes arrivent à tomber enceintes. Ne perdez pas espoir.", en: "#1 cause of ovulatory infertility BUT most women conceive. Don't lose hope.", ar: "السبب الأول للعقم الإباضي لكن أغلب النساء يحملن." }, darija: 'تكيس المبايض يأخر الحمل بصح ماشي مستحيل. بزاف نساء حملوا طبيعي. ماتيأسيش.', tips: { fr: ['Mode de vie sain augmente vos chances', 'Parlez à votre gynécologue', 'Chaque parcours est différent'], en: ['Healthy lifestyle increases chances', 'Talk to your gynecologist', 'Every journey is different'], ar: ['نمط حياة صحي يزيد الفرص', 'تحدثي مع طبيبتك', 'كل مسيرة مختلفة'] } },
  { id: 14, cat: 'fert', q: { fr: "Mes règles sont très irrégulières, c'est grave ?", en: "Very irregular periods, is it serious?", ar: "دورتي مش منتظمة بزاف، خطير؟" }, a: { fr: "Les cycles SOPK peuvent durer 35 à 90+ jours. Pas dangereux mais suivi important.", en: "PCOS cycles can last 35 to 90+ days. Not dangerous but follow-up matters.", ar: "دورات التكيس 35 إلى 90+ يوماً. ليس خطيراً لكن المتابعة مهمة." }, darija: 'الدورة تتأخر لأن البويضة ما تنضجش كل شهر. هذا عادي بصح لازم متابعة.', tips: { fr: ['Notez vos cycles (app Clue ou Flo)', 'Cycle > 90 jours = avis médical'], en: ['Track cycles (Clue/Flo)', 'Cycle > 90 days = see doctor'], ar: ['سجلي دورتك في تطبيق', 'أكثر من 90 يوم = طبيب'] } },

  // ── Catégorie : Pratique & Algérie (3 questions) ─────────────────────
  { id: 15, cat: 'pra', q: { fr: "Quel sport faire avec le SOPK ?", en: "What exercise for PCOS?", ar: "واش الرياضة المناسبة؟" }, a: { fr: "Le sport est l'un des meilleurs traitements naturels. Pas besoin de salle — marcher suffit.", en: "Exercise is one of the best natural treatments. No gym needed — walking is enough.", ar: "الرياضة من أفضل العلاجات. لا تحتاجين جيم." }, darija: 'الرياضة مهمة بزاف. حتى المشي 15 دقيقة بعد الماكلة يفرق.', tips: { fr: ['Marche 10-15 min après chaque repas', 'Musculation légère 2-3x/semaine', 'Yoga pour le stress'], en: ['Walk 10-15 min after meals', 'Light weights 2-3x/week', 'Yoga for stress'], ar: ['مشي بعد كل وجبة', 'تمارين خفيفة', 'يوغا'] } },
  { id: 16, cat: 'pra', q: { fr: "Comment se faire suivre en Algérie ?", en: "How to get care in Algeria?", ar: "كيفاش نتعالج في الجزائر؟" }, a: { fr: "Gynécologues et endocrinologues prennent en charge le SOPK. Bilans disponibles en labo.", en: "Gynecologists and endocrinologists manage PCOS. Tests available in labs.", ar: "أطباء النساء والغدد يعالجون التكيس. التحاليل متوفرة." }, darija: 'في الجزائر تقدري تديري التحاليل في أي مخبر. روحي لطبيب/ة أمراض النساء.', tips: { fr: ['CHU et cliniques grandes villes', 'Bilans en labo privé', 'Demandez un endocrinologue'], en: ['University hospitals', 'Tests in private labs', 'Ask for endocrinologist'], ar: ['المستشفيات الكبرى', 'تحاليل في المخابر', 'اطلبي طبيب غدد'] } },
  { id: 17, cat: 'pra', q: { fr: "Comment gérer le SOPK pendant le Ramadan ?", en: "PCOS during Ramadan?", ar: "التكيس في رمضان؟" }, a: { fr: "Le jeûne peut être positif mais attention aux pics de glycémie au ftour.", en: "Fasting can be positive but watch blood sugar spikes at iftar.", ar: "الصيام قد يكون مفيداً لكن احذري ارتفاع السكر." }, darija: 'الصيام ممكن يكون مفيد بصح لازم تفطري صح : تمر وماء، بعدها بروتين وخضرة.', tips: { fr: ['Ftour : eau + dattes + soupe', 'Évitez fritures et sucreries', 'Suhoor : protéines + fibres'], en: ['Iftar: water + dates + soup', 'Avoid fried/sweet', 'Suhoor: protein + fiber'], ar: ['إفطار: ماء + تمر + شوربة', 'تجنبي المقلي', 'سحور: بروتين + ألياف'] } },
];

/** Catégories de la FAQ — chaque catégorie référence des IDs de questions */
const FAQ_CATS = (t: (k: string) => string) => [
  { id: 'gen',    label: t('cat_gen'),    icon: '🩺', ids: [0, 1, 2]       },
  { id: 'body',   label: t('cat_body'),   icon: '🌿', ids: [3, 4, 5, 6]    },
  { id: 'nut',    label: t('cat_nut'),    icon: '🥗', ids: [7, 8, 9, 10]   },
  { id: 'mental', label: t('cat_mental'), icon: '🌊', ids: [11, 12]        },
  { id: 'fert',   label: t('cat_fert'),   icon: '🌸', ids: [13, 14]        },
  { id: 'pra',    label: t('cat_pra'),    icon: '📍', ids: [15, 16, 17]    },
];


// ┌──────────────────────────────────────────────────────────────────────────┐
// │ SECTION 7 — COMPOSANTS PARTAGÉS                                          │
// │ Éléments réutilisés dans plusieurs écrans.                               │
// └──────────────────────────────────────────────────────────────────────────┘
const TealLine = () => <View style={s.tealLine} />;

interface HP { onGoHome: () => void; }

/** Header commun à tous les onglets : logo NissaIA + sélecteur langue + bouton retour */
const HeaderNissa = ({ onGoHome }: HP) => {
  const { lang } = useLang();
  return (
    <View style={[s.hdr, isRTL(lang) && { flexDirection: 'row-reverse' }]}>
      <Text style={s.hdrTitle}>
        <Text style={{ color: C.dark }}>Nissa</Text>
        <Text style={{ color: C.teal }}>IA</Text>
      </Text>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <LangSwitcherLight />
        <TouchableOpacity style={s.hdrBtn} onPress={onGoHome}>
          <Text style={s.hdrBtnTxt}>←</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};


// ┌──────────────────────────────────────────────────────────────────────────┐
// │ SECTION 8 — ÉCRAN D'ACCUEIL (Welcome)                                    │
// │                                                                         │
// │ Premier écran affiché au lancement. Contient :                           │
// │ - Orbes flottants animés (effet premium)                                 │
// │ - Logo NissaIA avec animation lettre par lettre                          │
// │ - Tagline et sous-titre (traduits)                                       │
// │ - Bouton COMMENCER (teal, #4E9A85)                                       │
// │ - Sélecteur de langue en haut à droite                                   │
// └──────────────────────────────────────────────────────────────────────────┘
const FloatingOrb = ({ size, top, left, color, delay }: { size: number; top: number; left: number; color: string; delay: number }) => {
  const floatY = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(opacity, { toValue: 1, duration: 1200, delay, useNativeDriver: true }).start();
    Animated.loop(Animated.sequence([
      Animated.timing(floatY, { toValue: -14, duration: 3200 + delay * 0.3, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      Animated.timing(floatY, { toValue: 0,   duration: 3200 + delay * 0.3, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
    ])).start();
  }, []);
  return <Animated.View style={{ position: 'absolute', top, left, width: size, height: size, borderRadius: size / 2, backgroundColor: color, opacity: Animated.multiply(opacity, new Animated.Value(0.18)), transform: [{ translateY: floatY }] }} />;
};

const DividerLine = () => (
  <View style={wS.divider}>
    <View style={wS.dividerLine} />
    <View style={wS.dividerDot} />
    <View style={wS.dividerLine} />
  </View>
);

const Welcome = ({ onStart }: { onStart: () => void }) => {
  const t = useT();
  const { lang } = useLang();
  const letters = ['N', 'i', 's', 's', 'a', 'I', 'A'];
  const isTeal = [false, false, false, false, false, true, true];
  const letterAnims = useRef(letters.map(() => new Animated.Value(0))).current;
  const tagAnim = useRef(new Animated.Value(0)).current;
  const subAnim = useRef(new Animated.Value(0)).current;
  const btnAnim = useRef(new Animated.Value(0)).current;
  const btnScale = useRef(new Animated.Value(1)).current;
  const shimmerX = useRef(new Animated.Value(-width)).current;

  useEffect(() => {
    // Animation séquentielle : lettres → tagline → sous-titre → bouton
    const letterSeq = letterAnims.map((anim, i) =>
      Animated.timing(anim, { toValue: 1, duration: 420, delay: i * 80, easing: Easing.out(Easing.back(1.6)), useNativeDriver: true })
    );
    Animated.sequence([
      Animated.stagger(80, letterSeq),
      Animated.stagger(160, [
        Animated.timing(tagAnim, { toValue: 1, duration: 700, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
        Animated.timing(subAnim, { toValue: 1, duration: 700, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
        Animated.timing(btnAnim, { toValue: 1, duration: 600, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      ]),
    ]).start();
    // Effet shimmer en boucle sur le logo
    Animated.loop(Animated.sequence([
      Animated.delay(2000),
      Animated.timing(shimmerX, { toValue: width * 2, duration: 900, easing: Easing.linear, useNativeDriver: true }),
      Animated.timing(shimmerX, { toValue: -width, duration: 0, useNativeDriver: true }),
    ])).start();
  }, []);

  const pressIn = () => Animated.spring(btnScale, { toValue: 0.95, useNativeDriver: true }).start();
  const pressOut = () => Animated.spring(btnScale, { toValue: 1, useNativeDriver: true, friction: 3 }).start();
  const fromBottom = (anim: Animated.Value) => ({
    opacity: anim,
    transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [32, 0] }) }],
  });

  return (
    <View style={wS.wrap}>
      <StatusBar barStyle="light-content" />
      <View style={wS.bgBase} />
      {/* Orbes flottants — effet visuel premium */}
      <FloatingOrb size={340} top={-100}          left={-120}          color="#C0527A" delay={0} />
      <FloatingOrb size={280} top={height * 0.3}  left={width * 0.45}  color="#4E9A85" delay={300} />
      <FloatingOrb size={220} top={height * 0.62} left={-80}           color="#8A2D52" delay={600} />
      <FloatingOrb size={150} top={height * 0.12} left={width * 0.68}  color="#E8A0BF" delay={200} />
      <View style={wS.dotGrid} pointerEvents="none">
        {Array.from({ length: 48 }).map((_, i) => <View key={i} style={wS.dot} />)}
      </View>
      {/* Sélecteur de langue */}
      <View style={wS.langBar}><LangSwitcher /></View>
      {/* Contenu principal */}
      <View style={[wS.content, isRTL(lang) && { alignItems: 'flex-end' }]}>
        <View style={wS.logoRow}>
          <Animated.View style={[wS.logoShimmer, { transform: [{ translateX: shimmerX }] }]} pointerEvents="none" />
          {letters.map((letter, i) => (
            <Animated.Text key={i} style={[
              isTeal[i] ? wS.logoIA : wS.logoNissa,
              { opacity: letterAnims[i], transform: [
                { translateY: letterAnims[i].interpolate({ inputRange: [0, 1], outputRange: [40, 0] }) },
                { scale: letterAnims[i].interpolate({ inputRange: [0, 0.6, 1], outputRange: [0.5, 1.12, 1] }) },
              ]},
            ]}>{letter}</Animated.Text>
          ))}
        </View>
        <Animated.Text style={[wS.tagline, fromBottom(tagAnim), isRTL(lang) && { textAlign: 'right' }]}>
          {t('tagline')}
        </Animated.Text>
        <DividerLine />
        <Animated.Text style={[wS.sub, fromBottom(subAnim), isRTL(lang) && { textAlign: 'right' }]}>
          {t('sub')}
        </Animated.Text>
      </View>
      {/* Bouton COMMENCER */}
      <Animated.View style={[wS.btnWrap, fromBottom(btnAnim)]}>
        <TouchableOpacity activeOpacity={1} onPressIn={pressIn} onPressOut={pressOut} onPress={onStart}>
          <Animated.View style={[wS.btn, { transform: [{ scale: btnScale }] }]}>
            <View style={wS.btnGlow} />
            <Text style={wS.btnTxt}>{t('start')}</Text>
            <View style={wS.btnArrow}><Text style={wS.btnArrowTxt}>→</Text></View>
          </Animated.View>
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
};


// ┌──────────────────────────────────────────────────────────────────────────┐
// │ SECTION 9 — ONGLET ARTICLES                                              │
// │ Liste de 11 articles éducatifs filtrables par catégorie.                 │
// │ Vue détaillée avec lien vers la source originale.                        │
// └──────────────────────────────────────────────────────────────────────────┘
const ArticlesTab = ({ onGoHome }: HP) => {
  const t = useT(); const { lang } = useLang();
  const [sel, setSel] = useState<Article | null>(null);
  const [fil, setFil] = useState('TOUS');
  const cats = [t('filter_all'), 'COMPRENDRE', 'NUTRITION', 'MENTAL', 'HORMONES', 'FERTILITÉ'];
  const filtered = fil === t('filter_all') ? ARTICLES : ARTICLES.filter(a => a.cat === fil);

  // Vue détaillée d'un article
  if (sel) return (
    <View style={{ flex: 1 }}><HeaderNissa onGoHome={onGoHome} /><ScrollView style={s.tab} showsVerticalScrollIndicator={false}><TouchableOpacity onPress={() => setSel(null)} style={s.backRow}><Text style={s.backTxt}>{t('back')}</Text></TouchableOpacity><View style={[s.catPill, { backgroundColor: C.tealMuted, alignSelf: 'flex-start', marginBottom: 14 }]}><Text style={[s.catPillTxt, { color: C.teal }]}>{sel.cat}</Text></View><Text style={[s.detailTitle, isRTL(lang) && { textAlign: 'right' }]}>{sel.title[lang]}</Text><Text style={s.detailMeta}>{sel.temps[lang]} {t('min_read')}{sel.source}</Text><TealLine /><Text style={[s.detailBody, isRTL(lang) && { textAlign: 'right' }]}>{sel.resume[lang]}</Text><TouchableOpacity style={s.lienBtn} onPress={() => Linking.openURL(sel.lien)}><Text style={s.lienBtnTxt}>{t('read_source')}{sel.source}</Text></TouchableOpacity></ScrollView></View>
  );

  // Liste des articles
  return (
    <View style={{ flex: 1 }}><HeaderNissa onGoHome={onGoHome} /><ScrollView style={s.tab} showsVerticalScrollIndicator={false}><View style={s.tabHdr}><View style={s.tabTitleRow}><View style={s.tabAcc} /><Text style={s.tabTitle}>{t('articles_title')}</Text></View><Text style={s.tabSub}>{t('articles_sub')}</Text></View><ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.filterRow}>{cats.map(c => (<TouchableOpacity key={c} style={[s.filterChip, fil === c && { backgroundColor: C.teal, borderColor: C.teal }]} onPress={() => setFil(c)}><Text style={[s.filterChipTxt, fil === c && { color: C.white }]}>{c}</Text></TouchableOpacity>))}</ScrollView>{filtered.map(a => (<TouchableOpacity key={a.id} style={s.artCard} onPress={() => setSel(a)}><View style={s.artBar} /><View style={s.artInner}><View style={s.artTop}><View style={[s.catPill, { backgroundColor: C.tealMuted }]}><Text style={[s.catPillTxt, { color: C.teal }]}>{a.cat}</Text></View><Text style={s.artTemps}>{a.temps[lang]}</Text></View><Text style={[s.artTitle, isRTL(lang) && { textAlign: 'right' }]}>{a.title[lang]}</Text><Text style={[s.artResume, isRTL(lang) && { textAlign: 'right' }]} numberOfLines={2}>{a.resume[lang]}</Text><View style={s.artFooter}><Text style={s.artSource}>{a.source}</Text><Text style={s.lireSuite}>{t('read_more')}</Text></View></View></TouchableOpacity>))}</ScrollView></View>
  );
};


// ┌──────────────────────────────────────────────────────────────────────────┐
// │ SECTION 10 — ONGLET FAQ                                                  │
// │ Questions guidées en accordion (pas de saisie libre).                    │
// │ 18 questions réparties en 6 catégories, avec réponses FR/EN/AR + Darija.│
// └──────────────────────────────────────────────────────────────────────────┘

/** Carte FAQ individuelle — accordion animé */
const FaqCard = ({ item, expanded, onToggle, lang }: { item: FaqItem; expanded: boolean; onToggle: () => void; lang: Lang }) => {
  const t = useT();
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(anim, { toValue: expanded ? 1 : 0, duration: 300, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
  }, [expanded]);
  return (
    <View style={qs.card}>
      <TouchableOpacity style={qs.cardHdr} onPress={onToggle} activeOpacity={0.7}>
        <Text style={[qs.cardQ, isRTL(lang) && { textAlign: 'right' }]}>{item.q[lang]}</Text>
        <Animated.Text style={[qs.cardArrow, { transform: [{ rotate: anim.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '180deg'] }) }] }]}>▼</Animated.Text>
      </TouchableOpacity>
      {expanded && (
        <Animated.View style={[qs.cardBody, { opacity: anim }]}>
          <Text style={[qs.answerTxt, isRTL(lang) && { textAlign: 'right' }]}>{item.a[lang]}</Text>
          {/* Encart Darija — affiché pour FR et EN, masqué en arabe */}
          {lang !== 'ar' && (
            <View style={qs.darijaBox}>
              <Text style={qs.darijaLabel}>{t('in_darija')}</Text>
              <Text style={qs.darijaTxt}>{item.darija}</Text>
            </View>
          )}
          {item.tips[lang].length > 0 && (
            <View style={qs.tipsBox}>
              <Text style={qs.tipsTitle}>{t('faq_tips')}</Text>
              {item.tips[lang].map((tip, i) => (
                <View key={i} style={[qs.tipRow, isRTL(lang) && { flexDirection: 'row-reverse' }]}>
                  <View style={qs.tipBullet} />
                  <Text style={[qs.tipTxt, isRTL(lang) && { textAlign: 'right' }]}>{tip}</Text>
                </View>
              ))}
            </View>
          )}
          <Text style={qs.disclaimer}>{t('disclaimer')}</Text>
        </Animated.View>
      )}
    </View>
  );
};

/** Écran FAQ complet — catégories horizontales + liste accordion */
const FaqTab = ({ onGoHome }: HP) => {
  const t = useT(); const { lang } = useLang();
  const [expId, setExpId] = useState<number | null>(null);
  const [actCat, setActCat] = useState('gen');
  const cats = FAQ_CATS(t);
  const cur = cats.find(c => c.id === actCat)!;
  const items = cur.ids.map(id => FAQ.find(f => f.id === id)!).filter(Boolean);
  return (
    <View style={{ flex: 1 }}><HeaderNissa onGoHome={onGoHome} /><View style={qs.header}><View style={qs.headerDot} /><View><Text style={qs.headerTitle}>{t('faq_title')}</Text><Text style={qs.headerSub}>{t('faq_sub')}</Text></View></View><ScrollView horizontal showsHorizontalScrollIndicator={false} style={qs.catRow} contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}>{cats.map(cat => (<TouchableOpacity key={cat.id} style={[qs.catChip, actCat === cat.id && qs.catChipA]} onPress={() => { setActCat(cat.id); setExpId(null); }}><Text style={qs.catIcon}>{cat.icon}</Text><Text style={[qs.catLabel, actCat === cat.id && qs.catLabelA]}>{cat.label}</Text></TouchableOpacity>))}</ScrollView><ScrollView style={qs.scroll} showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 16, paddingBottom: 30 }}><Text style={[qs.secTitle, isRTL(lang) && { textAlign: 'right' }]}>{cur.icon}  {cur.label}</Text><Text style={[qs.secSub, isRTL(lang) && { textAlign: 'right' }]}>{t('faq_tap')}</Text>{items.map(item => (<FaqCard key={item.id} item={item} expanded={expId === item.id} onToggle={() => setExpId(p => p === item.id ? null : item.id)} lang={lang} />))}<View style={qs.footNote}><Text style={qs.footNoteTxt}>{t('faq_footer')}</Text></View></ScrollView></View>
  );
};


// ┌──────────────────────────────────────────────────────────────────────────┐
// │ SECTION 11 — ONGLET MOOD (Suivi d'humeur et symptômes)                   │
// │ L'utilisatrice sélectionne son humeur (6 choix) et ses symptômes (8).   │
// │ Le moteur de recommandations génère des conseils personnalisés.          │
// └──────────────────────────────────────────────────────────────────────────┘
const MoodTab = ({ onGoHome }: HP) => {
  const t = useT(); const { lang } = useLang();
  const [ms, setMs] = useState<string | null>(null);
  const [ss, setSs] = useState<string[]>([]);
  const toggle = (id: string) => setSs(p => p.includes(id) ? p.filter(x => x !== id) : [...p, id]);
  const moodReco = ms ? RECO_MOOD[ms] : null;
  const sympRecos = ss.map(id => ({ id, ...RECO_SYMPTOMES[id] }));
  const todos = [...new Set([...(moodReco ? moodReco.todos[lang] : []), ...sympRecos.flatMap(r => r.todos[lang])])].slice(0, 7);
  const selH = HUMEURS.find(h => h.id === ms);

  return (
    <View style={{ flex: 1 }}><HeaderNissa onGoHome={onGoHome} /><ScrollView style={s.tab} showsVerticalScrollIndicator={false}><View style={s.tabHdr}><View style={s.tabTitleRow}><View style={s.tabAcc} /><Text style={s.tabTitle}>{t('mood_title')}</Text></View><Text style={s.tabSub}>{t('mood_sub')}</Text></View><Text style={s.secLabel}>{t('your_mood')}</Text><View style={s.moodGrid}>{HUMEURS.map(h => (<TouchableOpacity key={h.id} style={[s.moodCard, ms === h.id && { backgroundColor: h.bg, borderColor: h.color, borderWidth: 2 }]} onPress={() => setMs(ms === h.id ? null : h.id)}><Text style={s.moodEmoji}>{h.emoji}</Text><Text style={[s.moodLabel, ms === h.id && { color: h.color, fontWeight: '700' }]}>{h.label[lang]}</Text></TouchableOpacity>))}</View>{moodReco && selH && (<View style={[s.recoCard, { borderLeftColor: selH.color }]}><Text style={[s.recoTitle, { color: selH.color }]}>{selH.emoji}  {selH.label[lang]}</Text><Text style={[s.recoTxt, isRTL(lang) && { textAlign: 'right' }]}>{moodReco.texte[lang]}</Text></View>)}<Text style={[s.secLabel, { marginTop: 28 }]}>{t('your_symptoms')}</Text><Text style={s.secSub}>{t('select_all')}</Text><View style={s.sympGrid}>{SYMPTOMES.map(sym => (<TouchableOpacity key={sym.id} style={[s.sympChip, ss.includes(sym.id) && { backgroundColor: C.teal, borderColor: C.teal }]} onPress={() => toggle(sym.id)}><Text style={[s.sympLabel, ss.includes(sym.id) && { color: C.white }]}>{sym.label[lang]}</Text></TouchableOpacity>))}</View>{sympRecos.length > 0 && sympRecos.map(r => (<View key={r.id} style={s.sympRecoCard}><View style={s.sympRecoRow}><View style={s.sympRecoDot} /><Text style={s.sympRecoLabel}>{SYMPTOMES.find(x => x.id === r.id)!.label[lang]}</Text></View><Text style={[s.sympRecoTxt, isRTL(lang) && { textAlign: 'right' }]}>{r.texte[lang]}</Text></View>))}{todos.length > 0 && (<View style={s.todoCard}><Text style={s.todoTitle}>{t('reco')}</Text>{todos.map((td, i) => (<View key={i} style={[s.todoRow, isRTL(lang) && { flexDirection: 'row-reverse' }]}><View style={s.todoDot} /><Text style={s.todoTxt}>{td}</Text></View>))}</View>)}{(ms || ss.length > 0) && <View style={s.logBadge}><Text style={s.logTxt}>{t('logged')}</Text></View>}</ScrollView></View>
  );
};


// ┌──────────────────────────────────────────────────────────────────────────┐
// │ SECTION 12 — ONGLET COMMUNAUTÉ                                           │
// │ Bannière de sensibilisation + liens vers ressources externes.            │
// └──────────────────────────────────────────────────────────────────────────┘
const CommTab = ({ onGoHome }: HP) => {
  const t = useT(); const { lang } = useLang();
  return (
    <View style={{ flex: 1 }}><HeaderNissa onGoHome={onGoHome} /><ScrollView style={s.tab} showsVerticalScrollIndicator={false}><View style={s.tabHdr}><View style={s.tabTitleRow}><View style={s.tabAcc} /><Text style={s.tabTitle}>{t('comm_title')}</Text></View><Text style={s.tabSub}>{t('comm_sub')}</Text></View><View style={s.awareBanner}><View style={s.awareStripe} /><View style={s.awareCont}><Text style={[s.awareTitle, isRTL(lang) && { textAlign: 'right' }]}>{t('not_alone')}</Text><Text style={[s.awareTxt, isRTL(lang) && { textAlign: 'right' }]}>{t('not_alone_txt')}</Text></View></View><Text style={s.secLabel}>{t('resources')}</Text>{RESSOURCES.map(r => { const pc = PLATEFORME_COLORS[r.plateforme] || { bg: C.sand, color: C.textMuted }; return (<TouchableOpacity key={r.id} style={s.resCard} onPress={() => Linking.openURL(r.lien)}><View style={s.resLeft}><View style={[s.resDot, { backgroundColor: pc.color }]} /></View><View style={{ flex: 1 }}><View style={[s.catPill, { backgroundColor: pc.bg, alignSelf: 'flex-start', marginBottom: 8 }]}><Text style={[s.catPillTxt, { color: pc.color }]}>{r.plateforme}</Text></View><Text style={[s.resTitle, isRTL(lang) && { textAlign: 'right' }]}>{r.titre}</Text><Text style={s.resAuteur}>{r.auteur}</Text><Text style={[s.resDesc, isRTL(lang) && { textAlign: 'right' }]}>{r.description[lang]}</Text><Text style={[s.lireSuite, { marginTop: 10, color: pc.color }]}>{t('open')}</Text></View></TouchableOpacity>); })}<View style={s.footNote}><Text style={s.footNoteTxt}>{t('footer_comm')}</Text></View></ScrollView></View>
  );
};


// ┌──────────────────────────────────────────────────────────────────────────┐
// │ SECTION 13 — ONGLET STATISTIQUES                                         │
// │ KPIs, articles les plus lus, symptômes fréquents, humeurs.              │
// │ Données simulées pour le prototype (pas de backend).                     │
// └──────────────────────────────────────────────────────────────────────────┘
const StatsTab = ({ onGoHome }: HP) => {
  const t = useT(); const { lang } = useLang();
  const maxL = Math.max(...STATS.top_articles.map(a => a.lectures));
  return (
    <View style={{ flex: 1 }}><HeaderNissa onGoHome={onGoHome} /><ScrollView style={s.tab} showsVerticalScrollIndicator={false}><View style={s.tabHdr}><View style={s.tabTitleRow}><View style={s.tabAcc} /><Text style={s.tabTitle}>{t('stats_title')}</Text></View><Text style={s.tabSub}>{t('stats_sub')}</Text></View><View style={s.kpiGrid}>{[{ n: '1 247', k: 'visitors', t: true }, { n: '3 891', k: 'art_read', t: false }, { n: '892', k: 'mood_logs', t: true }, { n: '1 104', k: 'sym_log', t: false }].map((k, i) => (<View key={i} style={[s.kpiCard, k.t && { borderTopColor: C.teal, borderTopWidth: 3 }]}><Text style={[s.kpiNum, k.t && { color: C.teal }]}>{k.n}</Text><Text style={s.kpiLabel}>{t(k.k)}</Text></View>))}</View><Text style={s.secLabel}>{t('most_read')}</Text>{STATS.top_articles.map((a, i) => (<View key={i} style={s.statRow}><Text style={s.statRank}>#{i + 1}</Text><View style={{ flex: 1 }}><Text style={s.statLabel} numberOfLines={1}>{a.titre[lang]}</Text><View style={s.statBarBg}><View style={[s.statBarFill, { width: `${Math.round((a.lectures / maxL) * 100)}%`, backgroundColor: C.teal }]} /></View></View><Text style={s.statNum}>{a.lectures}</Text></View>))}<Text style={[s.secLabel, { marginTop: 28 }]}>{t('most_sym')}</Text>{STATS.top_symptomes.map((sym, i) => (<View key={i} style={s.statRow}><Text style={s.statRank}>#{i + 1}</Text><View style={{ flex: 1 }}><Text style={s.statLabel}>{sym.label[lang]}</Text><View style={s.statBarBg}><View style={[s.statBarFill, { width: `${sym.pct}%`, backgroundColor: C.rose }]} /></View></View><Text style={s.statNum}>{sym.pct}%</Text></View>))}<Text style={[s.secLabel, { marginTop: 28 }]}>{t('most_mood')}</Text><View style={s.moodStatGrid}>{STATS.top_moods.map((m, i) => (<View key={i} style={[s.moodStatCard, i === 0 && { borderColor: C.teal, borderWidth: 1.5 }]}><Text style={s.moodStatEmoji}>{m.emoji}</Text><Text style={s.moodStatLabel}>{m.label[lang]}</Text><Text style={[s.moodStatPct, i === 0 && { color: C.teal }]}>{m.pct}%</Text></View>))}</View><View style={s.statNote}><Text style={s.statNoteTxt}>{t('stats_note')}</Text></View></ScrollView></View>
  );
};


// ┌──────────────────────────────────────────────────────────────────────────┐
// │ SECTION 14 — APPLICATION PRINCIPALE (Root)                               │
// │                                                                         │
// │ Point d'entrée de l'app. Gère :                                          │
// │ - L'état de la langue (LangContext.Provider)                              │
// │ - L'écran Welcome vs l'app principale                                    │
// │ - La navigation par onglets (5 tabs)                                     │
// │                                                                         │
// │ Architecture de navigation : état simple (pas de React Navigation)       │
// │ pour garder le projet en un seul fichier.                                │
// └──────────────────────────────────────────────────────────────────────────┘
export default function App() {
  const [lang, setLang] = useState<Lang>('fr');
  const [started, setStarted] = useState(false);
  const [tab, setTab] = useState('articles');
  const goHome = () => setStarted(false);

  const TABS = [
    { id: 'articles', k: 'nav_articles' },
    { id: 'faq',      k: 'nav_faq'      },
    { id: 'mood',     k: 'nav_mood'     },
    { id: 'comm',     k: 'nav_comm'     },
    { id: 'stats',    k: 'nav_stats'    },
  ];

  return (
    <LangContext.Provider value={{ lang, setLang }}>
      {!started ? (
        <Welcome onStart={() => setStarted(true)} />
      ) : (
        <SafeAreaView style={s.root}>
          <StatusBar barStyle="dark-content" />
          <View style={{ flex: 1 }}>
            {tab === 'articles' && <ArticlesTab onGoHome={goHome} />}
            {tab === 'faq'      && <FaqTab      onGoHome={goHome} />}
            {tab === 'mood'     && <MoodTab     onGoHome={goHome} />}
            {tab === 'comm'     && <CommTab     onGoHome={goHome} />}
            {tab === 'stats'    && <StatsTab    onGoHome={goHome} />}
          </View>
          {/* Barre de navigation — 5 onglets */}
          <View style={s.navBar}>
            {TABS.map(t => (
              <TouchableOpacity key={t.id} style={s.navItem} onPress={() => setTab(t.id)}>
                {tab === t.id && <View style={s.navActive} />}
                <Text style={[s.navLabel, tab === t.id && { color: C.teal, fontWeight: '800' }]}>
                  {T[lang][t.k]}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </SafeAreaView>
      )}
    </LangContext.Provider>
  );
}


// ┌──────────────────────────────────────────────────────────────────────────┐
// │ SECTION 15 — STYLES                                                      │
// │                                                                         │
// │ 15.1 — wS : styles de l'écran Welcome (fond sombre)                      │
// │ 15.2 — s  : styles principaux de l'application (fond beige)              │
// │ 15.3 — qs : styles de l'onglet FAQ (accordion, catégories)              │
// └──────────────────────────────────────────────────────────────────────────┘

// ── 15.1 Styles Welcome ─────────────────────────────────────────────────────
const wS = StyleSheet.create({
  wrap:        { flex: 1, backgroundColor: '#140A0F', justifyContent: 'space-between', paddingBottom: 48 },
  bgBase:      { ...StyleSheet.absoluteFillObject, backgroundColor: '#140A0F' },
  dotGrid:     { position: 'absolute', top: 60, right: 20, width: 120, height: 120, flexDirection: 'row', flexWrap: 'wrap', gap: 10, opacity: 0.12 },
  dot:         { width: 3, height: 3, borderRadius: 1.5, backgroundColor: '#E8A0BF' },
  langBar:     { position: 'absolute', top: 54, right: 24, zIndex: 10 },
  content:     { flex: 1, justifyContent: 'center', paddingHorizontal: 32, paddingTop: 80 },
  logoRow:     { flexDirection: 'row', alignItems: 'flex-end', overflow: 'visible', marginBottom: 4 },
  logoShimmer: { position: 'absolute', top: 0, bottom: 0, width: 80, backgroundColor: 'rgba(255,255,255,0.08)', zIndex: 10, transform: [{ skewX: '-15deg' }] },
  logoNissa:   { fontSize: 68, fontWeight: '900', color: '#FFFFFF', letterSpacing: -2, lineHeight: 76 },
  logoIA:      { fontSize: 68, fontWeight: '900', color: '#4E9A85', letterSpacing: -2, lineHeight: 76 },
  tagline:     { fontSize: 22, fontWeight: '600', color: 'rgba(255,255,255,0.82)', lineHeight: 30, marginTop: 16 },
  divider:     { flexDirection: 'row', alignItems: 'center', marginVertical: 22, gap: 10 },
  dividerLine: { flex: 1, height: 1, backgroundColor: 'rgba(255,255,255,0.08)' },
  dividerDot:  { width: 5, height: 5, borderRadius: 2.5, backgroundColor: '#C0527A' },
  sub:         { fontSize: 14, color: 'rgba(255,255,255,0.38)', lineHeight: 22 },
  btnWrap:     { paddingHorizontal: 32, alignItems: 'center' },
  btn:         { width: width - 64, height: 62, borderRadius: 20, backgroundColor: '#4E9A85', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', shadowColor: '#4E9A85', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.5, shadowRadius: 22, elevation: 14 },
  btnGlow:     { position: 'absolute', top: -20, left: '15%', width: '70%', height: 44, backgroundColor: 'rgba(255,255,255,0.12)', borderRadius: 22 },
  btnTxt:      { fontSize: 15, fontWeight: '800', color: '#FFFFFF', letterSpacing: 2.8, textTransform: 'uppercase' },
  btnArrow:    { position: 'absolute', right: 20, width: 34, height: 34, borderRadius: 17, backgroundColor: 'rgba(255,255,255,0.18)', alignItems: 'center', justifyContent: 'center' },
  btnArrowTxt: { fontSize: 17, color: '#FFFFFF', fontWeight: '700' },
});

// ── 15.2 Styles principaux ──────────────────────────────────────────────────
const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  // Header
  hdr: { height: 55, backgroundColor: C.card, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, borderBottomWidth: 1, borderColor: C.border },
  hdrTitle: { fontSize: 20, fontWeight: '900', letterSpacing: 0.5 },
  hdrBtn: { width: 34, height: 34, backgroundColor: C.tealMuted, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  hdrBtnTxt: { fontSize: 16, fontWeight: '700', color: C.tealDark, lineHeight: 20 },
  // Tab layout
  tab: { flex: 1, paddingHorizontal: 22, paddingTop: 16 },
  tabHdr: { marginBottom: 22 },
  tabTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 6 },
  tabAcc: { width: 4, height: 28, backgroundColor: C.teal, borderRadius: 2 },
  tabTitle: { fontSize: 28, fontWeight: '900', color: C.dark },
  tabSub: { fontSize: 14, color: C.textMuted, lineHeight: 20, paddingLeft: 14 },
  secLabel: { fontSize: 11, letterSpacing: 2, fontWeight: '800', color: C.teal, marginBottom: 14, marginTop: 15 },
  secSub: { fontSize: 13, color: C.textMuted, marginBottom: 14, marginTop: -8 },
  tealLine: { height: 2, backgroundColor: C.teal, marginVertical: 14 },
  // Articles
  filterRow: { flexDirection: 'row', marginBottom: 18 },
  filterChip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 12, borderWidth: 1, borderColor: C.border, marginRight: 8, backgroundColor: C.card },
  filterChipTxt: { fontSize: 12, fontWeight: '700', color: C.textMuted },
  artCard: { backgroundColor: C.card, borderRadius: 16, marginBottom: 16, overflow: 'hidden', borderWidth: 1, borderColor: C.border },
  artBar: { height: 4, backgroundColor: C.teal },
  artInner: { padding: 16 },
  artTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  catPill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  catPillTxt: { fontSize: 10, fontWeight: '800' },
  artTemps: { fontSize: 11, color: C.textMuted },
  artTitle: { fontSize: 17, fontWeight: '800', color: C.dark, marginBottom: 8 },
  artResume: { fontSize: 13, color: C.textMuted, lineHeight: 18, marginBottom: 14 },
  artFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  artSource: { fontSize: 11, fontWeight: '600', color: C.teal },
  lireSuite: { fontSize: 12, fontWeight: '700', color: C.rose },
  backRow: { marginBottom: 14 },
  backTxt: { fontSize: 14, fontWeight: '600', color: C.rose },
  detailTitle: { fontSize: 22, fontWeight: '900', color: C.dark, marginBottom: 6 },
  detailMeta: { fontSize: 12, color: C.textMuted },
  detailBody: { fontSize: 15, color: C.dark, lineHeight: 24, marginBottom: 20 },
  lienBtn: { backgroundColor: C.sand, padding: 14, borderRadius: 12, alignItems: 'center' },
  lienBtnTxt: { fontSize: 13, fontWeight: '700', color: C.dark },
  // Mood
  moodGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 14 },
  moodCard: { backgroundColor: C.card, width: (width - 64) / 3, paddingVertical: 16, borderRadius: 14, alignItems: 'center', borderWidth: 1, borderColor: C.border },
  moodEmoji: { fontSize: 24, marginBottom: 6 },
  moodLabel: { fontSize: 12, color: C.textMuted, fontWeight: '500' },
  recoCard: { backgroundColor: C.card, padding: 16, borderRadius: 14, borderLeftWidth: 4, borderWidth: 1, borderColor: C.border, marginTop: 4 },
  recoTitle: { fontSize: 15, fontWeight: '800', marginBottom: 6 },
  recoTxt: { fontSize: 13, color: C.dark, lineHeight: 18 },
  sympGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
  sympChip: { backgroundColor: C.card, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10, borderWidth: 1, borderColor: C.border },
  sympLabel: { fontSize: 12, fontWeight: '600', color: C.dark },
  sympRecoCard: { backgroundColor: C.card, padding: 14, borderRadius: 12, borderWidth: 1, borderColor: C.border, marginBottom: 8 },
  sympRecoRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
  sympRecoDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: C.teal },
  sympRecoLabel: { fontSize: 13, fontWeight: '700', color: C.dark },
  sympRecoTxt: { fontSize: 12, color: C.textMuted, lineHeight: 16 },
  todoCard: { backgroundColor: C.card, padding: 16, borderRadius: 14, borderWidth: 1, borderColor: C.border, marginTop: 14, marginBottom: 10 },
  todoTitle: { fontSize: 14, fontWeight: '800', color: C.dark, marginBottom: 12 },
  todoRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 },
  todoDot: { width: 4, height: 4, borderRadius: 2, backgroundColor: C.rose },
  todoTxt: { fontSize: 13, color: C.dark },
  logBadge: { backgroundColor: C.tealMuted, padding: 12, borderRadius: 10, alignItems: 'center', marginVertical: 14 },
  logTxt: { fontSize: 12, fontWeight: '700', color: C.tealDark },
  // Stats
  kpiGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 20 },
  kpiCard: { backgroundColor: C.card, borderRadius: 14, padding: 14, borderWidth: 1, borderColor: C.border, width: (width - 54) / 2 },
  kpiNum: { fontSize: 22, fontWeight: '800', color: C.dark, marginBottom: 2 },
  kpiLabel: { fontSize: 12, color: C.textMuted },
  statRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 16 },
  statRank: { fontSize: 12, fontWeight: '800', color: C.textMuted, width: 28 },
  statLabel: { fontSize: 13, fontWeight: '600', color: C.dark, marginBottom: 6 },
  statBarBg: { height: 5, backgroundColor: C.sand, borderRadius: 3, overflow: 'hidden' },
  statBarFill: { height: 5, borderRadius: 3 },
  statNum: { fontSize: 13, fontWeight: '700', color: C.dark, width: 42, textAlign: 'right' },
  moodStatGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 20 },
  moodStatCard: { backgroundColor: C.card, borderRadius: 14, padding: 14, alignItems: 'center', borderWidth: 1, borderColor: C.border, width: (width - 64) / 3 },
  moodStatEmoji: { fontSize: 20, marginBottom: 4 },
  moodStatLabel: { fontSize: 11, color: C.textMuted, fontWeight: '600', marginBottom: 2 },
  moodStatPct: { fontSize: 16, fontWeight: '800', color: C.dark },
  statNote: { backgroundColor: C.tealMuted, borderRadius: 12, padding: 14, marginBottom: 40 },
  statNoteTxt: { fontSize: 12, color: C.tealDark, textAlign: 'center', lineHeight: 16 },
  // Navigation
  navBar: { height: 60, backgroundColor: C.card, flexDirection: 'row', borderTopWidth: 1, borderColor: C.border },
  navItem: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  navActive: { position: 'absolute', top: 0, width: 24, height: 3, backgroundColor: C.teal, borderRadius: 1.5 },
  navLabel: { fontSize: 11, fontWeight: '600', color: C.textMuted },
  // Communauté
  awareBanner: { backgroundColor: C.card, borderRadius: 16, overflow: 'hidden', borderWidth: 1, borderColor: C.border, flexDirection: 'row', marginBottom: 20 },
  awareStripe: { width: 5, backgroundColor: C.teal },
  awareCont: { padding: 16, flex: 1 },
  awareTitle: { fontSize: 16, fontWeight: '800', color: C.dark, marginBottom: 4 },
  awareTxt: { fontSize: 12, color: C.textMuted, lineHeight: 18 },
  resCard: { backgroundColor: C.card, padding: 16, borderRadius: 16, borderWidth: 1, borderColor: C.border, marginBottom: 12, flexDirection: 'row', gap: 12 },
  resLeft: { alignItems: 'center', paddingTop: 4 },
  resDot: { width: 8, height: 8, borderRadius: 4 },
  resTitle: { fontSize: 14, fontWeight: '700', color: C.dark, marginBottom: 2 },
  resAuteur: { fontSize: 11, color: C.textMuted, marginBottom: 6 },
  resDesc: { fontSize: 12, color: C.textMuted, lineHeight: 16 },
  footNote: { backgroundColor: C.sand, borderRadius: 14, padding: 18, marginTop: 6, marginBottom: 40 },
  footNoteTxt: { fontSize: 12, color: C.textMuted, textAlign: 'center', lineHeight: 18 },
});

// ── 15.3 Styles FAQ ─────────────────────────────────────────────────────────
const qs = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 20, paddingVertical: 14, backgroundColor: C.dark },
  headerDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: C.teal },
  headerTitle: { fontSize: 16, fontWeight: '800', color: C.white },
  headerSub: { fontSize: 10, color: 'rgba(255,255,255,0.45)', marginTop: 1 },
  catRow: { flexGrow: 0, paddingVertical: 12, backgroundColor: C.bg },
  catChip: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: C.card, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 20, borderWidth: 1, borderColor: C.border },
  catChipA: { backgroundColor: C.teal, borderColor: C.teal },
  catIcon: { fontSize: 14 },
  catLabel: { fontSize: 12, fontWeight: '600', color: C.dark },
  catLabelA: { color: C.white },
  scroll: { flex: 1, backgroundColor: C.bg },
  secTitle: { fontSize: 20, fontWeight: '800', color: C.dark, marginBottom: 4 },
  secSub: { fontSize: 13, color: C.textMuted, marginBottom: 18 },
  card: { backgroundColor: C.card, borderRadius: 16, borderWidth: 1, borderColor: C.border, marginBottom: 12, overflow: 'hidden' },
  cardHdr: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16 },
  cardQ: { fontSize: 15, fontWeight: '700', color: C.dark, flex: 1, paddingRight: 12, lineHeight: 21 },
  cardArrow: { fontSize: 12, color: C.textMuted },
  cardBody: { paddingHorizontal: 16, paddingBottom: 18 },
  answerTxt: { fontSize: 14, color: C.dark, lineHeight: 22, marginBottom: 14 },
  darijaBox: { backgroundColor: C.sand, borderRadius: 12, padding: 14, marginBottom: 14 },
  darijaLabel: { fontSize: 11, fontWeight: '800', color: C.teal, marginBottom: 6, letterSpacing: 1 },
  darijaTxt: { fontSize: 14, color: C.dark, lineHeight: 22, textAlign: 'right' },
  tipsBox: { backgroundColor: C.tealMuted, borderRadius: 12, padding: 14, marginBottom: 12 },
  tipsTitle: { fontSize: 12, fontWeight: '800', color: C.tealDark, marginBottom: 10, letterSpacing: 0.5 },
  tipRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, marginBottom: 6 },
  tipBullet: { width: 5, height: 5, borderRadius: 3, backgroundColor: C.teal, marginTop: 7 },
  tipTxt: { fontSize: 13, color: C.tealDark, lineHeight: 19, flex: 1 },
  disclaimer: { fontSize: 10, color: C.textMuted, fontStyle: 'italic', marginTop: 4, lineHeight: 15 },
  footNote: { backgroundColor: C.sand, borderRadius: 14, padding: 18, marginTop: 10 },
  footNoteTxt: { fontSize: 12, color: C.textMuted, textAlign: 'center', lineHeight: 18 },
});
