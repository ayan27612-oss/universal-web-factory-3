import { getContent, type Faq, type LocaleContent } from './i18n';
import { getToolMeta2 } from './i18n-plus2';
import { getToolMeta3 } from './i18n-plus3';
import { getToolMeta4 } from './i18n-plus4';
import type { Locale, ToolId } from './tools-registry';

export type PlusToolId = 'imagestopdf' | 'extracttext' | 'texttopdf';
export const PLUS_IDS: PlusToolId[] = ['imagestopdf', 'extracttext', 'texttopdf'];
export const isPlus = (id: ToolId): id is PlusToolId => (PLUS_IDS as string[]).includes(id);

export interface PlusDict {
  imgDropTitle: string; imgDropHint: string; imgAdd: string;
  invalidImage: string; addImageFirst: string;
  pageSizeLabel: string; sizeA4: string; sizeLetter: string; sizeFit: string;
  marginLabel: string; marginNone: string; marginSmall: string; marginMedium: string;
  createPdfBtn: string; imagesWord: string;
  extractBtn: string; extracting: string; copyPage: string; copied: string;
  downloadTxt: string; downloadAllTxt: string; charsWord: string; noTextFound: string;
  mdLabel: string; mdPlaceholder: string; previewLabel: string; importFile: string;
  generatePdf: string; mdHint: string; modeMarkdown: string; modePlain: string; emptyText: string;
}

export interface PlusToolMeta { name: string; desc: string; guides: string[]; faqs: Faq[] }

interface PlusLocale {
  ui: PlusDict;
  tools: Record<PlusToolId, PlusToolMeta>;
}

const FAQ = (q: string, a: string): Faq => ({ q, a });

export const PLUS: Record<Locale, PlusLocale> = {
  en: {
    ui: {
      imgDropTitle: 'Drop JPG, PNG or WebP images here', imgDropHint: 'or click to browse — images stay on your device', imgAdd: 'Add more images',
      invalidImage: 'That file could not be read as an image. Try a JPG, PNG or WebP file.', addImageFirst: 'Add at least one image first.',
      pageSizeLabel: 'Page size', sizeA4: 'A4', sizeLetter: 'Letter', sizeFit: 'Fit image',
      marginLabel: 'Margins', marginNone: 'None', marginSmall: 'Small', marginMedium: 'Medium',
      createPdfBtn: 'Create PDF', imagesWord: 'images',
      extractBtn: 'Extract text', extracting: 'Reading pages locally…', copyPage: 'Copy page', copied: 'Copied ✓',
      downloadTxt: 'Download .txt', downloadAllTxt: 'Download all text (.txt)', charsWord: 'characters', noTextFound: 'No embedded text was found in this PDF. Scanned pages are pictures, so they need OCR — which We Love PDF deliberately does not fake.',
      mdLabel: 'Your markdown', mdPlaceholder: '# My document\n\nWrite **markdown** or plain text here and watch the preview update live…',
      previewLabel: 'Live preview', importFile: 'Import .md / .txt', generatePdf: 'Generate PDF',
      mdHint: 'Supports headings, bold, italic, inline code, lists, quotes and code blocks. Your text never leaves this tab.',
      modeMarkdown: 'Markdown', modePlain: 'Plain text', emptyText: 'Type something first — the preview and PDF are generated from your text.',
    },
    tools: {
      imagestopdf: {
        name: 'Images to PDF', desc: 'Turn JPG, PNG and WebP photos into one tidy PDF — A4, Letter or fit-to-image pages, with margins and drag-to-reorder.',
        guides: [
          'Phone photos of receipts, whiteboards and signed forms often need to become a single PDF before they can be emailed or archived. Drop several images at once, drag them into the right order (arrow buttons work too), then pick a page size: A4 or Letter for printing and official forms, or Fit so each page matches its image exactly. Margins add breathing room around each picture, and wide images automatically get landscape pages.',
          'Everything happens locally: each image is embedded into a new PDF in your browser tab, with WebP files transcoded on a local canvas first because PDF libraries cannot embed WebP directly. Nothing is uploaded, compressed away or watermarked — the photos keep their original quality, and the download is a single PDF with one image per page, in exactly the order you arranged.',
        ],
        faqs: [
          FAQ('Which image formats are supported?', 'JPG, PNG and WebP. WebP images are converted locally in your browser before being placed in the PDF, so every modern browser format works.'),
          FAQ('A4, Letter or Fit — which page size should I pick?', 'Choose A4 (most of the world) or Letter (US) for documents that will be printed or formally submitted. Choose Fit when the exact image dimensions matter more than a standard page.'),
          FAQ('Can I reorder the images?', 'Yes. Drag a row to its new position, or use the up and down arrows on touch devices. The PDF pages follow that exact order.'),
        ],
      },
      extracttext: {
        name: 'Extract Text from PDF', desc: 'Pull the embedded text out of a PDF page by page — copy it, or download each page (or everything) as a .txt file.',
        guides: [
          'Many PDFs carry a real text layer underneath what you see — the selectable words a browser displays. This tool reads that layer page by page and presents each page as plain text you can copy with one click or save as a .txt file. It is the fastest way to lift quotes, tables and paragraphs out of a report, contract or e-book without retyping a thing, and because extraction runs locally with pdfjs, confidential documents never leave your device.',
          'One honest limit: a scan or photograph of a page is just a picture, so it contains no embedded text to extract. If a page comes back empty, the tool says so plainly instead of inventing words. For born-digital PDFs — exports from Word, Excel, printers and most publishers — extraction is exact, preserving line breaks, and the combined download keeps every page in order with clear page separators.',
        ],
        faqs: [
          FAQ('Why did a page come back empty?', 'That page probably has no text layer — typical for scans and photos of pages. Extraction reads embedded text only; it cannot read pixels, and it will not pretend otherwise.'),
          FAQ('Does extraction change the original PDF?', 'No. The file is only read. Your original stays exactly as it was, and the text is generated in your browser tab.'),
          FAQ('Can I download all pages at once?', 'Yes — use Download all text to save one .txt containing every page in order, separated by page markers. Individual pages can also be copied or downloaded separately.'),
        ],
      },
      texttopdf: {
        name: 'Markdown & Text to PDF', desc: 'Write markdown or plain text on the left, watch a live preview on the right, then generate a clean PDF locally.',
        guides: [
          'Notes, documentation and quick reports often start life as markdown or plain text, and end life as a PDF someone else needs to read. This converter shows a live preview as you type — headings, bold, italic, inline code, lists, quotes and fenced code blocks — then builds a matching PDF in your browser with wrapped text, styled headings and automatic page breaks. Import an existing .md or .txt file, or simply start typing; a plain-text mode is there when you want lines left exactly as written.',
          'The PDF is generated locally with standard PDF fonts, and your writing never leaves the tab. Common punctuation such as smart quotes and em dashes is mapped to safe equivalents automatically, so generation never fails halfway through a long document. It is a calm, distraction-free way to turn rough notes into a shareable document — no account, no upload queue, no server-side conversion waiting room.',
        ],
        faqs: [
          FAQ('Which markdown syntax is supported?', 'Headings (#, ##, ###), bold, italic, inline code, fenced code blocks, bullet lists and blockquotes. The live preview shows exactly what will appear in the PDF.'),
          FAQ('Can I import a .md or .txt file?', 'Yes — use Import .md / .txt to load a file from your device into the editor. It is read locally and never uploaded.'),
          FAQ('Will my text be saved anywhere?', 'No. The editor content lives only in this tab. We Love PDF persists small preferences like your editor mode, never your writing itself.'),
        ],
      },
    },
  },

  hi: {
    ui: {
      imgDropTitle: 'JPG, PNG या WebP इमेज यहाँ डालें', imgDropHint: 'या चुनने के लिए क्लिक करें — इमेज आपके डिवाइस पर ही रहती हैं', imgAdd: 'और इमेज जोड़ें',
      invalidImage: 'यह फ़ाइल इमेज के रूप में नहीं पढ़ी जा सकी। JPG, PNG या WebP आज़माएँ।', addImageFirst: 'पहले कम से कम एक इमेज जोड़ें।',
      pageSizeLabel: 'पेज आकार', sizeA4: 'A4', sizeLetter: 'Letter', sizeFit: 'इमेज के अनुसार',
      marginLabel: 'मार्जिन', marginNone: 'कोई नहीं', marginSmall: 'छोटा', marginMedium: 'मध्यम',
      createPdfBtn: 'PDF बनाएँ', imagesWord: 'इमेज',
      extractBtn: 'टेक्स्ट निकालें', extracting: 'स्थानीय रूप से पेज पढ़े जा रहे हैं…', copyPage: 'पेज कॉपी करें', copied: 'कॉपी हो गया ✓',
      downloadTxt: '.txt डाउनलोड करें', downloadAllTxt: 'सारा टेक्स्ट डाउनलोड करें (.txt)', charsWord: 'अक्षर', noTextFound: 'इस PDF में कोई एम्बेडेड टेक्स्ट नहीं मिला। स्कैन पेज तस्वीरें हैं, इसलिए उन्हें OCR चाहिए — जो We Love PDF जानबूझकर नकली नहीं बनाता।',
      mdLabel: 'आपका markdown', mdPlaceholder: '# मेरा दस्तावेज़\n\nयहाँ **markdown** या सादा टेक्स्ट लिखें और प्रीव्यू लाइव देखें…',
      previewLabel: 'लाइव प्रीव्यू', importFile: '.md / .txt आयात करें', generatePdf: 'PDF बनाएँ',
      mdHint: 'शीर्षक, बोल्ड, इटैलिक, इनलाइन कोड, सूचियाँ, उद्धरण और कोड ब्लॉक समर्थित हैं। आपका टेक्स्ट इस टैब से कभी नहीं जाता।',
      modeMarkdown: 'Markdown', modePlain: 'सादा टेक्स्ट', emptyText: 'पहले कुछ लिखें — प्रीव्यू और PDF आपके टेक्स्ट से बनेंगे।',
    },
    tools: {
      imagestopdf: {
        name: 'इमेज से PDF बनाएँ', desc: 'JPG, PNG और WebP फ़ोटो को एक साफ़ PDF में बदलें — A4, Letter या इमेज-फिट पेज, मार्जिन और ड्रैग-क्रम के साथ।',
        guides: [
          'रसीदों, व्हाइटबोर्ड और हस्ताक्षरित फ़ॉर्म की फ़ोन फ़ोटो अक्सर ईमेल या आर्काइव से पहले एक PDF बननी चाहिए। कई इमेज एक साथ डालें, सही क्रम में खींचें (तीर बटन भी काम करते हैं), फिर पेज आकार चुनें: प्रिंट और आधिकारिक फ़ॉर्म के लिए A4 या Letter, या Fit ताकि हर पेज इमेज से ठीक मेल खाए। मार्जिन हर तस्वीर के आसपास जगह देता है, और चौड़ी इमेज को स्वतः लैंडस्केप पेज मिलते हैं।',
          'सब कुछ स्थानीय होता है: हर इमेज आपके ब्राउज़र टैब में नई PDF में एम्बेड होती है, WebP फ़ाइलें पहले स्थानीय कैनवस पर बदली जाती हैं क्योंकि PDF लाइब्रेरी सीधे WebP एम्बेड नहीं कर सकतीं। कुछ भी अपलोड, कंप्रेस या वॉटरमार्क नहीं होता — फ़ोटो मूल गुणवत्ता बनाए रखती हैं, और डाउनलोड एक ही PDF है जिसमें हर पेज पर एक इमेज, ठीक आपके क्रम में।',
        ],
        faqs: [
          FAQ('कौन से इमेज फ़ॉर्मैट समर्थित हैं?', 'JPG, PNG और WebP। WebP इमेज PDF में रखने से पहले आपके ब्राउज़र में स्थानीय रूप से बदली जाती हैं, इसलिए हर आधुनिक ब्राउज़र फ़ॉर्मैट काम करता है।'),
          FAQ('A4, Letter या Fit — कौन सा पेज आकार चुनूँ?', 'प्रिंट या आधिकारिक रूप से जमा होने वाले दस्तावेज़ों के लिए A4 (अधिकांश दुनिया) या Letter (US) चुनें। जब मानक पेज से ज़्यादा ठीक इमेज आकार मायने रखे तो Fit चुनें।'),
          FAQ('क्या मैं इमेज का क्रम बदल सकता हूँ?', 'हाँ। पंक्ति को नई स्थिति में खींचें, या टच डिवाइस पर ऊपर/नीचे तीर उपयोग करें। PDF पेज ठीक उसी क्रम में आते हैं।'),
        ],
      },
      extracttext: {
        name: 'PDF से टेक्स्ट निकालें', desc: 'PDF का एम्बेडेड टेक्स्ट पेज-दर-पेज निकालें — कॉपी करें, या हर पेज (या सब कुछ) .txt के रूप में डाउनलोड करें।',
        guides: [
          'कई PDF में जो दिखता है उसके नीचे असली टेक्स्ट परत होती है — ब्राउज़र द्वारा दिखाए गए चुनने योग्य शब्द। यह टूल उस परत को पेज-दर-पेज पढ़ता है और हर पेज को सादा टेक्स्ट के रूप में प्रस्तुत करता है जिसे एक क्लिक से कॉपी या .txt फ़ाइल के रूप में सहेज सकते हैं। रिपोर्ट, अनुबंध या ई-बुक से उद्धरण, तालिकाएँ और अनुच्छेद निकालने का यह सबसे तेज़ तरीक़ा है, और pdfjs से स्थानीय निष्कर्षण के कारण गोपनीय दस्तावेज़ आपके डिवाइस से कभी नहीं जाते।',
          'एक ईमानदार सीमा: पेज का स्कैन या फ़ोटो सिर्फ़ तस्वीर है, इसलिए उसमें निकालने को एम्बेडेड टेक्स्ट नहीं होता। यदि पेज खाली आए, तो टूल शब्द गढ़ने के बजाय साफ़ बता देता है। जन्म-डिजिटल PDF — Word, Excel, प्रिंटर और अधिकांश प्रकाशकों के एक्सपोर्ट — के लिए निष्कर्षण सटीक है, लाइन ब्रेक बनाए रखता है, और संयुक्त डाउनलोड हर पेज को क्रम में स्पष्ट पेज विभाजकों के साथ रखता है।',
        ],
        faqs: [
          FAQ('पेज खाली क्यों आया?', 'उस पेज में संभवतः टेक्स्ट परत नहीं है — स्कैन और पेजों की फ़ोटो के लिए आम। निष्कर्षण केवल एम्बेडेड टेक्स्ट पढ़ता है; वह पिक्सेल नहीं पढ़ सकता, और ऐसा दिखावा भी नहीं करेगा।'),
          FAQ('क्या निष्कर्षण मूल PDF बदलता है?', 'नहीं। फ़ाइल केवल पढ़ी जाती है। आपकी मूल फ़ाइल जैसी थी वैसी रहती है, और टेक्स्ट आपके ब्राउज़र टैब में बनता है।'),
          FAQ('क्या मैं सभी पेज एक साथ डाउनलोड कर सकता हूँ?', 'हाँ — हर पेज क्रम में, पेज चिह्नों से अलग, एक .txt सहेजने के लिए सारा टेक्स्ट डाउनलोड करें उपयोग करें। अलग पेज भी अलग से कॉपी या डाउनलोड हो सकते हैं।'),
        ],
      },
      texttopdf: {
        name: 'Markdown और टेक्स्ट से PDF', desc: 'बाईं ओर markdown या सादा टेक्स्ट लिखें, दाईं ओर लाइव प्रीव्यू देखें, फिर स्थानीय रूप से साफ़ PDF बनाएँ।',
        guides: [
          'नोट्स, दस्तावेज़ और त्वरित रिपोर्ट अक्सर markdown या सादा टेक्स्ट के रूप में शुरू होते हैं, और PDF के रूप में समाप्त होते हैं जिसे किसी और को पढ़ना है। यह कनवर्टर टाइप करते ही लाइव प्रीव्यू दिखाता है — शीर्षक, बोल्ड, इटैलिक, इनलाइन कोड, सूचियाँ, उद्धरण और फ़ेंस्ड कोड ब्लॉक — फिर आपके ब्राउज़र में लिपटा टेक्स्ट, स्टाइल किए शीर्षक और स्वचालित पेज ब्रेक के साथ मेल खाती PDF बनाता है। मौजूदा .md या .txt फ़ाइल आयात करें, या बस लिखना शुरू करें; सादा-टेक्स्ट मोड तब है जब आप पंक्तियाँ ठीक लिखी जैसी रखना चाहते हैं।',
          'PDF स्थानीय रूप से मानक PDF फ़ॉन्ट्स से बनता है, और आपका लेखन टैब से कभी नहीं जाता। स्मार्ट उद्धरण और एम-डैश जैसे सामान्य विराम चिह्न स्वतः सुरक्षित समकक्षों में बदल जाते हैं, ताकि लंबे दस्तावेज़ में भी निर्माण बीच में कभी असफल न हो। यह उबड़-खाबड़ नोट्स को साझा करने योग्य दस्तावेज़ में बदलने का शांत, बाधारहित तरीक़ा है — कोई अकाउंट नहीं, कोई अपलोड कतार नहीं।',
        ],
        faqs: [
          FAQ('कौन सा markdown वाक्यविन्यास समर्थित है?', 'शीर्षक (#, ##, ###), बोल्ड, इटैलिक, इनलाइन कोड, फ़ेंस्ड कोड ब्लॉक, बुलेट सूचियाँ और ब्लॉककोट। लाइव प्रीव्यू ठीक दिखाता है कि PDF में क्या आएगा।'),
          FAQ('क्या मैं .md या .txt फ़ाइल आयात कर सकता हूँ?', 'हाँ — अपने डिवाइस से फ़ाइल एडिटर में लाने के लिए .md / .txt आयात करें उपयोग करें। यह स्थानीय रूप से पढ़ी जाती है, कभी अपलोड नहीं होती।'),
          FAQ('क्या मेरा टेक्स्ट कहीं सहेजा जाएगा?', 'नहीं। एडिटर सामग्री केवल इस टैब में रहती है। We Love PDF छोटे प्रेफ़रेंस जैसे आपका एडिटर मोड सहेजता है, आपका लेखन कभी नहीं।'),
        ],
      },
    },
  },

  es: {
    ui: {
      imgDropTitle: 'Suelta aquí imágenes JPG, PNG o WebP', imgDropHint: 'o haz clic para explorar — las imágenes permanecen en tu dispositivo', imgAdd: 'Añadir más imágenes',
      invalidImage: 'No se pudo leer ese archivo como imagen. Prueba un archivo JPG, PNG o WebP.', addImageFirst: 'Añade al menos una imagen primero.',
      pageSizeLabel: 'Tamaño de página', sizeA4: 'A4', sizeLetter: 'Carta', sizeFit: 'Ajustar a la imagen',
      marginLabel: 'Márgenes', marginNone: 'Ninguno', marginSmall: 'Pequeños', marginMedium: 'Medianos',
      createPdfBtn: 'Crear PDF', imagesWord: 'imágenes',
      extractBtn: 'Extraer texto', extracting: 'Leyendo páginas localmente…', copyPage: 'Copiar página', copied: 'Copiado ✓',
      downloadTxt: 'Descargar .txt', downloadAllTxt: 'Descargar todo el texto (.txt)', charsWord: 'caracteres', noTextFound: 'No se encontró texto incrustado en este PDF. Las páginas escaneadas son imágenes, así que necesitan OCR, algo que We Love PDF no finge hacer.',
      mdLabel: 'Tu markdown', mdPlaceholder: '# Mi documento\n\nEscribe **markdown** o texto plano aquí y mira la vista previa en vivo…',
      previewLabel: 'Vista previa en vivo', importFile: 'Importar .md / .txt', generatePdf: 'Generar PDF',
      mdHint: 'Admite encabezados, negrita, cursiva, código en línea, listas, citas y bloques de código. Tu texto nunca sale de esta pestaña.',
      modeMarkdown: 'Markdown', modePlain: 'Texto plano', emptyText: 'Escribe algo primero: la vista previa y el PDF se generan desde tu texto.',
    },
    tools: {
      imagestopdf: {
        name: 'Imágenes a PDF', desc: 'Convierte fotos JPG, PNG y WebP en un PDF ordenado: páginas A4, Carta o ajustadas a la imagen, con márgenes y reordenación por arrastre.',
        guides: [
          'Las fotos de teléfono de recibos, pizarras y formularios firmados suelen necesitar convertirse en un único PDF antes de enviarse o archivarse. Suelta varias imágenes a la vez, arrástralas al orden correcto (las flechas también funcionan) y luego elige un tamaño de página: A4 o Carta para imprimir y trámites oficiales, o Ajustar para que cada página coincida exactamente con su imagen. Los márgenes añaden aire alrededor de cada foto, y las imágenes anchas reciben páginas horizontales automáticamente.',
          'Todo ocurre localmente: cada imagen se incrusta en un PDF nuevo en la pestaña de tu navegador, y los archivos WebP se transcodifican primero en un lienzo local porque las bibliotecas PDF no pueden incrustar WebP directamente. Nada se sube, se comprime ni lleva marca de agua: las fotos conservan su calidad original y la descarga es un solo PDF con una imagen por página, en el orden exacto que elegiste.',
        ],
        faqs: [
          FAQ('¿Qué formatos de imagen se admiten?', 'JPG, PNG y WebP. Las imágenes WebP se convierten localmente en tu navegador antes de colocarse en el PDF, así que funciona cualquier formato moderno.'),
          FAQ('A4, Carta o Ajustar: ¿qué tamaño elijo?', 'Elige A4 (la mayor parte del mundo) o Carta (EE. UU.) para documentos que se imprimirán o presentarán formalmente. Elige Ajustar cuando las dimensiones exactas de la imagen importen más que una página estándar.'),
          FAQ('¿Puedo reordenar las imágenes?', 'Sí. Arrastra una fila a su nueva posición, o usa las flechas de subir y bajar en dispositivos táctiles. Las páginas del PDF siguen ese orden exacto.'),
        ],
      },
      extracttext: {
        name: 'Extraer texto de PDF', desc: 'Extrae el texto incrustado de un PDF página a página: cópialo o descarga cada página (o todo) como archivo .txt.',
        guides: [
          'Muchos PDF llevan una capa de texto real bajo lo que se ve: las palabras seleccionables que muestra un navegador. Esta herramienta lee esa capa página a página y presenta cada página como texto plano que puedes copiar con un clic o guardar como archivo .txt. Es la forma más rápida de levantar citas, tablas y párrafos de un informe, contrato o libro electrónico sin volver a teclear nada, y como la extracción se ejecuta localmente con pdfjs, los documentos confidenciales nunca salen de tu dispositivo.',
          'Una limitación honesta: un escaneo o foto de una página es solo una imagen, así que no contiene texto incrustado que extraer. Si una página vuelve vacía, la herramienta lo dice claramente en lugar de inventar palabras. Para PDF nacidos digitales — exportaciones de Word, Excel, impresoras y la mayoría de editoriales — la extracción es exacta, conserva los saltos de línea y la descarga combinada mantiene cada página en orden con separadores claros.',
        ],
        faqs: [
          FAQ('¿Por qué una página volvió vacía?', 'Probablemente esa página no tiene capa de texto, algo típico en escaneos y fotos de páginas. La extracción lee solo texto incrustado; no puede leer píxeles ni finge hacerlo.'),
          FAQ('¿Extraer modifica el PDF original?', 'No. El archivo solo se lee. Tu original queda intacto y el texto se genera en la pestaña de tu navegador.'),
          FAQ('¿Puedo descargar todas las páginas a la vez?', 'Sí: usa Descargar todo el texto para guardar un .txt con cada página en orden, separada por marcadores. Las páginas individuales también se pueden copiar o descargar por separado.'),
        ],
      },
      texttopdf: {
        name: 'Markdown y texto a PDF', desc: 'Escribe markdown o texto plano a la izquierda, mira una vista previa en vivo a la derecha y genera un PDF limpio localmente.',
        guides: [
          'Las notas, la documentación y los informes rápidos suelen empezar como markdown o texto plano y terminar como un PDF que otra persona debe leer. Este conversor muestra una vista previa en vivo mientras escribes — encabezados, negrita, cursiva, código en línea, listas, citas y bloques de código — y luego construye un PDF equivalente en tu navegador con texto ajustado, encabezados con estilo y saltos de página automáticos. Importa un archivo .md o .txt existente, o simplemente empieza a escribir; el modo de texto plano está para cuando quieres las líneas tal cual.',
          'El PDF se genera localmente con fuentes PDF estándar y tu escritura nunca sale de la pestaña. La puntuación común como las comillas tipográficas y los guiones largos se asignan automáticamente a equivalentes seguros, para que la generación nunca falle a mitad de un documento largo. Es una forma tranquila y sin distracciones de convertir notas en bruto en un documento compartible: sin cuentas, sin cola de subida, sin sala de espera de conversión en servidor.',
        ],
        faqs: [
          FAQ('¿Qué sintaxis markdown se admite?', 'Encabezados (#, ##, ###), negrita, cursiva, código en línea, bloques de código, listas con viñetas y citas. La vista previa en vivo muestra exactamente lo que aparecerá en el PDF.'),
          FAQ('¿Puedo importar un archivo .md o .txt?', 'Sí: usa Importar .md / .txt para cargar un archivo de tu dispositivo en el editor. Se lee localmente y nunca se sube.'),
          FAQ('¿Mi texto se guardará en algún sitio?', 'No. El contenido del editor vive solo en esta pestaña. We Love PDF guarda pequeñas preferencias como tu modo de editor, nunca tu escritura.'),
        ],
      },
    },
  },

  de: {
    ui: {
      imgDropTitle: 'JPG-, PNG- oder WebP-Bilder hier ablegen', imgDropHint: 'oder zum Durchsuchen klicken — Bilder bleiben auf deinem Gerät', imgAdd: 'Weitere Bilder hinzufügen',
      invalidImage: 'Diese Datei konnte nicht als Bild gelesen werden. Versuche eine JPG-, PNG- oder WebP-Datei.', addImageFirst: 'Füge zuerst mindestens ein Bild hinzu.',
      pageSizeLabel: 'Seitengröße', sizeA4: 'A4', sizeLetter: 'Letter', sizeFit: 'An Bild anpassen',
      marginLabel: 'Ränder', marginNone: 'Keine', marginSmall: 'Klein', marginMedium: 'Mittel',
      createPdfBtn: 'PDF erstellen', imagesWord: 'Bilder',
      extractBtn: 'Text extrahieren', extracting: 'Seiten werden lokal gelesen…', copyPage: 'Seite kopieren', copied: 'Kopiert ✓',
      downloadTxt: '.txt herunterladen', downloadAllTxt: 'Gesamten Text herunterladen (.txt)', charsWord: 'Zeichen', noTextFound: 'In dieser PDF wurde kein eingebetteter Text gefunden. Gescannte Seiten sind Bilder und brauchen OCR — was We Love PDF bewusst nicht vortäuscht.',
      mdLabel: 'Dein Markdown', mdPlaceholder: '# Mein Dokument\n\nSchreibe hier **Markdown** oder Klartext und sieh dir die Live-Vorschau an…',
      previewLabel: 'Live-Vorschau', importFile: '.md / .txt importieren', generatePdf: 'PDF erzeugen',
      mdHint: 'Unterstützt Überschriften, Fett, Kursiv, Inline-Code, Listen, Zitate und Code-Blöcke. Dein Text verlässt diesen Tab nie.',
      modeMarkdown: 'Markdown', modePlain: 'Klartext', emptyText: 'Tippe zuerst etwas — Vorschau und PDF entstehen aus deinem Text.',
    },
    tools: {
      imagestopdf: {
        name: 'Bilder in PDF', desc: 'Verwandle JPG-, PNG- und WebP-Fotos in ein ordentliches PDF — A4-, Letter- oder bildangepasste Seiten, mit Rändern und Drag-Sortierung.',
        guides: [
          'Handyfotos von Belegen, Whiteboards und unterschriebenen Formularen müssen oft erst zu einer einzigen PDF werden, bevor sie gesendet oder archiviert werden können. Lege mehrere Bilder auf einmal ab, ziehe sie in die richtige Reihenfolge (Pfeilschaltflächen gehen auch) und wähle dann eine Seitengröße: A4 oder Letter zum Drucken und für offizielle Formulare, oder Anpassen, damit jede Seite exakt ihrem Bild entspricht. Ränder geben jedem Bild Luft, und breite Bilder erhalten automatisch Querformat-Seiten.',
          'Alles passiert lokal: Jedes Bild wird in deinem Browser-Tab in eine neue PDF eingebettet, WebP-Dateien werden vorher auf einer lokalen Zeichenfläche umgewandelt, weil PDF-Bibliotheken WebP nicht direkt einbetten können. Nichts wird hochgeladen, wegkomprimiert oder mit Wasserzeichen versehen — die Fotos behalten ihre Originalqualität, und der Download ist eine einzige PDF mit einem Bild pro Seite, genau in deiner Reihenfolge.',
        ],
        faqs: [
          FAQ('Welche Bildformate werden unterstützt?', 'JPG, PNG und WebP. WebP-Bilder werden lokal in deinem Browser umgewandelt, bevor sie in die PDF gelegt werden, sodass jedes moderne Browser-Format funktioniert.'),
          FAQ('A4, Letter oder Anpassen — welche Größe soll ich wählen?', 'Wähle A4 (größter Teil der Welt) oder Letter (USA) für Dokumente, die gedruckt oder offiziell eingereicht werden. Wähle Anpassen, wenn die exakten Bildmaße wichtiger sind als eine Standardseite.'),
          FAQ('Kann ich die Bilder umsortieren?', 'Ja. Ziehe eine Zeile an ihre neue Position oder nutze die Hoch/Runter-Pfeile auf Touch-Geräten. Die PDF-Seiten folgen exakt dieser Reihenfolge.'),
        ],
      },
      extracttext: {
        name: 'Text aus PDF extrahieren', desc: 'Hole den eingebetteten Text einer PDF Seite für Seite heraus — kopiere ihn oder lade jede Seite (oder alles) als .txt herunter.',
        guides: [
          'Viele PDFs tragen unter dem Sichtbaren eine echte Textschicht — die auswählbaren Wörter, die ein Browser anzeigt. Dieses Werkzeug liest diese Schicht Seite für Seite und präsentiert jede Seite als Klartext, den du mit einem Klick kopieren oder als .txt speichern kannst. Es ist der schnellste Weg, Zitate, Tabellen und Absätze aus einem Bericht, Vertrag oder E-Book zu holen, ohne etwas abzutippen — und weil die Extraktion lokal mit pdfjs läuft, verlassen vertrauliche Dokumente dein Gerät nie.',
          'Eine ehrliche Grenze: Ein Scan oder Foto einer Seite ist nur ein Bild und enthält keinen eingebetteten Text zum Extrahieren. Kommt eine Seite leer zurück, sagt das Werkzeug das klar, statt Wörter zu erfinden. Für digital geborene PDFs — Exporte aus Word, Excel, Druckern und den meisten Verlagen — ist die Extraktion exakt, bewahrt Zeilenumbrüche, und der kombinierte Download hält jede Seite in Reihenfolge mit klaren Seitentrennzeichen.',
        ],
        faqs: [
          FAQ('Warum kam eine Seite leer zurück?', 'Diese Seite hat vermutlich keine Textschicht — typisch für Scans und Seitenfotos. Die Extraktion liest nur eingebetteten Text; sie kann keine Pixel lesen und tut auch nicht so.'),
          FAQ('Verändert die Extraktion die Original-PDF?', 'Nein. Die Datei wird nur gelesen. Dein Original bleibt exakt wie es war, und der Text entsteht in deinem Browser-Tab.'),
          FAQ('Kann ich alle Seiten auf einmal herunterladen?', 'Ja — nutze Gesamten Text herunterladen, um eine .txt mit jeder Seite in Reihenfolge zu speichern, durch Seitenmarkierungen getrennt. Einzelne Seiten lassen sich auch separat kopieren oder herunterladen.'),
        ],
      },
      texttopdf: {
        name: 'Markdown & Text in PDF', desc: 'Schreibe links Markdown oder Klartext, sieh rechts eine Live-Vorschau und erzeuge lokal eine saubere PDF.',
        guides: [
          'Notizen, Dokumentation und schnelle Berichte beginnen oft als Markdown oder Klartext und enden als PDF, die jemand anderes lesen muss. Dieser Umwandler zeigt beim Tippen eine Live-Vorschau — Überschriften, Fett, Kursiv, Inline-Code, Listen, Zitate und Code-Blöcke — und baut dann eine passende PDF in deinem Browser mit umbrochenem Text, gestalteten Überschriften und automatischen Seitenumbrüchen. Importiere eine vorhandene .md- oder .txt-Datei oder fange einfach an zu tippen; der Klartext-Modus ist dafür, wenn Zeilen exakt bleiben sollen.',
          'Die PDF wird lokal mit Standard-PDF-Fonts erzeugt, und dein Geschriebenes verlässt den Tab nie. Gebräuchliche Satzzeichen wie typografische Anführungszeichen und Gedankenstriche werden automatisch auf sichere Entsprechungen abgebildet, sodass die Erzeugung nie mitten in einem langen Dokument scheitert. Es ist ein ruhiger, ablenkungsfreier Weg, rohe Notizen in ein teilbares Dokument zu verwandeln — ohne Konto, Upload-Warteschlange oder Server-Umwandlung.',
        ],
        faqs: [
          FAQ('Welche Markdown-Syntax wird unterstützt?', 'Überschriften (#, ##, ###), Fett, Kursiv, Inline-Code, Code-Blöcke, Aufzählungen und Blockzitate. Die Live-Vorschau zeigt exakt, was in der PDF erscheinen wird.'),
          FAQ('Kann ich eine .md- oder .txt-Datei importieren?', 'Ja — nutze .md / .txt importieren, um eine Datei von deinem Gerät in den Editor zu laden. Sie wird lokal gelesen und nie hochgeladen.'),
          FAQ('Wird mein Text irgendwo gespeichert?', 'Nein. Der Editor-Inhalt lebt nur in diesem Tab. We Love PDF speichert kleine Voreinstellungen wie deinen Editor-Modus, niemals dein Geschriebenes.'),
        ],
      },
    },
  },

  fr: {
    ui: {
      imgDropTitle: 'Déposez ici des images JPG, PNG ou WebP', imgDropHint: 'ou cliquez pour parcourir — les images restent sur votre appareil', imgAdd: 'Ajouter d’autres images',
      invalidImage: 'Ce fichier n’a pas pu être lu comme image. Essayez un fichier JPG, PNG ou WebP.', addImageFirst: 'Ajoutez d’abord au moins une image.',
      pageSizeLabel: 'Taille de page', sizeA4: 'A4', sizeLetter: 'Letter', sizeFit: 'Ajuster à l’image',
      marginLabel: 'Marges', marginNone: 'Aucune', marginSmall: 'Petites', marginMedium: 'Moyennes',
      createPdfBtn: 'Créer le PDF', imagesWord: 'images',
      extractBtn: 'Extraire le texte', extracting: 'Lecture locale des pages…', copyPage: 'Copier la page', copied: 'Copié ✓',
      downloadTxt: 'Télécharger le .txt', downloadAllTxt: 'Tout télécharger (.txt)', charsWord: 'caractères', noTextFound: 'Aucun texte intégré n’a été trouvé dans ce PDF. Les pages scannées sont des images, elles nécessitent un OCR — que We Love PDF ne simule délibérément pas.',
      mdLabel: 'Votre markdown', mdPlaceholder: '# Mon document\n\nÉcrivez du **markdown** ou du texte brut ici et regardez l’aperçu en direct…',
      previewLabel: 'Aperçu en direct', importFile: 'Importer un .md / .txt', generatePdf: 'Générer le PDF',
      mdHint: 'Prend en charge titres, gras, italique, code en ligne, listes, citations et blocs de code. Votre texte ne quitte jamais cet onglet.',
      modeMarkdown: 'Markdown', modePlain: 'Texte brut', emptyText: 'Tapez d’abord quelque chose — l’aperçu et le PDF sont générés depuis votre texte.',
    },
    tools: {
      imagestopdf: {
        name: 'Images en PDF', desc: 'Transformez des photos JPG, PNG et WebP en un PDF propre — pages A4, Letter ou ajustées à l’image, avec marges et tri par glisser-déposer.',
        guides: [
          'Les photos de téléphone de reçus, tableaux blancs et formulaires signés doivent souvent devenir un seul PDF avant d’être envoyées ou archivées. Déposez plusieurs images à la fois, glissez-les dans le bon ordre (les flèches fonctionnent aussi), puis choisissez une taille de page : A4 ou Letter pour l’impression et les démarches officielles, ou Ajuster pour que chaque page épouse exactement son image. Les marges offrent de l’air autour de chaque photo, et les images larges reçoivent automatiquement des pages paysage.',
          'Tout se passe localement : chaque image est intégrée à un nouveau PDF dans l’onglet de votre navigateur, les fichiers WebP étant d’abord transcodés sur un canevas local parce que les bibliothèques PDF ne peuvent pas intégrer le WebP directement. Rien n’est envoyé, compressé ni filigrané — les photos gardent leur qualité d’origine, et le téléchargement est un seul PDF avec une image par page, exactement dans votre ordre.',
        ],
        faqs: [
          FAQ('Quels formats d’image sont pris en charge ?', 'JPG, PNG et WebP. Les images WebP sont converties localement dans votre navigateur avant d’être placées dans le PDF, donc tout format moderne fonctionne.'),
          FAQ('A4, Letter ou Ajuster — quelle taille choisir ?', 'Choisissez A4 (la majeure partie du monde) ou Letter (États-Unis) pour des documents à imprimer ou soumettre officiellement. Choisissez Ajuster quand les dimensions exactes de l’image comptent plus qu’une page standard.'),
          FAQ('Puis-je réordonner les images ?', 'Oui. Glissez une ligne à sa nouvelle position, ou utilisez les flèches haut et bas sur les appareils tactiles. Les pages du PDF suivent exactement cet ordre.'),
        ],
      },
      extracttext: {
        name: 'Extraire le texte d’un PDF', desc: 'Extrayez le texte intégré d’un PDF page par page — copiez-le ou téléchargez chaque page (ou tout) en fichier .txt.',
        guides: [
          'De nombreux PDF portent une vraie couche de texte sous ce que l’on voit : les mots sélectionnables qu’un navigateur affiche. Cet outil lit cette couche page par page et présente chaque page en texte brut copiable en un clic ou enregistrable en .txt. C’est le moyen le plus rapide d’extraire citations, tableaux et paragraphes d’un rapport, d’un contrat ou d’un e-book sans rien retaper — et comme l’extraction tourne localement avec pdfjs, les documents confidentiels ne quittent jamais votre appareil.',
          'Une limite honnête : un scan ou une photo d’une page n’est qu’une image, il ne contient donc aucun texte intégré à extraire. Si une page revient vide, l’outil le dit clairement au lieu d’inventer des mots. Pour les PDF nés numériques — exports Word, Excel, imprimantes et la plupart des éditeurs — l’extraction est exacte, préserve les sauts de ligne, et le téléchargement combiné garde chaque page dans l’ordre avec des séparateurs clairs.',
        ],
        faqs: [
          FAQ('Pourquoi une page est-elle revenue vide ?', 'Cette page n’a probablement pas de couche texte — typique des scans et photos de pages. L’extraction lit uniquement le texte intégré ; elle ne peut pas lire des pixels et ne fait pas semblant.'),
          FAQ('L’extraction modifie-t-elle le PDF original ?', 'Non. Le fichier est seulement lu. Votre original reste exactement tel quel, et le texte se génère dans l’onglet de votre navigateur.'),
          FAQ('Puis-je télécharger toutes les pages d’un coup ?', 'Oui — utilisez Tout télécharger pour enregistrer un .txt contenant chaque page dans l’ordre, séparées par des marqueurs. Les pages individuelles peuvent aussi être copiées ou téléchargées séparément.'),
        ],
      },
      texttopdf: {
        name: 'Markdown & texte en PDF', desc: 'Écrivez du markdown ou du texte brut à gauche, regardez un aperçu en direct à droite, puis générez un PDF propre localement.',
        guides: [
          'Les notes, la documentation et les rapports rapides commencent souvent en markdown ou en texte brut et finissent en PDF qu’une autre personne doit lire. Ce convertisseur affiche un aperçu en direct pendant que vous tapez — titres, gras, italique, code en ligne, listes, citations et blocs de code — puis construit un PDF assorti dans votre navigateur avec texte justifié, titres stylés et sauts de page automatiques. Importez un fichier .md ou .txt existant, ou commencez simplement à taper ; le mode texte brut sert quand vous voulez les lignes exactement comme écrites.',
          'Le PDF se génère localement avec des polices PDF standard, et votre écriture ne quitte jamais l’onglet. La ponctuation courante comme les guillemets typographiques et les tirets cadratin est mappée automatiquement vers des équivalents sûrs, pour que la génération n’échoue jamais au milieu d’un long document. C’est une façon calme et sans distraction de transformer des notes brutes en document partageable — sans compte, sans file d’envoi, sans salle d’attente de conversion serveur.',
        ],
        faqs: [
          FAQ('Quelle syntaxe markdown est prise en charge ?', 'Titres (#, ##, ###), gras, italique, code en ligne, blocs de code, listes à puces et citations. L’aperçu en direct montre exactement ce qui apparaîtra dans le PDF.'),
          FAQ('Puis-je importer un fichier .md ou .txt ?', 'Oui — utilisez Importer un .md / .txt pour charger un fichier de votre appareil dans l’éditeur. Il est lu localement et jamais envoyé.'),
          FAQ('Mon texte sera-t-il enregistré quelque part ?', 'Non. Le contenu de l’éditeur vit seulement dans cet onglet. We Love PDF conserve de petits réglages comme votre mode d’éditeur, jamais votre écriture.'),
        ],
      },
    },
  },

  pt: {
    ui: {
      imgDropTitle: 'Solte aqui imagens JPG, PNG ou WebP', imgDropHint: 'ou clique para procurar — as imagens ficam no seu dispositivo', imgAdd: 'Adicionar mais imagens',
      invalidImage: 'Esse ficheiro não pôde ser lido como imagem. Tente um ficheiro JPG, PNG ou WebP.', addImageFirst: 'Adicione primeiro pelo menos uma imagem.',
      pageSizeLabel: 'Tamanho da página', sizeA4: 'A4', sizeLetter: 'Carta', sizeFit: 'Ajustar à imagem',
      marginLabel: 'Margens', marginNone: 'Nenhuma', marginSmall: 'Pequenas', marginMedium: 'Médias',
      createPdfBtn: 'Criar PDF', imagesWord: 'imagens',
      extractBtn: 'Extrair texto', extracting: 'A ler páginas localmente…', copyPage: 'Copiar página', copied: 'Copiado ✓',
      downloadTxt: 'Transferir .txt', downloadAllTxt: 'Transferir tudo (.txt)', charsWord: 'caracteres', noTextFound: 'Nenhum texto incorporado foi encontrado neste PDF. As páginas digitalizadas são imagens, pelo que precisam de OCR — que o We Love PDF deliberadamente não finge fazer.',
      mdLabel: 'O seu markdown', mdPlaceholder: '# O meu documento\n\nEscreva **markdown** ou texto simples aqui e veja a pré-visualização ao vivo…',
      previewLabel: 'Pré-visualização ao vivo', importFile: 'Importar .md / .txt', generatePdf: 'Gerar PDF',
      mdHint: 'Suporta títulos, negrito, itálico, código em linha, listas, citações e blocos de código. O seu texto nunca sai deste separador.',
      modeMarkdown: 'Markdown', modePlain: 'Texto simples', emptyText: 'Escreva algo primeiro — a pré-visualização e o PDF são gerados a partir do seu texto.',
    },
    tools: {
      imagestopdf: {
        name: 'Imagens para PDF', desc: 'Transforme fotos JPG, PNG e WebP num PDF arrumado — páginas A4, Carta ou ajustadas à imagem, com margens e reordenação por arraste.',
        guides: [
          'As fotos de telemóvel de recibos, quadros brancos e formulários assinados precisam muitas vezes de se tornar um único PDF antes de serem enviados ou arquivados. Solte várias imagens de uma vez, arraste-as para a ordem certa (as setas também funcionam) e depois escolha um tamanho de página: A4 ou Carta para impressão e formulários oficiais, ou Ajustar para que cada página corresponda exatamente à sua imagem. As margens dão espaço à volta de cada fotografia, e as imagens largas recebem automaticamente páginas horizontais.',
          'Tudo acontece localmente: cada imagem é incorporada num novo PDF no separador do seu navegador, com os ficheiros WebP transcodificados primeiro num canvas local porque as bibliotecas PDF não podem incorporar WebP diretamente. Nada é enviado, comprimido nem marcado com marca de água — as fotografias mantêm a qualidade original e a transferência é um único PDF com uma imagem por página, exatamente na ordem que escolheu.',
        ],
        faqs: [
          FAQ('Que formatos de imagem são suportados?', 'JPG, PNG e WebP. As imagens WebP são convertidas localmente no seu navegador antes de serem colocadas no PDF, pelo que funciona qualquer formato moderno.'),
          FAQ('A4, Carta ou Ajustar — que tamanho devo escolher?', 'Escolha A4 (maior parte do mundo) ou Carta (EUA) para documentos a imprimir ou submeter oficialmente. Escolha Ajustar quando as dimensões exatas da imagem importam mais do que uma página padrão.'),
          FAQ('Posso reordenar as imagens?', 'Sim. Arraste uma linha para a nova posição, ou use as setas de cima e de baixo em dispositivos táteis. As páginas do PDF seguem exatamente essa ordem.'),
        ],
      },
      extracttext: {
        name: 'Extrair texto de PDF', desc: 'Extraia o texto incorporado de um PDF página a página — copie-o ou transfira cada página (ou tudo) como ficheiro .txt.',
        guides: [
          'Muitos PDFs têm uma camada de texto real por baixo do que se vê: as palavras selecionáveis que um navegador mostra. Esta ferramenta lê essa camada página a página e apresenta cada página como texto simples que pode copiar com um clique ou guardar como ficheiro .txt. É a forma mais rápida de retirar citações, tabelas e parágrafos de um relatório, contrato ou e-book sem redigitar nada — e como a extração corre localmente com pdfjs, os documentos confidenciais nunca saem do seu dispositivo.',
          'Um limite honesto: um scan ou fotografia de uma página é apenas uma imagem, pelo que não contém texto incorporado para extrair. Se uma página voltar vazia, a ferramenta diz isso claramente em vez de inventar palavras. Para PDFs nascidos digitais — exportações do Word, Excel, impressoras e da maioria das editoras — a extração é exata, preserva as quebras de linha e a transferência combinada mantém cada página por ordem com separadores claros.',
        ],
        faqs: [
          FAQ('Por que uma página voltou vazia?', 'Provavelmente essa página não tem camada de texto — típico de digitalizações e fotografias de páginas. A extração lê apenas texto incorporado; não consegue ler píxeis nem finge fazê-lo.'),
          FAQ('Extrair altera o PDF original?', 'Não. O ficheiro é apenas lido. O seu original fica exatamente como estava e o texto é gerado no separador do seu navegador.'),
          FAQ('Posso transferir todas as páginas de uma vez?', 'Sim — use Transferir tudo para guardar um .txt com cada página por ordem, separadas por marcadores. As páginas individuais também podem ser copiadas ou transferidas em separado.'),
        ],
      },
      texttopdf: {
        name: 'Markdown e texto para PDF', desc: 'Escreva markdown ou texto simples à esquerda, veja uma pré-visualização ao vivo à direita e gere um PDF limpo localmente.',
        guides: [
          'Notas, documentação e relatórios rápidos começam muitas vezes como markdown ou texto simples e terminam como um PDF que outra pessoa precisa de ler. Este conversor mostra uma pré-visualização ao vivo enquanto escreve — títulos, negrito, itálico, código em linha, listas, citações e blocos de código — e depois constrói um PDF correspondente no seu navegador com texto ajustado, títulos estilizados e quebras de página automáticas. Importe um ficheiro .md ou .txt existente, ou comece simplesmente a escrever; o modo de texto simples serve quando quer as linhas exatamente como escritas.',
          'O PDF é gerado localmente com tipos de letra PDF padrão e a sua escrita nunca sai do separador. A pontuação comum como aspas tipográficas e travessões é mapeada automaticamente para equivalentes seguros, para que a geração nunca falhe a meio de um documento longo. É uma forma calma e sem distrações de transformar notas em bruto num documento partilhável — sem conta, sem fila de envio, sem sala de espera de conversão no servidor.',
        ],
        faqs: [
          FAQ('Que sintaxe markdown é suportada?', 'Títulos (#, ##, ###), negrito, itálico, código em linha, blocos de código, listas com marcadores e citações. A pré-visualização ao vivo mostra exatamente o que aparecerá no PDF.'),
          FAQ('Posso importar um ficheiro .md ou .txt?', 'Sim — use Importar .md / .txt para carregar um ficheiro do seu dispositivo no editor. É lido localmente e nunca enviado.'),
          FAQ('O meu texto será guardado algures?', 'Não. O conteúdo do editor vive apenas neste separador. O We Love PDF guarda pequenas definições como o seu modo de editor, nunca a sua escrita.'),
        ],
      },
    },
  },
};

export function getPlus(locale: Locale): PlusLocale {
  return PLUS[locale];
}

export interface ToolMeta { name: string; desc: string; guides: string[]; faqs: Faq[] }

export function getToolMeta(locale: Locale, id: ToolId): ToolMeta {
  const plus4 = getToolMeta4(locale, id);
  if (plus4) return plus4;
  const plus3 = getToolMeta3(locale, id);
  if (plus3) return plus3;
  const plus2 = getToolMeta2(locale, id);
  if (plus2) return plus2;
  const c: LocaleContent = getContent(locale);
  if (isPlus(id)) return PLUS[locale].tools[id];
  const nav = (c.toolsNav as Record<string, { name: string; desc: string }>)[id];
  return { name: nav.name, desc: nav.desc, guides: c.toolGuides[id as keyof typeof c.toolGuides], faqs: c.toolFaqs[id as keyof typeof c.toolFaqs] };
}
