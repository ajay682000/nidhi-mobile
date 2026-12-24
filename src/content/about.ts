// Words for the About screen. PRIVACY.md, store/listing.md and the website's
// src/app/privacy/page.tsx must say the same (tests/about.test.ts checks).

export const NOT_GOVERNMENT = "Nidhi is an independent app. It isn't made by, linked to or approved by any government body, bank or tax authority, and it can't open accounts, file returns or make payments.";

export const ESTIMATES = "Results are estimates to help you plan, not financial, tax or legal advice. Rates and rules change, so check with the official source or your bank before you act.";

export const SOURCES: { about: string; name: string; url: string }[] = [
  { about: "Income tax, HRA and TDS", name: "Income Tax Department", url: "https://www.incometax.gov.in" },
  { about: "PPF, Sukanya Samriddhi, NSC and Post Office MIS", name: "National Savings Institute", url: "https://www.nsiindia.gov.in" },
  { about: "Post Office schemes", name: "India Post", url: "https://www.indiapost.gov.in" },
  { about: "Provident fund and EPS pension", name: "EPFO", url: "https://www.epfindia.gov.in" },
  { about: "NPS", name: "PFRDA", url: "https://www.pfrda.org.in" },
  { about: "GST", name: "GST portal", url: "https://www.gst.gov.in" },
  { about: "Gratuity and labour codes", name: "Ministry of Labour & Employment", url: "https://labour.gov.in" },
  { about: "Inflation and interest rates", name: "Reserve Bank of India", url: "https://www.rbi.org.in" },
];

export const PRIVACY_DATE = "24 December 2026";

export const PRIVACY: [lead: string, text: string][] = [
  ["What we collect:", "nothing. Nidhi has no accounts, no ads, no analytics and no tracking, and we never receive what you type."],
  ["What stays on your phone:", "the last numbers you typed into each calculator, so they're there next time. The Reset button in a calculator puts back its starting numbers, and deleting the app deletes them all."],
  ["Phone backups:", "if you back up your iPhone or iPad, that backup can include the app's saved numbers. It's held by you and Apple, not by us. On Android the app is left out of backups."],
  ["Copying:", "a result goes to your phone's clipboard only when you tap a Copy button."],
  ["Links:", "links to official websites open in your browser, and those sites have their own privacy policies."],
  ["App stores:", "Apple and Google may give us totals such as installs, and crash reports if you've agreed to share them with developers. These don't include the numbers you type."],
  ["Children:", "the app is for a general audience and collects no data from anyone, children included."],
  ["Changes:", "if this policy changes, the new version and its date will appear here."],
];

export const CONTACT = "https://github.com/ajay682000/nidhi/issues";
