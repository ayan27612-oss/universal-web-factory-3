import type { Locale } from './tools-registry';

export type CoreToolId = 'merge' | 'split' | 'compress' | 'images';

export interface Faq { q: string; a: string }

export interface UIDict {
  skip: string;
  brandTag: string;
  navTools: string;
  language: string;
  theme: string;
  dropTitle: string;
  dropHint: string;
  dropSingle: string;
  browse: string;
  addFiles: string;
  pages: string;
  remove: string;
  moveUp: string;
  moveDown: string;
  clear: string;
  working: string;
  invalidPdf: string;
  noFile: string;
  done: string;
  yourFiles: string;
  totalPages: string;
  mergeBtn: string;
  mergedOk: string;
  needTwo: string;
  rangeLabel: string;
  rangeHint: string;
  modeRanges: string;
  modeExtract: string;
  modeRemove: string;
  removeLabel: string;
  splitBtn: string;
  pageInfo: string;
  presetLabel: string;
  presetStrong: string;
  presetBalanced: string;
  presetLight: string;
  presetHint: string;
  compressBtn: string;
  before: string;
  after: string;
  saved: string;
  dpiLabel: string;
  formatLabel: string;
  qualityLabel: string;
  convertBtn: string;
  downloadAll: string;
  download: string;
  pageWord: string;
  localBadge: string;
}

export interface LocaleContent {
  code: Locale;
  dir: string;
  meta: { homeTitle: string; homeDesc: string };
  heroH1: string;
  heroSub: string;
  ui: UIDict;
  toolsNav: Record<CoreToolId, { name: string; desc: string }>;
  homeIntro: string[];
  howTitle: string;
  howSteps: { t: string; d: string }[];
  privacyStripTitle: string;
  privacyStrip: string[];
  guideTitle: string;
  toolGuides: Record<CoreToolId, string[]>;
  toolFaqs: Record<CoreToolId, Faq[]>;
  faqsTitle: string;
  faqs: Faq[];
  relatedTitle: string;
  aboutTitle: string;
  aboutParas: string[];
  founderTitle: string;
  founderRole: string;
  founderBio: string[];
  contactTitle: string;
  contactParas: string[];
  contactExpect: string;
  copyEmail: string;
  emailCopied: string;
  writeEmail: string;
  privacyTitle: string;
  privacyParas: string[];
  termsTitle: string;
  termsParas: string[];
  liability: string;
  footerTag: string;
  builtBy: string;
  rights: string;
  updated: string;
}

const ui = (o: Partial<UIDict> & UIDict): UIDict => o;

export const CONTENT: Record<Locale, LocaleContent> = {
  en: {
    code: 'en', dir: 'ltr',
    meta: {
      homeTitle: 'We Love PDF — Merge, Split, Compress & Convert PDFs Locally (No Uploads)',
      homeDesc: 'Free, private PDF tools that run 100% in your browser. Merge, split, compress PDFs and convert PDF to images — your files never leave your device.',
    },
    heroH1: 'Your PDFs never leave this tab.',
    heroSub: 'Merge, split, compress and convert PDFs entirely in your browser. No uploads, no accounts, no waiting queues — just your files and a tidy workspace.',
    ui: ui({
      skip: 'Skip to content', brandTag: 'Local-first · No uploads', navTools: 'Tools', language: 'Language', theme: 'Theme',
      dropTitle: 'Drop PDF files here', dropHint: 'or click to browse — files stay on your device', dropSingle: 'Drop a PDF here',
      browse: 'Choose files', addFiles: 'Add more PDFs', pages: 'pages', remove: 'Remove', moveUp: 'Move up', moveDown: 'Move down',
      clear: 'Clear all', working: 'Working locally…', invalidPdf: 'That file could not be read as a PDF. Try another file.',
      noFile: 'Add a PDF file first.', done: 'Done — your download has started.', yourFiles: 'Your files', totalPages: 'total pages',
      mergeBtn: 'Merge PDFs', mergedOk: 'Merged PDF downloaded.', needTwo: 'Add at least two PDFs to merge.',
      rangeLabel: 'Pages to keep', rangeHint: 'Examples: 1-3, 5 · 2, 4-6 · all pages', modeRanges: 'Split by ranges',
      modeExtract: 'Every page as ZIP', modeRemove: 'Remove pages', removeLabel: 'Pages to remove', splitBtn: 'Split PDF',
      pageInfo: 'pages in this PDF', presetLabel: 'Compression level', presetStrong: 'Strong — smallest file', presetBalanced: 'Balanced — recommended', presetLight: 'Light — best quality',
      presetHint: 'Pages are re-rendered locally at the chosen quality, then rebuilt as a new PDF. Scanned/photo PDFs shrink the most.',
      compressBtn: 'Compress PDF', before: 'Before', after: 'After', saved: 'saved',
      dpiLabel: 'Resolution (DPI)', formatLabel: 'Format', qualityLabel: 'Image quality', convertBtn: 'Convert to images',
      downloadAll: 'Download all (ZIP)', download: 'Download', pageWord: 'Page', localBadge: '100% local — nothing uploaded',
    }),
    toolsNav: {
      merge: { name: 'Merge PDF', desc: 'Combine several PDFs into one document, in the order you choose.' },
      split: { name: 'Split & Extract PDF Pages', desc: 'Split by page ranges like 1-3, 5, extract every page as a ZIP, or remove pages.' },
      compress: { name: 'Compress PDF', desc: 'Shrink a PDF locally with clear before/after sizes and quality presets.' },
      images: { name: 'PDF to Images', desc: 'Render each page to PNG or JPG at the resolution and quality you pick.' },
    },
    homeIntro: [
      'We Love PDF is a small nest for paperwork: drop your files in, arrange or convert them, and download the result — all without the file ever leaving your device. Every tool on this page runs locally in your browser using real PDF libraries, so contracts, tax forms, scanned assignments and ID copies stay private by design rather than by promise.',
      'Most online PDF tools upload your document to a server, process it there, and send it back. That is slow on big files, awkward on mobile data, and a genuine risk for anything sensitive. We Love PDF takes the opposite route: the processing happens on your phone, tablet or computer, the result is generated in the same tab, and closing the tab erases everything. There is nothing to sign up for and nothing to wait in a queue for.',
    ],
    howTitle: 'How We Love PDF works',
    howSteps: [
      { t: '1. Drop your PDF', d: 'Drag files onto the workspace or tap to browse. They are read into memory only — never uploaded, never stored.' },
      { t: '2. Arrange & choose', d: 'Reorder merged files, type page ranges like 1-3, 5, pick a compression preset or an image DPI.' },
      { t: '3. Download instantly', d: 'The new PDF or image set is built in this tab and saved straight to your device.' },
    ],
    privacyStripTitle: 'Private by architecture, not by policy',
    privacyStrip: [
      'Because processing is local, there is no server copy of your document to breach, subpoena or accidentally share. We Love PDF collects no file content, no filenames and no account data. The only things kept on your device are small preference settings (your last preset or DPI choice), stored locally so the tools feel familiar next time.',
      'This also makes We Love PDF fast and reliable: no upload bandwidth, no server queue at busy times, and it keeps working on a flaky connection once the page has loaded. If you handle regulated or personal documents, that difference matters more than any badge or seal.',
    ],
    guideTitle: 'A calmer way to handle PDFs',
    toolGuides: {
      merge: [
        'Merging PDFs is the everyday paperwork move: a signed page here, an annex there, receipts at the end. We Love PDF lets you drop several PDFs at once, see each file with its page count, and reorder them with simple up/down controls before merging. The merged document is assembled locally in exactly that order, and the download starts immediately — no account, no watermark, no "create a free account to continue" wall.',
        'Order matters in merged files, which is why the list shows page counts and lets you fix the sequence before you commit. If a file lands in the wrong spot, move it; if a duplicate slipped in, remove it. Large merges stay smooth because nothing is uploaded: your browser does the page copying, and the merged result is generated in the same tab. Page counts are shown before you merge, so there are no surprises in the final document.',
      ],
      split: [
        'Splitting a PDF by typing page ranges like 1-3, 5 gives you precise control: keep the contract pages, drop the cover scans, or pull out just the invoice. Ranges can be mixed freely — single pages and spans together — and each range becomes its own PDF file. When you need every page separately (for example, one image per page in another workflow, or handing pages to different people), the extract mode bundles each page as its own PDF inside a ZIP.',
        'Removing pages works the same way from the other direction: list the pages you do not want and We Love PDF rebuilds the document without them. All three modes validate your ranges against the real page count of your file and tell you immediately if a page number is out of bounds, instead of failing halfway through a download. Everything happens locally, so a 200-page scan can be split without uploading a single byte.',
      ],
      compress: [
        'PDFs balloon in size for ordinary reasons: phone photos embedded at full resolution, uncompressed scans, and office exports carrying layers you do not need. The compressor re-renders each page locally at your chosen preset — Strong for the smallest file, Balanced for everyday sharing, Light when quality matters most — and rebuilds a leaner PDF. The before and after sizes are shown in plain numbers, along with the percentage saved, so you can see exactly what the preset bought you.',
        'Scanned documents and photo-heavy PDFs shrink the most, because their embedded images are where the weight lives. Text-based PDFs may shrink only a little, since text is already compact — and that honesty is deliberate: the readout never hides a file that grew. If a preset makes quality too soft for printing, re-run it at Light; your original file is untouched throughout, because every output is a brand-new document generated in your tab.',
      ],
      images: [
        'Converting a PDF to images is how pages end up in slides, messages and design tools that cannot take PDFs. We Love PDF renders each page locally with the same engine browsers use to display PDFs, at the DPI you choose: 72 for quick thumbnails, 150 for everyday sharing, 200–300 when the image needs to print or zoom. PNG keeps edges crisp for text and diagrams; JPG is smaller for photos and long documents.',
        'A quality slider controls JPG compression, and previews of every rendered page appear before you download, so you can check sharpness first. One-page PDFs download as a single image; longer documents arrive as a ZIP with one file per page, named in order. Rendering happens entirely on your device — the pages are drawn to a canvas in your tab and exported from there, never sent anywhere.',
      ],
    },
    toolFaqs: {
      merge: [
        { q: 'Are my PDFs uploaded anywhere when I merge?', a: 'No. We Love PDF merges entirely in your browser tab. Your files are read into memory, combined, and downloaded back to you — nothing is sent to a server at any point.' },
        { q: 'Can I reorder files before merging?', a: 'Yes. Use the up and down arrows on each file row to set the exact order. Page counts are shown so you can confirm the sequence before merging.' },
        { q: 'Is there a file size or page limit?', a: 'Only your device memory. Very large merges (hundreds of megabytes) may feel slow on a phone, but there is no artificial server limit and no account required.' },
      ],
      split: [
        { q: 'What range syntax can I type?', a: 'Plain numbers and ranges separated by commas, like 1-3, 5 or 2, 4-6. Spaces are fine. If a page number is beyond the document, the tool tells you before doing anything.' },
        { q: 'What is the difference between split, extract and remove?', a: 'Split turns each range you type into its own PDF. Extract makes one single-page PDF per page, zipped together. Remove deletes the pages you list and keeps the rest in one file.' },
        { q: 'Does splitting change quality?', a: 'No. Split, extract and remove copy the original pages without re-rendering, so text and images stay exactly as they were.' },
      ],
      compress: [
        { q: 'Why did my PDF barely shrink?', a: 'Text-based PDFs are already compact — most of the weight in big PDFs comes from embedded photos and scans. Photo-heavy and scanned files typically shrink the most.' },
        { q: 'Which preset should I choose?', a: 'Balanced is right for most sharing. Choose Strong for email-size limits and Light when the document still needs to print cleanly.' },
        { q: 'Is my original file modified?', a: 'Never. Compression builds a brand-new PDF from rendered pages and downloads that; your source file on disk is untouched.' },
      ],
      images: [
        { q: 'PNG or JPG — which should I pick?', a: 'PNG for crisp text, diagrams and screenshots; JPG for photos and long documents where a smaller total size matters more. You can switch any time before converting.' },
        { q: 'What DPI should I use?', a: '72 DPI suits thumbnails and quick messages. 150 DPI is a good everyday choice. Use 300 DPI when the image will be printed or zoomed into.' },
        { q: 'How do I get all images at once?', a: 'Press Convert, check the previews, then Download all (ZIP) — or save any single page image on its own.' },
      ],
    },
    faqsTitle: 'Frequently asked questions',
    faqs: [
      { q: 'Is We Love PDF really free?', a: 'Yes — every tool is free, with no accounts, watermarks or download limits. Processing happens on your device, so there is no server cost to pass on to you.' },
      { q: 'Do my files get uploaded to a server?', a: 'Never. We Love PDF runs 100% in your browser tab. Files are read into memory, processed, and downloaded back to you. Closing the tab erases everything.' },
      { q: 'Which devices and browsers work?', a: 'Any modern browser on phone, tablet or computer. Drag-and-drop works where supported, and tap-to-browse works everywhere else.' },
      { q: 'What happens to my files afterwards?', a: 'Nothing is kept. We Love PDF stores only small preference settings (like your last DPI) on your own device. Delete the downloads whenever you like — we never had copies.' },
    ],
    relatedTitle: 'Related PDF tools',
    aboutTitle: 'About We Love PDF',
    aboutParas: [
      'We Love PDF started from a simple frustration: needing to merge two PDFs meant uploading a private contract to somebody else\'s server and hoping for the best. The technology to do the job entirely in the browser already existed — it just was not packaged into a calm, clutter-free tool anyone could use in six languages.',
      'So We Love PDF was built the other way round: local-first processing first, honest numbers second, and a workspace quiet enough that the file in front of you is the only thing that matters. No accounts, no uploads, no ads between you and your download.',
      'The toolset is intentionally small and deep rather than wide and shallow: merge, split, compress and convert — the four jobs people actually need every week — each done properly, in English, Hindi, Spanish, German, French and Portuguese.',
    ],
    founderTitle: 'Meet the founder',
    founderRole: 'Founder & Developer',
    founderBio: [
      'Built and founded by Ayan, an independent founder and developer focused on crafting fast, thoughtful, and genuinely useful web products. We Love PDF is his answer to a familiar annoyance: why should merging two PDFs mean handing a private document to a stranger\'s server?',
      'Ayan builds local-first tools that respect the documents people handle every day — contracts, coursework, invoices and identity papers — by keeping them on the device they already trust. Every product in the studio follows the same rule: sharp design, honest numbers, and privacy by architecture rather than by promise.',
    ],
    contactTitle: 'Contact We Love PDF',
    contactParas: [
      'Questions, bug reports, translation corrections or a tool you wish existed? Email is the fastest route — there is no form queue and no ticket number. Ayan reads and replies personally.',
      'For translation help, tell us which language page you were on and what sounded off; we maintain every language URL by hand. For bug reports, your browser name and the steps you took are the most useful details — and please never attach the private PDF itself, since the whole point is that it never needs to leave your device.',
    ],
    contactExpect: 'We usually reply within 1–2 business days. For urgent privacy concerns, mark your email "Urgent" in the subject line.',
    copyEmail: 'Copy email address', emailCopied: 'Email copied ✓', writeEmail: 'Write an email',
    privacyTitle: 'Privacy Policy — We Love PDF',
    privacyParas: [
      'We Love PDF is a 100% local-first service. Your PDF files are processed entirely in your browser tab using client-side libraries. Files are never uploaded to any server, never stored by us, and never shared. When you close or reload the tab, your in-memory files are gone.',
      'What stays on your device: small preference settings (such as your last chosen compression preset, DPI, or split mode) saved in your browser\'s local storage so tools remember your choices. These settings contain no file content, no filenames and no personal data, and you can clear them any time by clearing site data.',
      'We Love PDF sets no advertising cookies and runs no third-party analytics on your files. This site may use privacy-respecting, aggregate visit counts to understand which tools are popular; such counts cannot identify you or your documents. We do not sell data because we do not collect it.',
      'Your rights: because we hold no personal data about your documents, there is nothing to export or delete on our side. For any privacy question about this site or its code, contact ayan.careers.123@gmail.com and we will explain exactly what happens to your data — which is: it stays with you.',
    ],
    termsTitle: 'Terms of Use — We Love PDF',
    termsParas: [
      'Welcome to We Love PDF. By using this site you agree to these terms. We Love PDF provides free, browser-based PDF utilities (merge, split, compress and PDF-to-image conversion) provided "as is" for lawful personal and business use. You may use the tools on documents you own or have the right to modify.',
      'Acceptable use: do not use We Love PDF to process content you have no right to handle, to infringe copyright or privacy rights, or to interfere with the site\'s operation. The tools are provided for convenience; always keep your own backup of important documents before transforming them, since local processing cannot recover a file you overwrite on your own device.',
      'Intellectual property: the We Love PDF name, design and code belong to Ayan. The documents you process remain entirely yours. Output files are generated locally from your input and no rights in your content are claimed by this site.',
      'Changes: these terms may be updated as the tools evolve; the current version always lives at this URL. Continued use after changes means you accept the updated terms.',
    ],
    liability: 'Limitation of Liability: To the maximum extent permitted by law, We Love PDF and Ayan shall not be liable for any indirect, incidental, special or consequential damages — including loss of data, loss of profit, or interruption of use — arising from the use or inability to use these tools, even if advised of the possibility of such damages. The tools are provided without warranties of any kind, express or implied, including fitness for a particular purpose. You are solely responsible for verifying the output of any transformation before relying on it.',
    footerTag: 'Merge, split, compress and convert PDFs locally — your files never leave this tab.',
    builtBy: 'Built by Ayan', rights: 'All rights reserved.', updated: 'Last updated: December 2026',
  },

  hi: {
    code: 'hi', dir: 'ltr',
    meta: {
      homeTitle: 'We Love PDF — PDF मर्ज, स्प्लिट, कंप्रेस और इमेज में बदलें (बिना अपलोड)',
      homeDesc: 'मुफ़्त और बिल्कुल निजी PDF टूल्स जो 100% आपके ब्राउज़र में चलते हैं। PDF मर्ज करें, स्प्लिट करें, कंप्रेस करें — आपकी फ़ाइलें आपके डिवाइस से बाहर कभी नहीं जातीं।',
    },
    heroH1: 'आपकी PDF फ़ाइलें इस टैब से बाहर नहीं जातीं।',
    heroSub: 'PDF मर्ज करें, स्प्लिट करें, कंप्रेस करें और इमेज में बदलें — पूरी तरह आपके ब्राउज़र के अंदर। कोई अपलोड नहीं, कोई अकाउंट नहीं, कोई कतार नहीं।',
    ui: ui({
      skip: 'सामग्री पर जाएँ', brandTag: 'Local-first · कोई अपलोड नहीं', navTools: 'टूल्स', language: 'भाषा', theme: 'थीम',
      dropTitle: 'PDF फ़ाइलें यहाँ डालें', dropHint: 'या चुनने के लिए क्लिक करें — फ़ाइलें आपके डिवाइस पर ही रहती हैं', dropSingle: 'PDF यहाँ डालें',
      browse: 'फ़ाइलें चुनें', addFiles: 'और PDF जोड़ें', pages: 'पेज', remove: 'हटाएँ', moveUp: 'ऊपर ले जाएँ', moveDown: 'नीचे ले जाएँ',
      clear: 'सब साफ़ करें', working: 'स्थानीय रूप से काम हो रहा है…', invalidPdf: 'यह फ़ाइल PDF के रूप में नहीं पढ़ी जा सकी। दूसरी फ़ाइल आज़माएँ।',
      noFile: 'पहले एक PDF फ़ाइल जोड़ें।', done: 'हो गया — आपका डाउनलोड शुरू हो गया है।', yourFiles: 'आपकी फ़ाइलें', totalPages: 'कुल पेज',
      mergeBtn: 'PDF मर्ज करें', mergedOk: 'मर्ज की गई PDF डाउनलोड हो गई।', needTwo: 'मर्ज करने के लिए कम से कम दो PDF जोड़ें।',
      rangeLabel: 'रखे जाने वाले पेज', rangeHint: 'उदाहरण: 1-3, 5 · 2, 4-6 · सभी पेज', modeRanges: 'रेंज से स्प्लिट करें',
      modeExtract: 'हर पेज ZIP में', modeRemove: 'पेज हटाएँ', removeLabel: 'हटाए जाने वाले पेज', splitBtn: 'PDF स्प्लिट करें',
      pageInfo: 'इस PDF में पेज', presetLabel: 'कंप्रेशन स्तर', presetStrong: 'मज़बूत — सबसे छोटी फ़ाइल', presetBalanced: 'संतुलित — सिफ़ारिश की गई', presetLight: 'हल्का — सर्वोत्तम गुणवत्ता',
      presetHint: 'पेज स्थानीय रूप से चुनी गई गुणवत्ता पर दोबारा रेंडर होते हैं, फिर नई PDF बनती है। स्कैन की गई PDF सबसे ज़्यादा सिकुड़ती हैं।',
      compressBtn: 'PDF कंप्रेस करें', before: 'पहले', after: 'बाद में', saved: 'बचत',
      dpiLabel: 'रेज़ोल्यूशन (DPI)', formatLabel: 'फ़ॉर्मैट', qualityLabel: 'इमेज गुणवत्ता', convertBtn: 'इमेज में बदलें',
      downloadAll: 'सभी डाउनलोड करें (ZIP)', download: 'डाउनलोड करें', pageWord: 'पेज', localBadge: '100% स्थानीय — कुछ भी अपलोड नहीं होता',
    }),
    toolsNav: {
      merge: { name: 'PDF मर्ज करें', desc: 'कई PDF को अपनी चुनी हुई क्रम में एक दस्तावेज़ में जोड़ें।' },
      split: { name: 'PDF पेज स्प्लिट व निकालें', desc: '1-3, 5 जैसी रेंज से स्प्लिट करें, हर पेज ZIP में निकालें, या पेज हटाएँ।' },
      compress: { name: 'PDF कंप्रेस करें', desc: 'स्पष्ट पहले/बाद के साइज़ और प्रीसेट के साथ PDF को स्थानीय रूप से छोटा करें।' },
      images: { name: 'PDF से इमेज', desc: 'हर पेज को आपकी चुनी रेज़ोल्यूशन और गुणवत्ता पर PNG या JPG में बदलें।' },
    },
    homeIntro: [
      'We Love PDF काग़ज़ी काम के लिए एक छोटा सा घोंसला है: फ़ाइलें डालें, क्रम लगाएँ या बदलें, और नतीजा डाउनलोड करें — बिना फ़ाइल आपके डिवाइस से बाहर जाए। यहाँ हर टूल असली PDF लाइब्रेरीज़ के साथ आपके ब्राउज़र में चलता है, इसलिए अनुबंध, टैक्स फ़ॉर्म, स्कैन किए असाइनमेंट और पहचान पत्र डिज़ाइन से ही निजी रहते हैं, वादे से नहीं।',
      'ज़्यादातर ऑनलाइन PDF टूल्स आपका दस्तावेज़ किसी सर्वर पर अपलोड करते हैं, वहाँ प्रोसेस करते हैं और वापस भेजते हैं। यह बड़ी फ़ाइलों पर धीमा है, मोबाइल डेटा पर भारी है, और किसी भी संवेदनशील चीज़ के लिए असली जोखिम है। We Love PDF उल्टा रास्ता लेता है: प्रोसेसिंग आपके फ़ोन, टैबलेट या कंप्यूटर पर होती है, नतीजा उसी टैब में बनता है, और टैब बंद करते ही सब मिट जाता है। साइन अप करने को कुछ नहीं है और कतार में इंतज़ार करने को भी नहीं।',
    ],
    howTitle: 'We Love PDF कैसे काम करता है',
    howSteps: [
      { t: '1. अपनी PDF डालें', d: 'फ़ाइलों को वर्कस्पेस पर खींचें या चुनने के लिए टैप करें। वे केवल मेमोरी में पढ़ी जाती हैं — कभी अपलोड नहीं, कभी स्टोर नहीं।' },
      { t: '2. क्रम लगाएँ व चुनें', d: 'मर्ज फ़ाइलों का क्रम बदलें, 1-3, 5 जैसी रेंज लिखें, कंप्रेशन प्रीसेट या इमेज DPI चुनें।' },
      { t: '3. तुरंत डाउनलोड करें', d: 'नई PDF या इमेज सेट इसी टैब में बनता है और सीधे आपके डिवाइस पर सहेजा जाता है।' },
    ],
    privacyStripTitle: 'नीति से नहीं, संरचना से निजी',
    privacyStrip: [
      'क्योंकि प्रोसेसिंग स्थानीय है, आपके दस्तावेज़ की कोई सर्वर कॉपी नहीं है जिसे हैक किया जा सके, माँगा जा सके या ग़लती से शेयर किया जा सके। We Love PDF फ़ाइल सामग्री, फ़ाइल नाम या अकाउंट डेटा कुछ भी इकट्ठा नहीं करता। आपके डिवाइस पर केवल छोटी पसंदीदा सेटिंग्स (आपका आख़िरी प्रीसेट या DPI) रहती हैं।',
      'यह We Love PDF को तेज़ और भरोसेमंद भी बनाता है: कोई अपलोड बैंडविड्थ नहीं, व्यस्त समय में कोई सर्वर कतार नहीं, और पेज लोड होने के बाद कमज़ोर कनेक्शन पर भी काम करता रहता है। यदि आप विनियमित या व्यक्तिगत दस्तावेज़ संभालते हैं, तो यह अंतर किसी भी बैज से ज़्यादा मायने रखता है।',
    ],
    guideTitle: 'PDF संभालने का शांत तरीक़ा',
    toolGuides: {
      merge: [
        'PDF मर्ज करना रोज़ का काग़ज़ी काम है: हस्ताक्षर वाला पेज यहाँ, अनुबंध वहाँ, रसीदें अंत में। We Love PDF से कई PDF एक साथ डालें, हर फ़ाइल को पेज संख्या के साथ देखें, और मर्ज से पहले सरल ऊपर/नीचे बटनों से क्रम ठीक करें। मर्ज किया दस्तावेज़ ठीक उसी क्रम में स्थानीय रूप से बनता है और डाउनलोड तुरंत शुरू होता है — कोई अकाउंट नहीं, कोई वॉटरमार्क नहीं।',
        'मर्ज फ़ाइलों में क्रम मायने रखता है, इसलिए सूची में पेज संख्याएँ दिखती हैं और मर्ज से पहले क्रम सुधार सकते हैं। ग़लत जगह फ़ाइल आ जाए तो उसे हिलाएँ; डुप्लिकेट घुस जाए तो हटाएँ। बड़े मर्ज भी सहज रहते हैं क्योंकि कुछ अपलोड नहीं होता: आपका ब्राउज़र पेज कॉपी करता है और नतीजा उसी टैब में बनता है।',
      ],
      split: [
        '1-3, 5 जैसी रेंज लिखकर PDF स्प्लिट करने से सटीक नियंत्रण मिलता है: अनुबंध के पेज रखें, कवर स्कैन हटाएँ, या सिर्फ़ इनवॉइस निकालें। रेंज स्वतंत्र रूप से मिलाई जा सकती हैं — एकल पेज और विस्तार साथ — और हर रेंज अपनी PDF फ़ाइल बनती है। जब हर पेज अलग चाहिए हो, तो एक्स्ट्रैक्ट मोड हर पेज को ZIP में उसकी अपनी PDF के रूप में बांधता है।',
        'पेज हटाना उसी दिशा में उल्टा काम करता है: न चाहने वाले पेज लिखें और We Love PDF उनके बिना दस्तावेज़ दोबारा बनाता है। तीनों मोड आपकी रेंज को फ़ाइल की असली पेज संख्या से जाँचते हैं और डाउनलोड के बीच में अटकने के बजाय तुरंत बताते हैं यदि कोई पेज नंबर सीमा से बाहर हो। सब स्थानीय होता है, इसलिए 200 पेज का स्कैन एक भी बाइट अपलोड किए बिना स्प्लिट हो सकता है।',
      ],
      compress: [
        'PDF साधारण कारणों से बड़े हो जाते हैं: पूरी रेज़ोल्यूशन पर एम्बेडेड फ़ोन फ़ोटो, बिना कंप्रेस स्कैन, और ऑफ़िस एक्सपोर्ट की лишड़ी परतें। कंप्रेसर आपके चुने प्रीसेट पर हर पेज को स्थानीय रूप से दोबारा रेंडर करता है — सबसे छोटी फ़ाइल के लिए मज़बूत, रोज़ की शेयरिंग के लिए संतुलित, जब गुणवत्ता सबसे महत्वपूर्ण हो तो हल्का — और हल्की PDF दोबारा बनाता है। पहले और बाद के साइज़ सादी संख्याओं में दिखते हैं, बचत के प्रतिशत के साथ।',
        'स्कैन और फ़ोटो-युक्त PDF सबसे ज़्यादा सिकुड़ते हैं, क्योंकि एम्बेडेड इमेज ही वज़न हैं। टेक्स्ट-आधारित PDF थोड़ी ही सिकुड़ सकती हैं, क्योंकि टेक्स्ट पहले से ही कॉम्पैक्ट है — और यह ईमानदारी जानबूझकर है। यदि कोई प्रीसेट प्रिंट के लिए बहुत नरम हो जाए, तो हल्के स्तर पर दोबारा चलाएँ; आपकी मूल फ़ाइल कभी नहीं बदलती।',
      ],
      images: [
        'PDF को इमेज में बदलना ही वह तरीक़ा है जिससे पेज स्लाइड्स, संदेशों और डिज़ाइन टूल्स में पहुँचते हैं जो PDF नहीं ले सकते। We Love PDF हर पेज को उसी इंजन से स्थानीय रूप से रेंडर करता है जिससे ब्राउज़र PDF दिखाते हैं, आपकी चुनी DPI पर: तेज़ थंबनेल के लिए 72, रोज़ की शेयरिंग के लिए 150, जब इमेज प्रिंट या ज़ूम होनी हो तो 200–300। PNG टेक्स्ट और आरेखों के किनारे स्पष्ट रखता है; JPG फ़ोटो और लंबे दस्तावेज़ों के लिए छोटा होता है।',
        'गुणवत्ता स्लाइडर JPG कंप्रेशन नियंत्रित करता है, और डाउनलोड से पहले हर रेंडर पेज का प्रीव्यू आता है ताकि आप स्पष्टता जाँच सकें। एक पेज की PDF एकल इमेज के रूप में डाउनलोड होती है; लंबे दस्तावेज़ क्रम में नामित फ़ाइलों के साथ ZIP में आते हैं। रेंडरिंग पूरी तरह आपके डिवाइस पर होती है — पेज आपके टैब के कैनवस पर खींचे जाते हैं और वहीं से एक्सपोर्ट होते हैं।',
      ],
    },
    toolFaqs: {
      merge: [
        { q: 'मर्ज करते समय क्या मेरी PDF कहीं अपलोड होती हैं?', a: 'नहीं। We Love PDF पूरी तरह आपके ब्राउज़र टैब में मर्ज करता है। फ़ाइलें मेमोरी में पढ़ी जाती हैं, जोड़ी जाती हैं और आपके पास डाउनलोड होती हैं — किसी भी बिंदु पर कुछ सर्वर को नहीं भेजा जाता।' },
        { q: 'क्या मैं मर्ज से पहले फ़ाइलों का क्रम बदल सकता हूँ?', a: 'हाँ। हर फ़ाइल पंक्ति पर ऊपर/नीचे तीरों से सही क्रम तय करें। मर्ज से पहले क्रम पुष्टि करने के लिए पेज संख्याएँ दिखती हैं।' },
        { q: 'क्या कोई फ़ाइल आकार या पेज सीमा है?', a: 'केवल आपके डिवाइस की मेमोरी। बहुत बड़े मर्ज (सैकड़ों मेगाबाइट) फ़ोन पर धीमे लग सकते हैं, लेकिन कोई कृत्रिम सर्वर सीमा या अकाउंट नहीं चाहिए।' },
      ],
      split: [
        { q: 'मैं कौन सी रेंज वाक्य रचना लिख सकता हूँ?', a: 'अल्पविराम से अलग सादी संख्याएँ और रेंज, जैसे 1-3, 5 या 2, 4-6। स्थान ठीक हैं। यदि पेज नंबर दस्तावेज़ से बाहर हो, तो टूल कुछ करने से पहले बता देता है।' },
        { q: 'स्प्लिट, एक्स्ट्रैक्ट और हटाने में अंतर क्या है?', a: 'स्प्लिट आपकी लिखी हर रेंज को उसकी अपनी PDF बनाता है। एक्स्ट्रैक्ट हर पेज की एकल-पेज PDF बनाकर ZIP में बांधता है। हटाना सूचीबद्ध पेज हटाकर बाक़ी एक फ़ाइल में रखता है।' },
        { q: 'क्या स्प्लिट करने से गुणवत्ता बदलती है?', a: 'नहीं। स्प्लिट, एक्स्ट्रैक्ट और हटाना मूल पेजों को दोबारा रेंडर किए बिना कॉपी करते हैं, इसलिए टेक्स्ट और इमेज ठीक वैसे ही रहते हैं।' },
      ],
      compress: [
        { q: 'मेरी PDF मुश्किल से सिकुड़ी क्यों?', a: 'टेक्स्ट-आधारित PDF पहले से कॉम्पैक्ट हैं — बड़ी PDF का अधिकांश वज़न एम्बेडेड फ़ोटो और स्कैन से आता है। फ़ोटो-युक्त और स्कैन फ़ाइलें सबसे ज़्यादा सिकुड़ती हैं।' },
        { q: 'मुझे कौन सा प्रीसेट चुनना चाहिए?', a: 'अधिकांश शेयरिंग के लिए संतुलित सही है। ईमेल आकार सीमा के लिए मज़बूत और जब दस्तावेज़ साफ़ छपना ज़रूरी हो तो हल्का चुनें।' },
        { q: 'क्या मेरी मूल फ़ाइल बदल जाती है?', a: 'कभी नहीं। कंप्रेशन रेंडर किए पेजों से बिल्कुल नई PDF बनाकर डाउनलोड करता है; आपके डिस्क पर मूल फ़ाइल अछूती रहती है।' },
      ],
      images: [
        { q: 'PNG या JPG — कौन सा चुनूँ?', a: 'स्पष्ट टेक्स्ट, आरेखों और स्क्रीनशॉट के लिए PNG; फ़ोटो और लंबे दस्तावेज़ों के लिए JPG जहाँ छोटा कुल आकार ज़्यादा मायने रखता है। बदलने से पहले कभी भी बदल सकते हैं।' },
        { q: 'मुझे कौन सी DPI उपयोग करनी चाहिए?', a: '72 DPI थंबनेल और तेज़ संदेशों के लिए उपयुक्त है। 150 DPI रोज़ की अच्छी पसंद है। जब इमेज छपनी हो या ज़ूम होनी हो तो 300 DPI उपयोग करें।' },
        { q: 'सभी इमेज एक साथ कैसे मिलें?', a: 'बदलें दबाएँ, प्रीव्यू जाँचें, फिर सभी डाउनलोड करें (ZIP) — या कोई भी एकल पेज इमेज अलग से सहेजें।' },
      ],
    },
    faqsTitle: 'अक्सर पूछे जाने वाले प्रश्न',
    faqs: [
      { q: 'क्या We Love PDF सच में मुफ़्त है?', a: 'हाँ — हर टूल मुफ़्त है, कोई अकाउंट, वॉटरमार्क या डाउनलोड सीमा नहीं। प्रोसेसिंग आपके डिवाइस पर होती है, इसलिए आपको कोई सर्वर लागत नहीं देनी पड़ती।' },
      { q: 'क्या मेरी फ़ाइलें सर्वर पर अपलोड होती हैं?', a: 'कभी नहीं। We Love PDF 100% आपके ब्राउज़र टैब में चलता है। फ़ाइलें मेमोरी में पढ़ी जाती हैं, प्रोसेस होती हैं और आपके पास डाउनलोड होती हैं। टैब बंद करने से सब मिट जाता है।' },
      { q: 'कौन से डिवाइस और ब्राउज़र काम करते हैं?', a: 'फ़ोन, टैबलेट या कंप्यूटर पर कोई भी आधुनिक ब्राउज़र। जहाँ समर्थित हो वहाँ ड्रैग-एंड-ड्रॉप काम करता है, और बाक़ी जगह टैप-टू-ब्राउज़ काम करता है।' },
      { q: 'बाद में मेरी फ़ाइलों का क्या होता है?', a: 'कुछ नहीं रखा जाता। We Love PDF केवल छोटी पसंदीदा सेटिंग्स (जैसे आपकी आख़िरी DPI) आपके अपने डिवाइस पर रखता है। डाउनलोड जब चाहें हटाएँ — हमारे पास कभी कॉपी नहीं थी।' },
    ],
    relatedTitle: 'संबंधित PDF टूल्स',
    aboutTitle: 'We Love PDF के बारे में',
    aboutParas: [
      'We Love PDF एक साधारण खीझ से शुरू हुआ: दो PDF मर्ज करने का मतलब था निजी अनुबंध किसी और के सर्वर पर अपलोड करना और सबसे अच्छा उम्मीद करना। काम पूरी तरह ब्राउज़र में करने की तकनीक पहले से मौजूद थी — बस उसे छह भाषाओं में किसी के भी उपयोग लायक शांत, साफ़ टूल में पैक नहीं किया गया था।',
      'इसलिए We Love PDF उल्टा बनाया गया: पहले लोकल-फ़र्स्ट प्रोसेसिंग, दूसरे ईमानदार संख्याएँ, और इतना शांत वर्कस्पेस कि सामने की फ़ाइल ही एकमात्र मायने रखने वाली चीज़ हो। कोई अकाउंट नहीं, कोई अपलोड नहीं, आपके डाउनलोड के बीच कोई विज्ञापन नहीं।',
      'टूलसेट जानबूझकर छोटा और गहरा है, चौड़ा और उथला नहीं: मर्ज, स्प्लिट, कंप्रेस और बदलना — चार काम जो लोगों को हर हफ़्ते सच में चाहिए — हर एक ठीक से किया गया, अंग्रेज़ी, हिन्दी, स्पेनिश, जर्मन, फ़्रेंच और पुर्तगाली में।',
    ],
    founderTitle: 'संस्थापक से मिलें',
    founderRole: 'Founder & Developer',
    founderBio: [
      'Ayan द्वारा निर्मित और स्थापित, एक स्वतंत्र संस्थापक और डेवलपर जो तेज़, विचारशील और सच में उपयोगी वेब उत्पाद बनाने पर केंद्रित हैं। We Love PDF एक परिचित खीझ का उनका जवाब है: दो PDF मर्ज करने का मतलब निजी दस्तावेज़ किसी अजनबी के सर्वर को सौंपना क्यों हो?',
      'Ayan लोकल-फ़र्स्ट टूल्स बनाते हैं जो उन दस्तावेज़ों का सम्मान करते हैं जिन्हें लोग रोज़ संभालते हैं — अनुबंध, कोर्सवर्क, इनवॉइस और पहचान पत्र — उन्हें उस डिवाइस पर रखकर जिस पर वे पहले से भरोसा करते हैं। स्टूडियो का हर उत्पाद एक ही नियम मानता है: स्पष्ट डिज़ाइन, ईमानदार संख्याएँ, और वादे से नहीं संरचना से निजता।',
    ],
    contactTitle: 'We Love PDF से संपर्क करें',
    contactParas: [
      'प्रश्न, बग रिपोर्ट, अनुवाद सुधार या कोई टूल जिसकी आपको इच्छा है? ईमेल सबसे तेज़ रास्ता है — कोई फ़ॉर्म कतार नहीं, कोई टिकट नंबर नहीं। Ayan व्यक्तिगत रूप से पढ़ते और उत्तर देते हैं।',
      'अनुवाद सहायता के लिए बताएँ कि आप किस भाषा पेज पर थे और क्या ग़लत लगा; हम हर भाषा URL हाथ से संभालते हैं। बग रिपोर्ट के लिए आपका ब्राउज़र नाम और उठाए गए कदम सबसे उपयोगी विवरण हैं — और कृपया निजी PDF कभी संलग्न न करें, क्योंकि पूरा मुद्दा यही है कि उसे आपके डिवाइस से जाने की ज़रूरत नहीं है।',
    ],
    contactExpect: 'हम आमतौर पर 1–2 कार्य दिवसों में उत्तर देते हैं। तत्काल निजता चिंताओं के लिए विषय पंक्ति में "Urgent" लिखें।',
    copyEmail: 'ईमेल पता कॉपी करें', emailCopied: 'ईमेल कॉपी हो गया ✓', writeEmail: 'ईमेल लिखें',
    privacyTitle: 'गोपनीयता नीति — We Love PDF',
    privacyParas: [
      'We Love PDF 100% लोकल-फ़र्स्ट सेवा है। आपकी PDF फ़ाइलें क्लाइंट-साइड लाइब्रेरीज़ से पूरी तरह आपके ब्राउज़र टैब में प्रोसेस होती हैं। फ़ाइलें कभी किसी सर्वर पर अपलोड नहीं होतीं, हमारे द्वारा कभी स्टोर नहीं होतीं, और कभी साझा नहीं होतीं। टैब बंद या रीलोड करते ही आपकी मेमोरी फ़ाइलें समाप्त हो जाती हैं।',
      'आपके डिवाइस पर क्या रहता है: छोटी पसंदीदा सेटिंग्स (जैसे आख़िरी चुना कंप्रेशन प्रीसेट, DPI या स्प्लिट मोड) आपके ब्राउज़र के लोकल स्टोरेज में सहेजी जाती हैं ताकि टूल्स आपकी पसंद याद रखें। इन सेटिंग्स में कोई फ़ाइल सामग्री, फ़ाइल नाम या व्यक्तिगत डेटा नहीं होता, और आप साइट डेटा साफ़ करके किसी भी समय हटा सकते हैं।',
      'We Love PDF कोई विज्ञापन कुकीज़ नहीं लगाता और आपकी फ़ाइलों पर कोई तृतीय-पक्ष एनालिटिक्स नहीं चलाता। यह साइट यह समझने के लिए निजता-सम्मानित, समग्र विज़िट गिनती उपयोग कर सकती है कि कौन से टूल लोकप्रिय हैं; ऐसी गिनतियाँ आपको या आपके दस्तावेज़ों को पहचान नहीं सकतीं। हम डेटा नहीं बेचते क्योंकि हम इकट्ठा ही नहीं करते।',
      'आपके अधिकार: क्योंकि हमारे पास आपके दस्तावेज़ों के बारे में कोई व्यक्तिगत डेटा नहीं है, हमारी तरफ़ से निर्यात या हटाने को कुछ नहीं है। इस साइट या इसके कोड के बारे में किसी भी निजता प्रश्न के लिए ayan.careers.123@gmail.com पर संपर्क करें और हम ठीक-ठीक बताएंगे कि आपके डेटा का क्या होता है — यानी वह आपके पास रहता है।',
    ],
    termsTitle: 'उपयोग की शर्तें — We Love PDF',
    termsParas: [
      'We Love PDF में आपका स्वागत है। इस साइट का उपयोग करके आप इन शर्तों से सहमत हैं। We Love PDF मुफ़्त, ब्राउज़र-आधारित PDF उपयोगिताएँ (मर्ज, स्प्लिट, कंप्रेस और PDF-से-इमेज रूपांतरण) प्रदान करता है जो "जैसी हैं" वैसी ही, वैध व्यक्तिगत और व्यावसायिक उपयोग के लिए। आप उन दस्तावेज़ों पर टूल्स उपयोग कर सकते हैं जिनके आप स्वामी हैं या जिन्हें बदलने का अधिकार रखते हैं।',
      'स्वीकार्य उपयोग: We Love PDF का उपयोग उस सामग्री को प्रोसेस करने के लिए न करें जिसे संभालने का अधिकार आपको नहीं है, कॉपीराइट या निजता अधिकारों के उल्लंघन के लिए, या साइट के संचालन में हस्तक्षेप के लिए। टूल्स सुविधा के लिए प्रदान किए जाते हैं; महत्वपूर्ण दस्तावेज़ों को बदलने से पहले हमेशा अपनी बैकअप कॉपी रखें, क्योंकि स्थानीय प्रोसेसिंग वह फ़ाइल पुनः प्राप्त नहीं कर सकती जिसे आपने अपने डिवाइस पर अधिलेखित कर दिया हो।',
      'बौद्धिक संपदा: We Love PDF नाम, डिज़ाइन और कोड Ayan के हैं। आपके द्वारा प्रोसेस किए दस्तावेज़ पूरी तरह आपके हैं। आउटपुट फ़ाइलें आपके इनपुट से स्थानीय रूप से उत्पन्न होती हैं और इस साइट द्वारा आपकी सामग्री में कोई अधिकार नहीं माँगा जाता।',
      'बदलाव: जैसे-जैसे टूल्स विकसित होते हैं ये शर्तें अद्यतन हो सकती हैं; वर्तमान संस्करण हमेशा इसी URL पर रहता है। बदलावों के बाद निरंतर उपयोग का अर्थ है कि आप अद्यतन शर्तें स्वीकार करते हैं।',
    ],
    liability: 'देयता की सीमा: कानून द्वारा अनुमत अधिकतम सीमा तक, We Love PDF और Ayan इन टूल्स के उपयोग या उपयोग करने में असमर्थता से उत्पन्न किसी भी अप्रत्यक्ष, आकस्मिक, विशेष या परिणामी क्षति — जिनमें डेटा हानि, लाभ हानि या उपयोग में रुकावट शामिल है — के लिए उत्तरदायी नहीं होंगे, भले ही ऐसी क्षति की संभावना की जानकारी दी गई हो। टूल्स किसी भी प्रकार की, व्यक्त या निहित, वारंटी के बिना प्रदान किए जाते हैं, जिनमें किसी विशेष उद्देश्य के लिए उपयुक्तता शामिल है। किसी भी परिवर्तन के आउटपुट पर भरोसा करने से पहले उसे सत्यापित करना पूरी तरह आपकी ज़िम्मेदारी है।',
    footerTag: 'PDF स्थानीय रूप से मर्ज, स्प्लिट, कंप्रेस और बदलें — आपकी फ़ाइलें इस टैब से कभी नहीं जातीं।',
    builtBy: 'Ayan द्वारा निर्मित', rights: 'सर्वाधिकार सुरक्षित।', updated: 'अंतिम अद्यतन: दिसंबर 2026',
  },

  es: {
    code: 'es', dir: 'ltr',
    meta: {
      homeTitle: 'We Love PDF — Unir, dividir, comprimir y convertir PDF gratis y sin subir archivos',
      homeDesc: 'Herramientas PDF gratuitas y privadas que funcionan 100% en tu navegador. Une, divide y comprime PDF y convierte PDF a imágenes sin que tus archivos salgan de tu dispositivo.',
    },
    heroH1: 'Tus PDF nunca salen de esta pestaña.',
    heroSub: 'Une, divide, comprime y convierte PDF por completo en tu navegador. Sin subidas, sin cuentas y sin colas: solo tus archivos y un espacio de trabajo ordenado.',
    ui: ui({
      skip: 'Saltar al contenido', brandTag: 'Local · Sin subidas', navTools: 'Herramientas', language: 'Idioma', theme: 'Tema',
      dropTitle: 'Suelta aquí tus archivos PDF', dropHint: 'o haz clic para explorar — los archivos permanecen en tu dispositivo', dropSingle: 'Suelta un PDF aquí',
      browse: 'Elegir archivos', addFiles: 'Añadir más PDF', pages: 'páginas', remove: 'Quitar', moveUp: 'Subir', moveDown: 'Bajar',
      clear: 'Borrar todo', working: 'Trabajando localmente…', invalidPdf: 'No se pudo leer ese archivo como PDF. Prueba con otro.',
      noFile: 'Primero añade un archivo PDF.', done: 'Hecho — tu descarga ha comenzado.', yourFiles: 'Tus archivos', totalPages: 'páginas en total',
      mergeBtn: 'Unir PDF', mergedOk: 'PDF unido descargado.', needTwo: 'Añade al menos dos PDF para unirlos.',
      rangeLabel: 'Páginas a conservar', rangeHint: 'Ejemplos: 1-3, 5 · 2, 4-6 · todas las páginas', modeRanges: 'Dividir por rangos',
      modeExtract: 'Cada página en ZIP', modeRemove: 'Eliminar páginas', removeLabel: 'Páginas a eliminar', splitBtn: 'Dividir PDF',
      pageInfo: 'páginas en este PDF', presetLabel: 'Nivel de compresión', presetStrong: 'Fuerte — el archivo más pequeño', presetBalanced: 'Equilibrado — recomendado', presetLight: 'Ligero — mejor calidad',
      presetHint: 'Las páginas se vuelven a renderizar localmente con la calidad elegida y luego se reconstruye un PDF nuevo. Los escaneos se reducen más.',
      compressBtn: 'Comprimir PDF', before: 'Antes', after: 'Después', saved: 'ahorro',
      dpiLabel: 'Resolución (DPI)', formatLabel: 'Formato', qualityLabel: 'Calidad de imagen', convertBtn: 'Convertir a imágenes',
      downloadAll: 'Descargar todo (ZIP)', download: 'Descargar', pageWord: 'Página', localBadge: '100% local — nada se sube',
    }),
    toolsNav: {
      merge: { name: 'Unir PDF', desc: 'Combina varios PDF en un solo documento, en el orden que elijas.' },
      split: { name: 'Dividir y extraer páginas PDF', desc: 'Divide con rangos como 1-3, 5, extrae cada página en ZIP o elimina páginas.' },
      compress: { name: 'Comprimir PDF', desc: 'Reduce un PDF localmente con tamaños antes/después claros y ajustes de calidad.' },
      images: { name: 'PDF a imágenes', desc: 'Convierte cada página a PNG o JPG con la resolución y calidad que elijas.' },
    },
    homeIntro: [
      'We Love PDF es un pequeño nido para tu papeleo: suelta tus archivos, ordénalos o conviértelos y descarga el resultado, sin que el archivo salga nunca de tu dispositivo. Cada herramienta funciona localmente en tu navegador con bibliotecas PDF reales, de modo que contratos, formularios fiscales, trabajos escaneados y copias de identidad permanecen privados por diseño, no por promesa.',
      'La mayoría de las herramientas PDF en línea suben tu documento a un servidor, lo procesan allí y te lo devuelven. Eso es lento en archivos grandes, consume datos en el móvil y es un riesgo real para cualquier cosa sensible. We Love PDF toma el camino contrario: el procesamiento ocurre en tu teléfono, tableta u ordenador, el resultado se genera en la misma pestaña y cerrarla lo borra todo. No hay nada a lo que registrarse ni cola en la que esperar.',
    ],
    howTitle: 'Cómo funciona We Love PDF',
    howSteps: [
      { t: '1. Suelta tu PDF', d: 'Arrastra los archivos al espacio de trabajo o tócalo para explorar. Se leen solo en memoria: nunca se suben ni se guardan.' },
      { t: '2. Ordena y elige', d: 'Reordena los archivos, escribe rangos como 1-3, 5, elige un ajuste de compresión o unos DPI de imagen.' },
      { t: '3. Descarga al instante', d: 'El nuevo PDF o conjunto de imágenes se genera en esta pestaña y se guarda directamente en tu dispositivo.' },
    ],
    privacyStripTitle: 'Privacidad por arquitectura, no por política',
    privacyStrip: [
      'Como el procesamiento es local, no existe una copia en servidor de tu documento que pueda filtrarse, requisarse o compartirse por error. We Love PDF no recopila el contenido de tus archivos, ni sus nombres, ni datos de cuenta. Lo único que queda en tu dispositivo son pequeños ajustes (tu último ajuste de compresión o DPI) guardados localmente.',
      'Esto también hace que We Love PDF sea rápido y fiable: sin ancho de banda de subida, sin cola de servidor en horas punta y sigue funcionando con una conexión débil una vez cargada la página. Si manejas documentos personales o regulados, esa diferencia vale más que cualquier sello o insignia.',
    ],
    guideTitle: 'Una forma más tranquila de manejar PDF',
    toolGuides: {
      merge: [
        'Unir PDF es el gesto cotidiano del papeleo: una página firmada aquí, un anexo allá, los recibos al final. We Love PDF te permite soltar varios PDF a la vez, ver cada archivo con su número de páginas y reordenarlos con sencillos controles para subir y bajar antes de unir. El documento resultante se ensambla localmente exactamente en ese orden y la descarga comienza al instante: sin cuenta, sin marca de agua y sin muros de «crea una cuenta gratuita para continuar».',
        'El orden importa en los archivos unidos, por eso la lista muestra el número de páginas y te deja corregir la secuencia antes de comprometerte. Si un archivo cae en el sitio equivocado, muévelo; si se coló un duplicado, quítalo. Las uniones grandes siguen siendo fluidas porque nada se sube: tu navegador copia las páginas y el resultado se genera en la misma pestaña.',
      ],
      split: [
        'Dividir un PDF escribiendo rangos como 1-3, 5 da un control preciso: conserva las páginas del contrato, elimina los escaneos de portada o extrae solo la factura. Los rangos se pueden combinar libremente — páginas sueltas y tramos juntos — y cada rango se convierte en su propio PDF. Cuando necesitas cada página por separado, el modo de extracción agrupa cada página como su propio PDF dentro de un ZIP.',
        'Eliminar páginas funciona en la dirección contraria: enumera las páginas que no quieres y We Love PDF reconstruye el documento sin ellas. Los tres modos validan tus rangos contra el número real de páginas de tu archivo y te avisan al momento si un número está fuera de límites, en lugar de fallar a mitad de la descarga. Todo ocurre localmente, así que un escaneo de 200 páginas se puede dividir sin subir un solo byte.',
      ],
      compress: [
        'Los PDF crecen por razones ordinarias: fotos de teléfono incrustadas a máxima resolución, escaneos sin comprimir y exportaciones de oficina con capas innecesarias. El compresor vuelve a renderizar cada página localmente con el ajuste elegido — Fuerte para el archivo más pequeño, Equilibrado para compartir a diario, Ligero cuando la calidad manda — y reconstruye un PDF más ligero. Los tamaños antes y después se muestran en números claros, junto con el porcentaje ahorrado.',
        'Los documentos escaneados y los PDF con muchas fotos se reducen más, porque las imágenes incrustadas concentran el peso. Los PDF de texto apenas se reducen, porque el texto ya es compacto, y esa honestidad es deliberada: la lectura nunca oculta un archivo que creció. Si un ajuste deja la calidad demasiado suave para imprimir, repítelo en Ligero; tu archivo original queda intacto en todo momento.',
      ],
      images: [
        'Convertir un PDF a imágenes es como las páginas llegan a presentaciones, mensajes y herramientas de diseño que no aceptan PDF. We Love PDF renderiza cada página localmente con el mismo motor que los navegadores usan para mostrar PDF, con los DPI que elijas: 72 para miniaturas rápidas, 150 para compartir a diario, 200–300 cuando la imagen debe imprimirse o ampliarse. PNG mantiene los bordes nítidos en texto y diagramas; JPG es más pequeño para fotos y documentos largos.',
        'Un control deslizante de calidad regula la compresión JPG, y las vistas previas de cada página renderizada aparecen antes de descargar, para que puedas comprobar la nitidez. Los PDF de una página se descargan como imagen única; los documentos largos llegan en un ZIP con un archivo por página, nombrados en orden. La renderización ocurre por completo en tu dispositivo.',
      ],
    },
    toolFaqs: {
      merge: [
        { q: '¿Se suben mis PDF a algún sitio al unirlos?', a: 'No. We Love PDF une por completo en la pestaña de tu navegador. Tus archivos se leen en memoria, se combinan y se descargan hacia ti: nada se envía a un servidor en ningún momento.' },
        { q: '¿Puedo reordenar los archivos antes de unir?', a: 'Sí. Usa las flechas de subir y bajar de cada fila para fijar el orden exacto. El número de páginas se muestra para que puedas confirmar la secuencia antes de unir.' },
        { q: '¿Hay límite de tamaño o de páginas?', a: 'Solo la memoria de tu dispositivo. Las uniones muy grandes (cientos de megabytes) pueden sentirse lentas en un móvil, pero no hay límite artificial de servidor ni cuenta obligatoria.' },
      ],
      split: [
        { q: '¿Qué sintaxis de rangos puedo escribir?', a: 'Números simples y rangos separados por comas, como 1-3, 5 o 2, 4-6. Los espacios están bien. Si un número supera el documento, la herramienta te avisa antes de hacer nada.' },
        { q: '¿Cuál es la diferencia entre dividir, extraer y eliminar?', a: 'Dividir convierte cada rango que escribas en su propio PDF. Extraer crea un PDF de una sola página por página, todo en un ZIP. Eliminar borra las páginas que listes y conserva el resto en un archivo.' },
        { q: '¿Dividir cambia la calidad?', a: 'No. Dividir, extraer y eliminar copian las páginas originales sin volver a renderizarlas, de modo que texto e imágenes quedan exactamente igual.' },
      ],
      compress: [
        { q: '¿Por qué mi PDF apenas se redujo?', a: 'Los PDF de texto ya son compactos: la mayor parte del peso de un PDF grande viene de fotos y escaneos incrustados. Los archivos con muchas fotos y escaneados suelen reducirse más.' },
        { q: '¿Qué ajuste debo elegir?', a: 'Equilibrado es adecuado para la mayoría de los envíos. Elige Fuerte para límites de tamaño de correo y Ligero cuando el documento aún debe imprimirse con calidad.' },
        { q: '¿Se modifica mi archivo original?', a: 'Nunca. La compresión crea un PDF completamente nuevo a partir de las páginas renderizadas y lo descarga; tu archivo fuente en disco queda intacto.' },
      ],
      images: [
        { q: 'PNG o JPG, ¿cuál elijo?', a: 'PNG para texto nítido, diagramas y capturas de pantalla; JPG para fotos y documentos largos donde el tamaño total importa más. Puedes cambiarlo antes de convertir.' },
        { q: '¿Qué DPI debo usar?', a: '72 DPI sirve para miniaturas y mensajes rápidos. 150 DPI es una buena elección diaria. Usa 300 DPI cuando la imagen se vaya a imprimir o ampliar.' },
        { q: '¿Cómo obtengo todas las imágenes a la vez?', a: 'Pulsa Convertir, revisa las vistas previas y luego Descargar todo (ZIP), o guarda cualquier imagen de página por separado.' },
      ],
    },
    faqsTitle: 'Preguntas frecuentes',
    faqs: [
      { q: '¿We Love PDF es realmente gratis?', a: 'Sí: todas las herramientas son gratuitas, sin cuentas, marcas de agua ni límites de descarga. El procesamiento ocurre en tu dispositivo, así que no hay coste de servidor que trasladarte.' },
      { q: '¿Mis archivos se suben a un servidor?', a: 'Nunca. We Love PDF funciona 100% en la pestaña de tu navegador. Los archivos se leen en memoria, se procesan y se descargan hacia ti. Cerrar la pestaña lo borra todo.' },
      { q: '¿Qué dispositivos y navegadores funcionan?', a: 'Cualquier navegador moderno en teléfono, tableta u ordenador. Arrastrar y soltar funciona donde se admite, y tocar para explorar funciona en todas partes.' },
      { q: '¿Qué pasa con mis archivos después?', a: 'No se conserva nada. We Love PDF guarda solo pequeños ajustes (como tus últimos DPI) en tu propio dispositivo. Borra las descargas cuando quieras: nunca tuvimos copias.' },
    ],
    relatedTitle: 'Herramientas PDF relacionadas',
    aboutTitle: 'Acerca de We Love PDF',
    aboutParas: [
      'We Love PDF nació de una frustración sencilla: unir dos PDF significaba subir un contrato privado al servidor de otra persona y esperar lo mejor. La tecnología para hacer el trabajo por completo en el navegador ya existía; solo faltaba empaquetarla en una herramienta tranquila y sin desorden que cualquiera pudiera usar en seis idiomas.',
      'Así que We Love PDF se construyó al revés: primero el procesamiento local, después los números honestos, y un espacio de trabajo tan silencioso que el archivo frente a ti es lo único que importa. Sin cuentas, sin subidas, sin anuncios entre tú y tu descarga.',
      'El conjunto de herramientas es deliberadamente pequeño y profundo en lugar de amplio y superficial: unir, dividir, comprimir y convertir, los cuatro trabajos que la gente realmente necesita cada semana, cada uno bien hecho, en inglés, hindi, español, alemán, francés y portugués.',
    ],
    founderTitle: 'Conoce al fundador',
    founderRole: 'Founder & Developer',
    founderBio: [
      'Creado y fundado por Ayan, un fundador y desarrollador independiente centrado en crear productos web rápidos, reflexivos y realmente útiles. We Love PDF es su respuesta a una molestia familiar: ¿por qué unir dos PDF debería significar entregar un documento privado al servidor de un desconocido?',
      'Ayan crea herramientas locales que respetan los documentos que la gente maneja a diario —contratos, trabajos académicos, facturas y documentos de identidad— manteniéndolos en el dispositivo en el que ya confían. Cada producto del estudio sigue la misma regla: diseño cuidando, números honestos y privacidad por arquitectura, no por promesa.',
    ],
    contactTitle: 'Contacta con We Love PDF',
    contactParas: [
      '¿Preguntas, informes de errores, correcciones de traducción o una herramienta que desearías que existiera? El correo es la ruta más rápida: no hay cola de formularios ni número de ticket. Ayan lee y responde personalmente.',
      'Para ayuda con traducciones, dinos en qué página de idioma estabas y qué sonó mal; mantenemos cada URL en cada idioma a mano. Para informes de errores, el nombre de tu navegador y los pasos que seguiste son los detalles más útiles, y nunca adjuntes el PDF privado: la idea misma es que no necesita salir de tu dispositivo.',
    ],
    contactExpect: 'Normalmente respondemos en 1–2 días laborables. Para asuntos urgentes de privacidad, marca tu correo con «Urgente» en el asunto.',
    copyEmail: 'Copiar correo', emailCopied: 'Correo copiado ✓', writeEmail: 'Escribir un correo',
    privacyTitle: 'Política de privacidad — We Love PDF',
    privacyParas: [
      'We Love PDF es un servicio 100% local. Tus archivos PDF se procesan por completo en la pestaña de tu navegador con bibliotecas del lado del cliente. Los archivos nunca se suben a ningún servidor, nunca los almacenamos y nunca se comparten. Al cerrar o recargar la pestaña, tus archivos en memoria desaparecen.',
      'Qué queda en tu dispositivo: pequeños ajustes de preferencias (como tu último ajuste de compresión, DPI o modo de división elegidos) guardados en el almacenamiento local de tu navegador para que las herramientas recuerden tus opciones. Estos ajustes no contienen contenido de archivos, nombres de archivo ni datos personales, y puedes borrarlos cuando quieras limpiando los datos del sitio.',
      'We Love PDF no establece cookies publicitarias ni ejecuta analíticas de terceros sobre tus archivos. Este sitio puede usar conteos de visitas agregados y respetuosos con la privacidad para entender qué herramientas son populares; tales conteos no pueden identificarte a ti ni a tus documentos. No vendemos datos porque no los recopilamos.',
      'Tus derechos: como no tenemos datos personales sobre tus documentos, no hay nada que exportar o eliminar de nuestro lado. Para cualquier pregunta sobre privacidad acerca de este sitio o su código, contacta con ayan.careers.123@gmail.com y te explicaremos exactamente qué ocurre con tus datos: se quedan contigo.',
    ],
    termsTitle: 'Términos de uso — We Love PDF',
    termsParas: [
      'Bienvenido a We Love PDF. Al usar este sitio aceptas estos términos. We Love PDF ofrece utilidades PDF gratuitas basadas en el navegador (unir, dividir, comprimir y convertir PDF a imagen) tal cual, para uso personal y empresarial lícito. Puedes usar las herramientas en documentos que posees o que tienes derecho a modificar.',
      'Uso aceptable: no uses We Love PDF para procesar contenido que no tienes derecho a manejar, para infringir derechos de autor o de privacidad, o para interferir con el funcionamiento del sitio. Las herramientas se ofrecen por comodidad; conserva siempre tu propia copia de respaldo de los documentos importantes antes de transformarlos, ya que el procesamiento local no puede recuperar un archivo que sobrescribas en tu propio dispositivo.',
      'Propiedad intelectual: el nombre, el diseño y el código de We Love PDF pertenecen a Ayan. Los documentos que procesas siguen siendo enteramente tuyos. Los archivos de salida se generan localmente a partir de tu entrada y este sitio no reclama ningún derecho sobre tu contenido.',
      'Cambios: estos términos pueden actualizarse a medida que evolucionan las herramientas; la versión vigente vive siempre en esta URL. El uso continuado tras los cambios significa que aceptas los términos actualizados.',
    ],
    liability: 'Limitación de responsabilidad: En la máxima medida permitida por la ley, We Love PDF y Ayan no serán responsables de ningún daño indirecto, incidental, especial o consecuente —incluida la pérdida de datos, la pérdida de beneficios o la interrupción del uso— derivado del uso o la imposibilidad de usar estas herramientas, incluso si se advirtió de la posibilidad de tales daños. Las herramientas se proporcionan sin garantías de ningún tipo, expresas o implícitas, incluida la idoneidad para un fin determinado. Eres el único responsable de verificar el resultado de cualquier transformación antes de confiar en él.',
    footerTag: 'Une, divide, comprime y convierte PDF localmente: tus archivos nunca salen de esta pestaña.',
    builtBy: 'Hecho por Ayan', rights: 'Todos los derechos reservados.', updated: 'Última actualización: diciembre de 2026',
  },

  de: {
    code: 'de', dir: 'ltr',
    meta: {
      homeTitle: 'We Love PDF — PDF zusammenfügen, aufteilen, komprimieren & in Bilder umwandeln (lokal)',
      homeDesc: 'Kostenlose, private PDF-Werkzeuge, die zu 100 % in deinem Browser laufen. PDFs zusammenfügen, aufteilen und komprimieren sowie PDF in Bilder umwandeln — deine Dateien verlassen dein Gerät nie.',
    },
    heroH1: 'Deine PDFs verlassen diesen Tab nie.',
    heroSub: 'Füge PDFs zusammen, teile sie auf, komprimiere und wandle sie um — vollständig in deinem Browser. Keine Uploads, keine Konten, keine Warteschlangen.',
    ui: ui({
      skip: 'Zum Inhalt springen', brandTag: 'Lokal · Keine Uploads', navTools: 'Werkzeuge', language: 'Sprache', theme: 'Design',
      dropTitle: 'PDF-Dateien hier ablegen', dropHint: 'oder zum Durchsuchen klicken — Dateien bleiben auf deinem Gerät', dropSingle: 'PDF hier ablegen',
      browse: 'Dateien auswählen', addFiles: 'Weitere PDFs hinzufügen', pages: 'Seiten', remove: 'Entfernen', moveUp: 'Nach oben', moveDown: 'Nach unten',
      clear: 'Alle löschen', working: 'Wird lokal verarbeitet…', invalidPdf: 'Diese Datei konnte nicht als PDF gelesen werden. Versuche eine andere Datei.',
      noFile: 'Füge zuerst eine PDF-Datei hinzu.', done: 'Fertig — dein Download startet.', yourFiles: 'Deine Dateien', totalPages: 'Seiten gesamt',
      mergeBtn: 'PDFs zusammenfügen', mergedOk: 'Zusammengefügte PDF heruntergeladen.', needTwo: 'Füge mindestens zwei PDFs zum Zusammenfügen hinzu.',
      rangeLabel: 'Zu behaltende Seiten', rangeHint: 'Beispiele: 1-3, 5 · 2, 4-6 · alle Seiten', modeRanges: 'Nach Bereichen teilen',
      modeExtract: 'Jede Seite als ZIP', modeRemove: 'Seiten entfernen', removeLabel: 'Zu entfernende Seiten', splitBtn: 'PDF teilen',
      pageInfo: 'Seiten in dieser PDF', presetLabel: 'Komprimierungsstufe', presetStrong: 'Stark — kleinste Datei', presetBalanced: 'Ausgewogen — empfohlen', presetLight: 'Leicht — beste Qualität',
      presetHint: 'Seiten werden lokal in der gewählten Qualität neu gerendert und dann als neue PDF aufgebaut. Gescannte PDFs schrumpfen am stärksten.',
      compressBtn: 'PDF komprimieren', before: 'Vorher', after: 'Nachher', saved: 'gespart',
      dpiLabel: 'Auflösung (DPI)', formatLabel: 'Format', qualityLabel: 'Bildqualität', convertBtn: 'In Bilder umwandeln',
      downloadAll: 'Alle herunterladen (ZIP)', download: 'Herunterladen', pageWord: 'Seite', localBadge: '100 % lokal — nichts wird hochgeladen',
    }),
    toolsNav: {
      merge: { name: 'PDF zusammenfügen', desc: 'Mehrere PDFs in der von dir gewählten Reihenfolge in ein Dokument vereinen.' },
      split: { name: 'PDF-Seiten teilen & extrahieren', desc: 'Teile per Seitenbereichen wie 1-3, 5, extrahiere jede Seite als ZIP oder entferne Seiten.' },
      compress: { name: 'PDF komprimieren', desc: 'Eine PDF lokal schrumpfen lassen — mit klaren Vorher/Nachher-Größen und Qualitäts-Presets.' },
      images: { name: 'PDF in Bilder', desc: 'Jede Seite in der gewählten Auflösung und Qualität als PNG oder JPG rendern.' },
    },
    homeIntro: [
      'We Love PDF ist ein kleines Nest für Papierkram: Dateien ablegen, ordnen oder umwandeln und das Ergebnis herunterladen — ohne dass die Datei je dein Gerät verlässt. Jedes Werkzeug läuft lokal in deinem Browser mit echten PDF-Bibliotheken, sodass Verträge, Steuerformulare, gescannte Hausarbeiten und Ausweiskopien per Design privat bleiben, nicht per Versprechen.',
      'Die meisten Online-PDF-Werkzeuge laden dein Dokument auf einen Server hoch, verarbeiten es dort und senden es zurück. Das ist bei großen Dateien langsam, auf Mobilfunk teuer und für alles Sensible ein echtes Risiko. We Love PDF geht den umgekehrten Weg: Die Verarbeitung passiert auf deinem Handy, Tablet oder Computer, das Ergebnis entsteht im selben Tab, und ihn zu schließen löscht alles. Es gibt nichts zu registrieren und keine Warteschlange.',
    ],
    howTitle: 'So funktioniert We Love PDF',
    howSteps: [
      { t: '1. PDF ablegen', d: 'Dateien in den Arbeitsbereich ziehen oder zum Durchsuchen tippen. Sie werden nur in den Arbeitsspeicher gelesen — nie hochgeladen, nie gespeichert.' },
      { t: '2. Ordnen & wählen', d: 'Dateien umsortieren, Bereiche wie 1-3, 5 tippen, ein Komprimierungs-Preset oder Bild-DPI wählen.' },
      { t: '3. Sofort herunterladen', d: 'Die neue PDF oder der Bildersatz wird in diesem Tab gebaut und direkt auf deinem Gerät gespeichert.' },
    ],
    privacyStripTitle: 'Privat per Architektur, nicht per Richtlinie',
    privacyStrip: [
      'Weil die Verarbeitung lokal stattfindet, existiert keine Server-Kopie deines Dokuments, die geleakt, beschlagnahmt oder versehentlich geteilt werden könnte. We Love PDF sammelt keine Dateiinhalte, keine Dateinamen und keine Kontodaten. Das Einzige, was auf deinem Gerät bleibt, sind kleine Voreinstellungen (dein letztes Preset oder deine DPI-Wahl) im lokalen Speicher.',
      'Das macht We Love PDF auch schnell und zuverlässig: keine Upload-Bandbreite, keine Server-Warteschlange zu Stoßzeiten, und es arbeitet weiter bei schwacher Verbindung, sobald die Seite geladen ist. Wenn du regulierte oder persönliche Dokumente behandelst, zählt dieser Unterschied mehr als jedes Siegel.',
    ],
    guideTitle: 'Ein ruhigerer Umgang mit PDFs',
    toolGuides: {
      merge: [
        'PDFs zusammenfügen ist die alltägliche Papiergeste: eine unterschriebene Seite hier, ein Anhang dort, Belege am Ende. We Love PDF lässt dich mehrere PDFs auf einmal ablegen, jede Datei mit ihrer Seitenzahl sehen und die Reihenfolge vor dem Zusammenfügen mit einfachen Hoch/Runter-Schaltflächen korrigieren. Das zusammengefügte Dokument wird lokal genau in dieser Reihenfolge gebaut, und der Download startet sofort — kein Konto, kein Wasserzeichen, keine „Kostenloses Konto erstellen“-Mauer.',
        'Die Reihenfolge zählt in zusammengefügten Dateien, darum zeigt die Liste Seitenzahlen und lässt dich die Abfolge vor dem Bestätigen fixieren. Landet eine Datei falsch, verschiebe sie; rutscht ein Duplikat hinein, entferne es. Große Zusammenfügungen bleiben flüssig, weil nichts hochgeladen wird: Dein Browser kopiert die Seiten, und das Ergebnis entsteht im selben Tab.',
      ],
      split: [
        'Eine PDF per getippter Seitenbereiche wie 1-3, 5 zu teilen gibt präzise Kontrolle: Vertragsseiten behalten, Cover-Scans wegwerfen oder nur die Rechnung herausziehen. Bereiche lassen sich frei mischen — Einzelseiten und Spannen zusammen — und jeder Bereich wird seine eigene PDF-Datei. Wenn du jede Seite separat brauchst, bündelt der Extrakt-Modus jede Seite als eigene PDF in einem ZIP.',
        'Seiten entfernen arbeitet in die Gegenrichtung: Liste die Seiten auf, die du nicht willst, und We Love PDF baut das Dokument ohne sie neu. Alle drei Modi prüfen deine Bereiche gegen die echte Seitenzahl deiner Datei und melden sofort, wenn eine Seitenzahl außerhalb liegt, statt mitten im Download zu scheitern. Alles passiert lokal, sodass ein 200-seitiger Scan geteilt werden kann, ohne ein einziges Byte hochzuladen.',
      ],
      compress: [
        'PDFs werden aus gewöhnlichen Gründen groß: Handyfotos in voller Auflösung eingebettet, unkomprimierte Scans und Office-Exporte mit unnötigen Ebenen. Der Kompressor rendert jede Seite lokal im gewählten Preset neu — Stark für die kleinste Datei, Ausgewogen für den Alltag, Leicht, wenn Qualität zählt — und baut eine schlankere PDF. Die Größen vorher und nachher erscheinen in klaren Zahlen samt gespartem Prozentsatz.',
        'Gescannte Dokumente und foto-lastige PDFs schrumpfen am meisten, weil ihr Gewicht in eingebetteten Bildern steckt. Textbasierte PDFs schrumpfen nur wenig, da Text schon kompakt ist — und diese Ehrlichkeit ist Absicht: Die Anzeige verschweigt nie eine Datei, die gewachsen ist. Wird eine Stufe zum Drucken zu weich, wiederhole sie in Leicht; deine Originaldatei bleibt durchgehend unberührt.',
      ],
      images: [
        'PDF in Bilder umwandeln ist der Weg, wie Seiten in Präsentationen, Nachrichten und Designwerkzeuge gelangen, die keine PDFs nehmen. We Love PDF rendert jede Seite lokal mit derselben Engine, mit der Browser PDFs anzeigen, in deiner gewählten DPI: 72 für schnelle Vorschaubilder, 150 für den Alltag, 200–300, wenn das Bild gedruckt oder vergrößert wird. PNG hält Kanten von Text und Diagrammen scharf; JPG ist kleiner für Fotos und lange Dokumente.',
        'Ein Qualitätsregler steuert die JPG-Komprimierung, und Vorschauen jeder gerenderten Seite erscheinen vor dem Download, damit du die Schärfe prüfen kannst. Einseitige PDFs laden als einzelnes Bild; lange Dokumente kommen als ZIP mit einer Datei pro Seite, der Reihenfolge nach benannt. Das Rendern geschieht vollständig auf deinem Gerät.',
      ],
    },
    toolFaqs: {
      merge: [
        { q: 'Werden meine PDFs beim Zusammenfügen irgendwohin hochgeladen?', a: 'Nein. We Love PDF fügt vollständig in deinem Browser-Tab zusammen. Deine Dateien werden in den Arbeitsspeicher gelesen, verbunden und zu dir heruntergeladen — es wird zu keinem Zeitpunkt etwas an einen Server gesendet.' },
        { q: 'Kann ich Dateien vor dem Zusammenfügen umsortieren?', a: 'Ja. Nutze die Hoch/Runter-Pfeile in jeder Dateizeile, um die exakte Reihenfolge festzulegen. Seitenzahlen werden gezeigt, damit du die Abfolge vor dem Zusammenfügen bestätigen kannst.' },
        { q: 'Gibt es eine Größen- oder Seitenbegrenzung?', a: 'Nur der Arbeitsspeicher deines Geräts. Sehr große Zusammenfügungen (Hunderte Megabyte) können sich am Handy langsam anfühlen, aber es gibt keine künstliche Servergrenze und kein Pflichtkonto.' },
      ],
      split: [
        { q: 'Welche Bereichs-Syntax kann ich tippen?', a: 'Einfache Zahlen und Bereiche, durch Kommas getrennt, wie 1-3, 5 oder 2, 4-6. Leerzeichen sind erlaubt. Liegt eine Seitenzahl außerhalb des Dokuments, meldet das Werkzeug dies, bevor es irgendetwas tut.' },
        { q: 'Was ist der Unterschied zwischen Teilen, Extrahieren und Entfernen?', a: 'Teilen macht aus jedem getippten Bereich seine eigene PDF. Extrahieren erzeugt pro Seite eine einseitige PDF, als ZIP gebündelt. Entfernen löscht die gelisteten Seiten und behält den Rest in einer Datei.' },
        { q: 'Verändert Teilen die Qualität?', a: 'Nein. Teilen, Extrahieren und Entfernen kopieren die Originalseiten ohne Neu-Rendering, sodass Text und Bilder exakt gleich bleiben.' },
      ],
      compress: [
        { q: 'Warum ist meine PDF kaum geschrumpft?', a: 'Textbasierte PDFs sind bereits kompakt — das meiste Gewicht großer PDFs kommt aus eingebetteten Fotos und Scans. Foto-lastige und gescannte Dateien schrumpfen typischerweise am stärksten.' },
        { q: 'Welches Preset soll ich wählen?', a: 'Ausgewogen passt für die meisten Sendungen. Wähle Stark für E-Mail-Größenlimits und Leicht, wenn das Dokument sauber gedruckt werden muss.' },
        { q: 'Wird meine Originaldatei verändert?', a: 'Nie. Die Komprimierung baut aus gerenderten Seiten eine brandneue PDF und lädt diese herunter; deine Quelldatei auf der Platte bleibt unberührt.' },
      ],
      images: [
        { q: 'PNG oder JPG — was soll ich wählen?', a: 'PNG für scharfen Text, Diagramme und Screenshots; JPG für Fotos und lange Dokumente, bei denen die Gesamtgröße mehr zählt. Du kannst vor der Umwandlung jederzeit wechseln.' },
        { q: 'Welche DPI soll ich verwenden?', a: '72 DPI eignet sich für Vorschaubilder und schnelle Nachrichten. 150 DPI ist eine gute Alltagszahl. Verwende 300 DPI, wenn das Bild gedruckt oder vergrößert wird.' },
        { q: 'Wie bekomme ich alle Bilder auf einmal?', a: 'Drücke Umwandeln, prüfe die Vorschauen und dann Alle herunterladen (ZIP) — oder speichere jedes einzelne Seitenbild für sich.' },
      ],
    },
    faqsTitle: 'Häufige Fragen',
    faqs: [
      { q: 'Ist We Love PDF wirklich kostenlos?', a: 'Ja — jedes Werkzeug ist kostenlos, ohne Konten, Wasserzeichen oder Download-Limits. Die Verarbeitung läuft auf deinem Gerät, also gibt es keine Serverkosten, die an dich weitergegeben werden.' },
      { q: 'Werden meine Dateien auf einen Server hochgeladen?', a: 'Nie. We Love PDF läuft zu 100 % in deinem Browser-Tab. Dateien werden in den Speicher gelesen, verarbeitet und zu dir heruntergeladen. Den Tab zu schließen löscht alles.' },
      { q: 'Welche Geräte und Browser funktionieren?', a: 'Jeder moderne Browser auf Handy, Tablet oder Computer. Ziehen-und-Ablegen funktioniert, wo unterstützt, und Tippen zum Durchsuchen funktioniert überall sonst.' },
      { q: 'Was passiert danach mit meinen Dateien?', a: 'Nichts wird behalten. We Love PDF speichert nur kleine Voreinstellungen (wie deine letzte DPI) auf deinem eigenen Gerät. Lösche die Downloads, wann du willst — wir hatten nie Kopien.' },
    ],
    relatedTitle: 'Verwandte PDF-Werkzeuge',
    aboutTitle: 'Über We Love PDF',
    aboutParas: [
      'We Love PDF begann aus einfachem Frust: Zwei PDFs zusammenzufügen hieß, einen privaten Vertrag auf jemandes anderen Server hochzuladen und das Beste zu hoffen. Die Technologie, die Arbeit vollständig im Browser zu erledigen, existierte bereits — sie war nur noch nicht in ein ruhiges, übersichtliches Werkzeug verpackt, das jeder in sechs Sprachen nutzen kann.',
      'Also wurde We Love PDF umgekehrt gebaut: zuerst die lokale Verarbeitung, zweitens ehrliche Zahlen und ein Arbeitsbereich, der so ruhig ist, dass die Datei vor dir das Einzige ist, was zählt. Keine Konten, keine Uploads, keine Werbung zwischen dir und deinem Download.',
      'Der Werkzeugkasten ist absichtlich klein und tief statt breit und flach: Zusammenfügen, Teilen, Komprimieren und Umwandeln — die vier Arbeiten, die Menschen jede Woche wirklich brauchen — jedes ordentlich gemacht, auf Englisch, Hindi, Spanisch, Deutsch, Französisch und Portugiesisch.',
    ],
    founderTitle: 'Lerne den Gründer kennen',
    founderRole: 'Founder & Developer',
    founderBio: [
      'Gebaut und gegründet von Ayan, einem unabhängigen Gründer und Entwickler, der sich darauf konzentriert, schnelle, durchdachte und wirklich nützliche Webprodukte zu schaffen. We Love PDF ist seine Antwort auf eine vertraute Irritation: Warum sollte das Zusammenfügen zweier PDFs bedeuten, ein privates Dokument einem fremden Server anzuvertrauen?',
      'Ayan baut Local-First-Werkzeuge, die die Dokumente respektieren, mit denen Menschen täglich umgehen — Verträge, Studienarbeiten, Rechnungen und Ausweispapiere — indem er sie auf dem Gerät behält, dem sie bereits vertrauen. Jedes Produkt des Studios folgt derselben Regel: scharfes Design, ehrliche Zahlen und Privatsphäre per Architektur statt per Versprechen.',
    ],
    contactTitle: 'We Love PDF kontaktieren',
    contactParas: [
      'Fragen, Fehlerberichte, Übersetzungskorrekturen oder ein Werkzeug, das du dir wünschst? E-Mail ist der schnellste Weg — keine Formularwarteschlange und keine Ticketnummer. Ayan liest und antwortet persönlich.',
      'Für Übersetzungshilfe sage uns, auf welcher Sprachseite du warst und was falsch klang; wir pflegen jede Sprach-URL von Hand. Für Fehlerberichte sind dein Browsername und die Schritte, die du unternommen hast, die nützlichsten Details — und hänge bitte nie die private PDF selbst an, denn der ganze Punkt ist, dass sie dein Gerät nie verlassen muss.',
    ],
    contactExpect: 'Wir antworten üblicherweise innerhalb von 1–2 Werktagen. Für dringende Datenschutzanliegen markiere deine E-Mail in der Betreffzeile mit „Dringend“.',
    copyEmail: 'E-Mail-Adresse kopieren', emailCopied: 'E-Mail kopiert ✓', writeEmail: 'E-Mail schreiben',
    privacyTitle: 'Datenschutzerklärung — We Love PDF',
    privacyParas: [
      'We Love PDF ist ein zu 100 % lokal-zuerst Dienst. Deine PDF-Dateien werden vollständig in deinem Browser-Tab mit clientseitigen Bibliotheken verarbeitet. Dateien werden niemals auf einen Server hochgeladen, niemals von uns gespeichert und niemals geteilt. Beim Schließen oder Neuladen des Tabs verschwinden deine Speicherdateien.',
      'Was auf deinem Gerät bleibt: kleine Voreinstellungen (wie dein zuletzt gewähltes Komprimierungs-Preset, deine DPI oder dein Teil-Modus) im lokalen Speicher deines Browsers, damit sich die Werkzeuge deine Entscheidungen merken. Diese Einstellungen enthalten keine Dateiinhalte, keine Dateinamen und keine persönlichen Daten, und du kannst sie jederzeit löschen, indem du die Webseitendaten löschst.',
      'We Love PDF setzt keine Werbe-Cookies und führt keine Drittanbieter-Analysen über deine Dateien aus. Diese Seite kann datenschutzfreundliche, aggregierte Besucherzählungen nutzen, um zu verstehen, welche Werkzeuge beliebt sind; solche Zählungen können dich oder deine Dokumente nicht identifizieren. Wir verkaufen keine Daten, weil wir keine sammeln.',
      'Deine Rechte: Da wir keine personenbezogenen Daten über deine Dokumente halten, gibt es auf unserer Seite nichts zu exportieren oder zu löschen. Für jede Datenschutzfrage zu dieser Seite oder ihrem Code kontaktiere ayan.careers.123@gmail.com und wir erklären genau, was mit deinen Daten geschieht — sie bleiben bei dir.',
    ],
    termsTitle: 'Nutzungsbedingungen — We Love PDF',
    termsParas: [
      'Willkommen bei We Love PDF. Durch die Nutzung dieser Seite stimmst du diesen Bedingungen zu. We Love PDF bietet kostenlose, browserbasierte PDF-Werkzeuge (Zusammenfügen, Teilen, Komprimieren und PDF-zu-Bild-Umwandlung), die „wie besehen“ für rechtmäßige private und geschäftliche Nutzung bereitgestellt werden. Du darfst die Werkzeuge auf Dokumenten verwenden, die du besitzt oder zu denen du das Recht zur Änderung hast.',
      'Zulässige Nutzung: Verwende We Love PDF nicht, um Inhalte zu verarbeiten, zu denen du keine Berechtigung hast, um Urheber- oder Persönlichkeitsrechte zu verletzen oder um den Betrieb der Seite zu stören. Die Werkzeuge werden der Bequemlichkeit halber bereitgestellt; bewahre immer deine eigene Sicherungskopie wichtiger Dokumente auf, bevor du sie umwandelst, denn die lokale Verarbeitung kann eine Datei nicht wiederherstellen, die du auf deinem eigenen Gerät überschrieben hast.',
      'Geistiges Eigentum: Der Name, das Design und der Code von We Love PDF gehören Ayan. Die Dokumente, die du verarbeitest, bleiben vollständig deine. Ausgabedateien werden lokal aus deiner Eingabe erzeugt, und diese Seite erhebt keine Rechte an deinen Inhalten.',
      'Änderungen: Diese Bedingungen können sich mit der Weiterentwicklung der Werkzeuge ändern; die aktuelle Fassung lebt immer unter dieser URL. Die weitere Nutzung nach Änderungen bedeutet, dass du die aktualisierten Bedingungen akzeptierst.',
    ],
    liability: 'Haftungsbeschränkung: Soweit gesetzlich zulässig, haften We Love PDF und Ayan nicht für indirekte, beiläufige, besondere oder Folgeschäden — einschließlich Datenverlust, Gewinnverlust oder Nutzungsunterbrechung — aus der Nutzung oder der Unmöglichkeit der Nutzung dieser Werkzeuge, selbst wenn auf die Möglichkeit solcher Schäden hingewiesen wurde. Die Werkzeuge werden ohne jegliche Gewährleistung bereitgestellt, ausdrücklich oder stillschweigend, einschließlich der Eignung für einen bestimmten Zweck. Du bist allein dafür verantwortlich, das Ergebnis jeder Umwandlung zu überprüfen, bevor du dich darauf verlässt.',
    footerTag: 'Füge PDFs zusammen, teile, komprimiere und wandle sie lokal um — deine Dateien verlassen diesen Tab nie.',
    builtBy: 'Gebaut von Ayan', rights: 'Alle Rechte vorbehalten.', updated: 'Zuletzt aktualisiert: Dezember 2026',
  },

  fr: {
    code: 'fr', dir: 'ltr',
    meta: {
      homeTitle: 'We Love PDF — Fusionner, diviser, compresser et convertir des PDF localement (sans envoi)',
      homeDesc: 'Des outils PDF gratuits et privés qui fonctionnent à 100 % dans votre navigateur. Fusionnez, divisez, compressez des PDF et convertissez PDF en images — vos fichiers ne quittent jamais votre appareil.',
    },
    heroH1: 'Vos PDF ne quittent jamais cet onglet.',
    heroSub: 'Fusionnez, divisez, compressez et convertissez des PDF entièrement dans votre navigateur. Aucun envoi, aucun compte, aucune file d’attente — juste vos fichiers et un espace de travail épuré.',
    ui: ui({
      skip: 'Aller au contenu', brandTag: 'Local · Aucun envoi', navTools: 'Outils', language: 'Langue', theme: 'Thème',
      dropTitle: 'Déposez vos fichiers PDF ici', dropHint: 'ou cliquez pour parcourir — les fichiers restent sur votre appareil', dropSingle: 'Déposez un PDF ici',
      browse: 'Choisir des fichiers', addFiles: 'Ajouter d’autres PDF', pages: 'pages', remove: 'Retirer', moveUp: 'Monter', moveDown: 'Descendre',
      clear: 'Tout effacer', working: 'Traitement local en cours…', invalidPdf: 'Ce fichier n’a pas pu être lu comme PDF. Essayez un autre fichier.',
      noFile: 'Ajoutez d’abord un fichier PDF.', done: 'Terminé — votre téléchargement a commencé.', yourFiles: 'Vos fichiers', totalPages: 'pages au total',
      mergeBtn: 'Fusionner les PDF', mergedOk: 'PDF fusionné téléchargé.', needTwo: 'Ajoutez au moins deux PDF à fusionner.',
      rangeLabel: 'Pages à conserver', rangeHint: 'Exemples : 1-3, 5 · 2, 4-6 · toutes les pages', modeRanges: 'Diviser par plages',
      modeExtract: 'Chaque page en ZIP', modeRemove: 'Supprimer des pages', removeLabel: 'Pages à supprimer', splitBtn: 'Diviser le PDF',
      pageInfo: 'pages dans ce PDF', presetLabel: 'Niveau de compression', presetStrong: 'Forte — plus petit fichier', presetBalanced: 'Équilibrée — recommandée', presetLight: 'Légère — meilleure qualité',
      presetHint: 'Les pages sont re-rendues localement à la qualité choisie, puis reconstruites en un nouveau PDF. Les scans se réduisent le plus.',
      compressBtn: 'Compresser le PDF', before: 'Avant', after: 'Après', saved: 'économisés',
      dpiLabel: 'Résolution (DPI)', formatLabel: 'Format', qualityLabel: 'Qualité d’image', convertBtn: 'Convertir en images',
      downloadAll: 'Tout télécharger (ZIP)', download: 'Télécharger', pageWord: 'Page', localBadge: '100 % local — rien n’est envoyé',
    }),
    toolsNav: {
      merge: { name: 'Fusionner des PDF', desc: 'Combinez plusieurs PDF en un seul document, dans l’ordre de votre choix.' },
      split: { name: 'Diviser et extraire des pages PDF', desc: 'Divisez par plages comme 1-3, 5, extrayez chaque page en ZIP ou supprimez des pages.' },
      compress: { name: 'Compresser un PDF', desc: 'Réduisez un PDF localement avec des tailles avant/après claires et des préréglages qualité.' },
      images: { name: 'PDF en images', desc: 'Convertissez chaque page en PNG ou JPG à la résolution et qualité choisies.' },
    },
    homeIntro: [
      'We Love PDF est un petit nid pour votre paperasse : déposez vos fichiers, organisez-les ou convertissez-les et téléchargez le résultat — sans que le fichier ne quitte jamais votre appareil. Chaque outil fonctionne localement dans votre navigateur avec de vraies bibliothèques PDF, de sorte que contrats, formulaires fiscaux, devoirs scannés et copies d’identité restent privés par conception, et non par promesse.',
      'La plupart des outils PDF en ligne envoient votre document sur un serveur, le traitent là-bas et vous le renvoient. C’est lent pour les gros fichiers, coûteux en données mobiles et un vrai risque pour tout ce qui est sensible. We Love PDF prend la voie inverse : le traitement se fait sur votre téléphone, votre tablette ou votre ordinateur, le résultat se génère dans le même onglet, et le fermer efface tout. Rien à quoi s’inscrire, aucune file où attendre.',
    ],
    howTitle: 'Comment fonctionne We Love PDF',
    howSteps: [
      { t: '1. Déposez votre PDF', d: 'Glissez les fichiers sur l’espace de travail ou touchez pour parcourir. Ils sont lus en mémoire seulement — jamais envoyés, jamais stockés.' },
      { t: '2. Organisez et choisissez', d: 'Réordonnez les fichiers fusionnés, tapez des plages comme 1-3, 5, choisissez un préréglage de compression ou un DPI d’image.' },
      { t: '3. Téléchargez instantanément', d: 'Le nouveau PDF ou l’ensemble d’images se construit dans cet onglet et s’enregistre directement sur votre appareil.' },
    ],
    privacyStripTitle: 'Privé par architecture, pas par politique',
    privacyStrip: [
      'Parce que le traitement est local, il n’existe aucune copie serveur de votre document qui puisse fuiter, être réquisitionnée ou partagée par mégarde. We Love PDF ne collecte ni le contenu de vos fichiers, ni leurs noms, ni aucune donnée de compte. Les seuls éléments conservés sur votre appareil sont de petits réglages (votre dernier préréglage ou DPI), stockés localement.',
      'Cela rend aussi We Love PDF rapide et fiable : pas de bande passante d’envoi, pas de file serveur aux heures de pointe, et il continue de fonctionner avec une connexion capricieuse une fois la page chargée. Si vous manipulez des documents personnels ou réglementés, cette différence compte plus que tout badge ou label.',
    ],
    guideTitle: 'Une façon plus calme de gérer les PDF',
    toolGuides: {
      merge: [
        'Fusionner des PDF est le geste quotidien de la paperasse : une page signée ici, une annexe là-bas, des reçus à la fin. We Love PDF vous permet de déposer plusieurs PDF à la fois, de voir chaque fichier avec son nombre de pages et de réordonner avec de simples boutons haut/bas avant de fusionner. Le document fusionné s’assemble localement exactement dans cet ordre, et le téléchargement démarre immédiatement — sans compte, sans filigrane, sans mur « créez un compte gratuit pour continuer ».',
        'L’ordre compte dans les fichiers fusionnés, c’est pourquoi la liste affiche les nombres de pages et vous laisse corriger la séquence avant de vous engager. Si un fichier atterrit au mauvais endroit, déplacez-le ; si un doublon s’est glissé, retirez-le. Les grosses fusions restent fluides parce que rien n’est envoyé : votre navigateur copie les pages et le résultat se génère dans le même onglet.',
      ],
      split: [
        'Diviser un PDF en tapant des plages comme 1-3, 5 donne un contrôle précis : gardez les pages du contrat, supprimez les scans de couverture ou extrayez juste la facture. Les plages se combinent librement — pages uniques et étendues ensemble — et chaque plage devient son propre fichier PDF. Quand vous avez besoin de chaque page séparément, le mode extraction regroupe chaque page comme son propre PDF dans un ZIP.',
        'Supprimer des pages fonctionne dans l’autre sens : listez les pages indésirables et We Love PDF reconstruit le document sans elles. Les trois modes valident vos plages contre le nombre réel de pages de votre fichier et vous avertissent immédiatement si un numéro est hors limites, au lieu d’échouer à mi-téléchargement. Tout se passe localement, donc un scan de 200 pages peut être divisé sans envoyer un seul octet.',
      ],
      compress: [
        'Les PDF gonflent pour des raisons ordinaires : photos de téléphone intégrées en pleine résolution, scans non compressés et exports bureautiques chargés de couches inutiles. Le compresseur re-rend chaque page localement au préréglage choisi — Forte pour le plus petit fichier, Équilibrée pour le partage quotidien, Légère quand la qualité prime — puis reconstruit un PDF plus léger. Les tailles avant et après s’affichent en chiffres clairs, avec le pourcentage économisé.',
        'Les documents scannés et les PDF riches en photos se réduisent le plus, car leurs images intégrées concentrent le poids. Les PDF texte se réduisant peu, le texte étant déjà compact — et cette honnêteté est délibérée : le relevé ne cache jamais un fichier qui a grossi. Si un préréglage rend la qualité trop molle pour l’impression, relancez en Légère ; votre fichier source reste intact tout du long.',
      ],
      images: [
        'Convertir un PDF en images est la façon dont les pages arrivent dans les présentations, messages et outils de design qui n’acceptent pas les PDF. We Love PDF rend chaque page localement avec le même moteur que les navigateurs utilisent pour afficher les PDF, au DPI choisi : 72 pour des vignettes rapides, 150 au quotidien, 200–300 quand l’image doit s’imprimer ou se zoomer. Le PNG garde des bords nets pour le texte et les schémas ; le JPG est plus petit pour les photos et les longs documents.',
        'Un curseur de qualité contrôle la compression JPG, et des aperçus de chaque page rendue apparaissent avant le téléchargement, pour vérifier la netteté. Les PDF d’une page se téléchargent en image unique ; les longs documents arrivent en ZIP avec un fichier par page, nommés dans l’ordre. Le rendu se fait entièrement sur votre appareil.',
      ],
    },
    toolFaqs: {
      merge: [
        { q: 'Mes PDF sont-ils envoyés quelque part lors de la fusion ?', a: 'Non. We Love PDF fusionne entièrement dans l’onglet de votre navigateur. Vos fichiers sont lus en mémoire, combinés et téléchargés vers vous — rien n’est envoyé à un serveur à aucun moment.' },
        { q: 'Puis-je réordonner les fichiers avant de fusionner ?', a: 'Oui. Utilisez les flèches haut et bas de chaque ligne de fichier pour fixer l’ordre exact. Les nombres de pages s’affichent pour confirmer la séquence avant la fusion.' },
        { q: 'Y a-t-il une limite de taille ou de pages ?', a: 'Seulement la mémoire de votre appareil. Les très grosses fusions (des centaines de mégaoctets) peuvent sembler lentes sur un téléphone, mais il n’y a aucune limite serveur artificielle ni compte obligatoire.' },
      ],
      split: [
        { q: 'Quelle syntaxe de plages puis-je taper ?', a: 'Des nombres simples et des plages séparés par des virgules, comme 1-3, 5 ou 2, 4-6. Les espaces sont acceptés. Si un numéro dépasse le document, l’outil vous le dit avant de rien faire.' },
        { q: 'Quelle est la différence entre diviser, extraire et supprimer ?', a: 'Diviser transforme chaque plage tapée en son propre PDF. Extraire crée un PDF d’une seule page par page, regroupés en ZIP. Supprimer efface les pages listées et garde le reste en un seul fichier.' },
        { q: 'Diviser modifie-t-il la qualité ?', a: 'Non. Diviser, extraire et supprimer copient les pages originales sans les re-rendre, de sorte que texte et images restent exactement comme avant.' },
      ],
      compress: [
        { q: 'Pourquoi mon PDF a-t-il à peine rétréci ?', a: 'Les PDF texte sont déjà compacts — l’essentiel du poids d’un gros PDF vient des photos et scans intégrés. Les fichiers riches en photos et scannés se réduisent généralement le plus.' },
        { q: 'Quel préréglage dois-je choisir ?', a: 'Équilibrée convient à la plupart des envois. Choisissez Forte pour les limites de taille des e-mails et Légère quand le document doit encore s’imprimer proprement.' },
        { q: 'Mon fichier original est-il modifié ?', a: 'Jamais. La compression construit un tout nouveau PDF à partir des pages rendues et le télécharge ; votre fichier source sur le disque reste intact.' },
      ],
      images: [
        { q: 'PNG ou JPG — lequel choisir ?', a: 'PNG pour un texte net, des schémas et des captures d’écran ; JPG pour les photos et les longs documents où la taille totale compte davantage. Vous pouvez changer à tout moment avant la conversion.' },
        { q: 'Quel DPI dois-je utiliser ?', a: '72 DPI convient aux vignettes et messages rapides. 150 DPI est un bon choix quotidien. Utilisez 300 DPI quand l’image sera imprimée ou zoomée.' },
        { q: 'Comment obtenir toutes les images d’un coup ?', a: 'Appuyez sur Convertir, vérifiez les aperçus, puis Tout télécharger (ZIP) — ou enregistrez n’importe quelle image de page séparément.' },
      ],
    },
    faqsTitle: 'Questions fréquentes',
    faqs: [
      { q: 'We Love PDF est-il vraiment gratuit ?', a: 'Oui — chaque outil est gratuit, sans comptes, filigranes ni limites de téléchargement. Le traitement se fait sur votre appareil, donc aucun coût serveur à vous refacturer.' },
      { q: 'Mes fichiers sont-ils envoyés sur un serveur ?', a: 'Jamais. We Love PDF fonctionne à 100 % dans l’onglet de votre navigateur. Les fichiers sont lus en mémoire, traités et téléchargés vers vous. Fermer l’onglet efface tout.' },
      { q: 'Quels appareils et navigateurs fonctionnent ?', a: 'Tout navigateur moderne sur téléphone, tablette ou ordinateur. Le glisser-déposer fonctionne où il est pris en charge, et toucher pour parcourir fonctionne partout ailleurs.' },
      { q: 'Qu’advient-il de mes fichiers ensuite ?', a: 'Rien n’est conservé. We Love PDF ne stocke que de petits réglages (comme votre dernier DPI) sur votre propre appareil. Supprimez les téléchargements quand vous voulez — nous n’en avons jamais eu de copies.' },
    ],
    relatedTitle: 'Outils PDF associés',
    aboutTitle: 'À propos de We Love PDF',
    aboutParas: [
      'We Love PDF est né d’une simple frustration : fusionner deux PDF signifiait envoyer un contrat privé sur le serveur de quelqu’un d’autre en espérant le meilleur. La technologie pour faire le travail entièrement dans le navigateur existait déjà — elle n’était simplement pas empaquetée en un outil calme et épuré utilisable par tous en six langues.',
      'We Love PDF a donc été construit à l’envers : le traitement local d’abord, les chiffres honnêtes ensuite, et un espace de travail assez silencieux pour que le fichier devant vous soit la seule chose qui compte. Aucun compte, aucun envoi, aucune publicité entre vous et votre téléchargement.',
      'L’ensemble d’outils est volontairement petit et profond plutôt que large et superficiel : fusionner, diviser, compresser et convertir — les quatre tâches dont les gens ont vraiment besoin chaque semaine — chacun bien fait, en anglais, hindi, espagnol, allemand, français et portugais.',
    ],
    founderTitle: 'Rencontrez le fondateur',
    founderRole: 'Founder & Developer',
    founderBio: [
      'Conçu et fondé par Ayan, fondateur et développeur indépendant qui se consacre à des produits web rapides, réfléchis et véritablement utiles. We Love PDF est sa réponse à une contrariété familière : pourquoi fusionner deux PDF devrait-il signifier remettre un document privé au serveur d’un inconnu ?',
      'Ayan construit des outils locaux qui respectent les documents que les gens manipulent chaque jour — contrats, travaux scolaires, factures et pièces d’identité — en les gardant sur l’appareil auquel ils font déjà confiance. Chaque produit du studio suit la même règle : design soigné, chiffres honnêtes et vie privée par architecture plutôt que par promesse.',
    ],
    contactTitle: 'Contacter We Love PDF',
    contactParas: [
      'Questions, rapports de bogues, corrections de traduction ou un outil que vous souhaiteriez ? L’e-mail est la voie la plus rapide — pas de file de formulaires, pas de numéro de ticket. Ayan lit et répond personnellement.',
      'Pour l’aide en traduction, dites-nous sur quelle page de langue vous étiez et ce qui sonnait faux ; nous maintenons chaque URL de langue à la main. Pour les rapports de bogues, le nom de votre navigateur et les étapes suivies sont les détails les plus utiles — et n’annexez jamais le PDF privé lui-même, puisque tout l’intérêt est qu’il n’a pas besoin de quitter votre appareil.',
    ],
    contactExpect: 'Nous répondons généralement sous 1 à 2 jours ouvrables. Pour les préoccupations urgentes de confidentialité, marquez « Urgent » dans l’objet de votre e-mail.',
    copyEmail: 'Copier l’adresse e-mail', emailCopied: 'E-mail copié ✓', writeEmail: 'Écrire un e-mail',
    privacyTitle: 'Politique de confidentialité — We Love PDF',
    privacyParas: [
      'We Love PDF est un service 100 % local d’abord. Vos fichiers PDF sont traités entièrement dans l’onglet de votre navigateur avec des bibliothèques côté client. Les fichiers ne sont jamais envoyés sur un serveur, jamais stockés par nous et jamais partagés. Fermer ou recharger l’onglet fait disparaître vos fichiers en mémoire.',
      'Ce qui reste sur votre appareil : de petits réglages de préférences (comme votre dernier préréglage de compression, DPI ou mode de division) enregistrés dans le stockage local de votre navigateur pour que les outils se souviennent de vos choix. Ces réglages ne contiennent ni contenu de fichiers, ni noms de fichiers, ni données personnelles, et vous pouvez les effacer à tout moment en effaçant les données du site.',
      'We Love PDF ne pose aucun cookie publicitaire et n’exécute aucune analyse tierce sur vos fichiers. Ce site peut utiliser des comptages de visites agrégés et respectueux de la vie privée pour comprendre quels outils sont populaires ; de tels comptages ne peuvent pas vous identifier ni identifier vos documents. Nous ne vendons pas de données parce que nous n’en collectons pas.',
      'Vos droits : comme nous ne détenons aucune donnée personnelle sur vos documents, il n’y a rien à exporter ou supprimer de notre côté. Pour toute question de confidentialité sur ce site ou son code, contactez ayan.careers.123@gmail.com et nous expliquerons exactement ce qui arrive à vos données — elles restent chez vous.',
    ],
    termsTitle: 'Conditions d’utilisation — We Love PDF',
    termsParas: [
      'Bienvenue sur We Love PDF. En utilisant ce site, vous acceptez les présentes conditions. We Love PDF fournit des utilitaires PDF gratuits basés sur le navigateur (fusion, division, compression et conversion PDF en image) « tels quels » pour un usage personnel et professionnel licite. Vous pouvez utiliser les outils sur des documents que vous possédez ou que vous avez le droit de modifier.',
      'Usage acceptable : n’utilisez pas We Love PDF pour traiter du contenu que vous n’avez pas le droit de manipuler, pour porter atteinte à des droits d’auteur ou de vie privée, ou pour perturber le fonctionnement du site. Les outils sont fournis pour votre confort ; conservez toujours votre propre copie de sauvegarde des documents importants avant de les transformer, car le traitement local ne peut pas récupérer un fichier que vous avez écrasé sur votre propre appareil.',
      'Propriété intellectuelle : le nom, le design et le code de We Love PDF appartiennent à Ayan. Les documents que vous traitez restent entièrement les vôtres. Les fichiers de sortie sont générés localement à partir de votre entrée et ce site ne revendique aucun droit sur votre contenu.',
      'Modifications : ces conditions peuvent évoluer avec les outils ; la version actuelle vit toujours à cette URL. La poursuite de l’utilisation après des changements signifie que vous acceptez les conditions mises à jour.',
    ],
    liability: 'Limitation de responsabilité : Dans la mesure maximale permise par la loi, We Love PDF et Ayan ne sauraient être tenus responsables de tout dommage indirect, accessoire, spécial ou consécutif — y compris la perte de données, la perte de profits ou l’interruption d’utilisation — découlant de l’utilisation ou de l’impossibilité d’utiliser ces outils, même s’ils ont été avisés de la possibilité de tels dommages. Les outils sont fournis sans aucune garantie, expresse ou implicite, y compris d’adéquation à un usage particulier. Il vous appartient uniquement de vérifier le résultat de toute transformation avant de vous y fier.',
    footerTag: 'Fusionnez, divisez, compressez et convertissez des PDF localement — vos fichiers ne quittent jamais cet onglet.',
    builtBy: 'Conçu par Ayan', rights: 'Tous droits réservés.', updated: 'Dernière mise à jour : décembre 2026',
  },

  pt: {
    code: 'pt', dir: 'ltr',
    meta: {
      homeTitle: 'We Love PDF — Juntar, dividir, comprimir e converter PDFs localmente (sem envio)',
      homeDesc: 'Ferramentas de PDF gratuitas e privadas que funcionam 100% no seu navegador. Junte, divida e comprima PDFs e converta PDF em imagens — os seus ficheiros nunca saem do seu dispositivo.',
    },
    heroH1: 'Os seus PDFs nunca saem deste separador.',
    heroSub: 'Junte, divida, comprima e converta PDFs inteiramente no seu navegador. Sem envios, sem contas e sem filas — apenas os seus ficheiros e um espaço de trabalho limpo.',
    ui: ui({
      skip: 'Saltar para o conteúdo', brandTag: 'Local · Sem envios', navTools: 'Ferramentas', language: 'Idioma', theme: 'Tema',
      dropTitle: 'Solte aqui os seus ficheiros PDF', dropHint: 'ou clique para procurar — os ficheiros ficam no seu dispositivo', dropSingle: 'Solte um PDF aqui',
      browse: 'Escolher ficheiros', addFiles: 'Adicionar mais PDFs', pages: 'páginas', remove: 'Remover', moveUp: 'Mover para cima', moveDown: 'Mover para baixo',
      clear: 'Limpar tudo', working: 'A trabalhar localmente…', invalidPdf: 'Esse ficheiro não pôde ser lido como PDF. Tente outro ficheiro.',
      noFile: 'Adicione primeiro um ficheiro PDF.', done: 'Concluído — a sua transferência começou.', yourFiles: 'Os seus ficheiros', totalPages: 'páginas no total',
      mergeBtn: 'Juntar PDFs', mergedOk: 'PDF juntado transferido.', needTwo: 'Adicione pelo menos dois PDFs para juntar.',
      rangeLabel: 'Páginas a manter', rangeHint: 'Exemplos: 1-3, 5 · 2, 4-6 · todas as páginas', modeRanges: 'Dividir por intervalos',
      modeExtract: 'Cada página em ZIP', modeRemove: 'Remover páginas', removeLabel: 'Páginas a remover', splitBtn: 'Dividir PDF',
      pageInfo: 'páginas neste PDF', presetLabel: 'Nível de compressão', presetStrong: 'Forte — ficheiro mais pequeno', presetBalanced: 'Equilibrado — recomendado', presetLight: 'Leve — melhor qualidade',
      presetHint: 'As páginas são re-renderizadas localmente na qualidade escolhida e depois reconstruídas num novo PDF. Os digitalizados encolhem mais.',
      compressBtn: 'Comprimir PDF', before: 'Antes', after: 'Depois', saved: 'poupados',
      dpiLabel: 'Resolução (DPI)', formatLabel: 'Formato', qualityLabel: 'Qualidade da imagem', convertBtn: 'Converter em imagens',
      downloadAll: 'Transferir tudo (ZIP)', download: 'Transferir', pageWord: 'Página', localBadge: '100% local — nada é enviado',
    }),
    toolsNav: {
      merge: { name: 'Juntar PDF', desc: 'Combine vários PDFs num único documento, na ordem que escolher.' },
      split: { name: 'Dividir e extrair páginas PDF', desc: 'Divida por intervalos como 1-3, 5, extraia cada página em ZIP ou remova páginas.' },
      compress: { name: 'Comprimir PDF', desc: 'Reduza um PDF localmente com tamanhos antes/depois claros e predefinições de qualidade.' },
      images: { name: 'PDF para imagens', desc: 'Converta cada página em PNG ou JPG na resolução e qualidade que escolher.' },
    },
    homeIntro: [
      'O We Love PDF é um pequeno ninho para a sua papelada: solte os ficheiros, organize-os ou converta-os e transfira o resultado — sem o ficheiro sair alguma vez do seu dispositivo. Cada ferramenta funciona localmente no seu navegador com bibliotecas PDF reais, pelo que contratos, formulários fiscais, trabalhos digitalizados e cópias de identidade permanecem privados por conceção, não por promessa.',
      'A maioria das ferramentas PDF online envia o seu documento para um servidor, processa-o lá e devolve-o. Isso é lento em ficheiros grandes, gasta dados móveis e é um risco real para qualquer coisa sensível. O We Love PDF segue o caminho oposto: o processamento acontece no seu telemóvel, tablet ou computador, o resultado é gerado no mesmo separador e fechá-lo apaga tudo. Não há nada para registar nem fila para esperar.',
    ],
    howTitle: 'Como funciona o We Love PDF',
    howSteps: [
      { t: '1. Solte o seu PDF', d: 'Arraste os ficheiros para o espaço de trabalho ou toque para procurar. São lidos apenas para a memória — nunca enviados nem guardados.' },
      { t: '2. Organize e escolha', d: 'Reordene os ficheiros juntados, escreva intervalos como 1-3, 5, escolha uma predefinição de compressão ou um DPI de imagem.' },
      { t: '3. Transfira instantaneamente', d: 'O novo PDF ou conjunto de imagens é construído neste separador e guardado diretamente no seu dispositivo.' },
    ],
    privacyStripTitle: 'Privado por arquitetura, não por política',
    privacyStrip: [
      'Como o processamento é local, não existe nenhuma cópia no servidor do seu documento que possa ser pirateada, requisitada ou partilhada por engano. O We Love PDF não recolhe o conteúdo dos seus ficheiros, nem os nomes, nem dados de conta. As únicas coisas que ficam no seu dispositivo são pequenas definições (a sua última predefinição ou DPI), guardadas localmente.',
      'Isso também torna o We Love PDF rápido e fiável: sem largura de banda de envio, sem fila de servidor nas horas de ponta e continua a funcionar com uma ligação fraca depois de a página carregar. Se trata de documentos pessoais ou regulados, essa diferença vale mais do que qualquer selo.',
    ],
    guideTitle: 'Uma forma mais calma de lidar com PDFs',
    toolGuides: {
      merge: [
        'Juntar PDFs é o gesto quotidiano da papelada: uma página assinada aqui, um anexo ali, recibos no fim. O We Love PDF permite soltar vários PDFs de uma vez, ver cada ficheiro com o seu número de páginas e reordenar com botões simples de subir/descer antes de juntar. O documento juntado é montado localmente exatamente nessa ordem e a transferência começa imediatamente — sem conta, sem marca de água, sem muros de «crie uma conta gratuita para continuar».',
        'A ordem importa nos ficheiros juntados, por isso a lista mostra os números de páginas e deixa corrigir a sequência antes de confirmar. Se um ficheiro cai no sítio errado, mova-o; se um duplicado se intrometeu, remova-o. As junções grandes continuam fluidas porque nada é enviado: o seu navegador copia as páginas e o resultado é gerado no mesmo separador.',
      ],
      split: [
        'Dividir um PDF escrevendo intervalos como 1-3, 5 dá um controlo preciso: mantenha as páginas do contrato, descarte os scans de capa ou extraia apenas a fatura. Os intervalos combinam-se livremente — páginas soltas e trechos juntos — e cada intervalo torna-se o seu próprio PDF. Quando precisa de cada página em separado, o modo de extração junta cada página como o seu próprio PDF dentro de um ZIP.',
        'Remover páginas funciona no sentido inverso: liste as páginas que não quer e o We Love PDF reconstrói o documento sem elas. Os três modos validam os seus intervalos contra o número real de páginas do ficheiro e avisam imediatamente se um número estiver fora dos limites, em vez de falharem a meio da transferência. Tudo acontece localmente, pelo que um scan de 200 páginas pode ser dividido sem enviar um único byte.',
      ],
      compress: [
        'Os PDFs incham por razões comuns: fotos de telemóvel incorporadas em resolução total, scans não comprimidos e exportações de escritório com camadas desnecessárias. O compressor re-renderiza cada página localmente na predefinição escolhida — Forte para o ficheiro mais pequeno, Equilibrado para partilha diária, Leve quando a qualidade manda — e reconstrói um PDF mais leve. Os tamanhos antes e depois aparecem em números claros, juntamente com a percentagem poupada.',
        'Os documentos digitalizados e os PDFs ricos em fotos encolhem mais, porque as imagens incorporadas concentram o peso. Os PDFs de texto encolhem pouco, pois o texto já é compacto — e essa honestidade é deliberada: a leitura nunca esconde um ficheiro que cresceu. Se uma predefinição deixar a qualidade demasiado mole para imprimir, repita em Leve; o seu ficheiro original permanece intocado.',
      ],
      images: [
        'Converter um PDF em imagens é como as páginas chegam a apresentações, mensagens e ferramentas de design que não aceitam PDFs. O We Love PDF renderiza cada página localmente com o mesmo motor que os navegadores usam para mostrar PDFs, no DPI que escolher: 72 para miniaturas rápidas, 150 para o dia a dia, 200–300 quando a imagem vai ser impressa ou ampliada. O PNG mantém as arestas nítidas em texto e diagramas; o JPG é mais pequeno para fotos e documentos longos.',
        'Um cursor de qualidade controla a compressão JPG, e pré-visualizações de cada página renderizada aparecem antes da transferência, para verificar a nitidez. Os PDFs de uma página transferem-se como imagem única; os documentos longos chegam em ZIP com um ficheiro por página, nomeados por ordem. A renderização acontece inteiramente no seu dispositivo.',
      ],
    },
    toolFaqs: {
      merge: [
        { q: 'Os meus PDFs são enviados para algum lado ao juntar?', a: 'Não. O We Love PDF junta inteiramente no separador do seu navegador. Os seus ficheiros são lidos para a memória, combinados e transferidos de volta para si — nada é enviado a um servidor em momento algum.' },
        { q: 'Posso reordenar os ficheiros antes de juntar?', a: 'Sim. Use as setas de subir e descer em cada linha de ficheiro para fixar a ordem exata. Os números de páginas são mostrados para confirmar a sequência antes de juntar.' },
        { q: 'Existe limite de tamanho ou de páginas?', a: 'Apenas a memória do seu dispositivo. Junções muito grandes (centenas de megabytes) podem parecer lentas num telemóvel, mas não há limite artificial de servidor nem conta obrigatória.' },
      ],
      split: [
        { q: 'Que sintaxe de intervalos posso escrever?', a: 'Números simples e intervalos separados por vírgulas, como 1-3, 5 ou 2, 4-6. Os espaços são aceites. Se um número exceder o documento, a ferramenta avisa antes de fazer qualquer coisa.' },
        { q: 'Qual é a diferença entre dividir, extrair e remover?', a: 'Dividir transforma cada intervalo escrito no seu próprio PDF. Extrair cria um PDF de uma página por página, reunidos num ZIP. Remover apaga as páginas listadas e mantém o resto num ficheiro.' },
        { q: 'Dividir altera a qualidade?', a: 'Não. Dividir, extrair e remover copiam as páginas originais sem re-renderizar, pelo que texto e imagens ficam exatamente iguais.' },
      ],
      compress: [
        { q: 'Por que o meu PDF quase não encolheu?', a: 'Os PDFs de texto já são compactos — a maior parte do peso de um PDF grande vem de fotos e scans incorporados. Ficheiros com muitas fotos e digitalizados encolhem normalmente mais.' },
        { q: 'Que predefinição devo escolher?', a: 'Equilibrado serve para a maioria dos envios. Escolha Forte para limites de tamanho de e-mail e Leve quando o documento ainda precisa de imprimir com qualidade.' },
        { q: 'O meu ficheiro original é modificado?', a: 'Nunca. A compressão constrói um PDF totalmente novo a partir das páginas renderizadas e transfere-o; o seu ficheiro de origem no disco fica intocado.' },
      ],
      images: [
        { q: 'PNG ou JPG — qual devo escolher?', a: 'PNG para texto nítido, diagramas e capturas de ecrã; JPG para fotos e documentos longos onde o tamanho total importa mais. Pode mudar antes de converter.' },
        { q: 'Que DPI devo usar?', a: '72 DPI serve para miniaturas e mensagens rápidas. 150 DPI é uma boa escolha diária. Use 300 DPI quando a imagem vai ser impressa ou ampliada.' },
        { q: 'Como obtenho todas as imagens de uma vez?', a: 'Prima Converter, verifique as pré-visualizações e depois Transferir tudo (ZIP) — ou guarde qualquer imagem de página em separado.' },
      ],
    },
    faqsTitle: 'Perguntas frequentes',
    faqs: [
      { q: 'O We Love PDF é mesmo gratuito?', a: 'Sim — todas as ferramentas são gratuitas, sem contas, marcas de água nem limites de transferência. O processamento acontece no seu dispositivo, pelo que não há custos de servidor para lhe passar.' },
      { q: 'Os meus ficheiros são enviados para um servidor?', a: 'Nunca. O We Love PDF funciona 100% no separador do seu navegador. Os ficheiros são lidos para a memória, processados e transferidos de volta para si. Fechar o separador apaga tudo.' },
      { q: 'Que dispositivos e navegadores funcionam?', a: 'Qualquer navegador moderno em telemóvel, tablet ou computador. Arrastar e soltar funciona onde é suportado, e tocar para procurar funciona em todo o lado.' },
      { q: 'O que acontece aos meus ficheiros depois?', a: 'Nada é guardado. O We Love PDF guarda apenas pequenas definições (como o seu último DPI) no seu próprio dispositivo. Apague as transferências quando quiser — nunca tivemos cópias.' },
    ],
    relatedTitle: 'Ferramentas PDF relacionadas',
    aboutTitle: 'Sobre o We Love PDF',
    aboutParas: [
      'O We Love PDF nasceu de uma frustração simples: juntar dois PDFs significava enviar um contrato privado para o servidor de outra pessoa e esperar o melhor. A tecnologia para fazer o trabalho inteiramente no navegador já existia — só não estava embalada numa ferramenta calma e limpa que qualquer pessoa pudesse usar em seis idiomas.',
      'Assim, o We Love PDF foi construído ao contrário: processamento local primeiro, números honestos depois, e um espaço de trabalho silencioso o suficiente para que o ficheiro à sua frente seja a única coisa que importa. Sem contas, sem envios, sem anúncios entre si e a sua transferência.',
      'O conjunto de ferramentas é deliberadamente pequeno e profundo em vez de amplo e superficial: juntar, dividir, comprimir e converter — os quatro trabalhos de que as pessoas realmente precisam todas as semanas — cada um bem feito, em inglês, hindi, espanhol, alemão, francês e português.',
    ],
    founderTitle: 'Conheça o fundador',
    founderRole: 'Founder & Developer',
    founderBio: [
      'Criado e fundado por Ayan, um fundador e programador independente focado em criar produtos web rápidos, ponderados e verdadeiramente úteis. O We Love PDF é a sua resposta a uma irritação familiar: por que juntar dois PDFs deveria significar entregar um documento privado ao servidor de um estranho?',
      'Ayan cria ferramentas locais que respeitam os documentos que as pessoas tratam todos os dias — contratos, trabalhos escolares, faturas e documentos de identidade — mantendo-os no dispositivo em que já confiam. Cada produto do estúdio segue a mesma regra: design apurado, números honestos e privacidade por arquitetura, não por promessa.',
    ],
    contactTitle: 'Contactar o We Love PDF',
    contactParas: [
      'Perguntas, relatórios de erros, correções de tradução ou uma ferramenta que gostaria que existisse? O e-mail é a via mais rápida — sem fila de formulários nem número de bilhete. Ayan lê e responde pessoalmente.',
      'Para ajuda com traduções, diga-nos em que página de idioma estava e o que soou mal; mantemos cada URL de idioma à mão. Para relatórios de erros, o nome do seu navegador e os passos que seguiu são os detalhes mais úteis — e nunca anexe o PDF privado, pois todo o ponto é que ele não precisa de sair do seu dispositivo.',
    ],
    contactExpect: 'Normalmente respondemos em 1–2 dias úteis. Para preocupações urgentes de privacidade, marque «Urgente» no assunto do seu e-mail.',
    copyEmail: 'Copiar endereço de e-mail', emailCopied: 'E-mail copiado ✓', writeEmail: 'Escrever um e-mail',
    privacyTitle: 'Política de privacidade — We Love PDF',
    privacyParas: [
      'O We Love PDF é um serviço 100% local-first. Os seus ficheiros PDF são processados inteiramente no separador do seu navegador com bibliotecas do lado do cliente. Os ficheiros nunca são enviados para servidor algum, nunca são guardados por nós e nunca são partilhados. Ao fechar ou recarregar o separador, os seus ficheiros em memória desaparecem.',
      'O que fica no seu dispositivo: pequenas definições de preferência (como a sua última predefinição de compressão, DPI ou modo de divisão escolhidos) guardadas no armazenamento local do seu navegador para que as ferramentas se lembrem das suas escolhas. Estas definições não contêm conteúdo de ficheiros, nomes de ficheiros nem dados pessoais, e pode apagá-las a qualquer momento limpando os dados do site.',
      'O We Love PDF não define cookies publicitários nem executa análises de terceiros sobre os seus ficheiros. Este site pode usar contagens de visitas agregadas e respeitadoras da privacidade para entender quais ferramentas são populares; tais contagens não podem identificá-lo nem aos seus documentos. Não vendemos dados porque não os recolhemos.',
      'Os seus direitos: como não temos dados pessoais sobre os seus documentos, não há nada para exportar ou eliminar do nosso lado. Para qualquer questão de privacidade sobre este site ou o seu código, contacte ayan.careers.123@gmail.com e explicaremos exatamente o que acontece aos seus dados — ficam consigo.',
    ],
    termsTitle: 'Termos de utilização — We Love PDF',
    termsParas: [
      'Bem-vindo ao We Love PDF. Ao utilizar este site, aceita estes termos. O We Love PDF fornece utilitários PDF gratuitos baseados no navegador (junção, divisão, compressão e conversão de PDF em imagem) tal como estão, para uso pessoal e empresarial lícito. Pode usar as ferramentas em documentos que possui ou que tem o direito de modificar.',
      'Utilização aceitável: não use o We Love PDF para processar conteúdo que não tem o direito de tratar, para infringir direitos de autor ou de privacidade, ou para interferir com o funcionamento do site. As ferramentas são fornecidas por conveniência; guarde sempre a sua própria cópia de segurança dos documentos importantes antes de os transformar, já que o processamento local não pode recuperar um ficheiro que sobrescreva no seu próprio dispositivo.',
      'Propriedade intelectual: o nome, o design e o código do We Love PDF pertencem a Ayan. Os documentos que processa permanecem inteiramente seus. Os ficheiros de saída são gerados localmente a partir da sua entrada e este site não reivindica qualquer direito sobre o seu conteúdo.',
      'Alterações: estes termos podem ser atualizados à medida que as ferramentas evoluem; a versão atual vive sempre neste URL. A utilização continuada após alterações significa que aceita os termos atualizados.',
    ],
    liability: 'Limitação de responsabilidade: Na máxima extensão permitida por lei, o We Love PDF e Ayan não serão responsáveis por quaisquer danos indiretos, incidentais, especiais ou consequentes — incluindo perda de dados, perda de lucros ou interrupção de utilização — decorrentes da utilização ou impossibilidade de utilização destas ferramentas, mesmo se avisados da possibilidade de tais danos. As ferramentas são fornecidas sem garantias de qualquer tipo, expressas ou implícitas, incluindo adequação a um fim específico. É o único responsável por verificar o resultado de qualquer transformação antes de confiar nele.',
    footerTag: 'Junte, divida, comprima e converta PDFs localmente — os seus ficheiros nunca saem deste separador.',
    builtBy: 'Criado por Ayan', rights: 'Todos os direitos reservados.', updated: 'Última atualização: dezembro de 2026',
  },
};

export const getContent = (locale: Locale): LocaleContent => CONTENT[locale];
