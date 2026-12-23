// All website text that is not in the app: home page, About page, page titles, screenshot alt
// texts and the footer. Legal pages are copied word for word from the app's dist-legal folder;
// FAQ answers and contact details are read from the app's constants. Neither is here.
//
// Content rules: describe only what the V1 app really does. Never write: Play Store download
// buttons (only "Coming soon"), ratings, reviews, user counts, "100% safe", "bank-level
// security", that SAARTI gives, sells or arranges loans, takes payments or makes scores, or any
// link with CIBIL or a bank. Do not mention V2 features (Strategy, Debt Consolidation, Local
// Financer) or fetching a CIBIL report by PAN. No postal address anywhere. Figures on the CSS
// cards are always labelled "Example figures".

const PRODUCT_LINE = 'SAARTI is a product of Saarti Traders.';

const FOOTER_DISCLAIMER = 'SAARTI is an information and tracking tool. It is not a bank or lender, does not give loans, and is not linked to TransUnion CIBIL or any bank. It does not give financial advice.';

// Screenshot slots: assets/images/screens/<name>.webp. When a file is missing, the phone frame
// shows a placeholder with the label and "Screenshot coming soon".
const SCREENS = {
  login: { label: 'Sign in', alt: 'SAARTI sign-in screen with email and password' },
  home: { label: 'Home', alt: 'SAARTI Home screen with what is due this month and a summary of cards and loans' },
  'my-data': { label: 'My Data', alt: 'My Data tab listing the cards and loans you added' },
  'card-details': { label: 'Card details', alt: 'Card details with limit, outstanding, utilisation, statement and due dates' },
  'loan-details': { label: 'Loan details', alt: 'Loan details with balance, EMI, interest rate and EMIs paid' },
  'card-emi': { label: 'Card EMI', alt: 'Card form step where you add an EMI running on a credit card, with a check on the interest rate' },
  'monthly-due': { label: 'Monthly due', alt: 'Due tab with one monthly total and a Mark paid button for each bill' },
  cibil: { label: 'CIBIL', alt: 'CIBIL tab with the button to upload your own CIBIL report PDF' },
  compare: { label: 'Compare', alt: 'Compare tab showing CIBIL accounts next to the cards and loans you added' },
  'emi-calculator': { label: 'EMI calculator', alt: 'EMI calculator with EMI, total interest and a year-by-year plan' },
  'app-lock': { label: 'App lock', alt: 'App lock screen asking for a PIN or fingerprint' },
};

// Every FAQ question from the app goes in one of these categories. Questions are matched by
// their exact text (with SAARTI filled in). A question not listed here goes to the first
// category, and the build prints a warning. The order here is the order on the home page,
// which shows the first two of each category.
const FAQ_CATEGORIES = [
  {
    id: 'data',
    name: 'Data & privacy',
    questions: [
      'Is my data safe?',
      'Does SAARTI read my SMS, bank account or contacts?',
      'How do I download or delete my data and my account?',
      'How do I change my password, or reset it if I forgot it?',
      'I forgot my app PIN',
      'How do I contact you?',
    ],
  },
  {
    id: 'cibil',
    name: 'CIBIL report',
    questions: [
      'How do I get my CIBIL report PDF and what happens to it after I upload it?',
      'Is there a limit on CIBIL report uploads?',
    ],
  },
  {
    id: 'dues',
    name: 'Dues & reminders',
    questions: [
      'How is "Due This Month" calculated?',
      'How do bill reminders work?',
      'How do I mark a bill as paid, and why am I asked "Did you pay?"',
      'Why can the calculated due differ from my bank statement?',
      'Why is a card EMI not added to the total due?',
      'How do I add cards, card EMIs and loans?',
      'How do I edit or delete a card or loan?',
    ],
  },
  {
    id: 'loans',
    name: 'Cards & loans',
    questions: [
      'How do I add a credit line or overdraft?',
      'On a credit line, what are principal left, interest left and outstanding?',
    ],
  },
];

// <title> and meta description per page
const PAGES = {
  'index.html': {
    title: 'SAARTI – Track your credit cards, loans and EMIs',
    description: 'Track your credit cards, loans and EMIs in one place. SAARTI shows one monthly total, reminds you before due dates and matches your records with your own CIBIL report.',
  },
  'privacy-policy.html': {
    title: 'Privacy Policy | SAARTI',
    description: 'What personal data the SAARTI app collects, why, who handles it, how long it is kept and what you can do about it.',
  },
  'terms-and-conditions.html': {
    title: 'Terms of Service | SAARTI',
    description: 'The terms that apply when you use the SAARTI app.',
  },
  'delete-account.html': {
    title: 'Delete your account | SAARTI',
    description: 'How to delete your SAARTI account and all your data, in the app or by email.',
  },
  'faq.html': {
    title: 'Help & FAQ | SAARTI',
    description: 'Answers to common questions about SAARTI: your data, your CIBIL report, monthly dues, bill reminders, cards and loans.',
  },
  'about.html': {
    title: 'About | SAARTI',
    description: 'Why SAARTI exists, what its name and logo mean, and what it is not. SAARTI is a product of Saarti Traders.',
  },
  'contact.html': {
    title: 'Contact | SAARTI',
    description: 'Contact SAARTI support or our Grievance Officer by email.',
  },
  '404.html': {
    title: 'Page not found | SAARTI',
    description: 'This page could not be found.',
  },
};

const HOME = {
  hero: {
    eyebrow: 'Debt & Financial Management',
    titleBefore: 'Every card and loan. ',
    titleEm: 'One clear',
    titleAfter: ' monthly total.',
    lead: 'SAARTI keeps your credit cards, loans and EMIs in one place, shows what is due this month, reminds you before due dates and matches your records with your own CIBIL report.',
    secondaryCta: 'See how it works',
    trust: ['No full card number, CVV or PIN', 'Made for India'],
    screen: 'home',
    chips: [
      { icon: 'bell', title: 'Bill reminder', text: '3 days before your due date' },
      { icon: 'chart', title: 'Utilisation', text: 'See how much of each card limit you use' },
    ],
  },

  steps: [
    { title: 'Add cards & loans', text: 'Type in your cards, bank loans and loans from friends, family or a local lender.' },
    { title: 'Upload your CIBIL PDF', text: 'Your own report is read once by AI, then the PDF is deleted.' },
    { title: 'Match & check', text: 'See what does not match and get a complaint letter draft to send yourself.' },
    { title: 'Pay on time', text: 'One monthly total, reminders, and full or part payments.' },
  ],

  features: {
    eyebrow: 'What SAARTI does',
    title: 'Everything you owe, in one app',
    // faq: exact app FAQ question for the "Learn more" link; null = no link
    items: [
      { icon: 'card', title: 'Credit cards', text: 'Limit, outstanding, utilisation, statement and due dates, and card EMIs for every card.', faq: 'How do I add cards, card EMIs and loans?' },
      { icon: 'bank', title: 'Loans', text: 'Bank loans, including a loan on a card, a credit line and an overdraft.', faq: 'How do I add a credit line or overdraft?' },
      { icon: 'users', title: 'Loans from people you know', text: 'Loans from friends, family or a local lender, repaid daily, weekly or monthly.', faq: null },
      { icon: 'calendar', title: 'One monthly total', text: 'One figure for what is due this month. Record a full payment or a part (extra) payment and it updates.', faq: 'How is "Due This Month" calculated?' },
      { icon: 'swap', title: 'Match with your CIBIL report', text: 'Put the cards and loans you added next to the accounts on your own CIBIL report.', faq: null },
      { icon: 'share', title: 'Share a CIBIL PDF into SAARTI', text: 'Have your CIBIL PDF in another app? Share it straight into SAARTI.', faq: 'How do I get my CIBIL report PDF and what happens to it after I upload it?' },
      { icon: 'file', title: 'Complaint letter draft', text: 'If something on your CIBIL report is wrong, get a letter draft that you send yourself from your own email.', faq: null },
      { icon: 'lock', title: 'App lock', text: 'Lock the app with a PIN and fingerprint. Your phone checks it; we never receive it.', faq: 'I forgot my app PIN' },
      { icon: 'calc', title: 'EMI calculator', text: 'Work out an EMI and the total interest from the amount, rate and tenure.', faq: null },
      { icon: 'download', title: 'Download your data', text: 'Get everything you saved in Excel or PDF, any time.', faq: 'How do I download or delete my data and my account?' },
      { icon: 'bell', title: 'Bill reminders', text: '3 days before, 1 day before and on the due date. No bank name or amount in the notification.', faq: 'How do bill reminders work?' },
    ],
  },

  cards: {
    eyebrow: 'Your cards',
    title: 'Every card in its own colour',
    text: 'Pick a colour for each card so you know it at a glance. Each one shows its limit, outstanding, what is left, and how much of the limit you use.',
    fan: [
      { colour: 'rose', last4: '1209', left: 'Card 4', right: 'Due 18th' },
      { colour: 'teal', last4: '5561', left: 'Card 3', right: 'Due 10th' },
      { colour: 'violet', last4: '7730', left: 'Card 2', right: 'Due 5th' },
      { colour: 'navy', last4: '4821', left: 'Card 1', right: 'Due 22nd' },
    ],
    meter: { limit: '₹1,00,000', outstanding: '₹11,000', percent: 11 },
    note: 'Example figures. We only ask for the last 4 digits of a card.',
  },

  due: {
    eyebrow: 'Monthly due',
    title: 'Know what to pay this month',
    text: 'SAARTI adds up every card bill and loan EMI into one number, and takes off what you have already paid.',
    screen: 'monthly-due',
    checks: [
      'Card bills and loan EMIs in one total',
      'Record a full payment or a part (extra) payment',
      'Reminders 3 days before, 1 day before and on the due date',
    ],
    paid: [
      { label: 'Card bill', pill: 'Paid', kind: 'ok' },
      { label: 'Loan EMI', pill: 'Due in 3 days', kind: 'soon' },
    ],
    remind: { title: 'Did you pay?', text: 'A due date passed. Tap Mark paid so your totals stay right.' },
  },

  cibil: {
    eyebrow: 'CIBIL report',
    title: 'Match your records with your own CIBIL report',
    tabs: [
      {
        label: '1 · Upload PDF',
        screen: 'cibil',
        title: 'Upload your own CIBIL report PDF',
        text: 'Upload the PDF of your own CIBIL report, up to 3 times in 30 days. It is read once by an AI service (Google Gemini) and then deleted. Only the details picked out from it are kept.',
        note: 'You choose to upload. SAARTI does not connect to your bank or to CIBIL.',
      },
      {
        label: '2 · Compare',
        screen: 'compare',
        title: 'See what does not match',
        text: 'Compare puts the accounts on your CIBIL report next to the cards and loans you added. Mark each row OK or Wrong, and flag accounts that are not yours.',
        note: 'Comparing does not change your CIBIL report.',
      },
      {
        label: '3 · Complaint letter',
        screen: 'compare',
        title: 'Get a complaint letter draft',
        text: 'If something on your report is wrong, the app makes a complaint letter draft and opens it in your own email app. You read it, change it if needed, and send it yourself.',
        note: 'SAARTI sends nothing to CIBIL, banks or lenders, and is not linked to TransUnion CIBIL.',
      },
    ],
  },

  gallery: {
    eyebrow: 'Inside the app',
    title: 'A look at SAARTI',
    // Only screens whose .webp exists are shown, in this order
    screens: ['login', 'home', 'my-data', 'card-details', 'loan-details', 'card-emi', 'monthly-due', 'cibil', 'compare', 'emi-calculator', 'app-lock'],
  },

  privacy: {
    eyebrow: 'Privacy',
    title: 'Your data, your control',
    items: [
      { icon: 'lock', title: 'No sensitive codes', text: 'Never your full card number, CVV, PIN or bank password.' },
      { icon: 'fileDone', title: 'PDF deleted after reading', text: 'Only the details picked out are kept.' },
      { icon: 'download', title: 'Download your data', text: 'In Excel or PDF, whenever you want.' },
      { icon: 'bin', title: 'Delete any time', text: 'Delete your account and all your data from Profile.' },
    ],
  },

  faq: {
    eyebrow: 'Help & FAQ',
    title: 'Questions people ask',
    allLabel: 'All questions',
    perCategory: 2,
  },

  cta: {
    eyebrow: 'Android first',
    title: 'SAARTI is coming soon on Google Play',
    text: 'The Android app is almost ready. iPhone comes after that.',
    // Design photo (a model, not a customer). Shown only here, beside the text.
    photo: { src: 'assets/images/people/model-cta.webp', alt: 'Young woman showing the SAARTI app on her phone' },
  },
};

const ABOUT = {
  eyebrow: 'About SAARTI',
  title: 'A clear view of what you owe',
  intro: 'SAARTI is an Android app that keeps your credit cards, loans and EMIs in one place, shows what is due this month, reminds you before due dates and helps you match your records with your own CIBIL report.',
  mission: 'To give every household a clear, honest and private view of what it owes, so that people can pay on time, avoid unnecessary charges and move towards a debt-free life.',
  vision: 'An India where no family loses sleep over confusing debt, and where simple financial clarity is available to everyone, not only to experts.',
  values: [
    { title: 'Clarity', text: 'Plain language and one clear monthly figure.' },
    { title: 'Honesty', text: 'SAARTI does not sell loans and takes no commission from lenders.' },
    { title: 'Privacy', text: 'User data is collected for a stated purpose and is never sold.' },
    { title: 'Inclusion', text: 'Informal borrowing from friends, family and local lenders is supported alongside bank credit.' },
  ],
  name: "SAARTI is formed from the names Sahil and Aarti. It carries the idea of 'your friend': a companion that stands beside a person while they work their way out of debt.",
  symbol: [
    'Three rising steps stand for steady progress: debt cleared one instalment at a time.',
    'The dot above the steps is the person reaching the goal of being debt-free.',
    'Blue stands for trust and stability, sky blue for hope and a fresh start.',
  ],
  wordmark: 'Bold navy letters stand for reliability. The highlighted blue "A" is drawn as an upward peak, echoing the rising steps.',
  not: [
    'It does not lend money, accept deposits or collect repayments.',
    'It does not sell, broker or arrange loans or credit cards.',
    'It does not issue credit scores or reports, and is not affiliated with TransUnion CIBIL or any bank.',
    'It provides information and record-keeping only. It does not give financial, legal or tax advice.',
  ],
};

module.exports = { PRODUCT_LINE, FOOTER_DISCLAIMER, SCREENS, FAQ_CATEGORIES, PAGES, HOME, ABOUT };
