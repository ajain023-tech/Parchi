// All sentences the app shows or reads aloud, in Hindi and English.
import { INGREDIENTS } from "./medicines.js";

export const SLOT = {
  morning: { hi: "सुबह", en: "Morning" }, noon: { hi: "दोपहर", en: "Afternoon" },
  evening: { hi: "शाम", en: "Evening" }, night: { hi: "रात", en: "Night" },
};
const FORM = {
  tab: { hi: "गोली", en: ["tablet", "tablets"] }, cap: { hi: "कैप्सूल", en: ["capsule", "capsules"] }, syr: { hi: "खुराक", en: ["dose", "doses"] },
  inj: { hi: "इंजेक्शन", en: ["injection", "injections"] }, drops: { hi: "खुराक", en: ["dose", "doses"] }, cream: { hi: "बार", en: ["time", "times"] }, sachet: { hi: "पाउच", en: ["sachet", "sachets"] },
};
const UNIT = { day: { hi: "दिन", en: ["day", "days"] }, week: { hi: "हफ़्ते", en: ["week", "weeks"] }, month: { hi: "महीने", en: ["month", "months"] } };
const qtyText = (n, lang) => (n === 0.5 ? (lang === "hi" ? "आधी" : "half a") : n === 1.5 ? (lang === "hi" ? "डेढ़" : "1½") : String(n));
export const dose = (n, form, lang) => {
  const f = FORM[form] || { hi: "खुराक", en: ["dose", "doses"] };
  return `${qtyText(n, lang)} ${lang === "hi" ? f.hi : f.en[n > 1 ? 1 : 0]}`;
};

export function purpose(m, lang, aiUse) {
  if (m.known) return [...new Set(m.known.ingredients.map((i) => INGREDIENTS[i][lang]))].join(lang === "hi" ? "; " : "; ");
  return aiUse?.[lang] || null;
}
export function scheduleText(m, lang) {
  const s = m.schedule; const hi = lang === "hi";
  if (!s) return hi ? "कब लेनी है, यह पर्ची में साफ़ नहीं है। डॉक्टर या फ़ार्मासिस्ट से पूछें।" : "The slip doesn't clearly say when to take it. Ask the doctor or pharmacist.";
  if (s.weekly) return hi ? "हफ़्ते में एक बार, रोज़ नहीं।" : "Once a week, not every day.";
  let t = "";
  if (s.slots) t = Object.entries(s.slots).filter(([, n]) => n).map(([k, n]) => `${SLOT[k][lang]} ${dose(n, m.form, lang)}`).join(", ");
  else if (s.times) t = hi ? `दिन में ${s.times} बार। सही समय फ़ार्मासिस्ट से पूछकर लिख लें।` : `${s.times === 1 ? "Once" : `${s.times} times`} a day. Ask the pharmacist which hours, and write them down.`;
  if (s.sos) t = `${hi ? "सिर्फ़ ज़रूरत पड़ने पर, रोज़ नहीं" : "Only when needed, not every day"}${t ? ` (${t})` : ""}. ${hi ? "एक दिन में ज़्यादा से ज़्यादा कितनी, यह पूछ लें।" : "Ask the most you can take in a day."}`;
  return t;
}
export const foodText = (f, lang) => f && ({ before: { hi: "खाने से पहले", en: "Before food" }, after: { hi: "खाने के बाद", en: "After food" }, with: { hi: "खाने के साथ", en: "With food" } })[f][lang];
export const durationText = (d, lang) => {
  if (!d) return lang === "hi" ? "कितने दिन, यह नहीं लिखा" : "Number of days not written";
  return lang === "hi" ? `${d.n} ${d.n === 1 ? { day: "दिन", week: "हफ़्ता", month: "महीना" }[d.unit] : UNIT[d.unit].hi} तक` : `For ${d.n} ${UNIT[d.unit].en[d.n > 1 ? 1 : 0]}`;
};
export function overlapText(o, lang) {
  const names = o.names.join(lang === "hi" ? " और " : " and ");
  if (o.kind === "ingredient") return lang === "hi"
    ? `${names}: इनमें एक ही दवा है (${o.ingredient})। साथ लेने से पहले डॉक्टर या फ़ार्मासिस्ट से पूछें।`
    : `${names} contain the same medicine (${o.ingredient}). Ask the doctor or pharmacist before taking them together.`;
  return lang === "hi" ? `${names}: ये ${o.label.hi} हैं। क्या दोनों लेनी हैं, डॉक्टर या फ़ार्मासिस्ट से पूछें।` : `${names} are ${o.label.en}. Ask the doctor or pharmacist if you should take both.`;
}
export const STATUS = {
  low: { hi: "सीमा से कम", en: "Below the range" }, high: { hi: "सीमा से ज़्यादा", en: "Above the range" },
  ok: { hi: "सीमा के अंदर", en: "Within the range" }, unknown: { hi: "सीमा नहीं छपी", en: "No range printed" },
};
export function labText(l, lang) {
  const about = l.about[lang];
  if (lang === "hi") return `यह जाँच बताती है: ${about}। ${l.status === "unknown" ? "रिपोर्ट में सामान्य सीमा नहीं दिखी, इसलिए कम या ज़्यादा नहीं कह सकते।" : l.status === "ok" ? "आपका नतीजा रिपोर्ट में छपी सीमा के अंदर है।" : `आपका नतीजा रिपोर्ट में छपी सीमा से ${l.status === "low" ? "कम" : "ज़्यादा"} है। इसका कारण डॉक्टर बताएँगे।`}`;
  return `This test looks at: ${about}. ${l.status === "unknown" ? "No normal range was found on the report, so we can't say if it is low or high." : l.status === "ok" ? "Your result is inside the range printed on the report." : `Your result is ${l.status === "low" ? "below" : "above"} the range printed on the report. A doctor can tell you why.`}`;
}
