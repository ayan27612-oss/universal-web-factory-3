import { getContent, type Faq, type LocaleContent } from './i18n';
import type { Locale, ToolId } from './tools-registry';

export type Plus4ToolId = 'pdfmetadata' | 'grayscalepdf' | 'pdfinspector';
export const PLUS4_IDS: Plus4ToolId[] = ['pdfmetadata', 'grayscalepdf', 'pdfinspector'];
export const isPlus4 = (id: ToolId): id is Plus4ToolId => (PLUS4_IDS as string[]).includes(id);

export interface Plus4Dict {
  rendering: string;
  fieldTitle: string; fieldAuthor: string; fieldSubject: string; fieldCreator: string; fieldKeywords: string; fieldProducer: string;
  createdLabel: string; modifiedLabel: string; saveMetaBtn: string; wipeAll: string; notSet: string;
  grayMode: string; bwMode: string; contrastLabel: string; grayBtn: string;
  fileSizeLabel: string; pageCountLabel: string; pdfVersionLabel: string; pageSizesLabel: string; firstPageLabel: string; metadataLabel: string;
}

export interface Plus4ToolMeta { name: string; desc: string; guides: string[]; faqs: Faq[] }
interface Plus4Locale { ui: Plus4Dict; tools: Record<Plus4ToolId, Plus4ToolMeta> }
const FAQ = (q: string, a: string): Faq => ({ q, a });

export const PLUS4: Record<Locale, Plus4Locale> = {
  en: {
    ui: {
      rendering: 'Working locally…',
      fieldTitle: 'Title', fieldAuthor: 'Author', fieldSubject: 'Subject', fieldCreator: 'Creator', fieldKeywords: 'Keywords', fieldProducer: 'Producer',
      createdLabel: 'Created', modifiedLabel: 'Modified', saveMetaBtn: 'Save metadata', wipeAll: 'Wipe all fields', notSet: 'Not set',
      grayMode: 'Grayscale', bwMode: 'Black & white', contrastLabel: 'Contrast', grayBtn: 'Convert to grayscale',
      fileSizeLabel: 'File size', pageCountLabel: 'Pages', pdfVersionLabel: 'PDF version', pageSizesLabel: 'Page sizes', firstPageLabel: 'First page', metadataLabel: 'Metadata',
    },
    tools: {
      pdfmetadata: {
        name: 'Edit & Strip PDF Metadata', desc: 'Inspect and edit or wipe the Title, Author, Subject, Creator and Keywords stored inside your PDF — before you share it.',
        guides: [
          'Every PDF quietly carries a data sheet: the title and author someone set, the software that created it, keywords from an office template, and timestamps. Much of it is harmless, but sharing a document can leak far more than intended — a colleague\u2019s name, an internal project codename in the keywords, or the exact tool a confidential file was produced with. This editor loads those fields locally with pdf-lib and shows them in plain inputs, so you can correct a title, credit the right author, or wipe every field clean before the file leaves your hands.',
          'Saving writes your edited values into a brand-new copy of the file; the Wipe-all button empties Title, Author, Subject, Creator and Keywords in one move for maximum privacy. Creation and modification dates are shown read-only so you know what the file claims about itself. Everything happens in your browser tab: the original PDF on your disk is never modified, and the export is instant.',
        ],
        faqs: [
          FAQ('What metadata does a PDF store?', 'Commonly Title, Author, Subject, Creator (the app that made it), Producer, Keywords and creation/modification dates — all readable by anyone you send the file to.'),
          FAQ('Does wiping metadata remove it completely?', 'Empty fields are exported as blank, so the visible values are gone. Creation dates may still be recorded by some tools on save; the fields listed here are the ones you control.'),
          FAQ('Will editing metadata change my document pages?', 'No. Only the info dictionary changes; pages, text and images are copied untouched.'),
        ],
      },
      grayscalepdf: {
        name: 'Grayscale / Black & White PDF Converter', desc: 'Convert a color PDF to grayscale or true black & white for ink-saving prints — with a contrast slider and live before/after preview.',
        guides: [
          'Color printing is expensive, and most documents never needed color in the first place: reports, contracts and lecture slides print perfectly in shades of gray. This converter renders each page locally, converts it to true grayscale (or hard black & white for maximum ink savings), and rebuilds a new PDF. The side-by-side preview shows the first page before and after, and the contrast slider lets you rescue faint scans or soften harsh tones before anything is printed.',
          'Because pages are re-rendered at print-friendly resolution and embedded fresh, the output is typically smaller as well as cheaper to print — the before/after sizes are shown honestly after conversion. Text stays selectable in the preview sense of crispness… actually, one honest trade-off: re-rendered pages are images, so converted text is no longer selectable or searchable. Keep your original for editing; use the grayscale copy for printing and sharing.',
        ],
        faqs: [
          FAQ('Grayscale or black & white — which should I choose?', 'Grayscale keeps photos and shading with far less ink. True black & white uses the least ink and reads crisply, but loses subtle tones; contrast helps faint originals survive.'),
          FAQ('Will the text stay selectable?', 'No — conversion re-renders pages as images for faithful tones. Keep the original file when you need searchable text; print from the converted copy.'),
          FAQ('Does converting shrink the file?', 'Usually yes, because grayscale JPEG pages compress well and redundant color data is dropped. The exact savings are shown after conversion.'),
        ],
      },
      pdfinspector: {
        name: 'PDF Inspector & Page Counter', desc: 'Instant local analysis: file size, page count, PDF version, metadata and every page size — no upload, no waiting.',
        guides: [
          'Before you email, print or archive a PDF, it helps to know what you are actually holding: how many pages, whether they are A4 or Letter (or a surprise mix), which PDF version the file claims, and what metadata it carries around. This inspector reads the file entirely on your device and presents the answers in a clean results card — file size, page count, version from the file header, metadata fields, and each distinct page size grouped with how many pages use it.',
          'Mixed page sizes are the classic gotcha this catches: a scanned annex at Letter inside an A4 document will jam some printers and look wrong in others. Seeing every size upfront lets you fix problems with the organizer or cropper before they reach anyone else. Analysis is instant and private — the file never leaves your tab, and there is nothing to wait for.',
        ],
        faqs: [
          FAQ('Where does the page count come from?', 'The tool reads the document structure locally (pdf-lib) and counts its pages directly — the same count your viewer shows, with no rounding or estimation.'),
          FAQ('How are page sizes detected?', 'Each page\u2019s dimensions in points are mapped to known paper sizes (A4, Letter, Legal…) when they match, otherwise shown in millimeters.'),
          FAQ('What if my PDF is encrypted or damaged?', 'The inspector reports that it could not be read, instead of guessing. An unencrypted copy will analyze normally.'),
        ],
      },
    },
  },

  hi: {
    ui: {
      rendering: 'स्थानीय रूप से काम हो रहा है…',
      fieldTitle: 'शीर्षक', fieldAuthor: 'लेखक', fieldSubject: 'विषय', fieldCreator: 'निर्माता', fieldKeywords: 'कीवर्ड', fieldProducer: 'प्रोड्यूसर',
      createdLabel: 'बनाया गया', modifiedLabel: 'बदला गया', saveMetaBtn: 'मेटाडेटा सहेजें', wipeAll: 'सभी फ़ील्ड साफ़ करें', notSet: 'सेट नहीं है',
      grayMode: 'ग्रेस्केल', bwMode: 'ब्लैक एंड व्हाइट', contrastLabel: 'कंट्रास्ट', grayBtn: 'ग्रेस्केल में बदलें',
      fileSizeLabel: 'फ़ाइल आकार', pageCountLabel: 'पेज', pdfVersionLabel: 'PDF संस्करण', pageSizesLabel: 'पेज आकार', firstPageLabel: 'पहला पेज', metadataLabel: 'मेटाडेटा',
    },
    tools: {
      pdfmetadata: {
        name: 'PDF मेटाडेटा संपादित करें व हटाएँ', desc: 'अपनी PDF के अंदर सहेजे Title, Author, Subject, Creator और Keywords देखें, संपादित करें या मिटाएँ — साझा करने से पहले।',
        guides: [
          'हर PDF चुपचाप एक डेटा शीट रखती है: किसी द्वारा तय शीर्षक व लेखक, उसे बनाने वाला सॉफ़्टवेयर, ऑफ़िस टेम्पलेट के कीवर्ड, और समय-मुहरें। अधिकांश हानिरहित है, परंतु दस्तावेज़ साझा करने से इरादे से ज़्यादा लीक हो सकता है — सहकर्मी का नाम, कीवर्ड में आंतरिक परियोजना कोडनेम, या गोपनीय फ़ाइल किस टूल से बनी। यह एडिटर उन फ़ील्डों को pdf-lib से स्थानीय लोड करता है और सादे इनपुट में दिखाता है, ताकि आप शीर्षक ठीक कर सकें, सही लेखक श्रेय दे सकें, या फ़ाइल आपके हाथ से निकलने से पहले हर फ़ील्ड साफ़ मिटा सकें।',
          'सहेजने पर आपके संपादित मान फ़ाइल की बिल्कुल नई कॉपी में लिखे जाते हैं; सभी मिटाएँ बटन अधिकतम निजता के लिए Title, Author, Subject, Creator और Keywords एक बार में खाली करता है। निर्माण व बदलाव तिथियाँ केवल-पढ़ने योग्य दिखाई जाती हैं ताकि आप जानें फ़ाइल अपने बारे में क्या दावा करती है। सब आपके ब्राउज़र टैब में होता है: डिस्क पर मूल PDF कभी नहीं बदलती, और निर्यात तुरंत होता है।',
        ],
        faqs: [
          FAQ('PDF कौन सा मेटाडेटा सहेजती है?', 'आमतौर पर Title, Author, Subject, Creator (बनाने वाला ऐप), Producer, Keywords और निर्माण/बदलाव तिथियाँ — जिसे भी फ़ाइल भेजें वह सब पढ़ सकता है।'),
          FAQ('क्या मेटाडेटा मिटाने से वह पूरी तरह हटता है?', 'खाली फ़ील्ड रिक्त निर्यात होते हैं, इसलिए दृश्यमान मान समाप्त हो जाते हैं। कुछ टूल सहेजने पर निर्माण तिथियाँ फिर दर्ज कर सकते हैं; यहाँ सूचीबद्ध फ़ील्ड आपके नियंत्रण में हैं।'),
          FAQ('क्या मेटाडेटा संपादन दस्तावेज़ पेज बदलता है?', 'नहीं। केवल जानकारी शब्दकोश बदलता है; पेज, टेक्स्ट और इमेज अछूते कॉपी होते हैं।'),
        ],
      },
      grayscalepdf: {
        name: 'ग्रेस्केल / ब्लैक एंड व्हाइट PDF कनवर्टर', desc: 'स्याही-बचत प्रिंट के लिए रंगीन PDF को ग्रेस्केल या असली ब्लैक एंड व्हाइट में बदलें — कंट्रास्ट स्लाइडर और लाइव पहले/बाद प्रीव्यू के साथ।',
        guides: [
          'रंगीन प्रिंटिंग महँगी है, और अधिकांश दस्तावेज़ों को पहली जगह रंग की ज़रूरत ही नहीं थी: रिपोर्ट, अनुबंध और लेक्चर स्लाइड ग्रे रंगों में बिल्कुल छपते हैं। यह कनवर्टर हर पेज को स्थानीय रेंडर करता है, असली ग्रेस्केल (या अधिकतम स्याही बचत के लिए कठोर ब्लैक एंड व्हाइट) में बदलता है, और नई PDF दोबारा बनाता है। साथ-साथ प्रीव्यू पहला पेज पहले व बाद दिखाता है, और कंट्रास्ट स्लाइडर कुछ भी छापने से पहले धुँधले स्कैन बचाने या कठोर टोन नरम करने देता है।',
          'क्योंकि पेज प्रिंट-अनुकूल रेज़ोल्यूशन पर दोबारा रेंडर होकर नई एम्बेड होते हैं, आउटपुट आमतौर पर छोटा भी होता है और छापने में सस्ता भी — पहले/बाद आकार रूपांतरण के बाद ईमानदारी से दिखाए जाते हैं। एक ईमानदार समझौता: दोबारा रेंडर पेज इमेज हैं, इसलिए बदला टेक्स्ट अब चुनने योग्य या खोज योग्य नहीं रहता। संपादन के लिए मूल रखें; प्रिंट व साझा करने के लिए ग्रेस्केल कॉपी उपयोग करें।',
        ],
        faqs: [
          FAQ('ग्रेस्केल या ब्लैक एंड व्हाइट — कौन सा चुनूँ?', 'ग्रेस्केल कम स्याही में फ़ोटो व छाया बनाए रखता है। असली ब्लैक एंड व्हाइट सबसे कम स्याही उपयोग करता है और स्पष्ट पढ़ा जाता है, परंतु सूक्ष्म टोन खोता है; कंट्रास्ट धुँधले मूलों को बचाता है।'),
          FAQ('क्या टेक्स्ट चुनने योग्य रहेगा?', 'नहीं — रूपांतरण निष्ठावान टोन के लिए पेजों को इमेज के रूप में दोबारा रेंडर करता है। खोज योग्य टेक्स्ट चाहिए तो मूल फ़ाइल रखें; बदली कॉपी से छापें।'),
          FAQ('क्या बदलने से फ़ाइल सिकुड़ती है?', 'आमतौर पर हाँ, क्योंकि ग्रेस्केल JPEG पेज अच्छे से कंप्रेस होते हैं और अतिरिक्त रंग डेटा हटता है। ठीक बचत रूपांतरण के बाद दिखाई जाती है।'),
        ],
      },
      pdfinspector: {
        name: 'PDF निरीक्षक व पेज काउंटर', desc: 'तुरंत स्थानीय विश्लेषण: फ़ाइल आकार, पेज संख्या, PDF संस्करण, मेटाडेटा और हर पेज आकार — कोई अपलोड नहीं, कोई इंतज़ार नहीं।',
        guides: [
          'PDF ईमेल, प्रिंट या आर्काइव करने से पहले जानना उपयोगी है कि आप असल में क्या पकड़े हैं: कितने पेज, वे A4 हैं या Letter (या आश्चर्यजनक मिश्रण), फ़ाइल कौन सा PDF संस्करण दावा करती है, और वह कौन सा मेटाडेटा साथ रखती है। यह निरीक्षक फ़ाइल पूरी तरह आपके डिवाइस पर पढ़ता है और साफ़ परिणाम कार्ड में उत्तर प्रस्तुत करता है — फ़ाइल आकार, पेज संख्या, फ़ाइल हेडर से संस्करण, मेटाडेटा फ़ील्ड, और प्रत्येक भिन्न पेज आकार कितने पेजों में समूहित है।',
          'मिश्रित पेज आकार क्लासिक समस्या है जिसे यह पकड़ता है: A4 दस्तावेज़ के अंदर Letter पर स्कैन अनुबंध कुछ प्रिंटर अटकाएगा और दूसरों में ग़लत दिखेगा। हर आकार पहले से देखने से आप समस्याएँ किसी और तक पहुँचने से पहले आयोजक या क्रॉपर से ठीक कर सकते हैं। विश्लेषण तुरंत और निजी है — फ़ाइल आपके टैब से कभी नहीं जाती, और इंतज़ार को कुछ नहीं है।',
        ],
        faqs: [
          FAQ('पेज संख्या कहाँ से आती है?', 'टूल दस्तावेज़ संरचना को स्थानीय रूप से (pdf-lib) पढ़ता है और पेज सीधे गिनता है — वही संख्या जो आपका व्यूअर दिखाता है, बिना अनुमान के।'),
          FAQ('पेज आकार कैसे पहचाने जाते हैं?', 'हर पेज के बिंदुओं में आयाम ज्ञात काग़ज़ आकारों (A4, Letter, Legal…) से मिलाए जाते हैं जब मेल खाते हैं, अन्यथा मिलीमीटर में दिखाए जाते हैं।'),
          FAQ('यदि मेरी PDF एन्क्रिप्टेड या क्षतिग्रस्त हो तो?', 'निरीक्षक अनुमान लगाने के बजाय रिपोर्ट करता है कि वह पढ़ी नहीं जा सकी। अनएन्क्रिप्टेड कॉपी सामान्य विश्लेषण करेगी।'),
        ],
      },
    },
  },

  es: {
    ui: {
      rendering: 'Trabajando localmente…',
      fieldTitle: 'Título', fieldAuthor: 'Autor', fieldSubject: 'Asunto', fieldCreator: 'Creador', fieldKeywords: 'Palabras clave', fieldProducer: 'Productor',
      createdLabel: 'Creado', modifiedLabel: 'Modificado', saveMetaBtn: 'Guardar metadatos', wipeAll: 'Borrar todos los campos', notSet: 'Sin definir',
      grayMode: 'Escala de grises', bwMode: 'Blanco y negro', contrastLabel: 'Contraste', grayBtn: 'Convertir a escala de grises',
      fileSizeLabel: 'Tamaño del archivo', pageCountLabel: 'Páginas', pdfVersionLabel: 'Versión del PDF', pageSizesLabel: 'Tamaños de página', firstPageLabel: 'Primera página', metadataLabel: 'Metadatos',
    },
    tools: {
      pdfmetadata: {
        name: 'Editar y eliminar metadatos del PDF', desc: 'Inspecciona y edita o borra el Título, Autor, Asunto, Creador y Palabras clave guardados en tu PDF, antes de compartirlo.',
        guides: [
          'Cada PDF lleva en silencio una ficha de datos: el título y el autor que alguien fijó, el software que lo creó, palabras clave de una plantilla de oficina y marcas de tiempo. Gran parte es inofensivo, pero compartir un documento puede filtrar mucho más de lo previsto: el nombre de un compañero, un nombre en clave interno en las palabras clave, o la herramienta exacta con la que se produjo un archivo confidencial. Este editor carga esos campos localmente con pdf-lib y los muestra en campos simples, para que puedas corregir un título, acreditar al autor correcto o borrar todos los campos antes de que el archivo salga de tus manos.',
          'Al guardar, tus valores editados se escriben en una copia completamente nueva del archivo; el botón Borrar todo vacía Título, Autor, Asunto, Creador y Palabras clave de una vez para máxima privacidad. Las fechas de creación y modificación se muestran de solo lectura para que sepas qué afirma el archivo sobre sí mismo. Todo ocurre en la pestaña de tu navegador: tu PDF original en disco nunca se modifica y la exportación es instantánea.',
        ],
        faqs: [
          FAQ('¿Qué metadatos guarda un PDF?', 'Comúnmente Título, Autor, Asunto, Creador (la aplicación que lo hizo), Productor, Palabras clave y fechas de creación/modificación: cualquiera que reciba el archivo puede leerlos.'),
          FAQ('¿Borrar los metadatos los elimina por completo?', 'Los campos vacíos se exportan en blanco, así que los valores visibles desaparecen. Algunas herramientas pueden registrar fechas de creación al guardar; los campos listados aquí son los que tú controlas.'),
          FAQ('¿Editar metadatos cambia mis páginas?', 'No. Solo cambia el diccionario de información; páginas, texto e imágenes se copian intactos.'),
        ],
      },
      grayscalepdf: {
        name: 'Convertidor de PDF a escala de grises / blanco y negro', desc: 'Convierte un PDF en color a escala de grises o blanco y negro real para imprimir ahorrando tinta, con contraste y vista previa antes/después.',
        guides: [
          'Imprimir en color es caro, y la mayoría de los documentos nunca necesitaron color: informes, contratos y transparencias se imprimen perfectamente en tonos de gris. Este conversor renderiza cada página localmente, la convierte a escala de grises real (o blanco y negro puro para ahorrar máxima tinta) y reconstruye un PDF nuevo. La vista previa lado a lado muestra la primera página antes y después, y el control de contraste permite rescatar escaneos tenues o suavizar tonos duros antes de imprimir nada.',
          'Como las páginas se vuelven a renderizar a resolución apta para impresión y se incrustan de nuevo, el resultado también suele ser más pequeño además de más barato de imprimir: los tamaños antes/después se muestran con honestidad tras la conversión. Un compromiso honesto: las páginas re-renderizadas son imágenes, así que el texto convertido deja de ser seleccionable ni buscable. Conserva tu original para editar; usa la copia en grises para imprimir y compartir.',
        ],
        faqs: [
          FAQ('¿Escala de grises o blanco y negro: cuál elijo?', 'La escala de grises conserva fotos y sombras con mucha menos tinta. El blanco y negro puro usa la mínima tinta y se lee con nitidez, pero pierde tonos sutiles; el contraste ayuda a los originales tenues.'),
          FAQ('¿El texto seguirá siendo seleccionable?', 'No: la conversión re-renderiza las páginas como imágenes para tonos fieles. Conserva el archivo original cuando necesites texto buscable; imprime desde la copia convertida.'),
          FAQ('¿Convertir reduce el archivo?', 'Normalmente sí, porque las páginas JPEG en grises se comprimen bien y se descartan los datos de color redundantes. El ahorro exacto se muestra tras la conversión.'),
        ],
      },
      pdfinspector: {
        name: 'Inspector y contador de páginas PDF', desc: 'Análisis local instantáneo: tamaño del archivo, número de páginas, versión del PDF, metadatos y cada tamaño de página, sin subir nada.',
        guides: [
          'Antes de enviar, imprimir o archivar un PDF, ayuda saber qué tienes realmente en la mano: cuántas páginas, si son A4 o Carta (o una mezcla sorpresa), qué versión de PDF afirma el archivo y qué metadatos lleva consigo. Este inspector lee el archivo por completo en tu dispositivo y presenta las respuestas en una tarjeta clara: tamaño del archivo, número de páginas, versión desde el encabezado, campos de metadatos y cada tamaño de página distinto agrupado con cuántas páginas lo usan.',
          'Los tamaños de página mezclados son la trampa clásica que esto detecta: un anexo escaneado en Carta dentro de un documento A4 atascará algunas impresoras y se verá mal en otras. Ver cada tamaño de antemano te permite corregir problemas con el organizador o el recortador antes de que lleguen a nadie más. El análisis es instantáneo y privado: el archivo nunca sale de tu pestaña y no hay nada que esperar.',
        ],
        faqs: [
          FAQ('¿De dónde sale el número de páginas?', 'La herramienta lee la estructura del documento localmente (pdf-lib) y cuenta sus páginas directamente: el mismo número que muestra tu visor, sin redondeos ni estimaciones.'),
          FAQ('¿Cómo se detectan los tamaños de página?', 'Las dimensiones de cada página en puntos se comparan con tamaños de papel conocidos (A4, Carta, Legal…) cuando coinciden; si no, se muestran en milímetros.'),
          FAQ('¿Y si mi PDF está cifrado o dañado?', 'El inspector informa de que no pudo leerse, en lugar de adivinar. Una copia sin cifrar se analizará con normalidad.'),
        ],
      },
    },
  },

  de: {
    ui: {
      rendering: 'Wird lokal verarbeitet…',
      fieldTitle: 'Titel', fieldAuthor: 'Autor', fieldSubject: 'Betreff', fieldCreator: 'Ersteller', fieldKeywords: 'Schlüsselwörter', fieldProducer: 'Produzent',
      createdLabel: 'Erstellt', modifiedLabel: 'Geändert', saveMetaBtn: 'Metadaten speichern', wipeAll: 'Alle Felder löschen', notSet: 'Nicht gesetzt',
      grayMode: 'Graustufen', bwMode: 'Schwarz & Weiß', contrastLabel: 'Kontrast', grayBtn: 'In Graustufen umwandeln',
      fileSizeLabel: 'Dateigröße', pageCountLabel: 'Seiten', pdfVersionLabel: 'PDF-Version', pageSizesLabel: 'Seitengrößen', firstPageLabel: 'Erste Seite', metadataLabel: 'Metadaten',
    },
    tools: {
      pdfmetadata: {
        name: 'PDF-Metadaten bearbeiten & entfernen', desc: 'Sieh dir die in deiner PDF gespeicherten Titel-, Autor-, Betreff-, Ersteller- und Schlüsselwort-Felder an — bearbeite sie oder lösche sie, bevor du die Datei teilst.',
        guides: [
          'Jede PDF trägt leise ein Datenblatt mit sich: der Titel und Autor, den jemand gesetzt hat, die Software, die sie erstellt hat, Schlüsselwörter aus einer Office-Vorlage und Zeitstempel. Vieles ist harmlos, aber eine Datei zu teilen kann weit mehr preisgeben als gedacht — den Namen eines Kollegen, einen internen Projektnamen in den Schlüsselwörtern oder genau das Werkzeug, mit dem eine vertrauliche Datei erzeugt wurde. Dieser Editor lädt diese Felder lokal mit pdf-lib und zeigt sie in einfachen Eingabefeldern, sodass du einen Titel korrigieren, den richtigen Autor eintragen oder jedes Feld löschen kannst, bevor die Datei deine Hände verlässt.',
          'Beim Speichern werden deine bearbeiteten Werte in eine brandneue Kopie der Datei geschrieben; die Alles-löschen-Schaltfläche leert Titel, Autor, Betreff, Ersteller und Schlüsselwörter in einem Zug für maximale Privatsphäre. Erstellungs- und Änderungsdaten werden schreibgeschützt angezeigt, damit du weißt, was die Datei über sich behauptet. Alles passiert in deinem Browser-Tab: Deine Original-PDF auf der Platte wird nie verändert, und der Export ist sofort da.',
        ],
        faqs: [
          FAQ('Welche Metadaten speichert eine PDF?', 'Üblicherweise Titel, Autor, Betreff, Ersteller (die App, die sie gemacht hat), Produzent, Schlüsselwörter und Erstellungs-/Änderungsdaten — lesbar für jeden, dem du die Datei sendest.'),
          FAQ('Entfernt das Löschen die Metadaten vollständig?', 'Leere Felder werden leer exportiert, sodass die sichtbaren Werte verschwinden. Manche Werkzeuge können beim Speichern Erstellungsdaten neu erfassen; die hier gelisteten Felder kontrollierst du.'),
          FAQ('Verändert das Bearbeiten der Metadaten meine Dokumentseiten?', 'Nein. Nur das Info-Wörterbuch ändert sich; Seiten, Text und Bilder werden unberührt kopiert.'),
        ],
      },
      grayscalepdf: {
        name: 'PDF in Graustufen / Schwarz & Weiß umwandeln', desc: 'Verwandle eine Farb-PDF zum tintensparenden Drucken in Graustufen oder echtes Schwarz & Weiß — mit Kontrast-Regler und Live-Vorher/Nachher-Vorschau.',
        guides: [
          'Farbig zu drucken ist teuer, und die meisten Dokumente brauchten Farbe nie: Berichte, Verträge und Folien drucken perfekt in Grautönen. Dieser Umwandler rendert jede Seite lokal, wandelt sie in echte Graustufen (oder hartes Schwarz & Weiß für maximale Tintensparnis) um und baut eine neue PDF. Die Nebeneinander-Vorschau zeigt die erste Seite vorher und nachher, und der Kontrast-Regler lässt dich blasse Scans retten oder harte Töne mildern, bevor etwas gedruckt wird.',
          'Weil Seiten in druckfreundlicher Auflösung neu gerendert und frisch eingebettet werden, ist das Ergebnis meist auch kleiner und billiger zu drucken — die Vorher/Nachher-Größen werden nach der Umwandlung ehrlich gezeigt. Ein ehrlicher Kompromiss: Neu gerenderte Seiten sind Bilder, sodass umgewandelter Text nicht mehr auswählbar oder durchsuchbar ist. Behalte dein Original zum Bearbeiten; nutze die Graustufen-Kopie zum Drucken und Teilen.',
        ],
        faqs: [
          FAQ('Graustufen oder Schwarz & Weiß — was soll ich wählen?', 'Graustufen behält Fotos und Schattierungen mit viel weniger Tinte. Echtes Schwarz & Weiß nutzt die wenigste Tinte und liest sich scharf, verliert aber feine Töne; Kontrast hilft blassen Originalen.'),
          FAQ('Bleibt der Text auswählbar?', 'Nein — die Umwandlung rendert Seiten als Bilder für getreue Töne neu. Behalte die Originaldatei, wenn du durchsuchbaren Text brauchst; drucke aus der umgewandelten Kopie.'),
          FAQ('Schrumpft die Umwandlung die Datei?', 'Meist ja, weil Graustufen-JPEG-Seiten gut komprimieren und redundante Farbdaten wegfallen. Die exakte Ersparnis wird nach der Umwandlung gezeigt.'),
        ],
      },
      pdfinspector: {
        name: 'PDF-Inspektor & Seitenzähler', desc: 'Sofortige lokale Analyse: Dateigröße, Seitenzahl, PDF-Version, Metadaten und jede Seitengröße — kein Upload, kein Warten.',
        guides: [
          'Bevor du eine PDF sendest, druckst oder archivierst, hilft es zu wissen, was du wirklich in der Hand hast: wie viele Seiten, ob sie A4 oder Letter sind (oder eine Überraschungs-Mischung), welche PDF-Version die Datei behauptet und welche Metadaten sie mit sich trägt. Dieser Inspektor liest die Datei vollständig auf deinem Gerät und präsentiert die Antworten in einer klaren Ergebniskarte — Dateigröße, Seitenzahl, Version aus dem Datei-Header, Metadaten-Felder und jede unterschiedliche Seitengröße gruppiert mit der Anzahl der Seiten, die sie nutzt.',
          'Gemischte Seitengrößen sind die klassische Falle, die dies aufdeckt: Ein Letter-Scan-Anhang in einem A4-Dokument wird manche Drucker blockieren und in anderen falsch aussehen. Jede Größe im Voraus zu sehen, lässt dich Probleme mit dem Organizer oder Zuschnitt beheben, bevor sie jemand anderen erreichen. Die Analyse ist sofort und privat — die Datei verlässt deinen Tab nie, und es gibt nichts zu warten.',
        ],
        faqs: [
          FAQ('Woher stammt die Seitenzahl?', 'Das Werkzeug liest die Dokumentstruktur lokal (pdf-lib) und zählt seine Seiten direkt — dieselbe Zahl, die dein Betrachter zeigt, ohne Rundung oder Schätzung.'),
          FAQ('Wie werden Seitengrößen erkannt?', 'Die Maße jeder Seite in Punkten werden mit bekannten Papiergrößen (A4, Letter, Legal…) abgeglichen, wenn sie passen; sonst werden sie in Millimetern angezeigt.'),
          FAQ('Was, wenn meine PDF verschlüsselt oder beschädigt ist?', 'Der Inspektor meldet, dass sie nicht gelesen werden konnte, statt zu raten. Eine unverschlüsselte Kopie wird normal analysiert.'),
        ],
      },
    },
  },

  fr: {
    ui: {
      rendering: 'Traitement local en cours…',
      fieldTitle: 'Titre', fieldAuthor: 'Auteur', fieldSubject: 'Sujet', fieldCreator: 'Créateur', fieldKeywords: 'Mots-clés', fieldProducer: 'Producteur',
      createdLabel: 'Créé le', modifiedLabel: 'Modifié le', saveMetaBtn: 'Enregistrer les métadonnées', wipeAll: 'Effacer tous les champs', notSet: 'Non défini',
      grayMode: 'Niveaux de gris', bwMode: 'Noir et blanc', contrastLabel: 'Contraste', grayBtn: 'Convertir en niveaux de gris',
      fileSizeLabel: 'Taille du fichier', pageCountLabel: 'Pages', pdfVersionLabel: 'Version du PDF', pageSizesLabel: 'Tailles de page', firstPageLabel: 'Première page', metadataLabel: 'Métadonnées',
    },
    tools: {
      pdfmetadata: {
        name: 'Éditer et supprimer les métadonnées du PDF', desc: 'Inspectez et éditez ou effacez le Titre, l’Auteur, le Sujet, le Créateur et les Mots-clés stockés dans votre PDF — avant de le partager.',
        guides: [
          'Chaque PDF porte discrètement une fiche de données : le titre et l’auteur fixés par quelqu’un, le logiciel qui l’a créé, des mots-clés d’un modèle bureautique et des horodatages. Une grande partie est inoffensive, mais partager un document peut révéler bien plus que prévu — le nom d’un collègue, un nom de code interne dans les mots-clés, ou l’outil exact ayant produit un fichier confidentiel. Cet éditeur charge ces champs localement avec pdf-lib et les présente en champs simples, pour corriger un titre, créditer le bon auteur ou effacer chaque champ avant que le fichier ne quitte vos mains.',
          'L’enregistrement écrit vos valeurs éditées dans une copie toute nouvelle du fichier ; le bouton Tout effacer vide Titre, Auteur, Sujet, Créateur et Mots-clés d’un coup pour une confidentialité maximale. Les dates de création et de modification s’affichent en lecture seule pour que vous sachiez ce que le fichier prétend de lui-même. Tout se passe dans l’onglet de votre navigateur : votre PDF original sur le disque n’est jamais modifié et l’export est instantané.',
        ],
        faqs: [
          FAQ('Quelles métadonnées un PDF stocke-t-il ?', 'Couramment le Titre, l’Auteur, le Sujet, le Créateur (l’application qui l’a fait), le Producteur, les Mots-clés et les dates de création/modification — lisibles par quiconque reçoit le fichier.'),
          FAQ('Effacer les métadonnées les supprime-t-il complètement ?', 'Les champs vides sont exportés vides, donc les valeurs visibles disparaissent. Certains outils peuvent ré-enregistrer des dates à l’enregistrement ; les champs listés ici sont ceux que vous contrôlez.'),
          FAQ('Éditer les métadonnées modifie-t-il mes pages ?', 'Non. Seul le dictionnaire d’informations change ; pages, texte et images sont copiés intacts.'),
        ],
      },
      grayscalepdf: {
        name: 'Convertisseur PDF en niveaux de gris / noir et blanc', desc: 'Convertissez un PDF couleur en niveaux de gris ou noir et blanc véritable pour imprimer en économisant l’encre — avec curseur de contraste et aperçu avant/après.',
        guides: [
          'Imprimer en couleur coûte cher, et la plupart des documents n’ont jamais eu besoin de couleur : rapports, contrats et diapositives s’impriment parfaitement en nuances de gris. Ce convertisseur rend chaque page localement, la convertit en véritables niveaux de gris (ou noir et blanc pur pour une économie d’encre maximale) et reconstruit un nouveau PDF. L’aperçu côte à côte montre la première page avant et après, et le curseur de contraste permet de sauver des scans pâles ou d’adoucir des tons durs avant toute impression.',
          'Comme les pages sont re-rendues à une résolution adaptée à l’impression et réintégrées, le résultat est généralement aussi plus petit et moins cher à imprimer — les tailles avant/après sont affichées honnêtement après conversion. Un compromis honnête : les pages re-rendues sont des images, le texte converti n’est donc plus sélectionnable ni recherchable. Gardez votre original pour éditer ; utilisez la copie en niveaux de gris pour imprimer et partager.',
        ],
        faqs: [
          FAQ('Niveaux de gris ou noir et blanc — que choisir ?', 'Les niveaux de gris conservent photos et ombres avec beaucoup moins d’encre. Le noir et blanc pur utilise le moins d’encre et se lit nettement, mais perd les tons subtils ; le contraste aide les originaux pâles.'),
          FAQ('Le texte restera-t-il sélectionnable ?', 'Non — la conversion re-rend les pages en images pour des tons fidèles. Gardez le fichier original quand vous avez besoin d’un texte recherchable ; imprimez depuis la copie convertie.'),
          FAQ('La conversion réduit-elle le fichier ?', 'Généralement oui, car les pages JPEG en niveaux de gris se compressent bien et les données couleur redondantes sont supprimées. L’économie exacte s’affiche après conversion.'),
        ],
      },
      pdfinspector: {
        name: 'Inspecteur PDF et compteur de pages', desc: 'Analyse locale instantanée : taille du fichier, nombre de pages, version du PDF, métadonnées et chaque taille de page — sans envoi ni attente.',
        guides: [
          'Avant d’envoyer, d’imprimer ou d’archiver un PDF, il est utile de savoir ce que vous tenez vraiment en main : combien de pages, si elles sont en A4 ou Letter (ou un mélange surprise), quelle version de PDF le fichier prétend et quelles métadonnées il transporte. Cet inspecteur lit le fichier entièrement sur votre appareil et présente les réponses dans une carte claire : taille du fichier, nombre de pages, version depuis l’en-tête, champs de métadonnées et chaque taille de page distincte regroupée avec le nombre de pages qui l’utilisent.',
          'Les tailles de pages mixtes sont le piège classique que ceci détecte : une annexe scannée en Letter dans un document A4 bloquera certaines imprimantes et paraîtra fausse dans d’autres. Voir chaque taille à l’avance vous permet de corriger les problèmes avec l’organisateur ou le recadreur avant qu’ils n’atteignent autrui. L’analyse est instantanée et privée — le fichier ne quitte jamais votre onglet et il n’y a rien à attendre.',
        ],
        faqs: [
          FAQ('D’où vient le nombre de pages ?', 'L’outil lit la structure du document localement (pdf-lib) et compte ses pages directement — le même nombre que votre visionneuse, sans arrondi ni estimation.'),
          FAQ('Comment les tailles de page sont-elles détectées ?', 'Les dimensions de chaque page en points sont comparées à des formats papier connus (A4, Letter, Legal…) quand elles correspondent, sinon affichées en millimètres.'),
          FAQ('Et si mon PDF est chiffré ou endommagé ?', 'L’inspecteur indique qu’il n’a pas pu être lu, au lieu de deviner. Une copie non chiffrée s’analysera normalement.'),
        ],
      },
    },
  },

  pt: {
    ui: {
      rendering: 'A trabalhar localmente…',
      fieldTitle: 'Título', fieldAuthor: 'Autor', fieldSubject: 'Assunto', fieldCreator: 'Criador', fieldKeywords: 'Palavras-chave', fieldProducer: 'Produtor',
      createdLabel: 'Criado', modifiedLabel: 'Modificado', saveMetaBtn: 'Guardar metadados', wipeAll: 'Limpar todos os campos', notSet: 'Não definido',
      grayMode: 'Cinza', bwMode: 'Preto e branco', contrastLabel: 'Contraste', grayBtn: 'Converter para cinza',
      fileSizeLabel: 'Tamanho do ficheiro', pageCountLabel: 'Páginas', pdfVersionLabel: 'Versão do PDF', pageSizesLabel: 'Tamanhos de página', firstPageLabel: 'Primeira página', metadataLabel: 'Metadados',
    },
    tools: {
      pdfmetadata: {
        name: 'Editar e eliminar metadados do PDF', desc: 'Inspecione e edite ou apague o Título, Autor, Assunto, Criador e Palavras-chave guardados no seu PDF — antes de o partilhar.',
        guides: [
          'Cada PDF transporta discretamente uma ficha de dados: o título e o autor definidos por alguém, o software que o criou, palavras-chave de um modelo de escritório e carimbos de data/hora. Grande parte é inofensiva, mas partilhar um documento pode revelar muito mais do que o pretendido — o nome de um colega, um nome de código interno nas palavras-chave, ou a ferramenta exata com que um ficheiro confidencial foi produzido. Este editor carrega esses campos localmente com o pdf-lib e mostra-os em campos simples, para corrigir um título, creditar o autor certo ou apagar todos os campos antes de o ficheiro sair das suas mãos.',
          'Ao guardar, os seus valores editados são escritos numa cópia totalmente nova do ficheiro; o botão Limpar tudo esvazia Título, Autor, Assunto, Criador e Palavras-chave de uma vez para máxima privacidade. As datas de criação e modificação são mostradas apenas de leitura para saber o que o ficheiro afirma sobre si próprio. Tudo acontece no separador do seu navegador: o seu PDF original no disco nunca é modificado e a exportação é instantânea.',
        ],
        faqs: [
          FAQ('Que metadados guarda um PDF?', 'Comumente Título, Autor, Assunto, Criador (a aplicação que o fez), Produtor, Palavras-chave e datas de criação/modificação — legíveis por quem receber o ficheiro.'),
          FAQ('Apagar os metadados remove-os completamente?', 'Os campos vazios são exportados em branco, pelo que os valores visíveis desaparecem. Algumas ferramentas podem registar datas de criação ao guardar; os campos aqui listados são os que controla.'),
          FAQ('Editar metadados altera as páginas do documento?', 'Não. Apenas o dicionário de informações muda; páginas, texto e imagens são copiados intactos.'),
        ],
      },
      grayscalepdf: {
        name: 'Conversor de PDF para cinza / preto e branco', desc: 'Converta um PDF a cores para cinza ou preto e branco verdadeiro para imprimir poupando tinta — com cursor de contraste e pré-visualização antes/depois.',
        guides: [
          'Imprimir a cores é caro, e a maioria dos documentos nunca precisou de cor: relatórios, contratos e diapositivos imprimem perfeitamente em tons de cinza. Este conversor renderiza cada página localmente, converte-a para cinza verdadeiro (ou preto e branco puro para máxima poupança de tinta) e reconstrói um novo PDF. A pré-visualização lado a lado mostra a primeira página antes e depois, e o cursor de contraste permite salvar digitalizações ténues ou suavizar tons duros antes de imprimir.',
          'Como as páginas são re-renderizadas em resolução adequada para impressão e reincorporadas, o resultado é normalmente também mais pequeno e mais barato de imprimir — os tamanhos antes/depois são mostrados honestamente após a conversão. Um compromisso honesto: as páginas re-renderizadas são imagens, pelo que o texto convertido deixa de ser selecionável ou pesquisável. Guarde o original para editar; use a cópia em cinza para imprimir e partilhar.',
        ],
        faqs: [
          FAQ('Cinza ou preto e branco — qual devo escolher?', 'O cinza mantém fotografias e sombras com muito menos tinta. O preto e branco puro usa o mínimo de tinta e lê-se com nitidez, mas perde tons subtis; o contraste ajuda originais ténues.'),
          FAQ('O texto continuará selecionável?', 'Não — a conversão re-renderiza as páginas como imagens para tons fiéis. Guarde o ficheiro original quando precisar de texto pesquisável; imprima a partir da cópia convertida.'),
          FAQ('Converter reduz o ficheiro?', 'Normalmente sim, porque as páginas JPEG em cinza comprimem bem e os dados de cor redundantes são descartados. A poupança exata é mostrada após a conversão.'),
        ],
      },
      pdfinspector: {
        name: 'Inspetor de PDF e contador de páginas', desc: 'Análise local instantânea: tamanho do ficheiro, número de páginas, versão do PDF, metadados e cada tamanho de página — sem envio nem espera.',
        guides: [
          'Antes de enviar, imprimir ou arquivar um PDF, ajuda saber o que realmente tem em mãos: quantas páginas, se são A4 ou Carta (ou uma mistura surpresa), que versão de PDF o ficheiro afirma e que metadados transporta. Este inspetor lê o ficheiro inteiramente no seu dispositivo e apresenta as respostas num cartão claro: tamanho do ficheiro, número de páginas, versão a partir do cabeçalho, campos de metadados e cada tamanho de página distinto agrupado com quantas páginas o usam.',
          'Tamanhos de página mistos são a armadilha clássica que isto deteta: um anexo digitalizado em Carta dentro de um documento A4 bloqueará algumas impressoras e parecerá errado noutras. Ver cada tamanho antecipadamente permite corrigir problemas com o organizador ou o cortador antes de chegarem a mais alguém. A análise é instantânea e privada — o ficheiro nunca sai do seu separador e não há nada para esperar.',
        ],
        faqs: [
          FAQ('De onde vem o número de páginas?', 'A ferramenta lê a estrutura do documento localmente (pdf-lib) e conta as páginas diretamente — o mesmo número que o seu visualizador mostra, sem arredondamentos nem estimativas.'),
          FAQ('Como são detetados os tamanhos de página?', 'As dimensões de cada página em pontos são comparadas com tamanhos de papel conhecidos (A4, Carta, Legal…) quando correspondem; caso contrário, são mostradas em milímetros.'),
          FAQ('E se o meu PDF estiver encriptado ou danificado?', 'O inspetor relata que não pôde ser lido, em vez de adivinhar. Uma cópia não encriptada será analisada normalmente.'),
        ],
      },
    },
  },
};

export function getPlus4(locale: Locale): Plus4Locale { return PLUS4[locale]; }
export interface ToolMeta4 { name: string; desc: string; guides: string[]; faqs: Faq[] }
export function getToolMeta4(locale: Locale, id: ToolId): ToolMeta4 | null {
  if (!isPlus4(id)) return null;
  return PLUS4[locale].tools[id];
}
export function getCoreMeta4(locale: Locale, id: ToolId): ToolMeta4 {
  const c: LocaleContent = getContent(locale);
  const nav = (c.toolsNav as Record<string, { name: string; desc: string }>)[id];
  return { name: nav.name, desc: nav.desc, guides: c.toolGuides[id as keyof typeof c.toolGuides], faqs: c.toolFaqs[id as keyof typeof c.toolFaqs] };
}
