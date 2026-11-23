-- ADTS Assistant — the 20 starter questions. Edit them any time from Dashboard → Assistant.
-- Answers only state facts the website already states; prices and timelines are never invented.
SET NAMES utf8mb4;

INSERT INTO assistant_qa (sort_order, question, answer, keywords, alternatives, recommend, cta_label, cta_href, updated_at) VALUES
(1, 'What services does ADTS Technologies offer?',
 'We build modern websites, Android & iOS apps, custom software and ERP systems, and we manage social media for schools, businesses and NGOs. We also make our own products: ADTENZ (school management with RFID attendance) and the Kashmiri Marsiya App.',
 'services,offer,what do you do,what you do,provide,help with,help my business',
 'what do you do\nwhat can you build\nwhat services do you provide\nhow can you help me\nhow can you help my business\nwhat does adts do\ntell me about adts',
 'website,app,software,social', 'See our services', '/services/', UTC_TIMESTAMP()),

(2, 'Do you build websites for schools?',
 'Yes — school websites are one of the things we do most. They include admissions and enquiry pages, notices, events and news, galleries and virtual tours, and they work well on phones. We have built sites for The Heritage School, Little Buds Public School and Pioneer Institute of Learning.',
 'school website,school site,school,admissions,notices,website for school',
 'can you make a website for my school\nschool website\nwebsite for our school\ndo you work with schools',
 'website,erp,social', 'School solutions', '/services/#schools', UTC_TIMESTAMP()),

(3, 'What is ADTENZ?',
 'ADTENZ is our own school management software. Students tap their RFID ID card and attendance is recorded instantly, while the admin and teacher dashboard, fee management, student records and the ADTENZ app all stay in sync.',
 'adtenz,school management,school software,school erp,school system',
 'tell me about adtenz\nwhat is your school management software\nschool management system\nschool erp',
 'erp', 'Explore ADTENZ', '/products/#adtenz', UTC_TIMESTAMP()),

(4, 'How does RFID card attendance work?',
 'Each student taps their RFID ID card on a reader. ADTENZ marks them present straight away — no registers or roll call — the dashboard updates live for admins and teachers, and attendance is shown in the ADTENZ app.',
 'rfid,attendance,card,tap,biometric,roll call,register',
 'how does attendance work\nrfid attendance\nautomatic attendance for students\nid card attendance\nattendance system',
 'erp', 'See how it works', '/products/#adtenz', UTC_TIMESTAMP()),

(5, 'Can parents see updates in the ADTENZ app?',
 'The ADTENZ app brings school information and updates to mobile, including attendance once a student taps their card. Ask us for a demo and we will show you exactly what parents and staff see.',
 'parents,app,updates,notification,adtenz app,mobile',
 'do parents get notified\nparent app\nwill parents know attendance\nadtenz mobile app',
 'erp,app', 'Request a demo', '/contact/', UTC_TIMESTAMP()),

(6, 'Do you build mobile apps?',
 'Yes. We design and build Android and iOS apps end to end — for example the Kashmiri Marsiya App, which is available on both platforms.',
 'mobile app,app,android,ios,iphone,play store,app store,application',
 'can you make an app\napp development\nandroid app\nios app\nbuild an app for my business',
 'app', 'Mobile apps', '/services/', UTC_TIMESTAMP()),

(7, 'What is the Kashmiri Marsiya App?',
 'It is our app for Kashmiri Marsiya, Noha and Zakir recitations — an audio and written library with search, recommended reciters, podcasts and popular/recent filters. It is a platform for cultural preservation, available on Android and iOS.',
 'marsiya,noha,zakir,elegy,recitation,kashmiri marsiya',
 'marsiya app\nnoha app\ntell me about the marsiya app\nwhere can i listen to marsiya',
 'marsiya', 'About the app', '/products/#marsiya', UTC_TIMESTAMP()),

(8, 'Do you build custom software and ERP systems?',
 'Yes. We build software around the way you actually work — dashboards, automation and ERP systems that connect departments such as finance, HR & staff, inventory, attendance, fees and reports in one place.',
 'custom software,software,erp,system,automation,dashboard,crm,inventory,hr,payroll,billing',
 'can you build software for my business\nerp system\nmanagement system\nbusiness software\nautomate my work',
 'software,erp', 'Talk about your system', '/contact/', UTC_TIMESTAMP()),

(9, 'Do you manage social media?',
 'Yes. We plan, create and publish content — reels and short videos, event coverage, regular posts and branding — so schools and businesses stay visible on Instagram and Facebook.',
 'social media,instagram,facebook,reels,marketing,posts,branding,content,followers',
 'social media management\ncan you handle our instagram\nreels for my school\ndigital marketing',
 'social', 'Social media', '/services/', UTC_TIMESTAMP()),

(10, 'How much does a website or app cost?',
 'Every project is priced on its scope, so we don''t publish fixed prices. Tell us what you need and we''ll give you a clear proposal — the first consultation is free.',
 '!price,!cost,!pricing,!charges,!fee,!rate,!budget,!quote,!quotation,!how much,!expensive,!cheap',
 'how much do you charge\nwhat is the price of a website\nwebsite cost\napp price\nget a quote',
 '', 'Get a proposal', '/contact/', UTC_TIMESTAMP()),

(11, 'How long does a project take?',
 'It depends on what we are building. Once we understand your needs we share a plan with the scope and next steps, including the timeline, before work starts.',
 '!how long,!timeline,!duration,!deadline,!how quickly,time,days,weeks,months,delivery,fast',
 'how much time will it take\nwhen will my website be ready\nproject timeline\nhow quickly can you deliver',
 '', 'Start with a consultation', '/contact/', UTC_TIMESTAMP()),

(12, 'Where are you based?',
 'ADTS Technologies is based in Kashmir, India. You can reach us by email at info@adtstechnologies.com or on WhatsApp at +91 88991 99441.',
 'where,location,located,based,office,address,kashmir,srinagar,india',
 'where is your office\nwhere are you located\nare you in kashmir\nlocation',
 '', 'Contact us', '/contact/', UTC_TIMESTAMP()),

(13, 'Is ADTS Technologies a registered company?',
 'Yes — ADTS Technologies is a government recognised startup based in Kashmir: a team of engineers and creators building world-class digital products.',
 'registered,government,recognised,recognized,startup,legit,genuine,trust,company',
 'are you government recognised\nis adts a startup\nare you a real company\nabout adts',
 '', 'About us', '/about/', UTC_TIMESTAMP()),

(14, 'How do I contact you or book a consultation?',
 'Use the enquiry form on our contact page, email info@adtstechnologies.com, or message us on WhatsApp at +91 88991 99441. The first consultation is free.',
 'contact,call,phone,email,whatsapp,consultation,meeting,book,talk,reach,number',
 'how can i contact you\nbook a consultation\nwhat is your phone number\nwhatsapp number\ni want to talk to someone',
 '', 'Send an enquiry', '/contact/', UTC_TIMESTAMP()),

(15, 'Can I get a demo of ADTENZ?',
 'Yes. Send us a short enquiry with your school''s name and we''ll arrange a demo of ADTENZ — RFID attendance, the dashboard, fees and the app.',
 '!demo,!trial,try,show me,presentation,walkthrough',
 'adtenz demo\ncan i see a demo\nshow me the school software\nfree trial',
 'erp', 'Request a demo', '/contact/', UTC_TIMESTAMP()),

(16, 'Do you build online stores?',
 'Yes. We build e-commerce stores with product catalogues, search, cart and checkout, customer accounts and WhatsApp support — like the store we built for Valley Decants.',
 'ecommerce,e-commerce,online store,shop,store,sell online,cart,checkout,products',
 'can you make an online shop\necommerce website\nsell my products online\nshopping website',
 'ecommerce,website', 'See our work', '/portfolio/', UTC_TIMESTAMP()),

(17, 'Can I see examples of your work?',
 'Of course. Our portfolio shows the websites, apps and software we have built, and our case studies explain the goal behind each project and what we delivered.',
 'portfolio,examples,work,projects,samples,clients,previous,case studies',
 'show me your work\nyour portfolio\nprevious projects\nwho have you worked with',
 '', 'View the portfolio', '/portfolio/', UTC_TIMESTAMP()),

(18, 'Which schools have you worked with?',
 'We have built for The Heritage School, Pioneer Institute of Learning, Little Buds Public School, Jamiatuz Zahra and Dreamers Institute, among others.',
 'which schools,schools you worked,clients,heritage,pioneer,little buds,jamiatuz,dreamers',
 'which schools are your clients\nschools you have worked with\nyour school clients',
 'website,erp', 'Read the case studies', '/case-studies/', UTC_TIMESTAMP()),

(19, 'Do you work with NGOs and trusts?',
 'Yes. We build websites and campaign content for NGOs and trusts — for example the Dr Syed Arshad Abbas Memorial Trust and the Mohalla Paatshala Foundation.',
 'ngo,trust,charity,foundation,non profit,nonprofit,donation,welfare',
 'website for an ngo\ndo you help charities\nwork with trusts\nngo website',
 'website,social', 'NGO case studies', '/case-studies/', UTC_TIMESTAMP()),

(20, 'What happens after I send an enquiry?',
 'We read your message and get back to you, then we have a free consultation to understand your goals, and finally you get a clear plan with the scope and next steps.',
 'after,next,process,steps,how does it work,procedure,what happens',
 'what is your process\nwhat are the next steps\nhow do we start\nhow do you work',
 '', 'Send an enquiry', '/contact/', UTC_TIMESTAMP());
