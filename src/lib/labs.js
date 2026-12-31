// What each test looks at. No normal ranges here on purpose: labs differ, so only the range printed on the report is used.
const T = (re, hi, en) => ({ re, hi, en });
export const TESTS = [
  T(/\b(?:hba[1l]c|glycated h|glycosylated h|a1c)/i, "पिछले लगभग 3 महीने की औसत शुगर", "average blood sugar over about 3 months"),
  T(/\b(?:mchc|mch|mcv|rdw)\b/i, "लाल रक्त कोशिकाओं का आकार और उनमें हीमोग्लोबिन", "the size of red blood cells and the haemoglobin in them"),
  T(/\b(?:ha?emoglobin|hb|hgb)\b/i, "खून में ऑक्सीजन ले जाने वाला हीमोग्लोबिन", "haemoglobin, which carries oxygen in the blood"),
  T(/\b(?:platelets?|plt)\b/i, "खून जमाने में मदद करने वाली प्लेटलेट", "platelets, which help blood clot"),
  T(/\b(?:wbc|tlc|total leu[ck]ocyte|white blood)/i, "संक्रमण से लड़ने वाली सफ़ेद रक्त कोशिकाएँ", "white blood cells, which fight infection"),
  T(/\b(?:rbc|red blood)/i, "लाल रक्त कोशिकाओं की संख्या", "the number of red blood cells"),
  T(/\b(?:esr|crp|c[- ]reactive)/i, "शरीर में सूजन या संक्रमण का संकेत", "a sign of swelling or infection in the body"),
  T(/\b(?:glucose|sugar|fbs|ppbs|rbs)\b/i, "खून में शुगर", "sugar in the blood"),
  T(/\b(?:hdl)\b/i, "“अच्छा” कोलेस्ट्रॉल", "“good” cholesterol"),
  T(/\b(?:v?ldl)\b/i, "“खराब” कोलेस्ट्रॉल", "“bad” cholesterol"),
  T(/\btriglycerides?\b/i, "खून में एक तरह की चर्बी", "a kind of fat in the blood"),
  T(/\bcholesterol\b/i, "खून में कुल कोलेस्ट्रॉल", "total cholesterol in the blood"),
  T(/\b(?:creatinine|urea|bun|egfr)\b/i, "गुर्दे (किडनी) कैसे काम कर रहे हैं", "how well the kidneys are working"),
  T(/\buric acid\b/i, "खून में यूरिक एसिड", "uric acid in the blood"),
  T(/\b(?:sgpt|alt|sgot|ast|bilirubin|alkaline phosphatase|alp|ggt|albumin)\b/i, "जिगर (लिवर) की जाँच", "a liver test"),
  T(/\b(?:tsh|t3|t4|ft3|ft4|thyroid)\b/i, "थायरॉइड ग्रंथि का काम", "how the thyroid gland is working"),
  T(/\b(?:vitamin|vit\.?)\s*d\b|25[- ]?oh/i, "हड्डियों के लिए ज़रूरी विटामिन डी", "vitamin D, needed for bones"),
  T(/\b(?:vitamin|vit\.?)\s*b\s*-?12\b/i, "नसों और खून के लिए ज़रूरी विटामिन बी12", "vitamin B12, needed for nerves and blood"),
  T(/\b(?:ferritin|iron|tibc)\b/i, "शरीर में आयरन", "iron in the body"),
  T(/\b(?:sodium|potassium|chloride)\b/i, "खून में ज़रूरी नमक", "important salts in the blood"),
  T(/\bcalcium\b/i, "खून में कैल्शियम", "calcium in the blood"),
];

const N = "(\\d{1,3}(?:,\\d{2,3})+(?:\\.\\d+)?|\\d+(?:\\.\\d+)?)";
const num = (s) => Number(s.replace(/,/g, ""));
const RANGE = new RegExp(`${N}\\s*(?:-|–|—|to)\\s*${N}`, "i");
const BELOW = new RegExp(`(?:<\\s*=?|≤|up ?to|less than|below)\\s*${N}`, "i");
const ABOVE = new RegExp(`(?:>\\s*=?|≥|more than|above|greater than)\\s*${N}`, "i");

export function parseRange(s) {
  let m = s.match(RANGE);
  if (m) return num(m[1]) < num(m[2]) ? { low: num(m[1]), high: num(m[2]), text: m[0], index: m.index } : null;
  m = s.match(BELOW); if (m) return { high: num(m[1]), text: m[0], index: m.index };
  m = s.match(ABOVE); if (m) return { low: num(m[1]), text: m[0], index: m.index };
  return null;
}

/** "Haemoglobin 9.8 L g/dL 12.0 - 15.0" */
export function parseLabLine(raw) {
  const line = raw.replace(/[|\t]/g, " ").replace(/\s+/g, " ").trim();
  if (!line) return null;
  const test = TESTS.map((t) => ({ t, m: line.match(t.re) })).filter((x) => x.m).sort((a, b) => a.m.index - b.m.index)[0];
  if (!test) return null;
  if (/\[\?\]/.test(line)) return { raw: line, unclear: true };
  // Skip digits that belong to the test's name (B12, T3, 25-OH) before looking for the value.
  const from = test.m.index + test.m[0].length;
  const tail = line.slice(from);
  const v = tail.match(new RegExp(`(?:^|[\\s:=(])${N}(?![\\d.,]*[a-z]?\\s*(?:hrs?|hours?)\\b)(?!\\s*(?:-|–|—|to)\\s*\\d)`, "i"));
  const first = parseRange(tail);
  // A test with numbers we can't place is shown as "couldn't read", never dropped silently.
  if (!v || (first && first.index <= v.index + 1)) return /\d/.test(tail) ? { raw: line, unclear: true } : null;
  const valueAt = v.index + v[0].length;
  const after = tail.slice(valueAt);
  const range = parseRange(after);
  const unitText = (range ? after.slice(0, range.index) : after).replace(/\b(?:high|low|h|l|critical|panic)\b\*?/gi, "").replace(/[*()[\]]/g, "").trim();
  const value = num(v[1]);
  let status = "unknown";
  if (range) status = range.low !== undefined && value < range.low ? "low" : range.high !== undefined && value > range.high ? "high" : "ok";
  return {
    raw: line, name: (line.slice(0, from) + tail.slice(0, v.index)).replace(/[\s:=(.-]+$/, ""), about: test.t,
    value, valueText: v[1], unit: unitText.split(" ")[0] || "", range, status, urgent: /\b(?:critical|panic)\b/i.test(line),
  };
}

export const parseLabs = (text) => text.split(/\r?\n/).map(parseLabLine).filter(Boolean);
