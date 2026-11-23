/* Single source of truth for the portfolio (home showcase + /portfolio page).
   Descriptions only state what is visible on each real project. Add `url` once a
   live address is confirmed — the "Visit website" button appears automatically. */

export type Category = "websites" | "apps" | "software" | "products";

export type Project = {
  id: string;
  name: string;
  /** short label for lists */
  tag: string;
  /** longer label for cards */
  category: string;
  desc: string;
  cats: Category[];
  visual: "web" | "marsiya" | "adtenz";
  img?: string;
  url?: string;
  /** not officially launched — shown as a preview */
  preview?: boolean;
};

export const FILTERS: { id: "all" | Category; label: string }[] = [
  { id: "all", label: "All" },
  { id: "websites", label: "Websites" },
  { id: "apps", label: "Apps" },
  { id: "software", label: "Software" },
  { id: "products", label: "Products" },
];

export const PROJECTS: Project[] = [
  {
    id: "heritage",
    name: "My Heritage School",
    tag: "Education / Website",
    category: "Education · School website",
    desc: "A school website for The Heritage School, Choora Hygam — admissions, campus life, events, news and careers in one place.",
    cats: ["websites"],
    visual: "web",
    img: "/work/heritage.jpg",
  },
  {
    id: "marsiya",
    name: "Kashmiri Marsiya App",
    tag: "Mobile Application",
    category: "Mobile application · Digital preservation",
    desc: "A platform that brings Kashmiri Marsiya, Noha and Zakir recitations — audio and written collections — to mobile devices.",
    cats: ["apps", "products"],
    visual: "marsiya",
    img: "/work/marsiya-suite.jpg",
  },
  {
    id: "mehdi",
    name: "Aga Syed Ruhullah Mehdi",
    tag: "Public Information / Website",
    category: "Website · Public information",
    desc: "The official website of Aga Syed Ruhullah Mehdi — his work, news, speeches and writings, a photo gallery and a way for supporters to join the movement.",
    cats: ["websites"],
    visual: "web",
    img: "/work/mehdi.jpg",
    url: "https://ruhullahmehdi.com",
  },
  {
    id: "pioneer",
    name: "Pioneer Institute of Learning",
    tag: "Education / Website",
    category: "Education · School website",
    desc: "A school website with admissions, notices, a gallery and a video introduction to the school.",
    cats: ["websites"],
    visual: "web",
    img: "/work/pioneer.jpg",
  },
  {
    id: "littlebuds",
    name: "Little Buds Public School",
    tag: "Education / Website",
    category: "Education · Website development",
    desc: "A modern digital presence that helps the school communicate with parents and students.",
    cats: ["websites"],
    visual: "web",
    img: "/work/littlebuds.jpg",
  },
  {
    id: "adtenz",
    name: "ADTENZ",
    tag: "School Management Software",
    category: "Software · School management",
    desc: "Our school management software, with RFID card attendance — students tap their card and attendance is marked.",
    cats: ["software", "products"],
    visual: "adtenz",
  },
  {
    id: "valleydecants",
    name: "Valley Decants",
    tag: "E-commerce / Website",
    category: "E-commerce · Online shopping",
    desc: "A custom shopping platform built for a perfume business.",
    cats: ["websites"],
    visual: "web",
    img: "/work/valleydecants.jpg",
  },
  {
    id: "jamiatuz",
    name: "Jamiatuz Zahra",
    tag: "Education / Website",
    category: "Education · Institution website",
    desc: "A website for a girls' madrasa established in 1994, presenting its courses, founders and announcements.",
    cats: ["websites"],
    visual: "web",
    img: "/work/jamiatuz.jpg",
  },
  {
    id: "arshad",
    name: "Dr Syed Arshad Abbas Memorial Trust",
    tag: "NGO / Website",
    category: "NGO · Website",
    desc: "A website for a memorial trust presenting its programmes, camps, blood donation drives and events.",
    cats: ["websites"],
    visual: "web",
    img: "/work/arshad.jpg",
  },
  {
    id: "mohalla",
    name: "Mohalla Paatshala Foundation",
    tag: "NGO / Website",
    category: "NGO · Website",
    desc: "A website for a registered NGO empowering children through education, with donation support.",
    cats: ["websites"],
    visual: "web",
    img: "/work/mohalla.jpg",
  },
  {
    id: "dreamers",
    name: "Dreamers Institute",
    tag: "Education / Website",
    category: "Education · Mentorship website",
    desc: "A website for a mentorship programme helping young people learn, connect and innovate.",
    cats: ["websites"],
    visual: "web",
    img: "/work/dreamers.jpg",
  },
  {
    id: "truelink",
    name: "Truelink Solutions",
    tag: "Business / Website",
    category: "Business · BPO company website",
    desc: "A website for a Kashmir-based BPO company offering call centre, customer support, back-office and IT-enabled services.",
    cats: ["websites"],
    visual: "web",
    img: "/work/truelink.jpg",
  },
  {
    id: "blessup",
    name: "Blessup Holidays",
    tag: "Travel / Website",
    category: "Travel · Kashmir tour packages",
    desc: "A cinematic travel website for Kashmir holidays — houseboats, honeymoon trips and tour packages, a scrolling journey through the valley and trip planning straight to WhatsApp.",
    cats: ["websites"],
    visual: "web",
    img: "/work/blessup.jpg",
  },
  {
    id: "afaan",
    name: "Aafaan Tour & Travel",
    tag: "Travel / Website",
    category: "Travel · Tour & travel website",
    desc: "A travel website for Kashmir journeys, with a trip planner that sends travel details straight to WhatsApp.",
    cats: ["websites"],
    visual: "web",
    img: "/work/afaan.jpg",
  },
  {
    id: "safarehidayat",
    name: "Safar-e-Hidayat",
    tag: "Travel / Website",
    category: "Travel · Ziyarat tours website",
    desc: "A website for a Ziyarat tours company, presenting journeys to the sacred destinations of Iraq and Iran, with a planner that sends trip details to WhatsApp.",
    cats: ["websites"],
    visual: "web",
    img: "/work/safarehidayat.jpg",
    url: "https://safarehidayat.com",
  },
  {
    id: "zamzam",
    name: "Zam Zam Agriserve",
    tag: "Business / Website",
    category: "Business · Website",
    desc: "A website for an orchard installation company, with services, products and consultation booking.",
    cats: ["websites"],
    visual: "web",
    img: "/work/zamzam.jpg",
  },
];

/** Projects featured on the home page per filter (order matters). */
export const HOME_FEATURED: Record<"all" | Category, string[]> = {
  all: ["heritage", "marsiya", "mehdi", "pioneer"],
  websites: ["heritage", "mehdi", "pioneer", "littlebuds"],
  apps: ["marsiya"],
  software: ["adtenz"],
  products: ["adtenz", "marsiya"],
};

export const byId = (id: string) => PROJECTS.find((p) => p.id === id)!;
