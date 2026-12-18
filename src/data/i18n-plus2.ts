import { getContent, type Faq, type LocaleContent } from './i18n';
import type { Locale, ToolId } from './tools-registry';

export type Plus2ToolId = 'organizepages' | 'rotatepages' | 'croppages';
export const PLUS2_IDS: Plus2ToolId[] = ['organizepages', 'rotatepages', 'croppages'];
export const isPlus2 = (id: ToolId): id is Plus2ToolId => (PLUS2_IDS as string[]).includes(id);

export interface Plus2Dict {
  rendering: string;
  duplicate: string; deletePage: string; moveLeft: string; moveRight: string;
  organizeBtn: string; rotateBtn: string; cropBtn: string; needOnePage: string;
  rotateAll: string; rotateCW: string; rotateCCW: string; rotation: string;
  cropAllPages: string; cropThisPage: string;
  marginTop: string; marginRight: string; marginBottom: string; marginLeft: string;
  resetCrop: string; dragHint: string; prevPage: string; nextPage: string;
}

export interface Plus2ToolMeta { name: string; desc: string; guides: string[]; faqs: Faq[] }

interface Plus2Locale { ui: Plus2Dict; tools: Record<Plus2ToolId, Plus2ToolMeta> }

const FAQ = (q: string, a: string): Faq => ({ q, a });

export const PLUS2: Record<Locale, Plus2Locale> = {
  en: {
    ui: {
      rendering: 'Rendering page previews locally…', duplicate: 'Duplicate', deletePage: 'Delete', moveLeft: 'Move left', moveRight: 'Move right',
      organizeBtn: 'Save organized PDF', rotateBtn: 'Save rotated PDF', cropBtn: 'Save cropped PDF', needOnePage: 'Keep at least one page in the document.',
      rotateAll: 'Rotate all pages to', rotateCW: 'Rotate +90°', rotateCCW: 'Rotate −90°', rotation: 'Rotation',
      cropAllPages: 'Apply to all pages', cropThisPage: 'Only this page',
      marginTop: 'Top', marginRight: 'Right', marginBottom: 'Bottom', marginLeft: 'Left',
      resetCrop: 'Reset crop', dragHint: 'Drag the edges of the box, or use the sliders. Numbers are % of page size.', prevPage: 'Previous page', nextPage: 'Next page',
    },
    tools: {
      organizepages: {
        name: 'Organize & Delete PDF Pages', desc: 'See every page as a live thumbnail, then drag pages into order, duplicate the keepers and delete the rest.',
        guides: [
          'Long PDFs rarely arrive in the order you need: scans shuffled by the scanner, an annex at the front, blank pages sprinkled through. This organizer renders a live thumbnail of every page locally, so you can see exactly what you are moving. Drag cards into their new order (arrow buttons work on touch screens), duplicate a page that must appear twice, and delete the blanks and mistakes — the page numbers in mono always show where each thumbnail came from in your original file.',
          'Saving builds a brand-new PDF in your browser tab with the pages copied in your arranged order, duplicates included, at full original quality. Nothing is uploaded, re-rendered or watermarked, and your source file is never touched. It is the calm way to turn a messy scan bundle into a clean, correctly ordered document before it goes to anyone else.',
        ],
        faqs: [
          FAQ('Can I reorder pages by dragging?', 'Yes — drag any thumbnail card to its new position. On touch devices, the left and right arrow buttons on each card do the same job reliably.'),
          FAQ('What does duplicate do?', 'It inserts an exact copy of that page right after the original in the new document. Deleting removes a page from the output only; your original file stays unchanged.'),
          FAQ('Can I delete every page?', 'No — We Love PDF keeps at least one page so the output is always a valid PDF. Delete as many as you like down to a single page.'),
        ],
      },
      rotatepages: {
        name: 'Rotate PDF Pages', desc: 'Fix sideways scans page by page, or rotate the whole document to 90°, 180° or 270° — with a truthful live preview.',
        guides: [
          'Scanners and phones love to deliver sideways pages: a landscape table in a portrait document, one rotated scan among many upright ones. This tool renders live previews of every page and lets you rotate a single page with the +90° and −90° buttons or a 0/90/180/270 selector, or set every page at once with the rotate-all controls. The preview re-renders at the chosen angle, so what you see is exactly what the saved PDF will show.',
          'Exporting sets each page\u2019s rotation in the new PDF without touching the page content, so text stays crisp and selectable at any size. If a page was already rotated in your original file, your turn is added on top and normalized, never lost. Everything runs locally in your tab: the file is read, previews are drawn and the rotated PDF is built on your device, then downloaded instantly.',
        ],
        faqs: [
          FAQ('Does rotating reduce quality?', 'No. Rotation only changes how the page is presented; the content, text layer and images are untouched and stay at full quality.'),
          FAQ('Can I rotate just one page?', 'Yes. Use the per-page +90° / −90° buttons or the angle selector on that page\u2019s card. The all-pages controls only change pages when you press them.'),
          FAQ('What if a page was already rotated?', 'Your chosen rotation is added to the page\u2019s existing rotation and normalized to 0/90/180/270, so the final orientation matches the preview.'),
        ],
      },
      croppages: {
        name: 'Crop PDF Pages', desc: 'Trim margins and stray borders with a draggable crop box and live preview — apply to one page or the whole document.',
        guides: [
          'Scanned pages often carry grey scanner borders, stray marks and wasted white space that make documents look unprofessional and bloat printouts. This cropper shows a large live preview of the selected page with a draggable crop box: pull any edge inward to trim, or set exact per-side margins with the sliders (percentages of the page, clamped so a valid area always remains). Preview other pages with the previous/next controls, then apply the crop to just this page or to every page at once.',
          'Saving sets a precise crop rectangle on each affected page with pdf-lib, so viewers and printers show exactly the trimmed area at full original resolution — text and images are never re-rendered or degraded. Margins that differ from page to page are fine: apply per page where needed, or one consistent crop across a uniformly scanned bundle. Everything happens locally in your browser tab; your original file is never modified.',
        ],
        faqs: [
          FAQ('Can I crop different pages by different amounts?', 'Yes. Adjust the box on a page, choose “Only this page”, save — or adjust again on another page first. “Apply to all pages” uses one rectangle everywhere.'),
          FAQ('Does cropping delete content from the file?', 'Cropping sets the visible page area to your rectangle. The export uses it as the page size, which is what printers and viewers display; keep your original if you need the trimmed parts later.'),
          FAQ('Why are margins limited to 40% per side?', 'So the crop box always leaves a usable area and can never accidentally produce an empty or invalid page. 40% on every side is already a very aggressive trim.'),
        ],
      },
    },
  },

  hi: {
    ui: {
      rendering: 'स्थानीय रूप से पेज प्रीव्यू रेंडर हो रहे हैं…', duplicate: 'डुप्लिकेट', deletePage: 'हटाएँ', moveLeft: 'बाएँ ले जाएँ', moveRight: 'दाएँ ले जाएँ',
      organizeBtn: 'क्रमबद्ध PDF सहेजें', rotateBtn: 'घुमाई गई PDF सहेजें', cropBtn: 'क्रॉप की गई PDF सहेजें', needOnePage: 'दस्तावेज़ में कम से कम एक पेज रखें।',
      rotateAll: 'सभी पेज घुमाएँ', rotateCW: 'घुमाएँ +90°', rotateCCW: 'घुमाएँ −90°', rotation: 'घुमाव',
      cropAllPages: 'सभी पेजों पर लागू करें', cropThisPage: 'केवल यह पेज',
      marginTop: 'ऊपर', marginRight: 'दाएँ', marginBottom: 'नीचे', marginLeft: 'बाएँ',
      resetCrop: 'क्रॉप रीसेट करें', dragHint: 'बॉक्स के किनारे खींचें, या स्लाइडर उपयोग करें। संख्याएँ पेज आकार के % हैं।', prevPage: 'पिछला पेज', nextPage: 'अगला पेज',
    },
    tools: {
      organizepages: {
        name: 'PDF पेज व्यवस्थित करें व हटाएँ', desc: 'हर पेज को लाइव थंबनेल में देखें, फिर पेजों को क्रम में खींचें, ज़रूरी पेजों की कॉपी बनाएँ और बाक़ी हटाएँ।',
        guides: [
          'लंबी PDF शायद ही कभी उसी क्रम में आती हैं जिसकी आपको ज़रूरत है: स्कैनर से उलटे-पुलटे स्कैन, सामने लगा अनुबंध, बीच-बीच में रिक्त पेज। यह आयोजक हर पेज का लाइव थंबनेल स्थानीय रूप से रेंडर करता है, ताकि आप ठीक देख सकें कि क्या हिला रहे हैं। कार्डों को नए क्रम में खींचें (टच स्क्रीन पर तीर बटन काम करते हैं), जिस पेज को दो बार चाहिए उसकी डुप्लिकेट बनाएँ, और रिक्त व ग़लतियाँ हटाएँ — मोनो में पेज नंबर हमेशा बताते हैं कि थंबनेल आपकी मूल फ़ाइल में कहाँ से आया।',
          'सहेजने पर आपके ब्राउज़र टैब में नई PDF बनती है, पेज आपके क्रम में कॉपी होते हैं, डुप्लिकेट सहित, पूरी मूल गुणवत्ता पर। कुछ भी अपलोड, दोबारा रेंडर या वॉटरमार्क नहीं होता, और आपकी स्रोत फ़ाइल कभी नहीं बदलती। यह किसी और को भेजने से पहले गड़बड़ स्कैन बंडल को साफ़, सही क्रम के दस्तावेज़ में बदलने का शांत तरीक़ा है।',
        ],
        faqs: [
          FAQ('क्या मैं पेज खींचकर क्रम बदल सकता हूँ?', 'हाँ — कोई भी थंबनेल कार्ड उसकी नई स्थिति में खींचें। टच डिवाइसों पर हर कार्ड के बाएँ/दाएँ तीर बटन वही काम भरोसेमंद ढंग से करते हैं।'),
          FAQ('डुप्लिकेट क्या करता है?', 'यह नए दस्तावेज़ में मूल के ठीक बाद उस पेज की हूबहू कॉपी डालता है। हटाने से पेज केवल आउटपुट से निकलता है; आपकी मूल फ़ाइल अपरिवर्तित रहती है।'),
          FAQ('क्या मैं हर पेज हटा सकता हूँ?', 'नहीं — We Love PDF कम से कम एक पेज रखता है ताकि आउटपुट हमेशा वैध PDF रहे। एक पेज तक जितने चाहें हटा सकते हैं।'),
        ],
      },
      rotatepages: {
        name: 'PDF पेज घुमाएँ', desc: 'तिरछे स्कैन पेज-दर-पेज ठीक करें, या पूरा दस्तावेज़ 90°, 180° या 270° घुमाएँ — सच्चे लाइव प्रीव्यू के साथ।',
        guides: [
          'स्कैनर और फ़ोन अक्सर तिरछे पेज देते हैं: पोर्ट्रेट दस्तावेज़ में लैंडस्केप तालिका, कई सीधे पेजों के बीच एक घुमा स्कैन। यह टूल हर पेज का लाइव प्रीव्यू रेंडर करता है और +90° व −90° बटनों या 0/90/180/270 चयन से एक पेज घुमाने देता है, या सभी-घुमाएँ नियंत्रणों से हर पेज एक साथ तय करता है। प्रीव्यू चुने गए कोण पर दोबारा रेंडर होता है, इसलिए जो दिखता है वही सहेजी PDF में आएगा।',
          'निर्यात नए PDF में हर पेज का घुमाव तय करता है, पेज सामग्री को छुए बिना, ताकि टेक्स्ट किसी भी आकार पर स्पष्ट और चुनने योग्य रहे। यदि पेज मूल फ़ाइल में पहले से घुमा था, तो आपका मोड़ ऊपर जुड़ता है और सामान्यीकृत होता है, कभी खोता नहीं। सब आपके टैब में स्थानीय चलता है: फ़ाइल पढ़ी जाती है, प्रीव्यू बनते हैं और घुमाई PDF आपके डिवाइस पर बनकर तुरंत डाउनलोड होती है।',
        ],
        faqs: [
          FAQ('क्या घुमाने से गुणवत्ता घटती है?', 'नहीं। घुमाव केवल पेज की प्रस्तुति बदलता है; सामग्री, टेक्स्ट परत और इमेज अछूते रहते हैं और पूरी गुणवत्ता पर रहते हैं।'),
          FAQ('क्या मैं केवल एक पेज घुमा सकता हूँ?', 'हाँ। उस पेज के कार्ड पर +90° / −90° बटन या कोण चयनक उपयोग करें। सभी-पेज नियंत्रण दबाने पर ही पेज बदलते हैं।'),
          FAQ('यदि पेज पहले से घुमा हो तो?', 'आपका चुना घुमाव पेज के मौजूदा घुमाव में जुड़कर 0/90/180/270 में सामान्यीकृत होता है, इसलिए अंतिम दिशा प्रीव्यू से मेल खाती है।'),
        ],
      },
      croppages: {
        name: 'PDF पेज क्रॉप करें', desc: 'खींचने योग्य क्रॉप बॉक्स और लाइव प्रीव्यू से मार्जिन व अवांछित बॉर्डर काटें — एक पेज या पूरे दस्तावेज़ पर लागू करें।',
        guides: [
          'स्कैन पेजों में अक्सर ग्रे स्कैनर बॉर्डर, भटके निशान और बेकार सफ़ेद जगह रहती है जो दस्तावेज़ों को अव्यावसायिक बनाती है और प्रिंटआउट भारी करती है। यह क्रॉपर चुने पेज का बड़ा लाइव प्रीव्यू खींचने योग्य क्रॉप बॉक्स के साथ दिखाता है: काटने के लिए कोई भी किनारा अंदर खींचें, या स्लाइडरों से ठीक प्रति-पक्ष मार्जिन तय करें (पेज के प्रतिशत, इस प्रकार क्लैंपित कि वैध क्षेत्र हमेशा बचे)। पिछले/अगले नियंत्रणों से दूसरे पेज देखें, फिर क्रॉप केवल इस पेज या एक साथ हर पेज पर लागू करें।',
          'सहेजने पर pdf-lib से प्रभावित हर पेज पर सटीक क्रॉप आयत तय होता है, ताकि व्यूअर और प्रिंटर ठीक कटा क्षेत्र पूरी मूल रेज़ोल्यूशन पर दिखाएँ — टेक्स्ट और इमेज कभी दोबारा रेंडर या ख़राब नहीं होते। पेज-दर-पेज अलग मार्जिन ठीक हैं: जहाँ ज़रूरत हो प्रति-पेज लागू करें, या एक समान स्कैन बंडल पर एक ही क्रॉप। सब आपके ब्राउज़र टैब में स्थानीय होता है; आपकी मूल फ़ाइल कभी नहीं बदलती।',
        ],
        faqs: [
          FAQ('क्या मैं अलग पेजों को अलग मात्रा में क्रॉप कर सकता हूँ?', 'हाँ। पेज पर बॉक्स समायोजित करें, "केवल यह पेज" चुनें, सहेजें — या पहले दूसरे पेज पर फिर समायोजित करें। "सभी पेजों पर लागू" हर जगह एक ही आयत उपयोग करता है।'),
          FAQ('क्या क्रॉप सामग्री फ़ाइल से हटाता है?', 'क्रॉप दृश्यमान पेज क्षेत्र को आपकी आयत पर तय करता है। निर्यात इसे पेज आकार के रूप में उपयोग करता है, जो प्रिंटर और व्यूअर दिखाते हैं; कटा हिस्सा बाद में चाहिए तो मूल फ़ाइल रखें।'),
          FAQ('मार्जिन प्रति पक्ष 40% तक सीमित क्यों हैं?', 'ताकि क्रॉप बॉक्स हमेशा उपयोगी क्षेत्र छोड़े और ग़लती से खाली या अमान्य पेज कभी न बनाए। हर पक्ष पर 40% पहले से ही बहुत आक्रामक कटाई है।'),
        ],
      },
    },
  },

  es: {
    ui: {
      rendering: 'Renderizando vistas previas localmente…', duplicate: 'Duplicar', deletePage: 'Eliminar', moveLeft: 'Mover a la izquierda', moveRight: 'Mover a la derecha',
      organizeBtn: 'Guardar PDF organizado', rotateBtn: 'Guardar PDF girado', cropBtn: 'Guardar PDF recortado', needOnePage: 'Mantén al menos una página en el documento.',
      rotateAll: 'Girar todas las páginas a', rotateCW: 'Girar +90°', rotateCCW: 'Girar −90°', rotation: 'Rotación',
      cropAllPages: 'Aplicar a todas las páginas', cropThisPage: 'Solo esta página',
      marginTop: 'Superior', marginRight: 'Derecho', marginBottom: 'Inferior', marginLeft: 'Izquierdo',
      resetCrop: 'Restablecer recorte', dragHint: 'Arrastra los bordes del cuadro o usa los deslizadores. Los números son % del tamaño de página.', prevPage: 'Página anterior', nextPage: 'Página siguiente',
    },
    tools: {
      organizepages: {
        name: 'Organizar y eliminar páginas PDF', desc: 'Ve cada página como una miniatura en vivo y luego arrastra las páginas al orden correcto, duplica las que debes conservar y elimina el resto.',
        guides: [
          'Los PDF largos rara vez llegan en el orden que necesitas: escaneos desordenados por el escáner, un anexo al principio, páginas en blanco salpicadas por todas partes. Este organizador renderiza una miniatura en vivo de cada página localmente, para que veas exactamente qué estás moviendo. Arrastra las tarjetas a su nuevo orden (los botones de flecha funcionan en pantallas táctiles), duplica una página que debe aparecer dos veces y elimina los espacios en blanco y los errores: los números de página en mono siempre muestran de dónde vino cada miniatura en tu archivo original.',
          'Al guardar se crea un PDF nuevo en la pestaña de tu navegador con las páginas copiadas en tu orden arreglado, duplicados incluidos, con la calidad original completa. Nada se sube, se vuelve a renderizar ni lleva marca de agua, y tu archivo fuente nunca se toca. Es la forma tranquila de convertir un paquete de escaneos desordenado en un documento limpio y correctamente ordenado antes de enviarlo a nadie.',
        ],
        faqs: [
          FAQ('¿Puedo reordenar páginas arrastrando?', 'Sí: arrastra cualquier tarjeta de miniatura a su nueva posición. En dispositivos táctiles, los botones de flecha izquierda y derecha de cada tarjeta hacen el mismo trabajo de forma fiable.'),
          FAQ('¿Qué hace duplicar?', 'Inserta una copia exacta de esa página justo después del original en el documento nuevo. Eliminar quita una página solo de la salida; tu archivo original queda intacto.'),
          FAQ('¿Puedo eliminar todas las páginas?', 'No: We Love PDF mantiene al menos una página para que la salida sea siempre un PDF válido. Puedes eliminar tantas como quieras hasta dejar una sola.'),
        ],
      },
      rotatepages: {
        name: 'Girar páginas PDF', desc: 'Corrige escaneos de lado página a página, o gira todo el documento a 90°, 180° o 270°, con una vista previa en vivo fiel.',
        guides: [
          'Los escáneres y los teléfonos adoran entregar páginas de lado: una tabla horizontal en un documento vertical, un escaneo girado entre muchos derechos. Esta herramienta renderiza vistas previas en vivo de cada página y te permite girar una sola página con los botones +90° y −90° o un selector 0/90/180/270, o fijar todas las páginas a la vez con los controles de girar todo. La vista previa se vuelve a renderizar en el ángulo elegido, así que lo que ves es exactamente lo que mostrará el PDF guardado.',
          'Al exportar se establece la rotación de cada página en el PDF nuevo sin tocar el contenido, para que el texto se mantenga nítido y seleccionable a cualquier tamaño. Si una página ya estaba girada en tu archivo original, tu giro se suma encima y se normaliza, nunca se pierde. Todo funciona localmente en tu pestaña: el archivo se lee, se dibujan las vistas previas y el PDF girado se construye en tu dispositivo y se descarga al instante.',
        ],
        faqs: [
          FAQ('¿Girar reduce la calidad?', 'No. Girar solo cambia cómo se presenta la página; el contenido, la capa de texto y las imágenes quedan intactos y con calidad completa.'),
          FAQ('¿Puedo girar solo una página?', 'Sí. Usa los botones +90° / −90° por página o el selector de ángulo en la tarjeta de esa página. Los controles para todas las páginas solo cambian las páginas cuando los pulsas.'),
          FAQ('¿Qué pasa si una página ya estaba girada?', 'Tu rotación elegida se suma a la rotación existente de la página y se normaliza a 0/90/180/270, así que la orientación final coincide con la vista previa.'),
        ],
      },
      croppages: {
        name: 'Recortar páginas PDF', desc: 'Recorta márgenes y bordes sobrantes con un cuadro de recorte arrastrable y vista previa en vivo, en una página o en todo el documento.',
        guides: [
          'Las páginas escaneadas suelen llevar bordes grises del escáner, marcas sueltas y espacio blanco inútil que hacen que los documentos parezcan poco profesionales e inflan las impresiones. Este recortador muestra una vista previa grande en vivo de la página elegida con un cuadro de recorte arrastrable: tira de cualquier borde hacia dentro para recortar, o fija márgenes exactos por lado con los deslizadores (porcentajes de la página, limitados para que siempre quede un área válida). Revisa otras páginas con los controles anterior/siguiente y luego aplica el recorte solo a esta página o a todas a la vez.',
          'Al guardar se establece un rectángulo de recorte preciso en cada página afectada con pdf-lib, para que visores e impresoras muestren exactamente el área recortada a resolución original completa: el texto y las imágenes nunca se vuelven a renderizar ni se degradan. Los márgenes distintos por página están bien: aplica por página donde haga falta, o un recorte consistente en un paquete escaneado uniformemente. Todo ocurre localmente en la pestaña de tu navegador; tu archivo original nunca se modifica.',
        ],
        faqs: [
          FAQ('¿Puedo recortar páginas distintas en cantidades distintas?', 'Sí. Ajusta el cuadro en una página, elige “Solo esta página” y guarda; o ajusta otra página antes. “Aplicar a todas las páginas” usa un rectángulo en todas partes.'),
          FAQ('¿Recortar elimina contenido del archivo?', 'Recortar fija el área visible de la página en tu rectángulo. La exportación lo usa como tamaño de página, que es lo que muestran impresoras y visores; guarda tu original si necesitarás las partes recortadas después.'),
          FAQ('¿Por qué los márgenes se limitan al 40 % por lado?', 'Para que el cuadro de recorte siempre deje un área utilizable y nunca produzca una página vacía o inválida por accidente. Un 40 % en cada lado ya es un recorte muy agresivo.'),
        ],
      },
    },
  },

  de: {
    ui: {
      rendering: 'Seiten-Vorschauen werden lokal gerendert…', duplicate: 'Duplizieren', deletePage: 'Löschen', moveLeft: 'Nach links', moveRight: 'Nach rechts',
      organizeBtn: 'Sortierte PDF speichern', rotateBtn: 'Gedrehte PDF speichern', cropBtn: 'Zugeschnittene PDF speichern', needOnePage: 'Behalte mindestens eine Seite im Dokument.',
      rotateAll: 'Alle Seiten drehen auf', rotateCW: '+90° drehen', rotateCCW: '−90° drehen', rotation: 'Drehung',
      cropAllPages: 'Für alle Seiten anwenden', cropThisPage: 'Nur diese Seite',
      marginTop: 'Oben', marginRight: 'Rechts', marginBottom: 'Unten', marginLeft: 'Links',
      resetCrop: 'Zuschnitt zurücksetzen', dragHint: 'Ziehe die Ränder der Box oder nutze die Regler. Zahlen sind % der Seitengröße.', prevPage: 'Vorherige Seite', nextPage: 'Nächste Seite',
    },
    tools: {
      organizepages: {
        name: 'PDF-Seiten organisieren & löschen', desc: 'Sieh jede Seite als Live-Miniatur und ziehe Seiten dann in die richtige Reihenfolge, dupliziere die wichtigen und lösche den Rest.',
        guides: [
          'Lange PDFs kommen selten in der Reihenfolge an, die du brauchst: vom Scanner durcheinandergebrachte Scans, ein Anhang vorn, leere Seiten überall. Dieser Organizer rendert lokal eine Live-Miniatur jeder Seite, sodass du genau siehst, was du bewegst. Ziehe Karten in ihre neue Reihenfolge (Pfeilschaltflächen funktionieren auf Touch-Geräten), dupliziere eine Seite, die zweimal erscheinen muss, und lösche Leerseiten und Fehler — die Seitenzahlen in Mono zeigen immer, woher jede Miniatur in deiner Originaldatei stammt.',
          'Beim Speichern entsteht in deinem Browser-Tab eine brandneue PDF mit den Seiten in deiner angeordneten Reihenfolge, Duplikate eingeschlossen, in voller Originalqualität. Nichts wird hochgeladen, neu gerendert oder mit Wasserzeichen versehen, und deine Quelldatei wird nie berührt. Es ist der ruhige Weg, ein unordentliches Scan-Bündel in ein sauberes, korrekt sortiertes Dokument zu verwandeln, bevor es zu jemandem geht.',
        ],
        faqs: [
          FAQ('Kann ich Seiten per Ziehen umsortieren?', 'Ja — ziehe jede Miniaturkarte an ihre neue Position. Auf Touch-Geräten erledigen die Links-/Rechts-Pfeile jeder Karte dieselbe Arbeit zuverlässig.'),
          FAQ('Was macht Duplizieren?', 'Es fügt direkt nach dem Original eine exakte Kopie dieser Seite in das neue Dokument ein. Löschen entfernt eine Seite nur aus der Ausgabe; deine Originaldatei bleibt unverändert.'),
          FAQ('Kann ich jede Seite löschen?', 'Nein — We Love PDF behält mindestens eine Seite, damit die Ausgabe immer eine gültige PDF bleibt. Lösche beliebig viele bis hinunter zu einer einzigen Seite.'),
        ],
      },
      rotatepages: {
        name: 'PDF-Seiten drehen', desc: 'Korrigiere querliegende Scans Seite für Seite oder drehe das ganze Dokument auf 90°, 180° oder 270° — mit wahrheitsgemäßer Live-Vorschau.',
        guides: [
          'Scanner und Handys liefern liebend gern querliegende Seiten: eine Querformat-Tabelle in einem Hochformat-Dokument, ein gedrehter Scan unter vielen aufrechten. Dieses Werkzeug rendert Live-Vorschauen jeder Seite und lässt dich eine einzelne Seite mit den +90°- und −90°-Schaltflächen oder einer 0/90/180/270-Auswahl drehen, oder alle Seiten auf einmal mit den Alle-drehen-Steuerelementen festlegen. Die Vorschau wird im gewählten Winkel neu gerendert, sodass du genau siehst, was die gespeicherte PDF zeigen wird.',
          'Der Export setzt die Drehung jeder Seite in der neuen PDF, ohne den Seiteninhalt zu berühren, sodass Text in jeder Größe scharf und auswählbar bleibt. War eine Seite in deiner Originaldatei schon gedreht, wird deine Drehung darauf addiert und normalisiert, nie verloren. Alles läuft lokal in deinem Tab: Die Datei wird gelesen, Vorschauen gezeichnet und die gedrehte PDF auf deinem Gerät gebaut und sofort heruntergeladen.',
        ],
        faqs: [
          FAQ('Verringert Drehen die Qualität?', 'Nein. Drehen ändert nur, wie die Seite präsentiert wird; Inhalt, Textebene und Bilder bleiben unberührt und in voller Qualität.'),
          FAQ('Kann ich nur eine Seite drehen?', 'Ja. Nutze die seitenweisen +90°-/−90°-Schaltflächen oder die Winkelauswahl auf der Karte dieser Seite. Die Alle-Seiten-Steuerelemente ändern Seiten nur, wenn du sie drückst.'),
          FAQ('Was, wenn eine Seite schon gedreht war?', 'Deine gewählte Drehung wird zur vorhandenen Drehung der Seite addiert und auf 0/90/180/270 normalisiert, sodass die endgültige Ausrichtung der Vorschau entspricht.'),
        ],
      },
      croppages: {
        name: 'PDF-Seiten zuschneiden', desc: 'Schneide Ränder und überflüssige Ränder mit einer ziehbaren Zuschneidebox und Live-Vorschau zurück — für eine Seite oder das ganze Dokument.',
        guides: [
          'Gescannte Seiten tragen oft graue Scanner-Ränder, Streifenspuren und nutzlosen Weißraum, die Dokumente unprofessionell wirken lassen und Ausdrucke aufblähen. Dieser Zuschnitt zeigt eine große Live-Vorschau der gewählten Seite mit einer ziehbaren Zuschneidebox: Ziehe eine beliebige Kante nach innen zum Zuschneiden oder stelle exakte Ränder pro Seite mit den Reglern ein (Prozente der Seite, begrenzt, sodass immer ein gültiger Bereich bleibt). Sieh andere Seiten mit den Vorher/Nächste-Steuerelementen an und wende den Zuschnitt dann nur auf diese Seite oder auf alle auf einmal an.',
          'Beim Speichern wird mit pdf-lib ein präzises Zuschneiderechteck auf jeder betroffenen Seite gesetzt, sodass Anzeige- und Druckprogramme genau den zugeschnittenen Bereich in voller Originalauflösung zeigen — Text und Bilder werden nie neu gerendert oder verschlechtert. Unterschiedliche Ränder pro Seite sind in Ordnung: Wende seitenweise an, wo nötig, oder einen einheitlichen Zuschnitt über ein gleichmäßig gescanntes Bündel. Alles passiert lokal in deinem Browser-Tab; deine Originaldatei wird nie verändert.',
        ],
        faqs: [
          FAQ('Kann ich verschiedene Seiten unterschiedlich zuschneiden?', 'Ja. Stelle die Box auf einer Seite ein, wähle „Nur diese Seite“ und speichere — oder stelle zuerst eine andere Seite ein. „Für alle Seiten anwenden“ verwendet überall dasselbe Rechteck.'),
          FAQ('Entfernt Zuschneiden Inhalt aus der Datei?', 'Zuschneiden setzt den sichtbaren Seitenbereich auf dein Rechteck. Der Export verwendet es als Seitengröße, was Drucker und Anzeigeprogramme zeigen; behalte dein Original, falls du die abgeschnittenen Teile später brauchst.'),
          FAQ('Warum sind Ränder pro Seite auf 40 % begrenzt?', 'Damit die Zuschneidebox immer einen nutzbaren Bereich lässt und nie versehentlich eine leere oder ungültige Seite erzeugt. 40 % auf jeder Seite ist schon ein sehr aggressiver Schnitt.'),
        ],
      },
    },
  },

  fr: {
    ui: {
      rendering: 'Rendu local des aperçus de pages…', duplicate: 'Dupliquer', deletePage: 'Supprimer', moveLeft: 'Déplacer à gauche', moveRight: 'Déplacer à droite',
      organizeBtn: 'Enregistrer le PDF organisé', rotateBtn: 'Enregistrer le PDF pivoté', cropBtn: 'Enregistrer le PDF recadré', needOnePage: 'Gardez au moins une page dans le document.',
      rotateAll: 'Pivoter toutes les pages à', rotateCW: 'Pivoter +90°', rotateCCW: 'Pivoter −90°', rotation: 'Rotation',
      cropAllPages: 'Appliquer à toutes les pages', cropThisPage: 'Seulement cette page',
      marginTop: 'Haut', marginRight: 'Droite', marginBottom: 'Bas', marginLeft: 'Gauche',
      resetCrop: 'Réinitialiser le recadrage', dragHint: 'Glissez les bords du cadre ou utilisez les curseurs. Les nombres sont des % de la page.', prevPage: 'Page précédente', nextPage: 'Page suivante',
    },
    tools: {
      organizepages: {
        name: 'Organiser et supprimer des pages PDF', desc: 'Voyez chaque page en vignette en direct, puis glissez les pages dans le bon ordre, dupliquez celles à conserver et supprimez le reste.',
        guides: [
          'Les longs PDF arrivent rarement dans l’ordre dont vous avez besoin : scans mélangés par le scanner, une annexe au début, des pages blanches çà et là. Cet organisateur rend localement une vignette en direct de chaque page, pour que vous voyiez exactement ce que vous déplacez. Glissez les cartes dans leur nouvel ordre (les flèches fonctionnent sur les écrans tactiles), dupliquez une page qui doit apparaître deux fois et supprimez les blancs et les erreurs — les numéros de page en mono montrent toujours d’où vient chaque vignette dans votre fichier original.',
          'L’enregistrement construit un tout nouveau PDF dans l’onglet de votre navigateur avec les pages copiées dans votre ordre arrangé, doublons inclus, en pleine qualité d’origine. Rien n’est envoyé, re-rendu ni filigrané, et votre fichier source n’est jamais touché. C’est la façon calme de transformer un lot de scans désordonné en un document propre et correctement ordonné avant de l’envoyer à qui que ce soit.',
        ],
        faqs: [
          FAQ('Puis-je réordonner les pages par glisser-déposer ?', 'Oui — glissez n’importe quelle carte vignette à sa nouvelle position. Sur les appareils tactiles, les flèches gauche et droite de chaque carte font le même travail de façon fiable.'),
          FAQ('Que fait Dupliquer ?', 'Il insère une copie exacte de cette page juste après l’original dans le nouveau document. Supprimer retire une page de la sortie seulement ; votre fichier original reste inchangé.'),
          FAQ('Puis-je supprimer toutes les pages ?', 'Non — We Love PDF garde au moins une page pour que la sortie soit toujours un PDF valide. Supprimez-en autant que vous voulez jusqu’à une seule page.'),
        ],
      },
      rotatepages: {
        name: 'Pivoter des pages PDF', desc: 'Corrigez les scans de travers page par page, ou pivotez tout le document à 90°, 180° ou 270° — avec un aperçu en direct fidèle.',
        guides: [
          'Les scanners et les téléphones adorent livrer des pages de travers : un tableau paysage dans un document portrait, un scan pivoté parmi beaucoup de droits. Cet outil rend des aperçus en direct de chaque page et vous permet de pivoter une seule page avec les boutons +90° et −90° ou un sélecteur 0/90/180/270, ou de fixer toutes les pages à la fois avec les contrôles pivoter tout. L’aperçu se re-rend à l’angle choisi, donc ce que vous voyez est exactement ce que le PDF enregistré affichera.',
          'L’export définit la rotation de chaque page dans le nouveau PDF sans toucher au contenu, pour que le texte reste net et sélectionnable à toute taille. Si une page était déjà pivotée dans votre fichier original, votre tour s’y ajoute et se normalise, jamais perdu. Tout tourne localement dans votre onglet : le fichier est lu, les aperçus dessinés et le PDF pivoté construit sur votre appareil puis téléchargé instantanément.',
        ],
        faqs: [
          FAQ('Pivoter réduit-il la qualité ?', 'Non. Pivoter change seulement la présentation de la page ; le contenu, le texte et les images restent intacts et en pleine qualité.'),
          FAQ('Puis-je pivoter une seule page ?', 'Oui. Utilisez les boutons +90° / −90° par page ou le sélecteur d’angle sur la carte de cette page. Les contrôles toutes-pages ne changent les pages que lorsque vous les pressez.'),
          FAQ('Et si une page était déjà pivotée ?', 'Votre rotation choisie s’ajoute à la rotation existante de la page et se normalise à 0/90/180/270, de sorte que l’orientation finale correspond à l’aperçu.'),
        ],
      },
      croppages: {
        name: 'Recadrer des pages PDF', desc: 'Rognez marges et bordures parasites avec un cadre de recadrage glissable et un aperçu en direct — sur une page ou tout le document.',
        guides: [
          'Les pages scannées portent souvent des bordures grises du scanner, des traces parasites et de l’espace blanc inutile qui rendent les documents peu professionnels et gonflent les impressions. Ce recadreur affiche un grand aperçu en direct de la page choisie avec un cadre de recadrage glissable : tirez n’importe quel bord vers l’intérieur pour rogner, ou définissez des marges exactes par côté avec les curseurs (pourcentages de la page, limités pour qu’une zone valide reste toujours). Parcourez les autres pages avec les contrôles précédent/suivant, puis appliquez le recadrage à cette seule page ou à toutes à la fois.',
          'L’enregistrement définit un rectangle de recadrage précis sur chaque page concernée avec pdf-lib, pour que visionneuses et imprimantes affichent exactement la zone rognée en pleine résolution d’origine — texte et images ne sont jamais re-rendus ni dégradés. Des marges différentes par page sont acceptables : appliquez par page où nécessaire, ou un recadrage cohérent sur un lot scanné uniformément. Tout se passe localement dans l’onglet de votre navigateur ; votre fichier original n’est jamais modifié.',
        ],
        faqs: [
          FAQ('Puis-je recadrer différemment selon les pages ?', 'Oui. Ajustez le cadre sur une page, choisissez « Seulement cette page » et enregistrez — ou ajustez d’abord une autre page. « Appliquer à toutes les pages » utilise un seul rectangle partout.'),
          FAQ('Recadrer supprime-t-il du contenu du fichier ?', 'Recadrer définit la zone visible de la page à votre rectangle. L’export l’utilise comme taille de page, ce que montrent imprimantes et visionneuses ; gardez votre original si vous aurez besoin des parties rognées plus tard.'),
          FAQ('Pourquoi les marges sont-elles limitées à 40 % par côté ?', 'Pour que le cadre laisse toujours une zone utilisable et ne produise jamais accidentellement une page vide ou invalide. 40 % de chaque côté est déjà un rognage très agressif.'),
        ],
      },
    },
  },

  pt: {
    ui: {
      rendering: 'A renderizar pré-visualizações localmente…', duplicate: 'Duplicar', deletePage: 'Eliminar', moveLeft: 'Mover para a esquerda', moveRight: 'Mover para a direita',
      organizeBtn: 'Guardar PDF organizado', rotateBtn: 'Guardar PDF rodado', cropBtn: 'Guardar PDF cortado', needOnePage: 'Mantenha pelo menos uma página no documento.',
      rotateAll: 'Rodar todas as páginas para', rotateCW: 'Rodar +90°', rotateCCW: 'Rodar −90°', rotation: 'Rotação',
      cropAllPages: 'Aplicar a todas as páginas', cropThisPage: 'Apenas esta página',
      marginTop: 'Superior', marginRight: 'Direita', marginBottom: 'Inferior', marginLeft: 'Esquerda',
      resetCrop: 'Repor corte', dragHint: 'Arraste as bordas da caixa ou use os cursores. Os números são % do tamanho da página.', prevPage: 'Página anterior', nextPage: 'Página seguinte',
    },
    tools: {
      organizepages: {
        name: 'Organizar e eliminar páginas PDF', desc: 'Veja cada página como miniatura ao vivo e depois arraste as páginas para a ordem certa, duplique as que deve manter e elimine o resto.',
        guides: [
          'Os PDFs longos chegam raramente na ordem de que precisa: digitalizações baralhadas pelo scanner, um anexo no início, páginas em branco por todo o lado. Este organizador renderiza localmente uma miniatura ao vivo de cada página, para ver exatamente o que está a mover. Arraste os cartões para a nova ordem (as setas funcionam em ecrãs táteis), duplique uma página que deve aparecer duas vezes e elimine os espaços em branco e os erros — os números de página em mono mostram sempre de onde veio cada miniatura no seu ficheiro original.',
          'Ao guardar, constrói-se um PDF totalmente novo no separador do seu navegador com as páginas copiadas na ordem organizada, duplicados incluídos, na qualidade original completa. Nada é enviado, re-renderizado nem marcado com marca de água, e o seu ficheiro de origem nunca é tocado. É a forma calma de transformar um molho de digitalizações desordenado num documento limpo e corretamente ordenado antes de o enviar a quem quer que seja.',
        ],
        faqs: [
          FAQ('Posso reordenar páginas arrastando?', 'Sim — arraste qualquer cartão de miniatura para a nova posição. Em dispositivos táteis, as setas esquerda e direita de cada cartão fazem o mesmo trabalho de forma fiável.'),
          FAQ('O que faz Duplicar?', 'Insere uma cópia exata dessa página logo após o original no novo documento. Eliminar remove uma página apenas da saída; o seu ficheiro original fica intacto.'),
          FAQ('Posso eliminar todas as páginas?', 'Não — o We Love PDF mantém pelo menos uma página para que a saída seja sempre um PDF válido. Elimine quantas quiser até ficar uma só página.'),
        ],
      },
      rotatepages: {
        name: 'Rodar páginas PDF', desc: 'Corrija digitalizações de lado página a página, ou rode todo o documento para 90°, 180° ou 270° — com pré-visualização ao vivo fiel.',
        guides: [
          'Os scanners e telemóveis adoram entregar páginas de lado: uma tabela horizontal num documento vertical, uma digitalização rodada entre muitas direitas. Esta ferramenta renderiza pré-visualizações ao vivo de cada página e permite rodar uma única página com os botões +90° e −90° ou um seletor 0/90/180/270, ou definir todas as páginas de uma vez com os controlos rodar tudo. A pré-visualização re-renderiza no ângulo escolhido, pelo que o que vê é exatamente o que o PDF guardado mostrará.',
          'Ao exportar, define-se a rotação de cada página no novo PDF sem tocar no conteúdo, para que o texto se mantenha nítido e selecionável a qualquer tamanho. Se uma página já estava rodada no ficheiro original, a sua volta soma-se por cima e é normalizada, nunca perdida. Tudo corre localmente no seu separador: o ficheiro é lido, as pré-visualizações desenhadas e o PDF rodado construído no seu dispositivo e transferido instantaneamente.',
        ],
        faqs: [
          FAQ('Rodar reduz a qualidade?', 'Não. Rodar apenas muda a apresentação da página; o conteúdo, o texto e as imagens ficam intactos e com qualidade completa.'),
          FAQ('Posso rodar apenas uma página?', 'Sim. Use os botões +90° / −90° por página ou o seletor de ângulo no cartão dessa página. Os controlos para todas as páginas só mudam as páginas quando os prime.'),
          FAQ('E se uma página já estava rodada?', 'A rotação escolhida soma-se à rotação existente da página e é normalizada para 0/90/180/270, pelo que a orientação final corresponde à pré-visualização.'),
        ],
      },
      croppages: {
        name: 'Cortar páginas PDF', desc: 'Apare margens e bordas indesejadas com uma caixa de corte arrastável e pré-visualização ao vivo — numa página ou em todo o documento.',
        guides: [
          'As páginas digitalizadas trazem muitas vezes bordas cinzentas do scanner, marcas perdidas e espaço branco inútil que tornam os documentos pouco profissionais e incham as impressões. Este cortador mostra uma grande pré-visualização ao vivo da página escolhida com uma caixa de corte arrastável: puxe qualquer borda para dentro para cortar, ou defina margens exatas por lado com os cursores (percentagens da página, limitadas para que reste sempre uma área válida). Veja outras páginas com os controlos anterior/seguinte e depois aplique o corte apenas a esta página ou a todas de uma vez.',
          'Ao guardar, define-se um retângulo de corte preciso em cada página afetada com o pdf-lib, para que visualizadores e impressoras mostrem exatamente a área cortada em resolução original completa — texto e imagens nunca são re-renderizados nem degradados. Margens diferentes por página são aceitáveis: aplique por página onde for necessário, ou um corte consistente num lote digitalizado uniformemente. Tudo acontece localmente no separador do seu navegador; o seu ficheiro original nunca é modificado.',
        ],
        faqs: [
          FAQ('Posso cortar páginas diferentes em quantidades diferentes?', 'Sim. Ajuste a caixa numa página, escolha “Apenas esta página” e guarde — ou ajuste outra página primeiro. “Aplicar a todas as páginas” usa um retângulo em todo o lado.'),
          FAQ('Cortar remove conteúdo do ficheiro?', 'Cortar define a área visível da página para o seu retângulo. A exportação usa-o como tamanho de página, que é o que impressoras e visualizadores mostram; guarde o original se precisar das partes cortadas mais tarde.'),
          FAQ('Por que as margens são limitadas a 40% por lado?', 'Para que a caixa de corte deixe sempre uma área utilizável e nunca produza acidentalmente uma página vazia ou inválida. 40% de cada lado já é um corte muito agressivo.'),
        ],
      },
    },
  },
};

export function getPlus2(locale: Locale): Plus2Locale {
  return PLUS2[locale];
}

export interface ToolMeta2 { name: string; desc: string; guides: string[]; faqs: Faq[] }

export function getToolMeta2(locale: Locale, id: ToolId): ToolMeta2 | null {
  if (!isPlus2(id)) return null;
  return PLUS2[locale].tools[id];
}

export function getCoreMeta(locale: Locale, id: ToolId): ToolMeta2 {
  const c: LocaleContent = getContent(locale);
  const nav = (c.toolsNav as Record<string, { name: string; desc: string }>)[id];
  return { name: nav.name, desc: nav.desc, guides: c.toolGuides[id as keyof typeof c.toolGuides], faqs: c.toolFaqs[id as keyof typeof c.toolFaqs] };
}
