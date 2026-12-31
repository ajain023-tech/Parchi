// Common Indian brands -> active ingredients. Only the ingredient is recorded here; the dose always comes from the slip.
// `cls` groups medicines of one family so that two of them on one slip can be pointed out.
export const INGREDIENTS = {
  paracetamol: { hi: "बुखार और दर्द", en: "fever and pain" },
  ibuprofen: { hi: "दर्द और सूजन", en: "pain and swelling", cls: "nsaid" },
  diclofenac: { hi: "दर्द और सूजन", en: "pain and swelling", cls: "nsaid" },
  aceclofenac: { hi: "दर्द और सूजन", en: "pain and swelling", cls: "nsaid" },
  nimesulide: { hi: "दर्द और सूजन", en: "pain and swelling", cls: "nsaid" },
  "mefenamic acid": { hi: "दर्द, जैसे माहवारी का दर्द", en: "pain, such as period pain", cls: "nsaid" },
  dicyclomine: { hi: "पेट की ऐंठन", en: "stomach cramps" },
  serratiopeptidase: { hi: "सूजन", en: "swelling" },
  aspirin: { hi: "खून का थक्का बनने से रोकना, या दर्द", en: "preventing blood clots, or pain" },
  amoxicillin: { hi: "बैक्टीरिया का संक्रमण", en: "bacterial infection", antibiotic: true },
  "clavulanic acid": { hi: "एंटीबायोटिक का असर बढ़ाना", en: "helping the antibiotic work" },
  azithromycin: { hi: "बैक्टीरिया का संक्रमण", en: "bacterial infection", antibiotic: true },
  cefixime: { hi: "बैक्टीरिया का संक्रमण", en: "bacterial infection", antibiotic: true },
  ciprofloxacin: { hi: "बैक्टीरिया का संक्रमण", en: "bacterial infection", antibiotic: true },
  metronidazole: { hi: "कुछ बैक्टीरिया और परजीवी का संक्रमण", en: "some bacterial and parasite infections", antibiotic: true },
  pantoprazole: { hi: "पेट का तेज़ाब और जलन", en: "stomach acid and heartburn", cls: "ppi" },
  omeprazole: { hi: "पेट का तेज़ाब और जलन", en: "stomach acid and heartburn", cls: "ppi" },
  domperidone: { hi: "जी मिचलाना और उल्टी", en: "nausea and vomiting" },
  ondansetron: { hi: "जी मिचलाना और उल्टी", en: "nausea and vomiting" },
  metformin: { hi: "शुगर (डायबिटीज़)", en: "blood sugar (diabetes)" },
  glimepiride: { hi: "शुगर (डायबिटीज़)", en: "blood sugar (diabetes)" },
  sitagliptin: { hi: "शुगर (डायबिटीज़)", en: "blood sugar (diabetes)" },
  amlodipine: { hi: "ब्लड प्रेशर", en: "blood pressure" },
  telmisartan: { hi: "ब्लड प्रेशर", en: "blood pressure", cls: "arb" },
  losartan: { hi: "ब्लड प्रेशर", en: "blood pressure", cls: "arb" },
  hydrochlorothiazide: { hi: "ब्लड प्रेशर", en: "blood pressure" },
  atorvastatin: { hi: "कोलेस्ट्रॉल", en: "cholesterol", cls: "statin" },
  rosuvastatin: { hi: "कोलेस्ट्रॉल", en: "cholesterol", cls: "statin" },
  levothyroxine: { hi: "थायरॉइड की कमी", en: "low thyroid" },
  cetirizine: { hi: "एलर्जी, छींक और खुजली", en: "allergy, sneezing and itching", cls: "antihistamine" },
  levocetirizine: { hi: "एलर्जी, छींक और खुजली", en: "allergy, sneezing and itching", cls: "antihistamine" },
  fexofenadine: { hi: "एलर्जी, छींक और खुजली", en: "allergy, sneezing and itching", cls: "antihistamine" },
  montelukast: { hi: "एलर्जी और दमा", en: "allergy and asthma" },
  calcium: { hi: "हड्डियों के लिए कैल्शियम", en: "calcium for bones" },
  "vitamin d3": { hi: "विटामिन डी की कमी", en: "low vitamin D" },
  iron: { hi: "खून की कमी (आयरन)", en: "low iron" },
  "folic acid": { hi: "फ़ोलिक एसिड की कमी", en: "low folic acid" },
  "b-complex vitamins": { hi: "बी विटामिन की कमी", en: "low B vitamins" },
};

export const BRANDS = {
  crocin: ["paracetamol"], dolo: ["paracetamol"], calpol: ["paracetamol"],
  combiflam: ["ibuprofen", "paracetamol"], brufen: ["ibuprofen"], voveran: ["diclofenac"],
  "zerodol sp": ["aceclofenac", "paracetamol", "serratiopeptidase"], "zerodol p": ["aceclofenac", "paracetamol"], zerodol: ["aceclofenac"],
  "sumo": ["nimesulide", "paracetamol"], "meftal spas": ["mefenamic acid", "dicyclomine"], meftal: ["mefenamic acid"],
  "ecosprin av": ["aspirin", "atorvastatin"], ecosprin: ["aspirin"],
  augmentin: ["amoxicillin", "clavulanic acid"], azithral: ["azithromycin"], zifi: ["cefixime"], "taxim o": ["cefixime"],
  ciplox: ["ciprofloxacin"], flagyl: ["metronidazole"],
  "pan d": ["pantoprazole", "domperidone"], pantocid: ["pantoprazole"], pan: ["pantoprazole"], omez: ["omeprazole"], emeset: ["ondansetron"],
  "glycomet gp": ["glimepiride", "metformin"], glycomet: ["metformin"], januvia: ["sitagliptin"],
  amlong: ["amlodipine"], amlokind: ["amlodipine"], "telma am": ["telmisartan", "amlodipine"], "telma h": ["telmisartan", "hydrochlorothiazide"],
  telma: ["telmisartan"], losar: ["losartan"], atorva: ["atorvastatin"], storvas: ["atorvastatin"], rosuvas: ["rosuvastatin"],
  thyronorm: ["levothyroxine"], eltroxin: ["levothyroxine"],
  cetzine: ["cetirizine"], alerid: ["cetirizine"], allegra: ["fexofenadine"], "montair lc": ["montelukast", "levocetirizine"], montair: ["montelukast"],
  shelcal: ["calcium", "vitamin d3"], "uprise d3": ["vitamin d3"], "orofer xt": ["iron", "folic acid"], becosules: ["b-complex vitamins"],
};

export const CLASS_NAMES = {
  nsaid: { hi: "दर्द की एक ही तरह की दवाएँ (NSAID)", en: "the same kind of painkiller (NSAID)" },
  ppi: { hi: "तेज़ाब कम करने वाली एक ही तरह की दवाएँ", en: "the same kind of acid medicine" },
  arb: { hi: "ब्लड प्रेशर की एक ही तरह की दवाएँ", en: "the same kind of blood pressure medicine" },
  statin: { hi: "कोलेस्ट्रॉल की एक ही तरह की दवाएँ", en: "the same kind of cholesterol medicine" },
  antihistamine: { hi: "एलर्जी की एक ही तरह की दवाएँ", en: "the same kind of allergy medicine" },
};

const norm = (s) => ` ${s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim()} `;
const BRAND_KEYS = Object.keys(BRANDS).sort((a, b) => b.length - a.length); // "pan d" before "pan"

/** Exact word match only. A near miss is never "corrected": a wrong medicine is worse than an unknown one. */
export function identify(name) {
  const n = norm(name);
  const brand = BRAND_KEYS.find((b) => n.startsWith(` ${b} `));
  if (brand) return { brand, ingredients: BRANDS[brand] };
  const found = Object.keys(INGREDIENTS).filter((i) => n.includes(norm(i)));
  return found.length ? { brand: null, ingredients: found } : null;
}
