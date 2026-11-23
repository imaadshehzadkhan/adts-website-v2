/* Built-in copy of the ADTS Assistant knowledge base, matched in the browser with the
   same scoring as backend/api/lib/assistant.php. It answers instantly, and keeps the
   assistant working when the PHP API is slow or unreachable. The live database
   (Dashboard → Assistant) stays the source of truth whenever it answers.
   Keep in sync with backend/sql/seed_assistant.sql + assistant_update_2026_10.sql. */

export type KbEntry = {
  id: number;
  question: string;
  answer: string;
  keywords: string;
  alternatives: string;
  recommend: string;
  cta?: { label: string; href: string };
};

export type KbRec = { key: string; label: string; href: string };

export type KbReply = {
  answered: boolean;
  answer: string;
  qa_id: number | null;
  matched_question?: string;
  cta?: { label: string; href: string } | null;
  recommendations: KbRec[];
  related: { id: number; question: string }[];
};

export const KB: KbEntry[] = [
  {
    id: 1, question: "What services does ADTS Technologies offer?",
    answer: "We build modern websites, Android & iOS apps, custom software and ERP systems, and we manage social media for schools, businesses and NGOs. We also make our own products: ADTENZ (school management with RFID attendance) and the Kashmiri Marsiya App.",
    keywords: "services,offer,what do you do,what you do,provide,help with,help my business",
    alternatives: "what do you do\nwhat can you build\nwhat services do you provide\nhow can you help me\nhow can you help my business\nwhat does adts do\ntell me about adts",
    recommend: "website,app,software,social", cta: { label: "See our services", href: "/services/" },
  },
  {
    id: 2, question: "Do you build websites for schools?",
    answer: "Yes — school websites are one of the things we do most. They include admissions and enquiry pages, notices, events and news, galleries and virtual tours, and they work well on phones. We have built sites for The Heritage School, Little Buds Public School and Pioneer Institute of Learning.",
    keywords: "school website,school site,school,admissions,notices,website for school",
    alternatives: "can you make a website for my school\nschool website\nwebsite for our school\ndo you work with schools",
    recommend: "website,erp,social", cta: { label: "School solutions", href: "/services/#schools" },
  },
  {
    id: 3, question: "What is ADTENZ?",
    answer: "ADTENZ is our own school management software. Students tap their RFID ID card and attendance is recorded instantly, while the admin and teacher dashboard, fee management, student records and the ADTENZ app all stay in sync.",
    keywords: "adtenz,school management,school software,school erp,school system",
    alternatives: "tell me about adtenz\nwhat is your school management software\nschool management system\nschool erp",
    recommend: "erp", cta: { label: "Explore ADTENZ", href: "/products/#adtenz" },
  },
  {
    id: 4, question: "How does RFID card attendance work?",
    answer: "Each student taps their RFID ID card on a reader. ADTENZ marks them present straight away — no registers or roll call — the dashboard updates live for admins and teachers, and attendance is shown in the ADTENZ app.",
    keywords: "rfid,attendance,card,tap,biometric,roll call,register",
    alternatives: "how does attendance work\nrfid attendance\nautomatic attendance for students\nid card attendance\nattendance system",
    recommend: "erp", cta: { label: "See how it works", href: "/products/#adtenz" },
  },
  {
    id: 5, question: "Can parents see updates in the ADTENZ app?",
    answer: "The ADTENZ app brings school information and updates to mobile, including attendance once a student taps their card. Ask us for a demo and we will show you exactly what parents and staff see.",
    keywords: "parents,app,updates,notification,adtenz app,mobile",
    alternatives: "do parents get notified\nparent app\nwill parents know attendance\nadtenz mobile app",
    recommend: "erp,app", cta: { label: "Request a demo", href: "/contact/" },
  },
  {
    id: 6, question: "Do you build mobile apps?",
    answer: "Yes. We design and build Android and iOS apps end to end — for example the Kashmiri Marsiya App, which is available on both platforms.",
    keywords: "mobile app,app,android,ios,iphone,play store,app store,application",
    alternatives: "can you make an app\napp development\nandroid app\nios app\nbuild an app for my business",
    recommend: "app", cta: { label: "Mobile apps", href: "/services/" },
  },
  {
    id: 7, question: "What is the Kashmiri Marsiya App?",
    answer: "It is our app for Kashmiri Marsiya, Noha and Zakir recitations — an audio and written library with search, recommended reciters, podcasts and popular/recent filters. It is a platform for cultural preservation, available on Android and iOS.",
    keywords: "marsiya,noha,zakir,elegy,recitation,kashmiri marsiya",
    alternatives: "marsiya app\nnoha app\ntell me about the marsiya app\nwhere can i listen to marsiya",
    recommend: "marsiya", cta: { label: "About the app", href: "/products/#marsiya" },
  },
  {
    id: 8, question: "Do you build custom software and ERP systems?",
    answer: "Yes. We build software around the way you actually work — dashboards, automation and ERP systems that connect departments such as finance, HR & staff, inventory, attendance, fees and reports in one place.",
    keywords: "custom software,software,erp,system,automation,dashboard,crm,inventory,hr,payroll,billing",
    alternatives: "can you build software for my business\nerp system\nmanagement system\nbusiness software\nautomate my work",
    recommend: "software,erp", cta: { label: "Talk about your system", href: "/contact/" },
  },
  {
    id: 9, question: "Do you manage social media?",
    answer: "Yes. We plan, create and publish content — reels and short videos, event coverage, regular posts and branding — so schools and businesses stay visible on Instagram and Facebook.",
    keywords: "social media,instagram,facebook,reels,marketing,posts,branding,content,followers",
    alternatives: "social media management\ncan you handle our instagram\nreels for my school\ndigital marketing",
    recommend: "social", cta: { label: "Social media", href: "/services/" },
  },
  {
    id: 10, question: "How much does a website or app cost?",
    answer: "Every project is priced on its scope, so we don't publish fixed prices. Tell us what you need and we'll give you a clear proposal — the first consultation is free.",
    keywords: "!price,!cost,!pricing,!charges,!fee,!rate,!budget,!quote,!quotation,!how much,!expensive,!cheap",
    alternatives: "how much do you charge\nwhat is the price of a website\nwebsite cost\napp price\nget a quote",
    recommend: "", cta: { label: "Get a proposal", href: "/contact/" },
  },
  {
    id: 11, question: "How long does a project take?",
    answer: "It depends on what we are building. Once we understand your needs we share a plan with the scope and next steps, including the timeline, before work starts.",
    keywords: "!how long,!timeline,!duration,!deadline,!how quickly,time,days,weeks,months,delivery,fast",
    alternatives: "how much time will it take\nwhen will my website be ready\nproject timeline\nhow quickly can you deliver",
    recommend: "", cta: { label: "Start with a consultation", href: "/contact/" },
  },
  {
    id: 12, question: "Where are you based?",
    answer: "ADTS Technologies is based in Kashmir, India. You can reach us by email at info@adtstechnologies.com or on WhatsApp at +91 88991 99441.",
    keywords: "where,location,located,based,office,address,kashmir,srinagar,india",
    alternatives: "where is your office\nwhere are you located\nare you in kashmir\nlocation",
    recommend: "", cta: { label: "Contact us", href: "/contact/" },
  },
  {
    id: 13, question: "Is ADTS Technologies a registered company?",
    answer: "Yes — ADTS Technologies is a government recognised startup based in Kashmir: a team of engineers and creators building world-class digital products.",
    keywords: "registered,government,recognised,recognized,startup,legit,genuine,trust,company",
    alternatives: "are you government recognised\nis adts a startup\nare you a real company\nabout adts\nwho are you\nwhat is adts technologies",
    recommend: "", cta: { label: "About us", href: "/about/" },
  },
  {
    id: 14, question: "How do I contact you or book a consultation?",
    answer: "Use the enquiry form on our contact page, email info@adtstechnologies.com, or message us on WhatsApp at +91 88991 99441. The first consultation is free.",
    keywords: "contact,call,phone,email,whatsapp,consultation,meeting,book,talk,reach,number",
    alternatives: "how can i contact you\nbook a consultation\nwhat is your phone number\nwhatsapp number\ni want to talk to someone",
    recommend: "", cta: { label: "Send an enquiry", href: "/contact/" },
  },
  {
    id: 15, question: "Can I get a demo of ADTENZ?",
    answer: "Yes. Send us a short enquiry with your school's name and we'll arrange a demo of ADTENZ — RFID attendance, the dashboard, fees and the app.",
    keywords: "!demo,!trial,try,show me,presentation,walkthrough",
    alternatives: "adtenz demo\ncan i see a demo\nshow me the school software\nfree trial",
    recommend: "erp", cta: { label: "Request a demo", href: "/contact/" },
  },
  {
    id: 16, question: "Do you build online stores?",
    answer: "Yes. We build e-commerce stores with product catalogues, search, cart and checkout, customer accounts and WhatsApp support — like the store we built for Valley Decants.",
    keywords: "ecommerce,e-commerce,online store,shop,store,sell online,cart,checkout,products,valley decants",
    alternatives: "can you make an online shop\necommerce website\nsell my products online\nshopping website",
    recommend: "ecommerce,website", cta: { label: "See our work", href: "/portfolio/" },
  },
  {
    id: 17, question: "Can I see examples of your work?",
    answer: "Of course. Our portfolio shows the websites, apps and software we have built, and our case studies explain the goal behind each project and what we delivered.",
    keywords: "portfolio,examples,work,projects,samples,previous,case studies",
    alternatives: "show me your work\nyour portfolio\nprevious projects",
    recommend: "", cta: { label: "View the portfolio", href: "/portfolio/" },
  },
  {
    id: 18, question: "Which schools have you worked with?",
    answer: "We have built for The Heritage School, Pioneer Institute of Learning, Little Buds Public School, Jamiatuz Zahra and Dreamers Institute, among others.",
    keywords: "which schools,schools you worked,heritage,pioneer,little buds,jamiatuz,dreamers",
    alternatives: "which schools are your clients\nschools you have worked with\nyour school clients",
    recommend: "website,erp", cta: { label: "Read the case studies", href: "/case-studies/" },
  },
  {
    id: 19, question: "Do you work with NGOs and trusts?",
    answer: "Yes. We build websites and campaign content for NGOs and trusts — for example the Dr Syed Arshad Abbas Memorial Trust and the Mohalla Paatshala Foundation.",
    keywords: "ngo,trust,charity,foundation,non profit,nonprofit,donation,welfare",
    alternatives: "website for an ngo\ndo you help charities\nwork with trusts\nngo website",
    recommend: "website,social", cta: { label: "NGO case studies", href: "/case-studies/" },
  },
  {
    id: 20, question: "What happens after I send an enquiry?",
    answer: "We read your message and get back to you, then we have a free consultation to understand your goals, and finally you get a clear plan with the scope and next steps.",
    keywords: "after,next,process,steps,how does it work,procedure,what happens",
    alternatives: "what is your process\nwhat are the next steps\nhow do we start\nhow do you work",
    recommend: "", cta: { label: "Send an enquiry", href: "/contact/" },
  },
  {
    id: 21, question: "Which companies have you worked with?",
    answer: "Our clients include The Heritage School, Pioneer Institute of Learning, Little Buds Public School, Jamiatuz Zahra, Dreamers Institute, Truelink Solutions, Aafaan Tour & Travel, Safar-e-Hidayat, Valley Decants, Zam Zam Agriserve, the Dr Syed Arshad Abbas Memorial Trust, the Mohalla Paatshala Foundation and Aga Syed Ruhullah Mehdi.",
    keywords: "clients,client,companies,company you worked,customers,brands,businesses you worked,worked with,trust you,partners",
    alternatives: "who have you worked with\nwho are your clients\nwhich companies trust you\nyour clients\nclient list\nwhich businesses have you worked with",
    recommend: "", cta: { label: "View the portfolio", href: "/portfolio/" },
  },
  {
    id: 22, question: "Do you build websites for businesses?",
    answer: "Yes. We build company websites that explain your services clearly and make it easy to get in touch — for example Truelink Solutions, a Kashmir-based BPO company (call centre, customer support and back-office services), and Zam Zam Agriserve, an orchard installation company.",
    keywords: "business website,company website,corporate website,bpo,call center,call centre,truelink,zam zam,zamzam,agriserve,orchard",
    alternatives: "website for my business\nwebsite for my company\ndid you build the truelink website\ntell me about truelink solutions\nbpo website",
    recommend: "website", cta: { label: "Truelink case study", href: "/case-studies/truelink/" },
  },
  {
    id: 23, question: "Do you build websites for travel and tour companies?",
    answer: "Yes. We built the website for Aafaan Tour & Travel — a full-screen video hero showing Kashmir and a trip planner that sends travel details straight to WhatsApp — and safarehidayat.com for Safar-e-Hidayat, which plans Ziyarat journeys to Iraq and Iran.",
    keywords: "travel,tour,tours,tourism,trip,holiday,hotel,aafaan,afaan,travel agency,tour operator,travel business,tourism business,travel company,ziyarat,ziarat,pilgrimage,safar e hidayat,safarehidayat,hidayat,karbala,arbaeen,safarehidayat com,pilgrimage company,pilgrimage business,ziyarat company",
    alternatives: "travel website\ntour and travel website\nwebsite for my travel agency\nwebsite for my travel business\nwebsite for tourism business\ndid you build the aafaan website\ntell me about aafaan tour and travel\nziyarat website\ndid you build the safar e hidayat website\ntell me about safar e hidayat\nwebsite for a ziyarat tour company\nwebsite for my pilgrimage company",
    recommend: "website", cta: { label: "Aafaan case study", href: "/case-studies/afaan/" },
  },
  {
    id: 24, question: "Do you provide a domain and hosting?",
    answer: "Yes — we can register your domain and set up hosting as part of your website project, so you don't have to handle the technical side. Mention it in your enquiry and we'll include it in your proposal.",
    keywords: "domain,hosting,host,server,dot com,email setup,ssl,go live,launch",
    alternatives: "do you provide hosting\ncan you buy a domain for me\nwho will host my website\ndomain and hosting",
    recommend: "website", cta: { label: "Ask about hosting", href: "/contact/" },
  },
  {
    id: 25, question: "Will my website work on mobile phones?",
    answer: "Yes. Every website we build is designed for phones, tablets and computers, so visitors get a clean, readable experience on whatever device they use.",
    keywords: "mobile friendly,responsive,phone,phones,tablet,mobile version,works on mobile",
    alternatives: "is the website mobile friendly\nwill it work on phones\nresponsive website\nwill it look good on mobile",
    recommend: "website", cta: { label: "See our work", href: "/portfolio/" },
  },
  {
    id: 26, question: "Can you redesign my existing website?",
    answer: "Yes. We can refresh the design of your current website or rebuild it completely, keeping the content that matters and improving how it looks and works on every device.",
    keywords: "redesign,revamp,update my website,improve my website,existing website,old website,new look",
    alternatives: "redesign my website\nmy website looks old\nupdate my existing site\nwebsite makeover",
    recommend: "website", cta: { label: "Send your website", href: "/contact/" },
  },
  {
    id: 27, question: "Do you help after the website goes live?",
    answer: "Yes — we can discuss ongoing updates, content and support as part of your project, so your website, app or software keeps serving you well after launch.",
    keywords: "support,maintenance,maintain,after launch,updates,changes later,ongoing,amc",
    alternatives: "do you provide support\nwebsite maintenance\nwho will update my website\nafter launch support",
    recommend: "", cta: { label: "Ask about support", href: "/contact/" },
  },
  {
    id: 28, question: "Did you build a website for Aga Syed Ruhullah Mehdi?",
    answer: "Yes — we built ruhullahmehdi.com, his official website: news from the ground, his speeches and writings, his election record, a photo gallery and a sign-up for supporters to join the movement.",
    keywords: "aga,ruhullah,mehdi,ruhullah mehdi,ruhullahmehdi,ruhullahmehdi com,member of parliament,mp,politician,parliament",
    alternatives: "aga syed ruhullah mehdi website\nwebsite for an mp\npolitical website\nwebsite for a politician",
    recommend: "website", cta: { label: "Read the case study", href: "/case-studies/mehdi/" },
  },
  {
    id: 29, question: "Is this assistant an AI?",
    answer: "I'm the ADTS Assistant. I answer common questions instantly from our knowledge base. For anything I can't answer, send a quick enquiry and someone from the team replies personally.",
    keywords: "assistant,chatbot,bot,ai,robot,real person,human",
    alternatives: "are you a bot\nare you ai\nam i talking to a human\nwho am i talking to",
    recommend: "",
  },
  {
    id: 30, question: "Do you only work with schools?",
    answer: "No. Schools are a big part of our work, but we also build for businesses, NGOs and other organizations — from company websites and online stores to custom software and campaign content.",
    keywords: "only schools,only work with schools,other industries,other sectors,not a school,non school,industries",
    alternatives: "do you only work with schools\nonly schools\ndo you work with other industries\ni am not a school\nwhich industries do you work with",
    recommend: "website,software", cta: { label: "See our work", href: "/portfolio/" },
  },
];

/* ─── Matching (port of backend/api/lib/assistant.php) ─── */

const ANSWER_MIN_SCORE = 24;

const SERVICES: Record<string, { label: string; href: string; words: string[] }> = {
  website: { label: "Website development", href: "/services/", words: ["website", "site", "web", "webpage", "landing", "portal", "domain", "online presence", "redesign"] },
  ecommerce: { label: "E-commerce store", href: "/services/", words: ["ecommerce", "e-commerce", "shop", "store", "sell", "cart", "checkout", "payment", "products online"] },
  app: { label: "Mobile app (Android & iOS)", href: "/services/", words: ["app", "android", "ios", "iphone", "mobile", "play store", "app store", "application"] },
  software: { label: "Custom software", href: "/services/", words: ["software", "custom", "automation", "automate", "dashboard", "crm", "system", "billing", "booking"] },
  erp: { label: "ADTENZ school management & ERP", href: "/products/#adtenz", words: ["erp", "school management", "attendance", "rfid", "fees", "fee", "students", "student", "adtenz", "timetable", "report card", "payroll", "inventory", "hr"] },
  social: { label: "Social media management", href: "/services/", words: ["social", "instagram", "facebook", "reels", "reel", "marketing", "posts", "branding", "followers", "content", "youtube"] },
  marsiya: { label: "Kashmiri Marsiya App", href: "/products/#marsiya", words: ["marsiya", "noha", "zakir", "elegy", "recitation"] },
};

const STOPWORDS = new Set(["a", "an", "the", "is", "are", "am", "was", "were", "be", "to", "of", "in", "on", "for", "and", "or", "do", "does", "did",
  "you", "your", "yours", "we", "our", "i", "me", "my", "it", "its", "this", "that", "can", "could", "would", "will", "should", "please",
  "with", "about", "what", "which", "who", "how", "any", "some", "have", "has", "get", "want", "need", "like", "just", "also", "from",
  "at", "by", "us", "there", "they", "them", "so", "if", "hi", "hello", "hey", "adts", "technologies", "tell", "know", "make", "build",
  "give", "show", "let", "see", "kindly", "sir", "maam", "really", "one", "im", "ok", "okay", "thanks", "thank"]);

function normalize(s: string) {
  return s.toLowerCase().replace(/e-commerce/g, "ecommerce").replace(/['’]/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ").replace(/\s+/g, " ").trim();
}

function stem(w: string) {
  if (w.length <= 3) return w;
  for (const [suffix, rep] of [["ies", "y"], ["ing", ""], ["ed", ""], ["es", ""], ["s", ""]] as const) {
    if (!w.endsWith(suffix) || w.length - suffix.length < 3) continue;
    // "boxes", "classes" lose "es" but "websites", "services" only lose "s"; "business" keeps its "ss"
    if (suffix === "es" && !/(s|x|z|ch|sh)es$/.test(w)) continue;
    if (suffix === "s" && w.endsWith("ss")) return w;
    return w.slice(0, -suffix.length) + rep;
  }
  return w;
}

function tokens(s: string, keepStop = false) {
  return normalize(s).split(" ").filter((w) => w && (keepStop || !STOPWORDS.has(w))).map(stem);
}

const splitList = (s: string, sep: string) => s.split(sep === "\n" ? /\r\n|\r|\n/ : sep).map((x) => x.trim()).filter(Boolean);
const uniq = <T,>(a: T[]) => [...new Set(a)];

function scoreQa(qa: KbEntry, qNorm: string, qTok: string[]): [number, number, boolean] {
  const phrases = [qa.question, ...splitList(qa.alternatives, "\n")];
  if (phrases.some((p) => normalize(p) === qNorm)) return [100, 1, true];
  if (!qTok.length) return [0, 0, false];

  let score = 0, phraseHit = false;
  const vocab = new Set<string>();
  const qUnique = uniq(qTok);
  for (const p of phrases) {
    const pn = normalize(p);
    const pTok = tokens(p);
    pTok.forEach((t) => vocab.add(t));
    if (pn.includes(" ") && ` ${qNorm} `.includes(` ${pn} `)) { score = Math.max(score, pn.split(" ").length >= 3 ? 60 : 50); phraseHit = true; }
    if (pTok.length) {
      const pu = uniq(pTok);
      const common = qUnique.filter((t) => pu.includes(t)).length;
      const overlap = (common / Math.max(qUnique.length, 1)) * 0.6 + (common / Math.max(pu.length, 1)) * 0.4;
      score = Math.max(score, Math.round(overlap * 50));
    }
  }

  const qSet = new Set(qTok);
  const covered = new Set<string>();
  let decisive = false;
  for (const kw of splitList(qa.keywords, ",")) {
    const isDecisive = kw.startsWith("!");
    const kTok = tokens(kw.replace(/^!/, ""), true).filter((t) => !STOPWORDS.has(t));
    if (!kTok.length) continue;
    kTok.forEach((t) => vocab.add(t));
    if (kTok.every((t) => qSet.has(t))) {
      score += kTok.length > 1 ? 18 : 11;
      kTok.forEach((t) => covered.add(t));
      if (isDecisive) decisive = true;
    }
  }
  if (decisive) score += 45;
  const coverage = qUnique.filter((t) => vocab.has(t)).length / qUnique.length;
  score += Math.round((covered.size / qUnique.length) * 16);
  return [Math.min(score, 100) + (decisive ? 50 : 0), coverage, phraseHit || decisive];
}

export function recommendServices(question: string, context: string[] = [], qaRecommend = ""): KbRec[] {
  const qNorm = ` ${normalize(question)} `;
  const keys = new Set<string>();
  for (const [key, svc] of Object.entries(SERVICES)) {
    if (svc.words.some((w) => qNorm.includes(` ${normalize(w)} `) || qNorm.includes(` ${normalize(w)}s `))) keys.add(key);
  }
  splitList(qaRecommend, ",").forEach((k) => SERVICES[k] && keys.add(k));
  for (const c of context) {
    const cn = ` ${normalize(c)} `;
    for (const [key, svc] of Object.entries(SERVICES)) if (svc.words.some((w) => cn.includes(` ${normalize(w)} `))) keys.add(key);
  }
  return [...keys].slice(0, 3).map((k) => ({ key: k, label: SERVICES[k].label, href: SERVICES[k].href }));
}

export const FALLBACK_ANSWER = "I'm not sure I have the right answer to that. Send us a quick enquiry and someone from ADTS will reply to you personally.";

export function answerLocally(question: string, context: string[] = []): KbReply & { score: number } {
  const qNorm = normalize(question);
  const qTok = tokens(question);
  const scored = KB.map((qa) => {
    const [score, coverage, phrase] = scoreQa(qa, qNorm, qTok);
    return { qa, score, eligible: phrase || coverage >= 0.6 };
  }).sort((a, b) => Number(b.eligible) - Number(a.eligible) || b.score - a.score);

  const best = scored[0];
  const second = scored[1]?.eligible ? scored[1].score : 0;
  const answered = !!best && best.eligible && best.score >= ANSWER_MIN_SCORE && (best.score >= 40 || best.score - second >= 4);
  const related = scored.slice(answered ? 1 : 0, 7).filter((s) => s.score >= 12).slice(0, 3).map((s) => ({ id: s.qa.id, question: s.qa.question }));

  if (!answered) {
    return { answered: false, score: best?.score ?? 0, qa_id: null, answer: FALLBACK_ANSWER, recommendations: recommendServices(question, context), related };
  }
  const qa = best.qa;
  return {
    answered: true, score: best.score, qa_id: qa.id, matched_question: qa.question, answer: qa.answer,
    cta: qa.cta ?? null, recommendations: recommendServices(question, context, qa.recommend), related,
  };
}

/* Small talk the FAQ shouldn't have to handle. */
const GREETING = /^(hi+|hello+|hey+|salam|assalam[ou]? ?alaikum|aoa|good (morning|afternoon|evening)|yo|hola|namaste)[\s!.,]*$/i;
const THANKS = /^(thanks?|thank you|thx|ty|great|ok(ay)?|cool|nice|perfect|got it)[\s!.,]*(so much|a lot)?[\s!.,]*$/i;

export function smallTalk(q: string): string | null {
  const t = q.trim();
  if (GREETING.test(t)) return "Hello! I can tell you about our websites, mobile apps, custom software, ADTENZ school management and social media — or the companies we've worked with. What would you like to know?";
  if (THANKS.test(t)) return "You're welcome! Ask me anything else, or send an enquiry whenever you're ready — the first consultation is free.";
  return null;
}
