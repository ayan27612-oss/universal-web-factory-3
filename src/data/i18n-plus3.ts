import { getContent, type Faq, type LocaleContent } from './i18n';
import type { Locale, ToolId } from './tools-registry';

export type Plus3ToolId = 'signpdf' | 'watermarkpdf' | 'pagenumbers';
export const PLUS3_IDS: Plus3ToolId[] = ['signpdf', 'watermarkpdf', 'pagenumbers'];
export const isPlus3 = (id: ToolId): id is Plus3ToolId => (PLUS3_IDS as string[]).includes(id);

export interface Plus3Dict {
  rendering: string;
  drawTab: string; typeTab: string; uploadTab: string;
  drawHint: string; clearSig: string; typeNameLabel: string; uploadSig: string;
  positionHint: string; sigSizeLabel: string; applyAll: string; applyPage: string;
  prevPage: string; nextPage: string; needSignature: string; signBtn: string;
  modeText: string; modeImage: string; wmTextLabel: string; wmTextDefault: string; uploadWm: string; imgSizeLabel: string;
  fontSizeLabel: string; opacityLabel: string; angleLabel: string; placementLabel: string;
  placeCenter: string; placeTile: string; needWmText: string; needWmImage: string; watermarkBtn: string;
  positionLabel: string; posTopLeft: string; posTopCenter: string; posTopRight: string;
  posBottomLeft: string; posBottomCenter: string; posBottomRight: string;
  formatLabel: string; fmtPlain: string; fmtSlash: string; fmtPageOf: string;
  startLabel: string; marginLabel: string; skipFirst: string; ofWord: string; pageNumBtn: string;
}

export interface Plus3ToolMeta { name: string; desc: string; guides: string[]; faqs: Faq[] }
interface Plus3Locale { ui: Plus3Dict; tools: Record<Plus3ToolId, Plus3ToolMeta> }
const FAQ = (q: string, a: string): Faq => ({ q, a });

export const PLUS3: Record<Locale, Plus3Locale> = {
  en: {
    ui: {
      rendering: 'Rendering preview locally…',
      drawTab: 'Draw', typeTab: 'Type', uploadTab: 'Upload PNG',
      drawHint: 'Draw with mouse or finger, then place it on the page.', clearSig: 'Clear drawing', typeNameLabel: 'Type your name', uploadSig: 'Upload transparent PNG',
      positionHint: 'Click the page or drag the signature to position it.', sigSizeLabel: 'Signature size', applyAll: 'All pages', applyPage: 'This page only',
      prevPage: 'Previous page', nextPage: 'Next page', needSignature: 'Create a signature first — draw, type or upload one.', signBtn: 'Save signed PDF',
      modeText: 'Text', modeImage: 'Image', wmTextLabel: 'Watermark text', wmTextDefault: 'CONFIDENTIAL', uploadWm: 'Upload logo image', imgSizeLabel: 'Image size',
      fontSizeLabel: 'Font size', opacityLabel: 'Opacity', angleLabel: 'Angle', placementLabel: 'Placement',
      placeCenter: 'Center', placeTile: 'Tile', needWmText: 'Type your watermark text first.', needWmImage: 'Upload a watermark image first.', watermarkBtn: 'Add watermark',
      positionLabel: 'Position', posTopLeft: 'Top left', posTopCenter: 'Top center', posTopRight: 'Top right',
      posBottomLeft: 'Bottom left', posBottomCenter: 'Bottom center', posBottomRight: 'Bottom right',
      formatLabel: 'Format', fmtPlain: 'Plain number', fmtSlash: '1 / N', fmtPageOf: 'Page 1 of N',
      startLabel: 'Start at', marginLabel: 'Margin from edge', skipFirst: 'Skip first page', ofWord: 'of', pageNumBtn: 'Add page numbers',
    },
    tools: {
      signpdf: {
        name: 'Sign PDF', desc: 'Draw, type or upload your signature, drag it onto the page preview exactly where it belongs, and export the signed PDF.',
        guides: [
          'Signing a document usually means printing it, signing with a pen and scanning it back — a slow loop that degrades quality every cycle. This tool removes the loop: draw your signature with mouse or finger, type your name to get a cursive signature rendered locally, or upload a transparent PNG of a signature you already have. The live page preview shows precisely where the signature will land; click anywhere or drag the signature to fine-tune its position, adjust its size, and choose whether it appears on the current page only or on every page.',
          'Exporting embeds the signature as a transparent image into a new PDF built in your browser tab — nothing is uploaded, and your original file is untouched. One honest note: this places a visual signature image, which is perfect for everyday forms, NDAs and internal approvals. It is not a cryptographic digital signature with certificates; if a recipient legally requires that level, use your provider\u2019s dedicated signing flow.',
        ],
        faqs: [
          FAQ('Which signature style should I use?', 'Drawing feels most personal; typing is tidiest for a clean, consistent signature; uploading a transparent PNG reuses a signature you already trust. All three export identically.'),
          FAQ('Can I sign every page at once?', 'Yes — choose “All pages” and the signature lands at the same relative position and size on each page. Choose “This page only” for a single signature spot.'),
          FAQ('Is this a legally binding digital signature?', 'It is a visual signature image placed on the PDF, not a cryptographic e-signature with certificates. It suits everyday documents; regulated recipients may require a certified signing service.'),
        ],
      },
      watermarkpdf: {
        name: 'Add Watermark to PDF', desc: 'Stamp your text or logo across every page — center or tiled, rotated to any angle, with full opacity and size control.',
        guides: [
          'A watermark says “handle with care” before anyone reads a word: DRAFT on a proposal, CONFIDENTIAL on a shared report, your logo across a portfolio PDF. This tool stamps text or an image logo onto every page with live control of opacity, angle and size. Center placement makes one bold statement; tile placement repeats the mark across the page so it cannot be cropped away — your choice, with a live preview showing the first page as you adjust.',
          'The export happens entirely in your browser: text is set in a strong sans face with true rotation about its center, images are embedded with the same opacity and angle, and tiling uses a spacing grid computed from the mark\u2019s size so large pages stay covered. Nothing is uploaded, and the underlying document content is never altered — only the watermark layer is drawn over it.',
        ],
        faqs: [
          FAQ('Text or image watermark — which is better?', 'Text is fastest for words like DRAFT or CONFIDENTIAL and scales crisply. An image logo watermark is best for branding. Both support opacity, angle and tile or center placement.'),
          FAQ('What opacity should I pick?', 'Around 15–30% keeps the mark readable but lets the document show through. Use higher values for bold stamps that must be obvious at a glance.'),
          FAQ('Will the watermark cover my whole document?', 'Yes — every page gets the same watermark. Tile placement repeats it across each page; center placement puts one mark in the middle of each page.'),
        ],
      },
      pagenumbers: {
        name: 'Add Page Numbers to PDF', desc: 'Number every page with your choice of position, format (“Page 1 of N”), starting number, font size and edge margin.',
        guides: [
          'Page numbers are small until a document is printed, shared or read out of order — then they are everything. This tool stamps a number on every page at one of six positions (top or bottom, left, center or right) in your chosen format: a plain number, “1 / N”, or the full localized “Page 1 of N”. Set the starting number (useful when a file is one chapter of a larger document), tune the font size and the margin from the page edge, and optionally skip numbering the cover page.',
          'A live preview of the first page shows the number exactly where it will print before you export. The numbers are drawn locally with pdf-lib in a clean sans font, sized and positioned by pure geometry in points, so they stay perfectly placed on mixed page sizes — portrait and landscape pages alike. Nothing is uploaded, and your original PDF is never modified.',
        ],
        faqs: [
          FAQ('What do “1 / N” and “Page 1 of N” mean?', 'Both show progress: the current page and the total. “Page 1 of N” spells it out in full words, localized to your language; plain shows just the number.'),
          FAQ('Can numbering start at a number other than 1?', 'Yes — set Start at to any number, for example when adding page numbers to one chapter of a larger document. The total in the format still reflects your file\u2019s page count.'),
          FAQ('Can I skip the cover page?', 'Yes, tick “Skip first page”. Numbering then begins on the second page, still counting from your chosen start number.'),
        ],
      },
    },
  },

  hi: {
    ui: {
      rendering: 'स्थानीय रूप से प्रीव्यू रेंडर हो रहा है…',
      drawTab: ' बनाएँ', typeTab: 'टाइप करें', uploadTab: 'PNG अपलोड करें',
      drawHint: 'माउस या उँगली से बनाएँ, फिर पेज पर रखें।', clearSig: 'ड्रॉइंग साफ़ करें', typeNameLabel: 'अपना नाम टाइप करें', uploadSig: 'पारदर्शी PNG अपलोड करें',
      positionHint: 'स्थिति के लिए पेज पर क्लिक करें या हस्ताक्षर खींचें।', sigSizeLabel: 'हस्ताक्षर आकार', applyAll: 'सभी पेज', applyPage: 'केवल यह पेज',
      prevPage: 'पिछला पेज', nextPage: 'अगला पेज', needSignature: 'पहले हस्ताक्षर बनाएँ — बनाएँ, टाइप करें या अपलोड करें।', signBtn: 'हस्ताक्षरित PDF सहेजें',
      modeText: 'टेक्स्ट', modeImage: 'इमेज', wmTextLabel: 'वॉटरमार्क टेक्स्ट', wmTextDefault: 'CONFIDENTIAL', uploadWm: 'लोगो इमेज अपलोड करें', imgSizeLabel: 'इमेज आकार',
      fontSizeLabel: 'फ़ॉन्ट आकार', opacityLabel: 'अपारदर्शिता', angleLabel: 'कोण', placementLabel: 'स्थान',
      placeCenter: 'केंद्र', placeTile: 'टाइल', needWmText: 'पहले अपना वॉटरमार्क टेक्स्ट लिखें।', needWmImage: 'पहले वॉटरमार्क इमेज अपलोड करें।', watermarkBtn: 'वॉटरमार्क जोड़ें',
      positionLabel: 'स्थिति', posTopLeft: 'ऊपर बाएँ', posTopCenter: 'ऊपर केंद्र', posTopRight: 'ऊपर दाएँ',
      posBottomLeft: 'नीचे बाएँ', posBottomCenter: 'नीचे केंद्र', posBottomRight: 'नीचे दाएँ',
      formatLabel: 'फ़ॉर्मैट', fmtPlain: 'सादा नंबर', fmtSlash: '1 / N', fmtPageOf: 'Page 1 of N (N में से पेज 1)',
      startLabel: 'शुरुआत करें', marginLabel: 'किनारे से मार्जिन', skipFirst: 'पहला पेज छोड़ें', ofWord: 'of', pageNumBtn: 'पेज नंबर जोड़ें',
    },
    tools: {
      signpdf: {
        name: 'PDF पर हस्ताक्षर करें', desc: 'अपना हस्ताक्षर बनाएँ, टाइप करें या अपलोड करें, ठीक ठीक जगह पर पेज प्रीव्यू पर खींचें, और हस्ताक्षरित PDF निर्यात करें।',
        guides: [
          'दस्तावेज़ पर हस्ताक्षर का मतलब आमतौर पर उसे प्रिंट करना, कलम से हस्ताक्षर करना और वापस स्कैन करना है — एक धीमा चक्र जो हर बार गुणवत्ता घटाता है। यह टूल चक्र हटाता है: माउस या उँगली से हस्ताक्षर बनाएँ, नाम टाइप करके स्थानीय रेंडर किया कर्सिव हस्ताक्षर पाएँ, या पहले से मौजूद हस्ताक्षर की पारदर्शी PNG अपलोड करें। लाइव पेज प्रीव्यू ठीक दिखाता है हस्ताक्षर कहाँ आएगा; स्थिति ठीक करने के लिए कहीं भी क्लिक करें या हस्ताक्षर खींचें, आकार समायोजित करें, और चुनें कि वह केवल वर्तमान पेज पर आए या हर पेज पर।',
          'निर्यात हस्ताक्षर को आपके ब्राउज़र टैब में बनी नई PDF में पारदर्शी इमेज के रूप में एम्बेड करता है — कुछ भी अपलोड नहीं होता, और आपकी मूल फ़ाइल अछूती रहती है। एक ईमानदार नोट: यह दृश्य हस्ताक्षर इमेज रखता है, जो रोज़ के फ़ॉर्म, NDA और आंतरिक अनुमोदनों के लिए उपयुक्त है। यह प्रमाणपत्रों वाला क्रिप्टोग्राफ़िक डिजिटल हस्ताक्षर नहीं है; यदि प्राप्तकर्ता को कानूनी रूप से वह स्तर चाहिए, तो अपने प्रदाता के समर्पित हस्ताक्षर प्रवाह का उपयोग करें।',
        ],
        faqs: [
          FAQ('कौन सी हस्ताक्षर शैली उपयोग करूँ?', 'बनाना सबसे व्यक्तिगत लगता है; साफ़, सुसंगत हस्ताक्षर के लिए टाइप करना सबसे सुव्यवस्थित है; पारदर्शी PNG अपलोड करना पहले से भरोसे वाले हस्ताक्षर का पुनः उपयोग करता है। तीनों समान रूप से निर्यात होते हैं।'),
          FAQ('क्या मैं एक साथ हर पेज पर हस्ताक्षर कर सकता हूँ?', 'हाँ — "सभी पेज" चुनें और हस्ताक्षर हर पेज पर उसी सापेक्ष स्थिति व आकार में आएगा। एकल हस्ताक्षर स्थान के लिए "केवल यह पेज" चुनें।'),
          FAQ('क्या यह कानूनी रूप से बाध्यकारी डिजिटल हस्ताक्षर है?', 'यह PDF पर रखी दृश्य हस्ताक्षर इमेज है, प्रमाणपत्रों वाला क्रिप्टोग्राफ़िक ई-हस्ताक्षर नहीं। यह रोज़ के दस्तावेज़ों के लिए उपयुक्त है; विनियमित प्राप्तकर्ताओं को प्रमाणित हस्ताक्षर सेवा चाहिए हो सकती है।'),
        ],
      },
      watermarkpdf: {
        name: 'PDF में वॉटरमार्क जोड़ें', desc: 'अपना टेक्स्ट या लोगो हर पेज पर लगाएँ — केंद्र या टाइल, किसी भी कोण पर घुमा, पूरी अपारदर्शिता व आकार नियंत्रण के साथ।',
        guides: [
          'वॉटरमार्क किसी के शब्द पढ़ने से पहले "सावधानी से संभालें" कहता है: प्रस्ताव पर DRAFT, साझा रिपोर्ट पर CONFIDENTIAL, पोर्टफ़ोलियो PDF पर आपका लोगो। यह टूल हर पेज पर टेक्स्ट या इमेज लोगो लगाता है, अपारदर्शिता, कोण और आकार के लाइव नियंत्रण के साथ। केंद्र स्थान एक साहसिक कथन बनाता है; टाइल स्थान निशान को पेज भर दोहराता है ताकि उसे काटा न जा सके — आपकी पसंद, लाइव प्रीव्यू में पहला पेज समायोजन करते ही दिखता है।',
          'निर्यात पूरी तरह आपके ब्राउज़र में होता है: टेक्स्ट अपने केंद्र के इर्द-गिर्द सच्चे घुमाव के साथ मज़बूत सांस फ़ेस में तय होता है, इमेज उसी अपारदर्शिता व कोण से एम्बेड होती हैं, और टाइलिंग निशान आकार से गणना किए अंतर ग्रिड का उपयोग करती है ताकि बड़े पेज ढके रहें। कुछ भी अपलोड नहीं होता, और दस्तावेज़ सामग्री कभी नहीं बदलती — केवल वॉटरमार्क परत ऊपर खींची जाती है।',
        ],
        faqs: [
          FAQ('टेक्स्ट या इमेज वॉटरमार्क — कौन बेहतर है?', 'DRAFT या CONFIDENTIAL जैसे शब्दों के लिए टेक्स्ट सबसे तेज़ है और स्पष्ट मापता है। इमेज लोगो वॉटरमार्क ब्रांडिंग के लिए सर्वोत्तम है। दोनों अपारदर्शिता, कोण और टाइल या केंद्र स्थान समर्थित करते हैं।'),
          FAQ('मुझे कौन सी अपारदर्शिता चुननी चाहिए?', 'लगभग 15–30% निशान को पठनीय रखता है परंतु दस्तावेज़ दिखने देता है। नज़र में स्पष्ट साहसिक मुहरों के लिए ऊँचे मान उपयोग करें।'),
          FAQ('क्या वॉटरमार्क मेरा पूरा दस्तावेज़ ढकेगा?', 'हाँ — हर पेज को वही वॉटरमार्क मिलता है। टाइल स्थान इसे हर पेज पर दोहराता है; केंद्र स्थान हर पेज के मध्य एक निशान रखता है।'),
        ],
      },
      pagenumbers: {
        name: 'PDF में पेज नंबर जोड़ें', desc: 'हर पेज को अपनी पसंद की स्थिति, फ़ॉर्मैट ("Page 1 of N"), शुरुआती नंबर, फ़ॉन्ट आकार और किनारा मार्जिन के साथ नंबर दें।',
        guides: [
          'पेज नंबर तब तक छोटे लगते हैं जब तक दस्तावेज़ प्रिंट, साझा या क्रम से बाहर न पढ़ा जाए — फिर वे सब कुछ हैं। यह टूल छह स्थितियों में से एक पर हर पेज पर नंबर लगाता है (ऊपर या नीचे, बाएँ, केंद्र या दाएँ) चुने फ़ॉर्मैट में: सादा नंबर, "1 / N", या पूर्ण स्थानीय "Page 1 of N"। शुरुआती नंबर तय करें (जब फ़ाइल बड़े दस्तावेज़ का एक अध्याय हो तो उपयोगी), फ़ॉन्ट आकार और पेज किनारे से मार्जिन समायोजित करें, और वैकल्पिक रूप से कवर पेज नंबर छोड़ें।',
          'पहले पेज का लाइव प्रीव्यू निर्यात से पहले ठीक दिखाता है नंबर कहाँ छपेगा। नंबर स्थानीय रूप से pdf-lib से साफ़ सांस फ़ॉन्ट में खींचे जाते हैं, बिंदुओं में शुद्ध ज्यामिति से मापे व स्थित, इसलिए मिली पेज आकारों पर भी सही जगह रहते हैं — पोर्ट्रेट और लैंडस्केप पेज दोनों पर। कुछ भी अपलोड नहीं होता, और आपकी मूल PDF कभी नहीं बदलती।',
        ],
        faqs: [
          FAQ('"1 / N" और "Page 1 of N" का क्या अर्थ है?', 'दोनों प्रगति दिखाते हैं: वर्तमान पेज और कुल। "Page 1 of N" आपकी भाषा में पूर्ण शब्दों में लिखता है; सादा केवल नंबर दिखाता है।'),
          FAQ('क्या नंबर 1 के अलावा किसी नंबर से शुरू हो सकता है?', 'हाँ — शुरुआत संख्या किसी भी नंबर पर तय करें, उदाहरण के लिए बड़े दस्तावेज़ के एक अध्याय में पेज नंबर जोड़ते समय। फ़ॉर्मैट में कुल अभी भी आपकी फ़ाइल के पेज संख्या को दर्शाता है।'),
          FAQ('क्या मैं कवर पेज छोड़ सकता हूँ?', '"पहला पेज छोड़ें" टिक करें। नंबर फिर दूसरे पेज से शुरू होते हैं, अभी भी आपके चुने शुरुआती नंबर से गिने जाते हैं।'),
        ],
      },
    },
  },

  es: {
    ui: {
      rendering: 'Renderizando la vista previa localmente…',
      drawTab: 'Dibujar', typeTab: 'Escribir', uploadTab: 'Subir PNG',
      drawHint: 'Dibuja con el ratón o el dedo y luego colócalo en la página.', clearSig: 'Borrar dibujo', typeNameLabel: 'Escribe tu nombre', uploadSig: 'Subir PNG transparente',
      positionHint: 'Haz clic en la página o arrastra la firma para colocarla.', sigSizeLabel: 'Tamaño de la firma', applyAll: 'Todas las páginas', applyPage: 'Solo esta página',
      prevPage: 'Página anterior', nextPage: 'Página siguiente', needSignature: 'Crea primero una firma: dibuja, escribe o sube una.', signBtn: 'Guardar PDF firmado',
      modeText: 'Texto', modeImage: 'Imagen', wmTextLabel: 'Texto de la marca de agua', wmTextDefault: 'CONFIDENCIAL', uploadWm: 'Subir imagen del logotipo', imgSizeLabel: 'Tamaño de imagen',
      fontSizeLabel: 'Tamaño de fuente', opacityLabel: 'Opacidad', angleLabel: 'Ángulo', placementLabel: 'Ubicación',
      placeCenter: 'Centro', placeTile: 'Mosaico', needWmText: 'Escribe primero el texto de tu marca de agua.', needWmImage: 'Sube primero una imagen de marca de agua.', watermarkBtn: 'Añadir marca de agua',
      positionLabel: 'Posición', posTopLeft: 'Arriba a la izquierda', posTopCenter: 'Arriba al centro', posTopRight: 'Arriba a la derecha',
      posBottomLeft: 'Abajo a la izquierda', posBottomCenter: 'Abajo al centro', posBottomRight: 'Abajo a la derecha',
      formatLabel: 'Formato', fmtPlain: 'Número simple', fmtSlash: '1 / N', fmtPageOf: 'Página 1 de N',
      startLabel: 'Empezar en', marginLabel: 'Margen desde el borde', skipFirst: 'Saltar la primera página', ofWord: 'de', pageNumBtn: 'Añadir números de página',
    },
    tools: {
      signpdf: {
        name: 'Firmar PDF', desc: 'Dibuja, escribe o sube tu firma, arrástrala a la vista previa de la página justo donde va y exporta el PDF firmado.',
        guides: [
          'Firmar un documento suele significar imprimirlo, firmarlo a mano y escanearlo de vuelta: un bucle lento que degrada la calidad en cada ciclo. Esta herramienta elimina el bucle: dibuja tu firma con el ratón o el dedo, escribe tu nombre para obtener una firma cursiva renderizada localmente, o sube un PNG transparente de una firma que ya tengas. La vista previa en vivo de la página muestra exactamente dónde caerá la firma; haz clic en cualquier lugar o arrástrala para ajustar su posición, ajusta su tamaño y elige si aparece solo en la página actual o en todas.',
          'Al exportar, la firma se incrusta como imagen transparente en un PDF nuevo construido en la pestaña de tu navegador: nada se sube y tu archivo original queda intacto. Una nota honesta: esto coloca una imagen de firma visual, perfecta para formularios cotidianos, acuerdos de confidencialidad y aprobaciones internas. No es una firma digital criptográfica con certificados; si un destinatario exige legalmente ese nivel, usa el flujo de firma dedicado de tu proveedor.',
        ],
        faqs: [
          FAQ('¿Qué estilo de firma debo usar?', 'Dibujar es lo más personal; escribir es lo más limpio para una firma consistente; subir un PNG transparente reutiliza una firma en la que ya confías. Los tres se exportan igual.'),
          FAQ('¿Puedo firmar todas las páginas a la vez?', 'Sí: elige “Todas las páginas” y la firma aparecerá en la misma posición relativa y tamaño en cada página. Elige “Solo esta página” para un único punto de firma.'),
          FAQ('¿Es una firma digital legalmente vinculante?', 'Es una imagen de firma visual colocada en el PDF, no una firma electrónica criptográfica con certificados. Sirve para documentos cotidianos; los destinatarios regulados pueden exigir un servicio de firma certificado.'),
        ],
      },
      watermarkpdf: {
        name: 'Añadir marca de agua al PDF', desc: 'Sella tu texto o logotipo en cada página — centrado o en mosaico, girado a cualquier ángulo, con control total de opacidad y tamaño.',
        guides: [
          'Una marca de agua dice “manéjese con cuidado” antes de que nadie lea una palabra: BORRADOR en una propuesta, CONFIDENCIAL en un informe compartido, tu logotipo en un PDF de portafolio. Esta herramienta sella texto o un logotipo en cada página con control en vivo de opacidad, ángulo y tamaño. La ubicación central hace una declaración audaz; el mosaico repite la marca por la página para que no pueda recortarse: tú eliges, con una vista previa en vivo de la primera página mientras ajustas.',
          'La exportación ocurre por completo en tu navegador: el texto se compone en una fuente sans fuerte con rotación real sobre su centro, las imágenes se incrustan con la misma opacidad y ángulo, y el mosaico usa una cuadrícula de espaciado calculada desde el tamaño de la marca para que las páginas grandes queden cubiertas. Nada se sube y el contenido del documento nunca se altera: solo se dibuja la capa de marca de agua encima.',
        ],
        faqs: [
          FAQ('¿Marca de agua de texto o de imagen: cuál es mejor?', 'El texto es lo más rápido para palabras como BORRADOR o CONFIDENCIAL y escala con nitidez. Una imagen con logotipo es mejor para marca. Ambas admiten opacidad, ángulo y mosaico o centro.'),
          FAQ('¿Qué opacidad debo elegir?', 'Entre el 15 y el 30 % la marca se lee pero deja ver el documento. Usa valores mayores para sellos audaces que deben verse de un vistazo.'),
          FAQ('¿La marca cubrirá todo mi documento?', 'Sí: cada página recibe la misma marca de agua. El mosaico la repite por cada página; el centro pone una marca en el centro de cada página.'),
        ],
      },
      pagenumbers: {
        name: 'Añadir números de página al PDF', desc: 'Numera cada página con la posición, el formato (“Página 1 de N”), el número inicial, el tamaño de fuente y el margen que elijas.',
        guides: [
          'Los números de página parecen pequeños hasta que un documento se imprime, se comparte o se lee fuera de orden: entonces lo son todo. Esta herramienta sella un número en cada página en una de seis posiciones (arriba o abajo, izquierda, centro o derecha) en el formato elegido: un número simple, “1 / N” o el completo “Página 1 de N” localizado. Fija el número inicial (útil cuando un archivo es un capítulo de un documento mayor), ajusta el tamaño de fuente y el margen desde el borde, y opcionalmente salta la numeración de la portada.',
          'Una vista previa en vivo de la primera página muestra el número exactamente donde se imprimirá antes de exportar. Los números se dibujan localmente con pdf-lib en una fuente sans limpia, medidos y posicionados con geometría pura en puntos, así que quedan perfectamente colocados en tamaños de página mixtos, retrato y horizontal. Nada se sube y tu PDF original nunca se modifica.',
        ],
        faqs: [
          FAQ('¿Qué significan “1 / N” y “Página 1 de N”?', 'Ambos muestran progreso: la página actual y el total. “Página 1 de N” lo escribe completo y localizado a tu idioma; el simple muestra solo el número.'),
          FAQ('¿La numeración puede empezar en un número distinto de 1?', 'Sí: fija Empezar en cualquier número, por ejemplo al añadir números a un capítulo de un documento mayor. El total del formato sigue reflejando las páginas de tu archivo.'),
          FAQ('¿Puedo saltar la portada?', 'Sí, marca “Saltar la primera página”. La numeración empieza entonces en la segunda página, contando aún desde tu número inicial elegido.'),
        ],
      },
    },
  },

  de: {
    ui: {
      rendering: 'Vorschau wird lokal gerendert…',
      drawTab: 'Zeichnen', typeTab: 'Tippen', uploadTab: 'PNG hochladen',
      drawHint: 'Zeichne mit Maus oder Finger und platziere sie dann auf der Seite.', clearSig: 'Zeichnung löschen', typeNameLabel: 'Tippe deinen Namen', uploadSig: 'Transparentes PNG hochladen',
      positionHint: 'Klicke auf die Seite oder ziehe die Unterschrift zur Positionierung.', sigSizeLabel: 'Unterschriftsgröße', applyAll: 'Alle Seiten', applyPage: 'Nur diese Seite',
      prevPage: 'Vorherige Seite', nextPage: 'Nächste Seite', needSignature: 'Erstelle zuerst eine Unterschrift — zeichnen, tippen oder hochladen.', signBtn: 'Signierte PDF speichern',
      modeText: 'Text', modeImage: 'Bild', wmTextLabel: 'Wasserzeichen-Text', wmTextDefault: 'VERTRAULICH', uploadWm: 'Logo-Bild hochladen', imgSizeLabel: 'Bildgröße',
      fontSizeLabel: 'Schriftgröße', opacityLabel: 'Deckkraft', angleLabel: 'Winkel', placementLabel: 'Platzierung',
      placeCenter: 'Mitte', placeTile: 'Kachel', needWmText: 'Tippe zuerst deinen Wasserzeichen-Text.', needWmImage: 'Lade zuerst ein Wasserzeichen-Bild hoch.', watermarkBtn: 'Wasserzeichen hinzufügen',
      positionLabel: 'Position', posTopLeft: 'Oben links', posTopCenter: 'Oben Mitte', posTopRight: 'Oben rechts',
      posBottomLeft: 'Unten links', posBottomCenter: 'Unten Mitte', posBottomRight: 'Unten rechts',
      formatLabel: 'Format', fmtPlain: 'Einfache Zahl', fmtSlash: '1 / N', fmtPageOf: 'Seite 1 von N',
      startLabel: 'Beginnen bei', marginLabel: 'Randabstand', skipFirst: 'Erste Seite überspringen', ofWord: 'von', pageNumBtn: 'Seitenzahlen hinzufügen',
    },
    tools: {
      signpdf: {
        name: 'PDF signieren', desc: 'Zeichne, tippe oder lade deine Unterschrift hoch, ziehe sie in der Seiten-Vorschau genau an ihre Stelle und exportiere die signierte PDF.',
        guides: [
          'Ein Dokument zu signieren hieß meist: ausdrucken, mit dem Stift unterschreiben und zurückscannen — eine langsame Schleife, die bei jedem Durchlauf Qualität kostet. Dieses Werkzeug entfernt die Schleife: Zeichne deine Unterschrift mit Maus oder Finger, tippe deinen Namen für eine lokal gerenderte Kursive-Unterschrift oder lade ein transparentes PNG einer vorhandenen Unterschrift hoch. Die Live-Seiten-Vorschau zeigt genau, wo die Unterschrift landen wird; klicke irgendwohin oder ziehe die Unterschrift zur Feinpositionierung, stelle ihre Größe ein und wähle, ob sie nur auf der aktuellen Seite oder auf jeder Seite erscheint.',
          'Der Export bettet die Unterschrift als transparentes Bild in eine neue PDF ein, die in deinem Browser-Tab gebaut wird — nichts wird hochgeladen, und deine Originaldatei bleibt unberührt. Ein ehrlicher Hinweis: Dies platziert ein visuelles Unterschriftsbild, perfekt für Alltagsformulare, NDAs und interne Freigaben. Es ist keine kryptografische digitale Signatur mit Zertifikaten; verlangt ein Empfänger rechtlich diese Stufe, nutze den dedizierten Signier-Ablauf deines Anbieters.',
        ],
        faqs: [
          FAQ('Welchen Unterschriftsstil soll ich nutzen?', 'Zeichnen wirkt am persönlichsten; Tippen ist am saubersten für eine konsistente Unterschrift; ein transparentes PNG lädt eine Unterschrift hoch, der du schon vertraust. Alle drei exportieren identisch.'),
          FAQ('Kann ich alle Seiten auf einmal signieren?', 'Ja — wähle „Alle Seiten“, und die Unterschrift landet auf jeder Seite an derselben relativen Position und Größe. Wähle „Nur diese Seite“ für eine einzelne Signierstelle.'),
          FAQ('Ist dies eine rechtsverbindliche digitale Signatur?', 'Es ist ein visuelles Unterschriftsbild auf der PDF, keine kryptografische E-Signatur mit Zertifikaten. Es eignet sich für Alltagsdokumente; regulierte Empfänger können einen zertifizierten Signierdienst verlangen.'),
        ],
      },
      watermarkpdf: {
        name: 'Wasserzeichen zur PDF hinzufügen', desc: 'Stemple deinen Text oder dein Logo auf jede Seite — mittig oder gekachelt, in jedem Winkel gedreht, mit voller Kontrolle über Deckkraft und Größe.',
        guides: [
          'Ein Wasserzeichen sagt „vorsichtig behandeln“, bevor jemand ein Wort liest: ENTWURF auf einem Vorschlag, VERTRAULICH auf einem geteilten Bericht, dein Logo auf einer Portfolio-PDF. Dieses Werkzeug stempelt Text oder ein Logo-Bild auf jede Seite mit Live-Kontrolle über Deckkraft, Winkel und Größe. Mittige Platzierung macht eine mutige Aussage; Kachel-Platzierung wiederholt das Zeichen über die Seite, sodass es nicht weggeschnitten werden kann — deine Wahl, mit Live-Vorschau der ersten Seite beim Einstellen.',
          'Der Export passiert vollständig in deinem Browser: Text wird in einer kräftigen Sans-Schrift mit echter Drehung um seine Mitte gesetzt, Bilder werden mit derselben Deckkraft und demselben Winkel eingebettet, und die Kachelung nutzt ein aus der Zeichengröße berechnetes Abstands-Raster, sodass auch große Seiten bedeckt bleiben. Nichts wird hochgeladen, und der Dokumentinhalt wird nie verändert — nur die Wasserzeichen-Ebene wird darüber gezeichnet.',
        ],
        faqs: [
          FAQ('Text- oder Bild-Wasserzeichen — was ist besser?', 'Text ist am schnellsten für Wörter wie ENTWURF oder VERTRAULICH und skaliert scharf. Ein Logo-Bild-Wasserzeichen ist am besten für Branding. Beide unterstützen Deckkraft, Winkel und Kachel- oder Mittig-Platzierung.'),
          FAQ('Welche Deckkraft soll ich wählen?', 'Etwa 15–30 % hält das Zeichen lesbar, lässt aber das Dokument durchscheinen. Nutze höhere Werte für mutige Stempel, die auf einen Blick auffallen müssen.'),
          FAQ('Wird das Wasserzeichen mein ganzes Dokument bedecken?', 'Ja — jede Seite erhält dasselbe Wasserzeichen. Kachel-Platzierung wiederholt es auf jeder Seite; Mittig-Platzierung setzt ein Zeichen in die Mitte jeder Seite.'),
        ],
      },
      pagenumbers: {
        name: 'Seitenzahlen zur PDF hinzufügen', desc: 'Nummeriere jede Seite mit deiner Wahl aus Position, Format („Seite 1 von N“), Startnummer, Schriftgröße und Randabstand.',
        guides: [
          'Seitenzahlen wirken klein, bis ein Dokument gedruckt, geteilt oder außer Reihenfolge gelesen wird — dann sind sie alles. Dieses Werkzeug stempelt auf jede Seite eine Nummer an einer von sechs Positionen (oben oder unten, links, Mitte oder rechts) im gewählten Format: eine einfache Zahl, „1 / N“ oder das vollständige lokalisierte „Seite 1 von N“. Lege die Startnummer fest (nützlich, wenn eine Datei ein Kapitel eines größeren Dokuments ist), stelle Schriftgröße und Randabstand ein und überspringe optional die Nummerierung des Deckblatts.',
          'Eine Live-Vorschau der ersten Seite zeigt die Nummer genau dort, wo sie gedruckt wird, bevor du exportierst. Die Nummern werden lokal mit pdf-lib in einer sauberen Sans-Schrift gezeichnet, in Punkten durch reine Geometrie bemessen und positioniert, sodass sie auf gemischten Seitengrößen — Hoch- und Querformat — perfekt sitzen. Nichts wird hochgeladen, und deine Original-PDF wird nie verändert.',
        ],
        faqs: [
          FAQ('Was bedeuten „1 / N“ und „Seite 1 von N“?', 'Beide zeigen den Fortschritt: die aktuelle Seite und die Gesamtzahl. „Seite 1 von N“ schreibt es in vollen, lokalisierten Worten aus; die einfache Zahl zeigt nur die Nummer.'),
          FAQ('Kann die Nummerierung bei einer anderen Zahl als 1 beginnen?', 'Ja — stelle „Beginnen bei“ auf eine beliebige Zahl, etwa wenn du einem Kapitel eines größeren Dokuments Seitenzahlen gibst. Die Gesamtzahl im Format spiegelt weiterhin die Seiten deiner Datei.'),
          FAQ('Kann ich das Deckblatt überspringen?', 'Ja, hake „Erste Seite überspringen“ an. Die Nummerierung beginnt dann auf der zweiten Seite und zählt weiterhin ab deiner gewählten Startnummer.'),
        ],
      },
    },
  },

  fr: {
    ui: {
      rendering: 'Rendu local de l’aperçu…',
      drawTab: 'Dessiner', typeTab: 'Taper', uploadTab: 'Importer un PNG',
      drawHint: 'Dessinez à la souris ou au doigt, puis placez-la sur la page.', clearSig: 'Effacer le dessin', typeNameLabel: 'Tapez votre nom', uploadSig: 'Importer un PNG transparent',
      positionHint: 'Cliquez sur la page ou glissez la signature pour la placer.', sigSizeLabel: 'Taille de la signature', applyAll: 'Toutes les pages', applyPage: 'Cette page seulement',
      prevPage: 'Page précédente', nextPage: 'Page suivante', needSignature: 'Créez d’abord une signature — dessinez, tapez ou importez.', signBtn: 'Enregistrer le PDF signé',
      modeText: 'Texte', modeImage: 'Image', wmTextLabel: 'Texte du filigrane', wmTextDefault: 'CONFIDENTIEL', uploadWm: 'Importer le logo', imgSizeLabel: 'Taille de l’image',
      fontSizeLabel: 'Taille de police', opacityLabel: 'Opacité', angleLabel: 'Angle', placementLabel: 'Placement',
      placeCenter: 'Centre', placeTile: 'Mosaïque', needWmText: 'Tapez d’abord le texte de votre filigrane.', needWmImage: 'Importez d’abord une image de filigrane.', watermarkBtn: 'Ajouter le filigrane',
      positionLabel: 'Position', posTopLeft: 'Haut à gauche', posTopCenter: 'Haut au centre', posTopRight: 'Haut à droite',
      posBottomLeft: 'Bas à gauche', posBottomCenter: 'Bas au centre', posBottomRight: 'Bas à droite',
      formatLabel: 'Format', fmtPlain: 'Numéro simple', fmtSlash: '1 / N', fmtPageOf: 'Page 1 sur N',
      startLabel: 'Commencer à', marginLabel: 'Marge du bord', skipFirst: 'Ignorer la première page', ofWord: 'sur', pageNumBtn: 'Ajouter les numéros de page',
    },
    tools: {
      signpdf: {
        name: 'Signer un PDF', desc: 'Dessinez, tapez ou importez votre signature, glissez-la sur l’aperçu de la page exactement à sa place et exportez le PDF signé.',
        guides: [
          'Signer un document signifiait souvent l’imprimer, le signer au stylo et le scanner en retour — une boucle lente qui dégrade la qualité à chaque passage. Cet outil supprime la boucle : dessinez votre signature à la souris ou au doigt, tapez votre nom pour obtenir une signature cursive rendue localement, ou importez un PNG transparent d’une signature existante. L’aperçu en direct de la page montre précisément où la signature arrivera ; cliquez n’importe où ou glissez la signature pour affiner sa position, ajustez sa taille et choisissez si elle apparaît sur la page courante seulement ou sur chaque page.',
          'L’export intègre la signature comme image transparente dans un nouveau PDF construit dans l’onglet de votre navigateur — rien n’est envoyé, et votre fichier original reste intact. Une note honnête : ceci place une image de signature visuelle, parfaite pour les formulaires quotidiens, accords de confidentialité et validations internes. Ce n’est pas une signature numérique cryptographique avec certificats ; si un destinataire l’exige légalement, utilisez le flux de signature dédié de votre fournisseur.',
        ],
        faqs: [
          FAQ('Quel style de signature utiliser ?', 'Dessiner est le plus personnel ; taper est le plus net pour une signature cohérente ; importer un PNG transparent réutilise une signature éprouvée. Les trois s’exportent identiquement.'),
          FAQ('Puis-je signer toutes les pages à la fois ?', 'Oui — choisissez « Toutes les pages » et la signature arrive à la même position relative et taille sur chaque page. Choisissez « Cette page seulement » pour un seul emplacement.'),
          FAQ('S’agit-il d’une signature numérique juridiquement contraignante ?', 'C’est une image de signature visuelle placée sur le PDF, pas une signature électronique cryptographique avec certificats. Elle convient aux documents quotidiens ; les destinataires réglementés peuvent exiger un service certifié.'),
        ],
      },
      watermarkpdf: {
        name: 'Ajouter un filigrane au PDF', desc: 'Appliquez votre texte ou logo sur chaque page — centré ou en mosaïque, pivoté à n’importe quel angle, avec contrôle total d’opacité et de taille.',
        guides: [
          'Un filigrane dit « à manipuler avec soin » avant que quiconque ne lise un mot : BROUILLON sur une proposition, CONFIDENTIEL sur un rapport partagé, votre logo sur un PDF portfolio. Cet outil appose texte ou logo sur chaque page avec contrôle en direct de l’opacité, de l’angle et de la taille. Le placement centré fait une déclaration forte ; la mosaïque répète la marque sur la page pour qu’on ne puisse pas la recadrer — à vous de choisir, avec un aperçu en direct de la première page pendant les réglages.',
          'L’export se fait entièrement dans votre navigateur : le texte est composé en une police sans fort avec une vraie rotation autour de son centre, les images sont intégrées avec la même opacité et le même angle, et la mosaïque utilise une grille d’espacement calculée depuis la taille de la marque pour que les grandes pages restent couvertes. Rien n’est envoyé et le contenu du document n’est jamais modifié — seule la couche filigrane est dessinée par-dessus.',
        ],
        faqs: [
          FAQ('Filigrane texte ou image — lequel est meilleur ?', 'Le texte est le plus rapide pour des mots comme BROUILLON ou CONFIDENTIEL et reste net à toute taille. Un logo en image est idéal pour la marque. Les deux prennent en charge opacité, angle, mosaïque ou centre.'),
          FAQ('Quelle opacité choisir ?', 'Environ 15 à 30 % garde la marque lisible tout en laissant voir le document. Utilisez des valeurs plus élevées pour des tampons audacieux devant sauter aux yeux.'),
          FAQ('Le filigrane couvrira-t-il tout mon document ?', 'Oui — chaque page reçoit le même filigrane. La mosaïque le répète sur chaque page ; le centre place une marque au milieu de chaque page.'),
        ],
      },
      pagenumbers: {
        name: 'Ajouter des numéros de page au PDF', desc: 'Numérotez chaque page avec la position, le format (« Page 1 sur N »), le numéro de départ, la taille de police et la marge choisis.',
        guides: [
          'Les numéros de page semblent petits jusqu’à ce qu’un document soit imprimé, partagé ou lu dans le désordre — alors ils sont tout. Cet outil appose un numéro sur chaque page à l’une des six positions (haut ou bas, gauche, centre ou droite) au format choisi : un numéro simple, « 1 / N » ou le complet « Page 1 sur N » localisé. Définissez le numéro de départ (utile quand un fichier est un chapitre d’un document plus grand), réglez la taille de police et la marge du bord, et ignorez optionnellement la numérotation de la couverture.',
          'Un aperçu en direct de la première page montre le numéro exactement là où il s’imprimera avant l’export. Les numéros se dessinent localement avec pdf-lib en une police sans nette, dimensionnés et positionnés par géométrie pure en points, pour rester parfaitement placés sur des tailles mixtes — portrait et paysage. Rien n’est envoyé et votre PDF original n’est jamais modifié.',
        ],
        faqs: [
          FAQ('Que signifient « 1 / N » et « Page 1 sur N » ?', 'Les deux montrent la progression : la page courante et le total. « Page 1 sur N » l’écrit en toutes lettres, localisées ; le simple ne montre que le numéro.'),
          FAQ('La numérotation peut-elle commencer à un nombre autre que 1 ?', 'Oui — définissez Commencer à à n’importe quel nombre, par exemple pour un chapitre d’un document plus grand. Le total du format reflète toujours le nombre de pages de votre fichier.'),
          FAQ('Puis-je ignorer la couverture ?', 'Oui, cochez « Ignorer la première page ». La numérotation commence alors à la deuxième page, en comptant toujours depuis votre numéro de départ choisi.'),
        ],
      },
    },
  },

  pt: {
    ui: {
      rendering: 'A renderizar pré-visualização localmente…',
      drawTab: 'Desenhar', typeTab: 'Escrever', uploadTab: 'Carregar PNG',
      drawHint: 'Desenhe com o rato ou o dedo e depois coloque na página.', clearSig: 'Limpar desenho', typeNameLabel: 'Escreva o seu nome', uploadSig: 'Carregar PNG transparente',
      positionHint: 'Clique na página ou arraste a assinatura para a posicionar.', sigSizeLabel: 'Tamanho da assinatura', applyAll: 'Todas as páginas', applyPage: 'Apenas esta página',
      prevPage: 'Página anterior', nextPage: 'Página seguinte', needSignature: 'Crie primeiro uma assinatura — desenhe, escreva ou carregue.', signBtn: 'Guardar PDF assinado',
      modeText: 'Texto', modeImage: 'Imagem', wmTextLabel: 'Texto da marca de água', wmTextDefault: 'CONFIDENCIAL', uploadWm: 'Carregar imagem do logótipo', imgSizeLabel: 'Tamanho da imagem',
      fontSizeLabel: 'Tamanho da fonte', opacityLabel: 'Opacidade', angleLabel: 'Ângulo', placementLabel: 'Posição',
      placeCenter: 'Centro', placeTile: 'Ladrilho', needWmText: 'Escreva primeiro o texto da marca de água.', needWmImage: 'Carregue primeiro uma imagem de marca de água.', watermarkBtn: 'Adicionar marca de água',
      positionLabel: 'Posição', posTopLeft: 'Superior esquerdo', posTopCenter: 'Superior centro', posTopRight: 'Superior direito',
      posBottomLeft: 'Inferior esquerdo', posBottomCenter: 'Inferior centro', posBottomRight: 'Inferior direito',
      formatLabel: 'Formato', fmtPlain: 'Número simples', fmtSlash: '1 / N', fmtPageOf: 'Página 1 de N',
      startLabel: 'Começar em', marginLabel: 'Margem da borda', skipFirst: 'Saltar a primeira página', ofWord: 'de', pageNumBtn: 'Adicionar números de página',
    },
    tools: {
      signpdf: {
        name: 'Assinar PDF', desc: 'Desenhe, escreva ou carregue a sua assinatura, arraste-a na pré-visualização da página exatamente para o sítio dela e exporte o PDF assinado.',
        guides: [
          'Assinar um documento significava normalmente imprimi-lo, assiná-lo à mão e digitalizá-lo de volta — um ciclo lento que degrada a qualidade a cada passagem. Esta ferramenta remove o ciclo: desenhe a sua assinatura com o rato ou o dedo, escreva o seu nome para obter uma assinatura cursiva renderizada localmente, ou carregue um PNG transparente de uma assinatura que já tem. A pré-visualização ao vivo da página mostra exatamente onde a assinatura vai cair; clique em qualquer sítio ou arraste a assinatura para ajustar a posição, ajuste o tamanho e escolha se aparece apenas na página atual ou em todas as páginas.',
          'Ao exportar, a assinatura é incorporada como imagem transparente num novo PDF construído no separador do seu navegador — nada é enviado e o seu ficheiro original fica intacto. Uma nota honesta: isto coloca uma imagem de assinatura visual, perfeita para formulários quotidianos, acordos de confidencialidade e aprovações internas. Não é uma assinatura digital criptográfica com certificados; se um destinatário a exigir legalmente, use o fluxo de assinatura dedicado do seu fornecedor.',
        ],
        faqs: [
          FAQ('Que estilo de assinatura devo usar?', 'Desenhar é o mais pessoal; escrever é o mais limpo para uma assinatura consistente; carregar um PNG transparente reutiliza uma assinatura em que já confia. Os três exportam de forma idêntica.'),
          FAQ('Posso assinar todas as páginas de uma vez?', 'Sim — escolha “Todas as páginas” e a assinatura aparece na mesma posição relativa e tamanho em cada página. Escolha “Apenas esta página” para um único ponto de assinatura.'),
          FAQ('É uma assinatura digital juridicamente vinculativa?', 'É uma imagem de assinatura visual colocada no PDF, não uma assinatura eletrónica criptográfica com certificados. Serve para documentos quotidianos; destinatários regulados podem exigir um serviço de assinatura certificado.'),
        ],
      },
      watermarkpdf: {
        name: 'Adicionar marca de água ao PDF', desc: 'Carimbe o seu texto ou logótipo em todas as páginas — centrado ou em ladrilho, rodado a qualquer ângulo, com controlo total de opacidade e tamanho.',
        guides: [
          'Uma marca de água diz “manuseie com cuidado” antes de alguém ler uma palavra: RASCUNHO numa proposta, CONFIDENCIAL num relatório partilhado, o seu logótipo num PDF de portfólio. Esta ferramenta aplica texto ou logótipo em cada página com controlo ao vivo de opacidade, ângulo e tamanho. A posição centrada faz uma declaração forte; o ladrilho repete a marca pela página para não poder ser cortada — a sua escolha, com pré-visualização ao vivo da primeira página enquanto ajusta.',
          'A exportação acontece inteiramente no seu navegador: o texto é composto numa fonte sem serifa forte com rotação verdadeira sobre o seu centro, as imagens são incorporadas com a mesma opacidade e ângulo, e o ladrilho usa uma grelha de espaçamento calculada a partir do tamanho da marca para que páginas grandes fiquem cobertas. Nada é enviado e o conteúdo do documento nunca é alterado — apenas a camada de marca de água é desenhada por cima.',
        ],
        faqs: [
          FAQ('Marca de água de texto ou de imagem — qual é melhor?', 'O texto é o mais rápido para palavras como RASCUNHO ou CONFIDENCIAL e escala com nitidez. Um logótipo em imagem é melhor para marca. Ambos suportam opacidade, ângulo e ladrilho ou centro.'),
          FAQ('Que opacidade devo escolher?', 'Cerca de 15–30% mantém a marca legível mas deixa ver o documento. Use valores maiores para carimbos fortes que devem saltar à vista.'),
          FAQ('A marca de água cobrirá todo o meu documento?', 'Sim — cada página recebe a mesma marca de água. O ladrilho repete-a em cada página; o centro coloca uma marca no meio de cada página.'),
        ],
      },
      pagenumbers: {
        name: 'Adicionar números de página ao PDF', desc: 'Numere cada página com a posição, formato (“Página 1 de N”), número inicial, tamanho de fonte e margem da borda à sua escolha.',
        guides: [
          'Os números de página parecem pequenos até um documento ser impresso, partilhado ou lido fora de ordem — aí são tudo. Esta ferramenta carimba um número em cada página numa de seis posições (superior ou inferior, esquerdo, centro ou direito) no formato escolhido: um número simples, “1 / N” ou o completo “Página 1 de N” localizado. Defina o número inicial (útil quando um ficheiro é um capítulo de um documento maior), ajuste o tamanho da fonte e a margem da borda e, opcionalmente, salte a numeração da capa.',
          'Uma pré-visualização ao vivo da primeira página mostra o número exatamente onde será impresso antes de exportar. Os números são desenhados localmente com o pdf-lib numa fonte sem serifa limpa, dimensionados e posicionados por geometria pura em pontos, para ficarem perfeitamente colocados em tamanhos mistos — retrato e paisagem. Nada é enviado e o seu PDF original nunca é modificado.',
        ],
        faqs: [
          FAQ('O que significam “1 / N” e “Página 1 de N”?', 'Ambos mostram o progresso: a página atual e o total. “Página 1 de N” escreve-o por extenso, localizado; o simples mostra apenas o número.'),
          FAQ('A numeração pode começar num número diferente de 1?', 'Sim — defina Começar em para qualquer número, por exemplo ao numerar um capítulo de um documento maior. O total no formato ainda reflete as páginas do seu ficheiro.'),
          FAQ('Posso saltar a capa?', 'Sim, marque “Saltar a primeira página”. A numeração começa então na segunda página, contando ainda a partir do número inicial escolhido.'),
        ],
      },
    },
  },
};

export function getPlus3(locale: Locale): Plus3Locale { return PLUS3[locale]; }
export interface ToolMeta3 { name: string; desc: string; guides: string[]; faqs: Faq[] }
export function getToolMeta3(locale: Locale, id: ToolId): ToolMeta3 | null {
  if (!isPlus3(id)) return null;
  return PLUS3[locale].tools[id];
}
export function getCoreMeta3(locale: Locale, id: ToolId): ToolMeta3 {
  const c: LocaleContent = getContent(locale);
  const nav = (c.toolsNav as Record<string, { name: string; desc: string }>)[id];
  return { name: nav.name, desc: nav.desc, guides: c.toolGuides[id as keyof typeof c.toolGuides], faqs: c.toolFaqs[id as keyof typeof c.toolFaqs] };
}
