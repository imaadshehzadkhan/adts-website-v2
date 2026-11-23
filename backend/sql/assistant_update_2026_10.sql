-- ADTS Assistant — update (last revised November 2026). Safe to run more than once:
-- re-importing it adds any missing answers and refreshes the wording of the ones below.
-- Covers clients (incl. Truelink Solutions, Aafaan Tour & Travel, Safar-e-Hidayat and ruhullahmehdi.com),
-- business and travel websites, hosting, mobile-friendly sites, redesigns, support, industries and the
-- assistant itself. Mirrors lib/assistantKb.ts (the built-in copy the site uses when this API is unreachable).
-- Import in phpMyAdmin after schema.sql and seed_assistant.sql.
SET NAMES utf8mb4;

UPDATE assistant_qa SET keywords = 'registered,government,recognised,recognized,startup,legit,genuine,trust,company', alternatives = 'are you government recognised\nis adts a startup\nare you a real company\nabout adts\nwho are you\nwhat is adts technologies', updated_at = UTC_TIMESTAMP() WHERE question = 'Is ADTS Technologies a registered company?';
UPDATE assistant_qa SET keywords = 'ecommerce,e-commerce,online store,shop,store,sell online,cart,checkout,products,valley decants', alternatives = 'can you make an online shop\necommerce website\nsell my products online\nshopping website', updated_at = UTC_TIMESTAMP() WHERE question = 'Do you build online stores?';
UPDATE assistant_qa SET keywords = 'portfolio,examples,work,projects,samples,previous,case studies', alternatives = 'show me your work\nyour portfolio\nprevious projects', updated_at = UTC_TIMESTAMP() WHERE question = 'Can I see examples of your work?';
UPDATE assistant_qa SET keywords = 'which schools,schools you worked,heritage,pioneer,little buds,jamiatuz,dreamers', updated_at = UTC_TIMESTAMP() WHERE question = 'Which schools have you worked with?';

INSERT INTO assistant_qa (sort_order, question, answer, keywords, alternatives, recommend, cta_label, cta_href, updated_at)
SELECT 21, 'Which companies have you worked with?', '', '', '', '', NULL, NULL, UTC_TIMESTAMP()
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM assistant_qa WHERE question = 'Which companies have you worked with?');
UPDATE assistant_qa SET
 answer = 'Our clients include The Heritage School, Pioneer Institute of Learning, Little Buds Public School, Jamiatuz Zahra, Dreamers Institute, Truelink Solutions, Aafaan Tour & Travel, Safar-e-Hidayat, Valley Decants, Zam Zam Agriserve, the Dr Syed Arshad Abbas Memorial Trust, the Mohalla Paatshala Foundation and Aga Syed Ruhullah Mehdi.',
 keywords = 'clients,client,companies,company you worked,customers,brands,businesses you worked,worked with,trust you,partners',
 alternatives = 'who have you worked with\nwho are your clients\nwhich companies trust you\nyour clients\nclient list\nwhich businesses have you worked with',
 recommend = '', cta_label = 'View the portfolio', cta_href = '/portfolio/', updated_at = UTC_TIMESTAMP()
WHERE question = 'Which companies have you worked with?';

INSERT INTO assistant_qa (sort_order, question, answer, keywords, alternatives, recommend, cta_label, cta_href, updated_at)
SELECT 22, 'Do you build websites for businesses?', '', '', '', '', NULL, NULL, UTC_TIMESTAMP()
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM assistant_qa WHERE question = 'Do you build websites for businesses?');
UPDATE assistant_qa SET
 answer = 'Yes. We build company websites that explain your services clearly and make it easy to get in touch — for example Truelink Solutions, a Kashmir-based BPO company (call centre, customer support and back-office services), and Zam Zam Agriserve, an orchard installation company.',
 keywords = 'business website,company website,corporate website,bpo,call center,call centre,truelink,zam zam,zamzam,agriserve,orchard',
 alternatives = 'website for my business\nwebsite for my company\ndid you build the truelink website\ntell me about truelink solutions\nbpo website',
 recommend = 'website', cta_label = 'Truelink case study', cta_href = '/case-studies/truelink/', updated_at = UTC_TIMESTAMP()
WHERE question = 'Do you build websites for businesses?';

INSERT INTO assistant_qa (sort_order, question, answer, keywords, alternatives, recommend, cta_label, cta_href, updated_at)
SELECT 23, 'Do you build websites for travel and tour companies?', '', '', '', '', NULL, NULL, UTC_TIMESTAMP()
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM assistant_qa WHERE question = 'Do you build websites for travel and tour companies?');
UPDATE assistant_qa SET
 answer = 'Yes. We built the website for Aafaan Tour & Travel — a full-screen video hero showing Kashmir and a trip planner that sends travel details straight to WhatsApp — and safarehidayat.com for Safar-e-Hidayat, which plans Ziyarat journeys to Iraq and Iran.',
 keywords = 'travel,tour,tours,tourism,trip,holiday,hotel,aafaan,afaan,travel agency,tour operator,travel business,tourism business,travel company,ziyarat,ziarat,pilgrimage,safar e hidayat,safarehidayat,hidayat,karbala,arbaeen,safarehidayat com,pilgrimage company,pilgrimage business,ziyarat company',
 alternatives = 'travel website\ntour and travel website\nwebsite for my travel agency\nwebsite for my travel business\nwebsite for tourism business\ndid you build the aafaan website\ntell me about aafaan tour and travel\nziyarat website\ndid you build the safar e hidayat website\ntell me about safar e hidayat\nwebsite for a ziyarat tour company\nwebsite for my pilgrimage company',
 recommend = 'website', cta_label = 'Aafaan case study', cta_href = '/case-studies/afaan/', updated_at = UTC_TIMESTAMP()
WHERE question = 'Do you build websites for travel and tour companies?';

INSERT INTO assistant_qa (sort_order, question, answer, keywords, alternatives, recommend, cta_label, cta_href, updated_at)
SELECT 24, 'Do you provide a domain and hosting?', '', '', '', '', NULL, NULL, UTC_TIMESTAMP()
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM assistant_qa WHERE question = 'Do you provide a domain and hosting?');
UPDATE assistant_qa SET
 answer = 'Yes — we can register your domain and set up hosting as part of your website project, so you don''t have to handle the technical side. Mention it in your enquiry and we''ll include it in your proposal.',
 keywords = 'domain,hosting,host,server,dot com,email setup,ssl,go live,launch',
 alternatives = 'do you provide hosting\ncan you buy a domain for me\nwho will host my website\ndomain and hosting',
 recommend = 'website', cta_label = 'Ask about hosting', cta_href = '/contact/', updated_at = UTC_TIMESTAMP()
WHERE question = 'Do you provide a domain and hosting?';

INSERT INTO assistant_qa (sort_order, question, answer, keywords, alternatives, recommend, cta_label, cta_href, updated_at)
SELECT 25, 'Will my website work on mobile phones?', '', '', '', '', NULL, NULL, UTC_TIMESTAMP()
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM assistant_qa WHERE question = 'Will my website work on mobile phones?');
UPDATE assistant_qa SET
 answer = 'Yes. Every website we build is designed for phones, tablets and computers, so visitors get a clean, readable experience on whatever device they use.',
 keywords = 'mobile friendly,responsive,phone,phones,tablet,mobile version,works on mobile',
 alternatives = 'is the website mobile friendly\nwill it work on phones\nresponsive website\nwill it look good on mobile',
 recommend = 'website', cta_label = 'See our work', cta_href = '/portfolio/', updated_at = UTC_TIMESTAMP()
WHERE question = 'Will my website work on mobile phones?';

INSERT INTO assistant_qa (sort_order, question, answer, keywords, alternatives, recommend, cta_label, cta_href, updated_at)
SELECT 26, 'Can you redesign my existing website?', '', '', '', '', NULL, NULL, UTC_TIMESTAMP()
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM assistant_qa WHERE question = 'Can you redesign my existing website?');
UPDATE assistant_qa SET
 answer = 'Yes. We can refresh the design of your current website or rebuild it completely, keeping the content that matters and improving how it looks and works on every device.',
 keywords = 'redesign,revamp,update my website,improve my website,existing website,old website,new look',
 alternatives = 'redesign my website\nmy website looks old\nupdate my existing site\nwebsite makeover',
 recommend = 'website', cta_label = 'Send your website', cta_href = '/contact/', updated_at = UTC_TIMESTAMP()
WHERE question = 'Can you redesign my existing website?';

INSERT INTO assistant_qa (sort_order, question, answer, keywords, alternatives, recommend, cta_label, cta_href, updated_at)
SELECT 27, 'Do you help after the website goes live?', '', '', '', '', NULL, NULL, UTC_TIMESTAMP()
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM assistant_qa WHERE question = 'Do you help after the website goes live?');
UPDATE assistant_qa SET
 answer = 'Yes — we can discuss ongoing updates, content and support as part of your project, so your website, app or software keeps serving you well after launch.',
 keywords = 'support,maintenance,maintain,after launch,updates,changes later,ongoing,amc',
 alternatives = 'do you provide support\nwebsite maintenance\nwho will update my website\nafter launch support',
 recommend = '', cta_label = 'Ask about support', cta_href = '/contact/', updated_at = UTC_TIMESTAMP()
WHERE question = 'Do you help after the website goes live?';

INSERT INTO assistant_qa (sort_order, question, answer, keywords, alternatives, recommend, cta_label, cta_href, updated_at)
SELECT 28, 'Did you build a website for Aga Syed Ruhullah Mehdi?', '', '', '', '', NULL, NULL, UTC_TIMESTAMP()
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM assistant_qa WHERE question = 'Did you build a website for Aga Syed Ruhullah Mehdi?');
UPDATE assistant_qa SET
 answer = 'Yes — we built ruhullahmehdi.com, his official website: news from the ground, his speeches and writings, his election record, a photo gallery and a sign-up for supporters to join the movement.',
 keywords = 'aga,ruhullah,mehdi,ruhullah mehdi,ruhullahmehdi,ruhullahmehdi com,member of parliament,mp,politician,parliament',
 alternatives = 'aga syed ruhullah mehdi website\nwebsite for an mp\npolitical website\nwebsite for a politician',
 recommend = 'website', cta_label = 'Read the case study', cta_href = '/case-studies/mehdi/', updated_at = UTC_TIMESTAMP()
WHERE question = 'Did you build a website for Aga Syed Ruhullah Mehdi?';

INSERT INTO assistant_qa (sort_order, question, answer, keywords, alternatives, recommend, cta_label, cta_href, updated_at)
SELECT 29, 'Is this assistant an AI?', '', '', '', '', NULL, NULL, UTC_TIMESTAMP()
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM assistant_qa WHERE question = 'Is this assistant an AI?');
UPDATE assistant_qa SET
 answer = 'I''m the ADTS Assistant. I answer common questions instantly from our knowledge base. For anything I can''t answer, send a quick enquiry and someone from the team replies personally.',
 keywords = 'assistant,chatbot,bot,ai,robot,real person,human',
 alternatives = 'are you a bot\nare you ai\nam i talking to a human\nwho am i talking to',
 recommend = '', cta_label = NULL, cta_href = NULL, updated_at = UTC_TIMESTAMP()
WHERE question = 'Is this assistant an AI?';

INSERT INTO assistant_qa (sort_order, question, answer, keywords, alternatives, recommend, cta_label, cta_href, updated_at)
SELECT 30, 'Do you only work with schools?', '', '', '', '', NULL, NULL, UTC_TIMESTAMP()
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM assistant_qa WHERE question = 'Do you only work with schools?');
UPDATE assistant_qa SET
 answer = 'No. Schools are a big part of our work, but we also build for businesses, NGOs and other organizations — from company websites and online stores to custom software and campaign content.',
 keywords = 'only schools,only work with schools,other industries,other sectors,not a school,non school,industries',
 alternatives = 'do you only work with schools\nonly schools\ndo you work with other industries\ni am not a school\nwhich industries do you work with',
 recommend = 'website,software', cta_label = 'See our work', cta_href = '/portfolio/', updated_at = UTC_TIMESTAMP()
WHERE question = 'Do you only work with schools?';

