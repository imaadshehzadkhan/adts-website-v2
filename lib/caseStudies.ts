/* Case studies. Only facts visible in each real project are used — sections,
   features and purpose. No invented metrics or outcomes: add verified results
   to `results` when you have them and they will be shown. */
import { PROJECTS, type Project } from "./projects";

export type CaseStudy = {
  id: string;
  sector: string;
  services: string[];
  goal: string;
  delivered: string[];
  gallery: string[];
  results?: string[];
};

const CS: CaseStudy[] = [
  {
    id: "heritage", sector: "Education", services: ["Website design", "Website development"],
    goal: "Give parents and students one clear, modern place for admissions, events, news and campus life.",
    delivered: ["Admissions and enquiry pages with an Apply Now call to action", "Events & News section", "Campus and Resources pages", "Careers and Login areas", "Virtual tour entry point", "Mobile-friendly design"],
    gallery: ["/work/heritage.jpg"],
  },
  {
    id: "marsiya", sector: "Culture & community", services: ["Mobile app design", "App development"],
    goal: "Bring Kashmiri Marsiya, Noha and Zakir recitations to mobile, so audio and written collections are easy to find and enjoy.",
    delivered: ["Elegies & Recitations library", "Search across Marsiya, Noha and reciters", "Podcasts and episodes", "Recommended Zakirs and Noha Khwans", "Audio collection with recent and popular filters", "Android and iOS apps"],
    gallery: ["/work/marsiya-suite.jpg", "/work/marsiya-home.jpg", "/work/marsiya-list.jpg"],
  },
  {
    id: "mehdi", sector: "Public information", services: ["Website design", "Website development"],
    goal: "Give Aga Syed Ruhullah Mehdi one official home for his public work, beliefs and news, and let supporters join the movement.",
    delivered: ["Bold, full-screen hero with Join the Movement call to action", "Latest news from the ground, linking to the original reports", "In His Words: articles, speeches, videos and podcasts", "The People's Mandate: election record with sources", "Photo gallery", "Supporter sign-up form"],
    gallery: ["/work/mehdi.jpg"],
  },
  {
    id: "pioneer", sector: "Education", services: ["Website design", "Website development"],
    goal: "Introduce the school to families with a warm, image-led website and keep them updated with notices.",
    delivered: ["Admissions section", "Notices for parents", "Photo gallery", "Video introduction to the school", "School and About pages", "Mobile-friendly design"],
    gallery: ["/work/pioneer.jpg"],
  },
  {
    id: "littlebuds", sector: "Education", services: ["Website design", "Website development"],
    goal: "Create a confident digital presence that helps the school communicate with parents and students.",
    delivered: ["Admissions with Apply Now", "Virtual tour", "Events & News", "Campus and Resources sections", "Careers and Login areas", "Mobile-friendly design"],
    gallery: ["/work/littlebuds.jpg"],
  },
  {
    id: "valleydecants", sector: "Retail & e-commerce", services: ["E-commerce design", "Online store development"],
    goal: "Give a perfume business its own online store to showcase decants and perfume oils and sell directly to customers.",
    delivered: ["Product catalogue by category (Decants, Perfume Oils, Mens, Womens)", "Product search", "Cart and checkout flow", "Customer accounts", "WhatsApp support button"],
    gallery: ["/work/valleydecants.jpg"],
  },
  {
    id: "jamiatuz", sector: "Education", services: ["Website design", "Website development"],
    goal: "Present a long-established girls' madrasa, its founders and courses with dignity and clarity.",
    delivered: ["Courses section", "Founders page", "Announcements", "Gallery", "English and Arabic headings"],
    gallery: ["/work/jamiatuz.jpg"],
  },
  {
    id: "arshad", sector: "NGO", services: ["Website design", "Website development"],
    goal: "Share the trust's programmes, camps and blood donation drives, and invite the community to take part.",
    delivered: ["Programmes and Camps pages", "Events and Gallery", "Donate Blood section", "Testimonials", "Full-width image slider"],
    gallery: ["/work/arshad.jpg"],
  },
  {
    id: "mohalla", sector: "NGO", services: ["Website design", "Website development"],
    goal: "Explain the foundation's mission to empower children through education and make it easy to support.",
    delivered: ["Centers page", "Get Involved section", "Donation call to action", "Impact story feature", "About page"],
    gallery: ["/work/mohalla.jpg"],
  },
  {
    id: "dreamers", sector: "Education", services: ["Website design", "Website development"],
    goal: "Help young people discover the mentorship programme and sign up as mentees.",
    delivered: ["Programmes and Impact pages", "Register as Mentee flow", "Blog", "Get Involved section", "Login area"],
    gallery: ["/work/dreamers.jpg"],
  },
  {
    id: "truelink", sector: "Business services", services: ["Website design", "Website development"],
    goal: "Present a Kashmir-based BPO company and its call centre, customer support, back-office and IT-enabled services to businesses looking for a reliable partner.",
    delivered: ["Services and Industries pages", "Careers section", "Get in Touch call to action", "Click-to-call phone number in the header", "Mobile-friendly design"],
    gallery: ["/work/truelink.jpg"],
  },
  {
    id: "afaan", sector: "Travel & tourism", services: ["Website design", "Website development"],
    goal: "Help travellers discover journeys from the valleys of Kashmir and beyond, and plan a trip with the team in a few taps.",
    delivered: ["Full-screen video hero", "Trip planner: destination, travel type, travellers and month", "Send trip details on WhatsApp", "Services and Testimonials sections", "Book a consultation button"],
    gallery: ["/work/afaan.jpg"],
  },
  {
    id: "blessup", sector: "Travel & tourism", services: ["Website design", "Website development", "Animation"],
    goal: "Show travellers the magic of Kashmir and turn that feeling into a trip planned with the Blessup team on WhatsApp.",
    delivered: ["Cinematic hero over Dal Lake with a quick trip-quote bar", "Scrolling horizontal journey through Kashmir's destinations", "Tour packages with day-by-day itineraries", "Gallery, About and Contact pages", "Smooth scrolling and rich motion throughout", "WhatsApp and call buttons on every page"],
    gallery: ["/work/blessup.jpg"],
  },
  {
    id: "safarehidayat", sector: "Travel & tourism", services: ["Website design", "Website development"],
    goal: "Help pilgrims discover thoughtfully planned Ziyarat journeys to Iraq and Iran, and start planning a trip in a few taps.",
    delivered: ["Full-screen hero showing the sacred shrines, with a Now Showing caption", "Ziyarat Packages and Arbaeen pages", "Nā'ib al-Ziyārah section", "Trip planner: destination, Ziyarat type, travellers and month", "Send trip details on WhatsApp", "Testimonials and Contact sections"],
    gallery: ["/work/safarehidayat.jpg"],
  },
  {
    id: "zamzam", sector: "Agriculture", services: ["Website design", "Website development"],
    goal: "Explain an orchard installation company's services and products, and let farmers book a consultation.",
    delivered: ["Services and Products pages", "Portfolio of orchards", "Blog", "Book a Consultation call to action", "WhatsApp and Facebook links"],
    gallery: ["/work/zamzam.jpg"],
  },
];

export type FullCaseStudy = CaseStudy & { project: Project };

export const CASE_STUDIES: FullCaseStudy[] = CS.map((c) => ({ ...c, project: PROJECTS.find((p) => p.id === c.id)! }));
export const caseStudy = (id: string) => CASE_STUDIES.find((c) => c.id === id);
