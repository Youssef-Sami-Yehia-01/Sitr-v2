/**
 * Catalogue — the single source of truth for products.
 * Card markup, the quick-view dialog, the cart, and the Product JSON-LD
 * are all generated from this file.
 */

// Product photography (editorial niqab/abaya shoot). Imported so Vite hashes
// the assets and resolves them against the configured base path.
import imgButterfly from '../assets/products/butterfly-niqab.jpg';
import imgClassic from '../assets/products/classic-niqab.jpg';
import imgThreeLayer from '../assets/products/three-layer-niqab.jpg';
import imgRoyalKhimar from '../assets/products/royal-khimar.jpg';
import imgHeadAbaya from '../assets/products/head-abaya.jpg';
import imgTarha from '../assets/products/chiffon-tarha.jpg';
import imgGloves from '../assets/products/cotton-gloves.jpg';
import imgSet from '../assets/products/complete-set.jpg';

const IMAGES = {
  'butterfly-niqab': imgButterfly,
  'classic-niqab': imgClassic,
  'three-layer-niqab': imgThreeLayer,
  'royal-khimar': imgRoyalKhimar,
  'head-abaya': imgHeadAbaya,
  'chiffon-tarha': imgTarha,
  'cotton-gloves': imgGloves,
  'complete-set': imgSet,
};

/** Shared fabric color definitions (hex values drive the 3D silk backdrop tint). */
export const COLORS = {
  black: { ar: 'أسود', en: 'Black', hex: '#181512' },
  navy: { ar: 'كحلي', en: 'Navy', hex: '#1b2438' },
  brown: { ar: 'بني غامق', en: 'Dark Brown', hex: '#392a1f' },
  charcoal: { ar: 'رمادي فحمي', en: 'Charcoal', hex: '#2b2b30' },
  burgundy: { ar: 'نبيتي', en: 'Burgundy', hex: '#3c1f2a' },
  olive: { ar: 'زيتي غامق', en: 'Dark Olive', hex: '#2c3527' },
};

export const PRODUCTS = [
  {
    id: 'butterfly-niqab',
    name: { ar: 'نقاب فراشة كوري', en: 'Korean Butterfly Niqab' },
    fabric: { ar: 'شيفون كوري مطفي', en: 'Matte Korean chiffon' },
    desc: {
      ar: 'القَصّة الأوسع والأكثر سترًا: يغطي حتى منتصف الذراعين، بطبقتين لا تشفان تحت الشمس، وشريط رأس مبطن لا ينزلق.',
      en: 'Our widest, most covering cut: reaches mid-arm, double-layered and opaque under direct sun, with a padded non-slip headband.',
    },
    price: 350,
    colors: ['black', 'navy', 'brown'],
    badge: { ar: 'الأكثر مبيعًا', en: 'Bestseller' },
  },
  {
    id: 'classic-niqab',
    name: { ar: 'نقاب كلاسيك بطبقة واحدة', en: 'Classic Single-Layer Niqab' },
    fabric: { ar: 'شيفون كوري مطفي', en: 'Matte Korean chiffon' },
    desc: {
      ar: 'الخيار اليومي الخفيف: طبقة واحدة محكمة النسج، رِباط خلفي قابل للضبط، ويُطوى ليدخل في حقيبة اليد.',
      en: 'The light everyday choice: one densely-woven layer, adjustable back tie, folds small enough for a handbag.',
    },
    price: 220,
    colors: ['black', 'charcoal'],
  },
  {
    id: 'three-layer-niqab',
    name: { ar: 'نقاب ثلاث طبقات بغطاء', en: 'Three-Layer Veil Niqab' },
    fabric: { ar: 'شيفون كوري مضاعف', en: 'Layered Korean chiffon' },
    desc: {
      ar: 'ثلاث طبقات تُرفع وتُسدل باستقلال — سترٌ كامل للعين وقت الحاجة، ورؤية مريحة عند رفع الطبقات.',
      en: 'Three independently liftable layers — full eye coverage when needed, comfortable visibility when raised.',
    },
    price: 420,
    colors: ['black', 'navy'],
  },
  {
    id: 'royal-khimar',
    name: { ar: 'خمار ملكي مطوّل', en: 'Royal Long Khimar' },
    fabric: { ar: 'كريب ملكي', en: 'Royal crepe' },
    desc: {
      ar: 'انسيابية فاخرة بطول ١٣٠ سم، قَصّة دائرية تستر الصدر والذراعين دون دبابيس، وحافة مُقفلة بخياطة مخفية.',
      en: 'Luxurious 130 cm drape, circular cut covering chest and arms with no pins needed, hem closed with invisible stitching.',
    },
    price: 540,
    colors: ['black', 'burgundy', 'olive'],
  },
  {
    id: 'head-abaya',
    name: { ar: 'عباية رأس كريب سعودي', en: 'Saudi Crepe Head Abaya' },
    fabric: { ar: 'كريب سعودي أصلي', en: 'Genuine Saudi crepe' },
    desc: {
      ar: 'عباية رأس بقَصّة فرنسية واسعة من كريب سعودي ثقيل الانسدال، بأكمام داخلية مطاطة تثبت مهما تحركتِ.',
      en: 'A wide French-cut overhead abaya in heavy-drape Saudi crepe, with elasticated inner sleeves that stay put as you move.',
    },
    price: 980,
    colors: ['black'],
    badge: { ar: 'جديد', en: 'New' },
  },
  {
    id: 'chiffon-tarha',
    name: { ar: 'طرحة شيفون عريضة', en: 'Wide Chiffon Tarha' },
    fabric: { ar: 'شيفون كوري مطفي', en: 'Matte Korean chiffon' },
    desc: {
      ar: 'طرحة بعرض ٧٥ سم وطول ٢٠٠ سم تكفي لِلفّات متعددة، بحواف مُخيطة لا تنسل مع الغسيل.',
      en: '75 × 200 cm — generous enough for layered wraps, with stitched edges that never fray in the wash.',
    },
    price: 190,
    colors: ['black', 'navy', 'brown', 'burgundy'],
  },
  {
    id: 'cotton-gloves',
    name: { ar: 'قفازات قطن طويلة', en: 'Long Cotton Gloves' },
    fabric: { ar: 'قطن مصري ١٠٠٪', en: '100% Egyptian cotton' },
    desc: {
      ar: 'قفازات بطول الساعد من قطن مصري يسمح بمرور الهواء، بأسوَرة مطاطة رقيقة لا تترك أثرًا على اليد.',
      en: 'Forearm-length gloves in breathable Egyptian cotton, finished with a soft elastic cuff that leaves no marks.',
    },
    price: 95,
    colors: ['black', 'charcoal'],
  },
  {
    id: 'complete-set',
    name: { ar: 'طقم السِّتر الكامل', en: 'The Complete Sitr Set' },
    fabric: { ar: 'شيفون وكريب وقطن', en: 'Chiffon, crepe & cotton' },
    desc: {
      ar: 'نقاب فراشة + خمار ملكي + طرحة + قفازات في صندوق هدايا مُبطّن — كل ما تحتاجينه لبداية ملتزمة وأنيقة.',
      en: 'Butterfly niqab + royal khimar + tarha + gloves in a lined gift box — everything for an elegant, committed start.',
    },
    price: 1450,
    colors: ['black'],
    badge: { ar: 'توفير ١٥٪', en: 'Save 15%' },
  },
];

// Attach each product's photo from the imported asset map.
for (const product of PRODUCTS) product.image = IMAGES[product.id];

/** Fabrics section content + the tint each fabric gives the 3D silk backdrop. */
export const FABRICS = [
  {
    id: 'chiffon',
    name: { ar: 'شيفون كوري', en: 'Korean Chiffon' },
    desc: {
      ar: 'ملك خامات النقاب: خفيف كالهواء، مطفي تمامًا فلا يلمع تحت الشمس، مُعالج ضد الكهرباء الساكنة فلا يلتصق بالوجه، ولا يشف بطبقتين.',
      en: 'The king of niqab fabrics: feather-light, fully matte under sunlight, anti-static so it never clings to the face, and opaque in two layers.',
    },
    tint: '#1a1426',
    props: [
      { label: { ar: 'الوزن', en: 'Weight' }, value: { ar: '٦٠ جم/م² — خفيف جدًا', en: '60 g/m² — ultra light' }, meter: 0.25 },
      { label: { ar: 'التهوية', en: 'Breathability' }, value: { ar: 'ممتازة', en: 'Excellent' }, meter: 0.95 },
      { label: { ar: 'الستر', en: 'Opacity' }, value: { ar: 'كامل بطبقتين', en: 'Full with two layers' }, meter: 0.9 },
    ],
  },
  {
    id: 'crepe',
    name: { ar: 'كريب ملكي', en: 'Royal Crepe' },
    desc: {
      ar: 'انسدال فاخر بملمس محبب رقيق: يثبت على الرأس دون انزلاق، لا يحتاج كَيًّا، ويمنح الخُمُر والعبايات وقارًا في الحركة.',
      en: 'A luxurious drape with a finely pebbled hand: grips without slipping, never needs ironing, and gives khimars and abayas a dignified sway.',
    },
    tint: '#2a1733',
    props: [
      { label: { ar: 'الوزن', en: 'Weight' }, value: { ar: '١٨٠ جم/م² — متوسط', en: '180 g/m² — medium' }, meter: 0.55 },
      { label: { ar: 'التهوية', en: 'Breathability' }, value: { ar: 'جيدة', en: 'Good' }, meter: 0.65 },
      { label: { ar: 'الستر', en: 'Opacity' }, value: { ar: 'كامل بطبقة واحدة', en: 'Full in a single layer' }, meter: 1 },
    ],
  },
  {
    id: 'jersey',
    name: { ar: 'جيرسيه قطني', en: 'Cotton Jersey' },
    desc: {
      ar: 'للارتداء الطويل: مرونة تتبع حركتك، قطن يمتص العرق في زحام المواصلات وحر الصيف، وملمس ناعم لا يسبب حساسية.',
      en: 'Built for long days: stretch that follows your movement, sweat-wicking cotton for summer commutes, and a soft hypoallergenic touch.',
    },
    tint: '#211b30',
    props: [
      { label: { ar: 'الوزن', en: 'Weight' }, value: { ar: '٢٢٠ جم/م² — مريح', en: '220 g/m² — cosy' }, meter: 0.7 },
      { label: { ar: 'التهوية', en: 'Breathability' }, value: { ar: 'جيدة جدًا', en: 'Very good' }, meter: 0.8 },
      { label: { ar: 'الستر', en: 'Opacity' }, value: { ar: 'كامل بطبقة واحدة', en: 'Full in a single layer' }, meter: 1 },
    ],
  },
];

export const WHATSAPP_NUMBER = '201001234567';
export const FREE_SHIPPING_THRESHOLD = 1000;
export const SHIPPING_FEE = 60;
