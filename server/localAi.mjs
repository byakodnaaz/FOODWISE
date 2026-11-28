// Intelligent local NLP & domain engine used when Gemini API key is not configured
// or as a structured intent parser alongside Gemini. Strictly reads actual FOODWISE data.

const ROUTE_PATTERNS = [
  {
    route: '/inventory',
    patterns: [
      'inventory', 'food inventory', 'my food', 'groceries', 'pantry',
      'ಆಹಾರ ಪಟ್ಟಿ', 'ಇನ್ವೆಂಟರಿ', 'ದಾಸ್ತಾನು', 'ತರಕಾರಿ ಸೇರಿಸು',
      'खाद्य सूची', 'इन्वेंटरी', 'राशन', 'सामान दिखाओ',
    ],
  },
  {
    route: '/expiry',
    patterns: [
      'expir', 'use today', 'best before', 'spoiling',
      'ಅವಧಿ', 'ಎಕ್ಸ್ಪೈರಿ', 'ಹಾಳಾಗುವ', 'ಇಂದು ಬಳಸಿ',
      'एक्सपायरी', 'खराब होने', 'समाप्ति', 'आज उपयोग',
    ],
  },
  {
    route: '/chef',
    patterns: [
      'ai chef', 'chef', 'cook', 'recipe', 'what can i cook',
      'ಅಡುಗೆ', 'ರೆಸಿಪಿ', 'ಎಐ ಶೆಫ್', 'ಏನು ಅಡುಗೆ',
      'रसोई', 'शेफ', 'रेसिपी', 'क्या बनाऊं', 'खाना बना',
    ],
  },
  {
    route: '/meal-planner',
    patterns: [
      'meal plan', 'weekly meal', 'weekly plan', 'planner',
      'ವಾರದ ಊಟ', 'ಮೀಲ್ ಪ್ಲಾನ್',
      'साप्ताहिक भोजन', 'मील प्लान',
    ],
  },
  {
    route: '/donations',
    patterns: [
      'donation', 'donate', 'match finder',
      'ದಾನ', 'ಡೊನೇಷನ್',
      'दान', 'डोनेशन',
    ],
  },
  {
    route: '/rescue',
    patterns: [
      'happy hour', 'rescue', 'surplus food',
      'ಹೆಚ್ಚುವರಿ ಆಹಾರ', 'ರೆಸ್ಕ್ಯೂ',
      'अतिरिक्त भोजन', 'रेस्क्यू', 'बचाव',
    ],
  },
  {
    route: '/farmer-connect',
    patterns: [
      'farmer-vendor', 'farmer vendor', 'crop listing', 'sell crop', 'mandi', 'marketplace',
      'ರೈತ', 'ವ್ಯಾಪಾರಿ', 'ಬೆಳೆ ಮಾರುಕಟ್ಟೆ',
      'किसान', 'व्यापारी', 'फसल मंडी',
    ],
  },
  {
    route: '/ngos',
    patterns: [
      'ngo', 'nearby ngo', 'charity', 'community kitchen',
      'ಎನ್‌ಜಿಒ', 'ಸಂಸ್ಥೆ',
      'एनजीओ', 'समुदाय रसोई',
    ],
  },
  {
    route: '/community-requests',
    patterns: [
      'community request', 'food request',
      'ಸಮುದಾಯ ವಿನಂತಿ',
      'सामुदायिक अनुरोध',
    ],
  },
  {
    route: '/prices',
    patterns: [
      'price', 'compare price', 'market rate',
      'ಬೆಲೆ', 'ದರ',
      'कीमत', 'भाव', 'दाम',
    ],
  },
  {
    route: '/impact',
    patterns: [
      'impact', 'report', 'food saved',
      'ಪರಿಣಾಮ', 'ವರದಿ',
      'प्रभाव', 'रिपोर्ट',
    ],
  },
  {
    route: '/awareness',
    patterns: [
      'awareness', 'tips', 'education', 'storage advice',
      'ಜಾಗೃತಿ', 'ಸಲಹೆ',
      'जागरूकता', 'सलाह',
    ],
  },
  {
    route: '/scanner',
    patterns: [
      'scanner', 'scan', 'camera', 'photo',
      'ಸ್ಕ್ಯಾನರ್', 'ಫೋಟೋ',
      'स्कैनर', 'फोटो',
    ],
  },
  {
    route: '/notifications',
    patterns: [
      'notification', 'alert', 'reminder',
      'ಅಧಿಸೂಚನೆ', 'ಎಚ್ಚರಿಕೆ',
      'सूचना', 'अलर्ट',
    ],
  },
  {
    route: '/history',
    patterns: [
      'chat history', 'history', 'previous conversation',
      'ಇತಿಹಾಸ', 'ಹಿಂದಿನ ಮಾತು',
      'इतिहास', 'पुरानी बातचीत',
    ],
  },
  {
    route: '/dashboard',
    patterns: [
      'dashboard', 'back to dashboard', 'home screen', 'main screen',
      'ಡ್ಯಾಶ್‌ಬೋರ್ಡ್', 'ಮುಖ್ಯ ಪುಟ',
      'डैशबोर्ड', 'मुख्य पृष्ठ',
    ],
  },
];

const FOOD_ALIASES = [
  { key: 'Tomato', category: 'vegetables', unit: 'kg', names: ['tomato', 'tomatoes', 'ಟೊಮೆಟೊ', 'ಟೊಮ್ಯಾಟೊ', 'ಟೊಮೇಟೊ', 'टमाटर'] },
  { key: 'Potato', category: 'vegetables', unit: 'kg', names: ['potato', 'potatoes', 'ಆಲೂಗಡ್ಡೆ', 'ಆಲೂ', 'आलू'] },
  { key: 'Onion', category: 'vegetables', unit: 'kg', names: ['onion', 'onions', 'ಈರುಳ್ಳಿ', 'उल्ली', 'प्याज', 'प्याज़'] },
  { key: 'Carrot', category: 'vegetables', unit: 'kg', names: ['carrot', 'carrots', 'ಕ್ಯಾರೆಟ್', 'गाजर'] },
  { key: 'Beans', category: 'vegetables', unit: 'kg', names: ['beans', 'green beans', 'ಬೀನ್ಸ್', 'बीन्स', 'फलियां'] },
  { key: 'Cabbage', category: 'vegetables', unit: 'pieces', names: ['cabbage', 'ಎಲೆಕೋಸು', 'ಕ್ಯಾಬೇಜ್', 'पत्तागोभी'] },
  { key: 'Cauliflower', category: 'vegetables', unit: 'pieces', names: ['cauliflower', 'ಹೂಕೋಸು', 'ಕಾಲಿಫ್ಲವರ್', 'फूलगोभी'] },
  { key: 'Brinjal', category: 'vegetables', unit: 'kg', names: ['brinjal', 'eggplant', 'ಬದನೆಕಾಯಿ', 'बैंगन'] },
  { key: 'Cucumber', category: 'vegetables', unit: 'kg', names: ['cucumber', 'ಸೌತೆಕಾಯಿ', 'खीरा'] },
  { key: 'Spinach', category: 'vegetables', unit: 'packets', names: ['spinach', 'palak', 'ಪಾಲಕ್', 'ಸೊಪ್ಪು', 'पालक'] },
  { key: 'Capsicum', category: 'vegetables', unit: 'kg', names: ['capsicum', 'bell pepper', 'ದೊಣ್ಣೆ ಮೆಣಸಿನಕಾಯಿ', 'ಕ್ಯಾಪ್ಸಿಕಂ', 'शिमला मिर्च'] },
  { key: 'Green Chilli', category: 'vegetables', unit: 'g', names: ['green chilli', 'chilli', 'chillies', 'ಹಸಿರು ಮೆಣಸಿನಕಾಯಿ', 'ಮೆಣಸಿನಕಾಯಿ', 'हरी मिर्च', 'मिर्च'] },
  { key: 'Apple', category: 'fruits', unit: 'kg', names: ['apple', 'apples', 'ಸೇಬು', 'सेब'] },
  { key: 'Banana', category: 'fruits', unit: 'pieces', names: ['banana', 'bananas', 'ಬಾಳೆಹಣ್ಣು', 'केला', 'केले'] },
  { key: 'Mango', category: 'fruits', unit: 'kg', names: ['mango', 'mangoes', 'ಮಾವಿನಹಣ್ಣು', 'ಮಾವು', 'आम'] },
  { key: 'Rice', category: 'grains', unit: 'kg', names: ['rice', 'ಅಕ್ಕಿ', 'चावल'] },
  { key: 'Wheat Flour', category: 'grains', unit: 'kg', names: ['wheat', 'atta', 'flour', 'ಗೋಧಿ', 'ಗೋಧಿ ಹಿಟ್ಟು', 'गेहूं', 'आटा'] },
  { key: 'Toor Dal', category: 'pulses', unit: 'kg', names: ['dal', 'toor dal', 'lentils', 'ಬೇಳೆ', 'ತೊಗರಿ ಬೇಳೆ', 'दाल', 'तूर दाल'] },
  { key: 'Milk', category: 'dairy', unit: 'L', names: ['milk', 'ಹಾಲು', 'दूध'] },
  { key: 'Curd', category: 'dairy', unit: 'g', names: ['curd', 'yogurt', 'ಮೊಸರು', 'दही'] },
  { key: 'Paneer', category: 'dairy', unit: 'g', names: ['paneer', 'ಪನ್ನೀರ್', 'पनीर'] },
  { key: 'Bread', category: 'bakery', unit: 'packets', names: ['bread', 'ಬ್ರೆಡ್', 'ब्रेड'] },
];

const NUMBER_WORDS = {
  one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, ten: 10, twenty: 20, fifty: 50, hundred: 100,
  ಒಂದು: 1, ಎರಡು: 2, ಮೂರು: 3, ನಾಲ್ಕು: 4, ಐದು: 5, ಹತ್ತು: 10, ನೂರು: 100,
  एक: 1, दो: 2, तीन: 3, चार: 4, पांच: 5, पाँच: 5, दस: 10, सौ: 100,
};

function extractQuantityAndUnit(text, defaultUnit = 'kg') {
  const lower = text.toLowerCase();
  const numMatch = lower.match(/(\d+(?:\.\d+)?)/);
  let quantity = numMatch ? parseFloat(numMatch[1]) : null;
  if (quantity === null) {
    for (const [word, val] of Object.entries(NUMBER_WORDS)) {
      if (lower.includes(word)) {
        quantity = val;
        break;
      }
    }
  }
  if (quantity === null) quantity = 1;

  let unit = defaultUnit;
  if (/\b(kg|kilo|kilos|kilogram|kilograms)\b|ಕೆಜಿ|ಕಿಲೋ|किलो|किग्रा/.test(lower)) unit = 'kg';
  else if (/\b(g|gm|gms|gram|grams)\b|ಗ್ರಾಂ|ग्राम/.test(lower)) unit = 'g';
  else if (/\b(ml|millilitre|millilitres|milliliter|milliliters)\b|ಮಿಲಿ|मिली/.test(lower)) unit = 'mL';
  else if (/\b(l|ltr|litre|litres|liter|liters)\b|ಲೀಟರ್|लीटर/.test(lower)) unit = 'L';
  else if (/\b(packet|packets|pack|packs|bunch|bunches)\b|ಪ್ಯಾಕೆಟ್|पैकेट/.test(lower)) unit = 'packets';
  else if (/\b(piece|pieces|pcs)\b|ತುಂಡು|ನಗ|पीस|टुकड़े/.test(lower)) unit = 'pieces';

  return { quantity, unit };
}

function detectLanguageStyle(text, preferredLang = 'en') {
  if (/[\u0C80-\u0CFF]/.test(text)) return 'kn';
  if (/[\u0900-\u097F]/.test(text)) return 'hi';
  return preferredLang || 'en';
}

function msg(lang, en, kn, hi) {
  if (lang === 'kn') return kn;
  if (lang === 'hi') return hi;
  return en;
}

export function detectNavigationIntent(text) {
  const lower = text.toLowerCase();
  const wantsNav =
    /(open|show|go to|take me|navigate|back to|view|check)|ತೆರೆ|ತೋರಿಸು|ಹೋಗು|ಹಿಂತಿರುಗು|खोलो|दिखाओ|जाओ|वापस/.test(lower);
  if (!wantsNav) return null;

  for (const entry of ROUTE_PATTERNS) {
    if (entry.patterns.some((p) => lower.includes(p))) {
      return entry.route;
    }
  }
  return null;
}

export function buildLocalRecipes({ ingredients = [], expiringItems = [], language = 'en', query = '' }) {
  const names = ingredients.map((i) => (typeof i === 'string' ? i : i.name)).filter(Boolean);
  const expiringNames = expiringItems.map((i) => (typeof i === 'string' ? i : i.name)).filter(Boolean);
  const lowerNames = names.map((n) => n.toLowerCase());
  const has = (kw) => lowerNames.some((n) => n.includes(kw));

  const recipes = [];
  const usedPriority = expiringNames.length > 0 ? expiringNames.slice(0, 3) : names.slice(0, 3);

  if (has('tomato') || has('onion') || has('potato') || has('carrot') || has('beans') || has('spinach') || has('brinjal') || has('capsicum')) {
    const vegs = names.filter((n) =>
      ['tomato', 'potato', 'onion', 'carrot', 'beans', 'cabbage', 'cauliflower', 'brinjal', 'spinach', 'capsicum', 'green chilli'].some((v) =>
        n.toLowerCase().includes(v)
      )
    );
    const chosen = vegs.length > 0 ? vegs.slice(0, 4) : usedPriority;
    recipes.push({
      id: 'local-veg-stirfry',
      title: msg(
        language,
        `Quick Home-Style ${chosen[0] || 'Vegetable'} Sabzi / Palya`,
        `ಮನೆಯಲ್ಲಿ ತಯಾರಿಸುವ ತ್ವರಿತ ${chosen[0] || 'ತರಕಾರಿ'} ಪಲ್ಯ`,
        `घर जैसा झटपट ${chosen[0] || 'सब्ज़ी'} भाजी`
      ),
      prepTime: msg(language, '20 mins', '20 ನಿಮಿಷ', '20 मिनट'),
      estimatedCost: msg(language, 'Budget-friendly (uses existing stock)', 'ಕಡಿಮೆ ಖರ್ಚು (ಮನೆಯಲ್ಲಿರುವ ಸಾಮಗ್ರಿ)', 'किफायती (घर की सामग्री से)'),
      priorityIngredients: chosen,
      ingredients: [
        ...chosen.map((item) => ({ name: item, amount: msg(language, '150–250 g (as available)', '150–250 ಗ್ರಾಂ (ಲಭ್ಯವಿರುವಂತೆ)', '150–250 ग्राम (उपलब्ध अनुसार)') })),
        { name: msg(language, 'Cooking oil & mustard/cumin seeds', 'ಅಡುಗೆ ಎಣ್ಣೆ ಮತ್ತು ಸಾಸಿವೆ/ಜೀರಿಗೆ', 'तेल और राई/जीरा'), amount: '1 tbsp' },
        { name: msg(language, 'Turmeric & salt', 'ಅರಿಶಿನ ಮತ್ತು ಉಪ್ಪು', 'हल्दी और नमक'), amount: msg(language, 'To taste', 'ರುಚಿಗೆ ತಕ್ಕಷ್ಟು', 'स्वादानुसार') },
      ],
      steps: language === 'kn'
        ? [
            `${chosen.join(', ')} ಅನ್ನು ಚೆನ್ನಾಗಿ ತೊಳೆದು ಚಿಕ್ಕದಾಗಿ ಕತ್ತರಿಸಿ.`,
            'ಬಾಣಲೆಯಲ್ಲಿ 1 ಚಮಚ ಎಣ್ಣೆ ಬಿಸಿ ಮಾಡಿ ಸಾಸಿವೆ, ಜೀರಿಗೆ ಮತ್ತು ಅರಿಶಿನ ಸೇರಿಸಿ.',
            'ಕತ್ತರಿಸಿದ ತರಕಾರಿಗಳು ಹಾಗೂ ಉಪ್ಪು ಹಾಕಿ ಮಧ್ಯಮ ಉರಿಯಲ್ಲಿ 10–12 ನಿಮಿಷ ಬೇಯಿಸಿ.',
            'ರೊಟ್ಟಿ, ಚಪಾತಿ ಅಥವಾ ಅನ್ನದೊಂದಿಗೆ ಬಿಸಿಯಾಗಿ ಬಡಿಸಿ.',
          ]
        : language === 'hi'
          ? [
              `${chosen.join(', ')} को अच्छे से धोकर छोटे टुकड़ों में काट लें।`,
              'कड़ाही में 1 बड़ा चम्मच तेल गरम करें और राई, जीरा व हल्दी डालें।',
              'कटी हुई सब्ज़ियाँ और नमक डालकर धीमी-मध्यम आँच पर 10–12 मिनट पकाएँ।',
              'रोटी, पराठे या गरम चावल के साथ परोसें।',
            ]
          : [
              `Wash and chop ${chosen.join(', ')} into even bite-sized pieces.`,
              'Heat 1 tbsp oil in a pan, crackle mustard or cumin seeds, and add a pinch of turmeric.',
              'Toss in the chopped vegetables with salt, cover, and cook for 10–12 minutes until tender.',
              'Serve warm with chapati, roti, or steamed rice.',
            ],
      wasteTip: msg(
        language,
        'Uses vegetables nearing expiry first so nothing goes to waste.',
        'ಅವಧಿ ಮುಗಿಯುತ್ತಿರುವ ತರಕಾರಿಗಳನ್ನು ಮೊದಲು ಬಳಸಿ ವ್ಯರ್ಥ ತಡೆಯುತ್ತದೆ.',
        'जल्दी खराब होने वाली सब्ज़ियों का पहले उपयोग करके बर्बादी रोकता है।'
      ),
    });
  }

  if (has('rice') || has('tomato') || has('onion') || has('dal') || has('toor')) {
    const combo = names.filter((n) => /rice|tomato|onion|dal|carrot|beans|chilli|potato/i.test(n)).slice(0, 4);
    recipes.push({
      id: 'local-one-pot-rice',
      title: msg(
        language,
        'One-Pot Masala Khichdi / Vegetable Pulao',
        'ಒನ್-ಪಾಟ್ ಮಸಾಲಾ ಕಿಚಡಿ / ತರಕಾರಿ ಪುಲಾವ್',
        'वन-पॉट मसाला खिचड़ी / वेज पुलाव'
      ),
      prepTime: msg(language, '25 mins', '25 ನಿಮಿಷ', '25 मिनट'),
      estimatedCost: msg(language, 'Very affordable single-pot meal', 'ಬಹಳ ಕಡಿಮೆ ವೆಚ್ಚದ ಊಟ', 'बहुत ही किफायती एक बर्तन का भोजन'),
      priorityIngredients: combo.length ? combo : usedPriority,
      ingredients: [
        ...(combo.length ? combo : ['Rice / Grains']).map((item) => ({ name: item, amount: msg(language, '1 cup / 150 g', '1 ಕಪ್ / 150 ಗ್ರಾಂ', '1 कप / 150 ग्राम') })),
        { name: msg(language, 'Water', 'ನೀರು', 'पानी'), amount: msg(language, '2.5 cups', '2.5 ಕಪ್', '2.5 कप') },
        { name: msg(language, 'Mild spices & salt', 'ಸೌಮ್ಯ ಮಸಾಲೆ ಮತ್ತು ಉಪ್ಪು', 'हल्के मसाले और नमक'), amount: msg(language, 'To taste', 'ರುಚಿಗೆ ತಕ್ಕಷ್ಟು', 'स्वादानुसार') },
      ],
      steps: language === 'kn'
        ? [
            'ಅಕ್ಕಿ ಮತ್ತು ಬೇಳೆ (ಇದ್ದರೆ) 10 ನಿಮಿಷ ನೆನೆಸಿಡಿ.',
            'ಕುಕ್ಕರ್‌ನಲ್ಲಿ ಸ್ವಲ್ಪ ಎಣ್ಣೆ ಹಾಕಿ ಈರುಳ್ಳಿ, ಟೊಮೆಟೊ ಮತ್ತು ತರಕಾರಿಗಳನ್ನು ಬಾಡಿಸಿ.',
            'ಅಕ್ಕಿ, 2.5 ಕಪ್ ನೀರು, ಅರಿಶಿನ ಮತ್ತು ಉಪ್ಪು ಸೇರಿಸಿ 2–3 ಸೀಟಿ ಕೂಗಿಸಿ.',
            'ಮೊಸರು ಅಥವಾ ಉಪ್ಪಿನಕಾಯಿಯೊಂದಿಗೆ ಬಡಿಸಿ.',
          ]
        : language === 'hi'
          ? [
              'चावल और दाल (यदि उपलब्ध हो) को धोकर 10 मिनट भिगो दें।',
              'कुकर में थोड़ा तेल गरम कर प्याज, टमाटर और बाकी सब्ज़ियाँ भून लें।',
              'चावल, 2.5 कप पानी, हल्दी और नमक डालकर 2–3 सीटी आने तक पकाएँ।',
              'दही या रायता के साथ गरमा-गरम परोसें।',
            ]
          : [
              'Rinse rice (and dal if available) and soak for 10 minutes.',
              'Saute onion, tomato, and available vegetables lightly in a pressure cooker or deep pot.',
              'Add rice, 2.5 cups water, turmeric, and salt; cook for 2–3 whistles (or 15 mins covered).',
              'Serve hot with curd or a simple salad.',
            ],
      wasteTip: msg(
        language,
        'Great for clearing small leftover portions of mixed vegetables.',
        'ಉಳಿದಿರುವ ಸ್ವಲ್ಪ ಸ್ವಲ್ಪ ತರಕಾರಿಗಳನ್ನು ಒಟ್ಟಿಗೆ ಬಳಸಲು ಅತ್ಯುತ್ತಮವಾಗಿದೆ.',
        'बची हुई थोड़ी-थोड़ी सब्ज़ियों को एक साथ उपयोग करने के लिए बेहतरीन है।'
      ),
    });
  }

  if (has('milk') || has('curd') || has('bread') || has('banana') || has('apple') || has('mango')) {
    const dairyFruit = names.filter((n) => /milk|curd|bread|banana|apple|mango|paneer/i.test(n)).slice(0, 3);
    recipes.push({
      id: 'local-fresh-bowl',
      title: msg(
        language,
        `Zero-Waste ${dairyFruit[0] || 'Fruit & Dairy'} Toast / Bowl`,
        `ವ್ಯರ್ಥ ರಹಿತ ${dairyFruit[0] || 'ಹಣ್ಣು ಮತ್ತು ಹಾಲು'} ತ್ವರಿತ ತಿಂಡಿ`,
        `ज़ीरो-वेस्ट ${dairyFruit[0] || 'फल व डेयरी'} झटपट नाश्ता`
      ),
      prepTime: msg(language, '10 mins', '10 ನಿಮಿಷ', '10 मिनट'),
      estimatedCost: msg(language, 'Minimal cost, zero cooking waste', 'ಕನಿಷ್ಠ ಖರ್ಚು, ಶೂನ್ಯ ವ್ಯರ್ಥ', 'न्यूनतम खर्च, शून्य बर्बादी'),
      priorityIngredients: dairyFruit,
      ingredients: dairyFruit.map((item) => ({ name: item, amount: msg(language, '1 serving', '1 ಬಡಿಸುವಷ್ಟು', '1 सर्विंग') })),
      steps: language === 'kn'
        ? [
            'ಹಣ್ಣುಗಳು ಮೃದುವಾಗಿದ್ದರೆ ಅವುಗಳನ್ನು ಕತ್ತರಿಸಿ ಅಥವಾ ಸ್ಮೂಥಿ ಮಾಡಿ.',
            'ಬ್ರೆಡ್ ಇದ್ದರೆ ತವಾದಲ್ಲಿ ಹುರಿದು ಹಣ್ಣು ಅಥವಾ ಪನ್ನೀರ್/ಮೊಸರಿನೊಂದಿಗೆ ಬಡಿಸಿ.',
            'ಹಾಲು ಶೀಘ್ರದಲ್ಲೇ ಹಾಳಾಗುವಂತಿದ್ದರೆ ಕುದಿಸಿ ಅಥವಾ ಮಜ್ಜಿಗೆ/ಮೊಸರು ತಯಾರಿಸಿ.',
          ]
        : language === 'hi'
          ? [
              'यदि फल ज्यादा पक गए हैं तो उन्हें काटकर दही या दूध के साथ स्मूदी बाउल बनाएँ।',
              'ब्रेड को तवे पर हल्का सेकें और उपलब्ध सामग्री के साथ परोसें।',
              'जल्दी खराब होने वाले दूध को उबालें या जमाकर दही बना लें।',
            ]
          : [
              'Slice ripe fruits cleanly or blend into a quick smoothie bowl with milk or curd.',
              'If you have bread, lightly toast it and top with spiced veggies, paneer, or fruit.',
              'Simmer milk that is close to its best-before date or culture it into fresh curd.',
            ],
      wasteTip: msg(
        language,
        'Rescues ripe fruits, milk, and bread right before they spoil.',
        'ಹಣ್ಣು, ಹಾಲು ಮತ್ತು ಬ್ರೆಡ್ ಹಾಳಾಗುವ ಮುನ್ನವೇ ರಕ್ಷಿಸುತ್ತದೆ.',
        'पके हुए फलों, दूध और ब्रेड को खराब होने से पहले बचाता है।'
      ),
    });
  }

  if (recipes.length === 0 && names.length > 0) {
    recipes.push({
      id: 'local-custom-skillet',
      title: msg(
        language,
        `Pantry Saver Mix with ${names.slice(0, 2).join(' & ')}`,
        `${names.slice(0, 2).join(' ಮತ್ತು ')} ಬಳಸಿ ಪ್ಯಾಂಟ್ರಿ ಉಳಿತಾಯ ಖಾದ್ಯ`,
        `${names.slice(0, 2).join(' और ')} से पैंट्री सेवर डिश`
      ),
      prepTime: msg(language, '15 mins', '15 ನಿಮಿಷ', '15 मिनट'),
      estimatedCost: msg(language, 'Uses only items you already have', 'ನಿಮ್ಮಲ್ಲಿರುವ ಸಾಮಗ್ರಿಗಳಿಂದಲೇ ತಯಾರಿ', 'केवल घर में मौजूद चीज़ों से'),
      priorityIngredients: usedPriority,
      ingredients: names.slice(0, 5).map((item) => ({ name: item, amount: msg(language, 'Available portion', 'ಲಭ್ಯವಿರುವ ಪ್ರಮಾಣ', 'उपलब्ध मात्रा') })),
      steps: language === 'kn'
        ? [
            `ನಿಮ್ಮ ಬಳಿ ಇರುವ ${names.slice(0, 4).join(', ')} ಅನ್ನು ಸಿದ್ಧಪಡಿಸಿ.`,
            'ಮೊದಲು ಅವಧಿ ಮುಗಿಯುತ್ತಿರುವ ಪದಾರ್ಥಗಳನ್ನು ಸ್ವಲ್ಪ ಎಣ್ಣೆ ಮತ್ತು ಮಸಾಲೆಯೊಂದಿಗೆ ಬೇಯಿಸಿ.',
            'ರುಚಿಗೆ ತಕ್ಕಷ್ಟು ಉಪ್ಪು ಸೇರಿಸಿ ಬಿಸಿಯಾಗಿ ಬಡಿಸಿ.',
          ]
        : language === 'hi'
          ? [
              `अपने पास मौजूद ${names.slice(0, 4).join(', ')} को साफ करके तैयार करें।`,
              'सबसे पहले जल्दी खराब होने वाली सामग्री को हल्के मसालों के साथ पकाएँ।',
              'स्वादानुसार नमक डालकर गरमा-गरम परोसें।',
            ]
          : [
              `Prep your available ${names.slice(0, 4).join(', ')}.`,
              'Cook items closest to expiry first with light seasoning and oil or water.',
              'Adjust salt and spices to taste and serve fresh.',
            ],
      wasteTip: msg(
        language,
        'Built purely from your active inventory — no unnecessary shopping needed.',
        'ನಿಮ್ಮ ಪ್ರಸ್ತುತ ಆಹಾರ ಪಟ್ಟಿಯಿಂದಲೇ ತಯಾರಿಸಲಾಗಿದೆ.',
        'आपकी मौजूदा इन्वेंटरी से ही बनाया गया है।'
      ),
    });
  }

  if (query && recipes.length > 0 && /first|1|ಒಂದನೇ|ಮೊದಲ|पहली|पहला/i.test(query)) {
    return [recipes[0]];
  }
  return recipes;
}

export function localChatResponder({ message, language = 'en', history = [], context = {} }) {
  const effectiveLang = detectLanguageStyle(message, language);
  const lower = message.toLowerCase();
  const inventory = Array.isArray(context.inventory) ? context.inventory : [];
  const activeItems = inventory.filter((i) => i.status === 'active');
  const expiringSoon = activeItems.filter((i) => typeof i.daysLeft === 'number' && i.daysLeft >= 0 && i.daysLeft <= 3);
  const useToday = activeItems.filter((i) => typeof i.daysLeft === 'number' && i.daysLeft === 0);
  const expired = activeItems.filter((i) => typeof i.daysLeft === 'number' && i.daysLeft < 0);
  const crops = Array.isArray(context.cropListings) ? context.cropListings : [];
  const profile = context.profile || {};

  // 1. Check Voice Navigation Intent
  const navRoute = detectNavigationIntent(message);
  if (navRoute) {
    const routeNames = {
      '/inventory': msg(effectiveLang, 'Food Inventory', 'ಆಹಾರ ಪಟ್ಟಿ', 'खाद्य सूची'),
      '/expiry': msg(effectiveLang, 'Expiry Management', 'ಅವಧಿ ನಿರ್ವಹಣೆ', 'एक्सपायरी प्रबंधन'),
      '/chef': msg(effectiveLang, 'AI Chef', 'ಎಐ ಶೆಫ್', 'एआई शेफ'),
      '/meal-planner': msg(effectiveLang, 'Weekly Meal Planner', 'ವಾರದ ಊಟದ ಯೋಜನೆ', 'साप्ताहिक भोजन योजना'),
      '/donations': msg(effectiveLang, 'Donation Match Finder', 'ದಾನ ಹೊಂದಾಣಿಕೆ', 'दान मैच खोजक'),
      '/rescue': msg(effectiveLang, 'Happy Hour Rescue', 'ಹ್ಯಾಪಿ ಅವರ್ ರೆಸ್ಕ್ಯೂ', 'हैप्पी आवर रेस्क्यू'),
      '/farmer-connect': msg(effectiveLang, 'Farmer-Vendor Connect', 'ರೈತ-ವ್ಯಾಪಾರಿ ಸಂಪರ್ಕ', 'किसान-व्यापारी कनेक्ट'),
      '/ngos': msg(effectiveLang, 'Nearby NGOs', 'ಹತ್ತಿರದ ಎನ್‌ಜಿಒಗಳು', 'नज़दीकी एनजीओ'),
      '/community-requests': msg(effectiveLang, 'Community Food Requests', 'ಸಮುದಾಯ ಆಹಾರ ವಿನಂತಿಗಳು', 'सामुदायिक भोजन अनुरोध'),
      '/prices': msg(effectiveLang, 'Price Comparison', 'ಬೆಲೆ ಹೋಲಿಕೆ', 'कीमत तुलना'),
      '/impact': msg(effectiveLang, 'Personal Impact Report', 'ವೈಯಕ್ತಿಕ ಪರಿಣಾಮ ವರದಿ', 'व्यक्तिगत प्रभाव रिपोर्ट'),
      '/awareness': msg(effectiveLang, 'Food Waste Awareness', 'ಆಹಾರ ವ್ಯರ್ಥ ಜಾಗೃತಿ', 'खाद्य बर्बादी जागरूकता'),
      '/scanner': msg(effectiveLang, 'Smart Pantry Scanner', 'ಸ್ಮಾರ್ಟ್ ಪ್ಯಾಂಟ್ರಿ ಸ್ಕ್ಯಾನರ್', 'स्मार्ट पैंट्री स्कैनर'),
      '/notifications': msg(effectiveLang, 'Smart Notifications', 'ಸ್ಮಾರ್ಟ್ ಅಧಿಸೂಚನೆಗಳು', 'स्मार्ट सूचनाएँ'),
      '/history': msg(effectiveLang, 'AI Chat History', 'ಚಾಟ್ ಇತಿಹಾಸ', 'चैट इतिहास'),
      '/dashboard': msg(effectiveLang, 'Dashboard', 'ಡ್ಯಾಶ್‌ಬೋರ್ಡ್', 'डैशबोर्ड'),
    };
    return {
      reply: msg(
        effectiveLang,
        `Opening ${routeNames[navRoute] || navRoute} for you now.`,
        `ಈಗ ನಿಮಗಾಗಿ ${routeNames[navRoute] || navRoute} ತೆರೆಯುತ್ತಿದ್ದೇನೆ.`,
        `अभी आपके लिए ${routeNames[navRoute] || navRoute} खोल रहा हूँ।`
      ),
      action: { type: 'navigate', route: navRoute },
    };
  }

  // 2. Check Farmer Crop Listing Intent ("I have 100 kg of tomatoes")
  const isFarmerCropIntent =
    (profile.role === 'farmer' || /crop|harvest|sell|quintal|village|district|ಬೆಳೆ|ಮಾರಾಟ|ರೈತ|फसल|बेचना|किसान/.test(lower)) &&
    /(have|sell|list|harvest|ಮಾರಲು|ಇದೆ|ಬೆಳೆ|पास है|बेचना|लिस्ट)/.test(lower);

  const matchedFood = FOOD_ALIASES.find((f) => f.names.some((n) => lower.includes(n.toLowerCase())));

  if (isFarmerCropIntent && matchedFood) {
    const { quantity, unit } = extractQuantityAndUnit(message, matchedFood.unit);
    return {
      reply: msg(
        effectiveLang,
        `Got it! I prepared a farmer crop listing for ${quantity} ${unit} of ${matchedFood.key}. Please review or add your expected price, village, and district below, then confirm to publish.`,
        `ಸರಿ! ${quantity} ${unit} ${matchedFood.key} ಬೆಳೆ ಪಟ್ಟಿಯನ್ನು ಸಿದ್ಧಪಡಿಸಿದ್ದೇನೆ. ದಯವಿಟ್ಟು ನಿರೀಕ್ಷಿತ ಬೆಲೆ, ಗ್ರಾಮ ಮತ್ತು ಜಿಲ್ಲೆಯನ್ನು ಪರಿಶೀಲಿಸಿ ಪ್ರಕಟಿಸಲು ದೃಢೀಕರಿಸಿ.`,
        `समझ गया! मैंने ${quantity} ${unit} ${matchedFood.key} की फसल सूची तैयार कर दी है। कृपया अनुमानित कीमत, गाँव और जिला जाँचकर प्रकाशित करने की पुष्टि करें।`
      ),
      action: {
        type: 'prepare_crop_listing',
        draft: {
          cropName: matchedFood.key,
          quantity,
          unit,
          expectedPrice: '',
          village: profile.village || '',
          district: profile.district || '',
          availableDate: new Date().toISOString().slice(0, 10),
        },
      },
    };
  }

  // 3. Check Inventory Add Intent ("Add two kilograms of tomatoes")
  const wantsAdd = /(add|put|save|bought|purchased|store|ಸೇರಿಸು|ಹಾಕು|ತಂದಿದ್ದೇನೆ|ಖರೀದಿಸಿ|जोड़ो|डालो|लाया|खरीदा)/.test(lower);
  if (wantsAdd && matchedFood) {
    const { quantity, unit } = extractQuantityAndUnit(message, matchedFood.unit);
    return {
      reply: msg(
        effectiveLang,
        `I've prepared ${quantity} ${unit} of ${matchedFood.key} (${matchedFood.category}) for your food inventory. Would you like me to save this item?`,
        `ನಿಮ್ಮ ಆಹಾರ ಪಟ್ಟಿಗೆ ${quantity} ${unit} ${matchedFood.key} ಸೇರಿಸಲು ಸಿದ್ಧಪಡಿಸಿದ್ದೇನೆ. ದಯವಿಟ್ಟು ಉಳಿಸಲು ದೃಢೀಕರಿಸಿ.`,
        `मैंने आपकी खाद्य सूची के लिए ${quantity} ${unit} ${matchedFood.key} तैयार कर लिया है। क्या मैं इसे सेव कर दूँ?`
      ),
      action: {
        type: 'prepare_inventory_add',
        draft: {
          name: matchedFood.key,
          category: matchedFood.category,
          quantity,
          unit,
          purchaseDate: new Date().toISOString().slice(0, 10),
          storageLocation: matchedFood.category === 'dairy' || matchedFood.category === 'vegetables' ? 'Fridge' : 'Pantry',
          labelType: matchedFood.category === 'dairy' ? 'Use By' : 'Best Before',
        },
      },
    };
  }

  // 4. Follow-up question on previously suggested recipes ("Explain the first recipe")
  const lastAssistantMsg = [...history].reverse().find((h) => h.role === 'assistant');
  if (
    /(explain|first|second|recipe|step|how to make|more detail|ವಿವರಿಸು|ಮೊದಲ|ಎರಡನೇ|ಹೇಗೆ ಮಾಡುವುದು|समझाओ|पहली|दूसरी|कैसे बनाएं)/i.test(lower) &&
    lastAssistantMsg &&
    Array.isArray(lastAssistantMsg.recipes) &&
    lastAssistantMsg.recipes.length > 0
  ) {
    const idx = /second|2|ಎರಡನೇ|दूसरी/.test(lower) && lastAssistantMsg.recipes[1] ? 1 : 0;
    const chosen = lastAssistantMsg.recipes[idx];
    const stepsText = chosen.steps.map((s, i) => `${i + 1}. ${s}`).join(' ');
    return {
      reply: msg(
        effectiveLang,
        `Here is how to make ${chosen.title} (${chosen.prepTime}): ${stepsText}`,
        `${chosen.title} (${chosen.prepTime}) ಮಾಡುವ ವಿಧಾನ ಹೀಗಿದೆ: ${stepsText}`,
        `${chosen.title} (${chosen.prepTime}) बनाने की विधि इस प्रकार है: ${stepsText}`
      ),
      recipes: [chosen],
    };
  }

  // 5. Querying What's in Inventory / Vegetables / Expiring Items
  if (/(what.*(have|inventory|vegetable|fruit|fridge|stock)|expir|spoil|ಏನಿದೆ|ತರಕಾರಿ|ಅವಧಿ|क्या है|सब्ज़ी|खराब)/i.test(lower)) {
    if (/(expir|spoil|today|ಅವಧಿ|ಹಾಳಾಗ|ಇಂದು|खराब|समाप्त)/i.test(lower)) {
      if (expiringSoon.length === 0 && expired.length === 0) {
        return {
          reply: msg(
            effectiveLang,
            activeItems.length === 0
              ? 'Your food inventory is currently empty, so there are no expiring items.'
              : `Good news! All ${activeItems.length} active items in your inventory are fresh right now.`,
            activeItems.length === 0
              ? 'ನಿಮ್ಮ ಆಹಾರ ಪಟ್ಟಿ ಸದ್ಯಕ್ಕೆ ಖಾಲಿಯಾಗಿದೆ, ಆದ್ದರಿಂದ ಅವಧಿ ಮುಗಿಯುವ ಪದಾರ್ಥಗಳಿಲ್ಲ.'
              : `ಶುಭ ಸುದ್ದಿ! ನಿಮ್ಮಲ್ಲಿರುವ ಎಲ್ಲಾ ${activeItems.length} ಪದಾರ್ಥಗಳು ತಾಜಾವಾಗಿವೆ.`,
            activeItems.length === 0
              ? 'आपकी खाद्य सूची अभी खाली है, इसलिए कोई सामान खराब होने वाला नहीं है।'
              : `अच्छी खबर! आपकी सूची के सभी ${activeItems.length} सामान अभी ताज़ा हैं।`
          ),
        };
      }
      const list = expiringSoon.map((i) => `${i.name} (${i.quantity} ${i.unit}, ${i.daysLeft === 0 ? 'today' : `${i.daysLeft}d`})`).join(', ');
      return {
        reply: msg(
          effectiveLang,
          `You have ${expiringSoon.length} item(s) expiring soon${useToday.length ? ` (${useToday.length} to use today)` : ''}: ${list || 'check expired tab'}. Want me to suggest a recipe using them?`,
          `ನಿಮ್ಮಲ್ಲಿ ಶೀಘ್ರದಲ್ಲೇ ಅವಧಿ ಮುಗಿಯುವ ${expiringSoon.length} ಪದಾರ್ಥಗಳಿವೆ: ${list}. ಇವುಗಳಿಂದ ಅಡುಗೆ ಮಾಡಲು ರೆಸಿಪಿ ಹೇಳಲೇ?`,
          `आपके पास ${expiringSoon.length} सामान जल्दी खराब होने वाले हैं: ${list}। क्या मैं इनसे बनने वाली रेसिपी बताऊँ?`
        ),
      };
    }

    const askVeg = /vegetable|veg|ತರಕಾರಿ|सब्ज|सब्ज़ी/i.test(lower);
    const filtered = askVeg ? activeItems.filter((i) => i.category === 'vegetables') : activeItems;
    if (filtered.length === 0) {
      return {
        reply: msg(
          effectiveLang,
          askVeg
            ? 'You do not have any vegetables saved in your FOODWISE inventory yet. You can say "Add 2 kg of tomatoes" to add one!'
            : 'Your FOODWISE inventory has no saved items yet. Would you like to open My Food Inventory to add groceries?',
          askVeg
            ? 'ನಿಮ್ಮ FOODWISE ಪಟ್ಟಿಯಲ್ಲಿ ಸದ್ಯಕ್ಕೆ ಯಾವುದೇ ತರಕಾರಿಗಳಿಲ್ಲ. ಸೇರಿಸಲು "2 ಕೆಜಿ ಟೊಮೆಟೊ ಸೇರಿಸು" ಎಂದು ಹೇಳಿ!'
            : 'ನಿಮ್ಮ FOODWISE ಆಹಾರ ಪಟ್ಟಿಯಲ್ಲಿ ಇನ್ನೂ ಯಾವುದೇ ಪದಾರ್ಥಗಳಿಲ್ಲ.',
          askVeg
            ? 'आपकी FOODWISE सूची में अभी कोई सब्ज़ी नहीं है। जोड़ने के लिए बोलें "2 किलो टमाटर जोड़ो"।'
            : 'आपकी FOODWISE खाद्य सूची में अभी कोई सामान नहीं है।'
        ),
      };
    }
    const summary = filtered.map((i) => `${i.name} (${i.quantity} ${i.unit})`).join(', ');
    return {
      reply: msg(
        effectiveLang,
        `You currently have ${filtered.length} ${askVeg ? 'vegetable' : 'food'} item(s): ${summary}.`,
        `ನಿಮ್ಮಲ್ಲಿ ಪ್ರಸ್ತುತ ${filtered.length} ${askVeg ? 'ತರಕಾರಿ' : 'ಆಹಾರ'} ಪದಾರ್ಥಗಳಿವೆ: ${summary}.`,
        `आपके पास अभी ${filtered.length} ${askVeg ? 'सब्ज़ियाँ' : 'खाद्य सामग्री'} हैं: ${summary}।`
      ),
    };
  }

  // 6. Cooking / Recipe Intent using actual inventory
  if (/(cook|recipe|make|dinner|lunch|breakfast|ಅಡುಗೆ|ರೆಸಿಪಿ|ಊಟ|ತಿಂಡಿ|बनाऊं|रेसिपी|खाना|नाश्ता)/i.test(lower)) {
    if (activeItems.length === 0) {
      return {
        reply: msg(
          effectiveLang,
          'Your inventory is currently empty, so I cannot check your ingredients yet. Add a few items in My Food Inventory or tell me what you have!',
          'ನಿಮ್ಮ ಆಹಾರ ಪಟ್ಟಿ ಸದ್ಯಕ್ಕೆ ಖಾಲಿಯಾಗಿದೆ. ಮೊದಲು ಕೆಲವು ಪದಾರ್ಥಗಳನ್ನು ಸೇರಿಸಿ ಅಥವಾ ನಿಮ್ಮ ಬಳಿ ಏನಿದೆ ಎಂದು ಹೇಳಿ!',
          'आपकी खाद्य सूची अभी खाली है। पहले कुछ सामग्री जोड़ें या मुझे बताएँ कि आपके पास क्या है!'
        ),
      };
    }
    const prioritized = [...activeItems].sort((a, b) => (a.daysLeft ?? 99) - (b.daysLeft ?? 99));
    const recipes = buildLocalRecipes({
      ingredients: prioritized,
      expiringItems: expiringSoon,
      language: effectiveLang,
      query: message,
    });
    const titles = recipes.map((r, i) => `${i + 1}. ${r.title} (${r.prepTime})`).join(' ');
    return {
      reply: msg(
        effectiveLang,
        `Based on your actual inventory (${prioritized.slice(0, 4).map((i) => i.name).join(', ')}), you can make: ${titles}. Ask "Explain the first recipe" anytime!`,
        `ನಿಮ್ಮಲ್ಲಿರುವ ಪದಾರ್ಥಗಳ ಆಧಾರದ ಮೇಲೆ (${prioritized.slice(0, 4).map((i) => i.name).join(', ')}) ನೀವು ಇವುಗಳನ್ನು ಮಾಡಬಹುದು: ${titles}. ವಿವರಕ್ಕಾಗಿ "ಮೊದಲ ರೆಸಿಪಿ ವಿವರಿಸು" ಎಂದು ಕೇಳಿ!`,
        `आपकी मौजूदा सामग्री (${prioritized.slice(0, 4).map((i) => i.name).join(', ')}) के आधार पर आप बना सकते हैं: ${titles}। विस्तार के लिए पूछें "पहली रेसिपी समझाओ"!`
      ),
      recipes,
    };
  }

  // 7. Farmer status query
  if (/my crop|crop listing|ನನ್ನ ಬೆಳೆ|मेरी फसल/i.test(lower)) {
    if (crops.length === 0) {
      return {
        reply: msg(
          effectiveLang,
          'You have no crop listings yet. Tell me something like "I have 100 kilograms of tomatoes" to create one.',
          'ನಿಮ್ಮಲ್ಲಿ ಇನ್ನೂ ಯಾವುದೇ ಬೆಳೆ ಪಟ್ಟಿಗಳಿಲ್ಲ. ಸೇರಿಸಲು "ನನ್ನ ಬಳಿ 100 ಕೆಜಿ ಟೊಮೆಟೊ ಇದೆ" ಎಂದು ಹೇಳಿ.',
          'अभी आपकी कोई फसल सूची नहीं है। जोड़ने के लिए बोलें "मेरे पास 100 किलो टमाटर हैं"।'
        ),
      };
    }
    const summary = crops.map((c) => `${c.cropName} (${c.quantity} ${c.unit})`).join(', ');
    return {
      reply: msg(
        effectiveLang,
        `You currently have ${crops.length} crop listing(s): ${summary}.`,
        `ನಿಮ್ಮಲ್ಲಿ ಪ್ರಸ್ತುತ ${crops.length} ಬೆಳೆ ಪಟ್ಟಿಗಳಿವೆ: ${summary}.`,
        `आपकी अभी ${crops.length} फसल सूचियाँ हैं: ${summary}।`
      ),
    };
  }

  // 8. Friendly contextual general help
  return {
    reply: msg(
      effectiveLang,
      `Hi${profile.name ? ` ${profile.name}` : ''}! I'm your FOODWISE assistant. You currently have ${activeItems.length} food item(s) tracked${expiringSoon.length ? ` and ${expiringSoon.length} expiring soon` : ''}. Ask me "What vegetables do I have?", "What can I cook?", "Add 2 kg of tomatoes", or "Open AI Chef".`,
      `ನಮಸ್ಕಾರ${profile.name ? ` ${profile.name}` : ''}! ನಾನು ನಿಮ್ಮ FOODWISE ಸಹಾಯಕ. ನಿಮ್ಮಲ್ಲಿ ಪ್ರಸ್ತುತ ${activeItems.length} ಆಹಾರ ಪದಾರ್ಥಗಳಿವೆ. "ನನ್ನ ಬಳಿ ಯಾವ ತರಕಾರಿಗಳಿವೆ?", "ಏನು ಅಡುಗೆ ಮಾಡಬಹುದು?", "2 ಕೆಜಿ ಟೊಮೆಟೊ ಸೇರಿಸು", ಅಥವಾ "ಎಐ ಶೆಫ್ ತೆರೆ" ಎಂದು ಕೇಳಬಹುದು.`,
      `नमस्ते${profile.name ? ` ${profile.name}` : ''}! मैं आपका FOODWISE सहायक हूँ। आपकी सूची में अभी ${activeItems.length} खाद्य सामग्री दर्ज हैं। आप पूछ सकते हैं "मेरे पास कौन-सी सब्ज़ियाँ हैं?", "मैं क्या बना सकता हूँ?", "2 किलो टमाटर जोड़ो", या "एआई शेफ खोलो"।`
    ),
  };
}
