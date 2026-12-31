import { INGREDIENTS, CLASS_NAMES, identify } from "./medicines.js";

const FORMS = /^\s*(?:\d+[.)]\s*)?(?:rx\s*[:.]?\s*)?(tab(?:let)?s?|cap(?:sule)?s?|syr(?:up)?|susp(?:ension)?|inj(?:ection)?|drops?|oint(?:ment)?|cream|gel|sachet|t|c)\b[.:]?\s+/i;
const FORM_KEY = { t: "tab", c: "cap", s: "syr", i: "inj", d: "drops", o: "cream", g: "cream" };
const formOf = (w) => {
  const x = w.toLowerCase();
  if (x.startsWith("cap") || x === "c") return "cap";
  if (x.startsWith("cream")) return "cream";
  if (x.startsWith("sach")) return "sachet";
  return FORM_KEY[x[0]];
};

const NUM = "(?:\\d+(?:\\.\\d+)?|½|1\\/2)";
const PATTERN = new RegExp(`(?<![\\d/.-])(${NUM})\\s*[-–—+]\\s*(${NUM})\\s*[-–—+]\\s*(${NUM})(?:\\s*[-–—+]\\s*(${NUM}))?(?![\\d/.-])`);
const toNum = (s) => (s === "½" || s === "1/2" ? 0.5 : Number(s));

// Latin shorthand. `times` = how many a day; the slip doesn't say which hours, so neither do we.
const CODES = [
  [/\b(?:sos|p\.?r\.?n\.?|as needed|when required|if needed)\b/i, { sos: true }],
  [/\b(?:h\.?s\.?|at bed ?time|at night)\b/i, { slots: { night: 1 } }],
  [/\b(?:q\.?i\.?d\.?|q\.?d\.?s\.?|four times)\b/i, { times: 4 }],
  [/\b(?:t\.?d\.?s\.?|t\.?i\.?d\.?|thrice|three times)\b/i, { times: 3 }],
  [/\b(?:b\.?d\.?|b\.?i\.?d\.?|twice)\b/i, { times: 2 }],
  [/\b(?:o\.?d\.?|once (?:a day|daily)|once)\b/i, { times: 1 }],
];
const WEEKLY = /\b(?:once (?:a |per )?week(?:ly)?|weekly|every week)\b/i;

export function parseSchedule(line) {
  if (WEEKLY.test(line)) return { weekly: true };
  const m = line.match(PATTERN);
  const sos = CODES[0][0].test(line);
  if (m) {
    const n = m.slice(1).filter((x) => x !== undefined).map(toNum);
    const slots = n.length === 4
      ? { morning: n[0], noon: n[1], evening: n[2], night: n[3] }
      : { morning: n[0], noon: n[1], night: n[2] };
    const total = n.reduce((a, b) => a + b, 0);
    if (total > 0 && n.every((x) => x <= 4)) return { slots, sos };
  }
  const hit = CODES.find(([re]) => re.test(line));
  return hit ? { ...hit[1] } : null;
}

export function parseDuration(line) {
  const m = line.match(/(?:x|×|for)?\s*(\d{1,3})\s*[-\s]?(days?|d|weeks?|wks?|months?|mths?)\b/i) || line.match(/(\d{1,2})\s*\/\s*(7|52|12)\b/);
  if (!m) return null;
  const n = Number(m[1]); const u = m[2].toLowerCase();
  if (!n) return null;
  if (u === "7" || u.startsWith("d")) return { n, unit: "day" };
  if (u === "52" || u.startsWith("w")) return { n, unit: "week" };
  return { n, unit: "month" };
}

export function parseFood(line) {
  if (/\b(?:empty stomach|before (?:food|meals?|breakfast)|a\.?c\.?)\b/i.test(line)) return "before";
  if (/\b(?:after (?:food|meals?|breakfast|dinner|lunch)|p\.?c\.?)\b/i.test(line)) return "after";
  if (/\bwith (?:food|meals?)\b/i.test(line)) return "with";
  return null;
}

/** The name ends where the first instruction starts. */
function splitName(rest) {
  const cuts = [PATTERN, WEEKLY, ...CODES.map(([re]) => re), /(?:\bx|×|\bfor)\s*\d+\s*(?:d|w|m)/i, /\b(?:after|before|with|empty|for)\b/i, /\b\d{1,3}\s*(?:days?|weeks?|months?)\b/i]
    .map((re) => rest.search(re)).filter((i) => i > 0);
  const name = rest.slice(0, cuts.length ? Math.min(...cuts) : rest.length);
  return name.replace(/[\s,;:|–—-]+$/, "").trim();
}

export function parsePrescriptionLine(raw) {
  const line = raw.replace(/\s+/g, " ").trim();
  if (!line || /\[\?\]/.test(line)) return line ? { raw: line, unclear: true } : null;
  const f = line.match(FORMS);
  const rest = f ? line.slice(f[0].length) : line.replace(/^\d+[.)]\s*/, "");
  const known = identify(rest);
  const schedule = parseSchedule(line);
  if (!f && !known) return null;                 // a doctor's name, an address, a date
  if (!f && !schedule && !/\d/.test(rest)) return null; // "take less paracetamol" in a note
  return {
    raw: line, form: f ? formOf(f[1]) : null, name: splitName(rest) || rest, known,
    schedule, duration: parseDuration(line), food: parseFood(line),
  };
}

export const parsePrescription = (text) => text.split(/\r?\n/).map(parsePrescriptionLine).filter(Boolean);

/** Two entries with one ingredient, or two of one family. Points it out; the pharmacist or doctor decides. */
export function findOverlaps(meds) {
  const out = []; const withIng = meds.filter((m) => m.known);
  const by = (key) => {
    const map = new Map();
    withIng.forEach((m) => new Set(m.known.ingredients.map(key).filter(Boolean)).forEach((k) => map.set(k, [...(map.get(k) || []), m])));
    return [...map].filter(([, list]) => list.length > 1);
  };
  const same = by((i) => i);
  same.forEach(([ingredient, list]) => out.push({ kind: "ingredient", ingredient, names: list.map((m) => m.name) }));
  by((i) => INGREDIENTS[i].cls).forEach(([cls, list]) => {
    const names = list.map((m) => m.name);
    if (!same.some(([i, l]) => INGREDIENTS[i].cls === cls && l.length === list.length)) out.push({ kind: "class", cls, label: CLASS_NAMES[cls], names });
  });
  return out;
}

export const isAntibiotic = (m) => !!m.known?.ingredients.some((i) => INGREDIENTS[i].antibiotic);
