<?php
/* php backend/tests/assistant-cases.php — checks the matcher against realistic phrasings */
require dirname(__DIR__) . '/api/lib/core.php';
require dirname(__DIR__) . '/api/lib/assistant.php';

$cases = [
  ['what do you do?', 1], ['what services do you offer', 1], ['How can you help my business', 1],
  ['I need a website for my school', 2], ['can you make our school website?', 2], ['school website with admissions', 2],
  ['what is adtenz', 3], ['tell me about your school management software', 3], ['do you have a school erp', 3],
  ['how does rfid attendance work', 4], ['automatic attendance with id cards', 4], ['students tap card attendance', 4],
  ['will parents get attendance notifications', 5], ['is there a parent app', 5],
  ['can you build an android app', 6], ['I want an iOS app for my shop', 6], ['mobile app development', 6],
  ['marsiya app', 7], ['where can I listen to noha', 7],
  ['do you make custom software', 8], ['I need an ERP for my business', 8], ['inventory and billing system', 8],
  ['can you manage our instagram', 9], ['social media marketing for my school', 9], ['reels for my brand', 9],
  ['how much do you charge', 10], ['website price?', 10], ['what is the cost of an app', 10], ['give me a quote', 10],
  ['how long will it take', 11], ['when can you deliver my website', 11],
  ['where are you located', 12], ['are you in srinagar', 12],
  ['is adts government recognised', 13], ['are you a registered company', 13],
  ['how do i contact you', 14], ['what is your whatsapp number', 14], ['book a consultation', 14], ['i want to talk to someone', 14],
  ['can i see a demo of adtenz', 15], ['free trial of your school software', 15],
  ['can you build an online store', 16], ['ecommerce website for my products', 16], ['i want to sell online', 16],
  ['show me your portfolio', 17], ['examples of your work', 17],
  ['which schools have you worked with', 18],
  ['do you work with ngos', 19], ['website for a charity trust', 19],
  ['what happens after i send an enquiry', 20], ['what are the next steps', 20],
  // mixed questions: the intent (price, time, demo) wins over the service mentioned
  ['How much does a mobile app cost?', 10], ['price of a school website', 10], ['cost of an ecommerce store', 10],
  ['how long does it take to build an app', 11], ['can i get a demo of the attendance system', 15],
  // should fall back to the enquiry form
  ['do you sell laptops', null], ['what is the weather in kashmir', null], ['can you fix my car', null], ['asdf qwerty', null], ['hiring interns?', null],
];
$pass = 0; $fails = [];
foreach ($cases as [$q, $want]) {
  $r = assistant_answer($q);
  $got = $r['answered'] ? $r['qa_id'] : null;
  if ($got === $want) $pass++; else $fails[] = sprintf('  %-48s want %-4s got %-4s (score %d)', $q, var_export($want, true), var_export($got, true), $r['score'] ?? 0);
}
printf("%d/%d passed\n%s\n", $pass, count($cases), implode("\n", $fails));
exit($fails ? 1 : 0);
