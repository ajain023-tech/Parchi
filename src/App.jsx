import { useEffect, useRef, useState } from "react";
import { hasAI, shrink, readWithAI, readOnDevice } from "./lib/read.js";
import { parsePrescription, findOverlaps, isAntibiotic } from "./lib/prescription.js";
import { parseLabs } from "./lib/labs.js";
import { SLOT, STATUS, dose, purpose, scheduleText, foodText, durationText, overlapText, labText } from "./lib/words.js";

const SAMPLES = {
  rx: "Tab Dolo 650 mg 1-1-1 x 3 days after food\nTab Combiflam 1-0-1 x 3 days after food\nTab Azithral 500 mg 1-0-0 x 3 days\nCap Pan D 1-0-0 x 5 days before food\nTab Montair LC 0-0-1 x 7 days\nTab Shelcal 500 OD",
  lab: "Haemoglobin 9.8 g/dL 12.0 - 15.0\nWBC Count 8,200 /cumm 4,000 - 11,000\nPlatelet Count 2,40,000 /cumm 1,50,000 - 4,10,000\nHbA1c 7.4 % 4.0 - 5.6\nTotal Cholesterol 186 mg/dL < 200\nVitamin B12 180 pg/mL 211 - 911\nSerum Creatinine 0.9 mg/dL",
};
const T = {
  hi: {
    lead: "डॉक्टर की पर्ची या जाँच रिपोर्ट, आसान हिंदी में", sub: "फ़ोटो लें। Parchi उसे पढ़कर बताएगी कि कौन सी दवा कब लेनी है, या रिपोर्ट में क्या कम-ज़्यादा है।",
    photo: "पर्ची या रिपोर्ट की फ़ोटो लें", type: "फ़ोटो नहीं है? टाइप करें", tryit: "नमूना देखें:", rx: "दवा की पर्ची", lab: "जाँच रिपोर्ट",
    how: "फ़ोटो कैसे पढ़ें?", ai: "AI से", aiNote: "हाथ की लिखावट के लिए बेहतर। फ़ोटो Google Gemini को भेजी जाती है। हम उसे सेव नहीं करते।", dev: "इसी फ़ोन पर", devNote: "फ़ोटो कहीं नहीं जाती। सिर्फ़ साफ़ छपे हुए अक्षर पढ़ पाता है।",
    reading: "पढ़ रहे हैं…", check: "क्या हमने सही पढ़ा?", checkSub: "हर लाइन को असली कागज़ से मिलाएँ। गलती हो तो यहीं ठीक करें। [?] मतलब वह हिस्सा पढ़ा नहीं गया।",
    text: "पढ़े गए शब्द", go: "सही है, अब समझाएँ", back: "नई पर्ची", edit: "शब्द ठीक करें", listen: "सुनें", stop: "रोकें", print: "चार्ट प्रिंट करें",
    chart: "रोज़ का चार्ट", chartNote: "इस चार्ट में सिर्फ़ वे दवाएँ हैं जिनका समय पर्ची में साफ़ लिखा है।", ask: "पहले यह पूछ लें", meds: "हर दवा", labs: "आपके नतीजे", unclear: "यह लाइन पढ़ी नहीं गई। अंदाज़ा न लगाएँ, फ़ार्मासिस्ट को असली कागज़ दिखाएँ।",
    unknown: "यह दवा हमारी सूची में नहीं है। किस लिए है, फ़ार्मासिस्ट से पूछें।", aiUse: "AI का बताया हुआ, फ़ार्मासिस्ट से पक्का करें", forWhat: "आम तौर पर:", contains: "इसमें है:",
    antibiotic: "यह एंटीबायोटिक है। जितने दिन लिखा है उतने दिन लें। तबीयत ठीक लगे तब भी डॉक्टर से पूछे बिना बंद न करें।", none: "इसमें कोई दवा या जाँच नहीं पहचानी गई। शब्द ठीक करें, जैसे: Tab Dolo 650 1-0-1 x 3 days",
    noText: "फ़ोटो से कुछ नहीं पढ़ा गया। रोशनी में, सीधे ऊपर से दोबारा फ़ोटो लें, या टाइप करें।", err: "फ़ोटो पढ़ी नहीं जा सकी। दोबारा कोशिश करें, या टाइप करें।", busy: "अभी बहुत लोग इस्तेमाल कर रहे हैं। एक मिनट बाद कोशिश करें।",
    safe: "Parchi सिर्फ़ कागज़ पर लिखी बात समझाती है। यह बीमारी नहीं बताती और दवा बदलने को नहीं कहती। मशीन गलत पढ़ सकती है, इसलिए दवा लेने से पहले डॉक्टर या फ़ार्मासिस्ट से पक्का करें।",
    urgent: "लैब ने इस नतीजे को “critical” लिखा है। आज ही डॉक्टर से बात करें।", out: (n, t) => `${t} में से ${n} नतीजे छपी सीमा से बाहर हैं`, allin: "जिन नतीजों की सीमा छपी है, वे सब सीमा के अंदर हैं", range: "छपी सीमा", novoice: "इस फ़ोन में हिंदी आवाज़ नहीं मिली।", photoAlt: "आपकी फ़ोटो",
    labAsk: ["इनका कारण क्या हो सकता है?", "क्या जाँच दोबारा करानी है? कब?", "क्या खाने-पीने या दवा में कुछ बदलना है?"], labAskHead: "डॉक्टर से ये पूछें",
    nothing: "इस समय कुछ नहीं लिखा", skipped: "ये लाइनें हम नहीं समझ पाए", skippedNote: "अगर इनमें कोई दवा या जाँच है, तो शब्द ठीक करें या फ़ार्मासिस्ट को दिखाएँ।",
  },
  en: {
    lead: "Your prescription or lab report, in simple words", sub: "Take a photo. Parchi reads it and tells you which medicine to take when, or which results are high or low.",
    photo: "Take a photo of the slip or report", type: "No photo? Type it", tryit: "See a sample:", rx: "Prescription", lab: "Lab report",
    how: "How should we read the photo?", ai: "With AI", aiNote: "Better for handwriting. The photo is sent to Google Gemini. We don't save it.", dev: "On this phone", devNote: "The photo goes nowhere. Only reads clear printed text.",
    reading: "Reading…", check: "Did we read it right?", checkSub: "Compare every line with the real paper and fix mistakes here. [?] means that part couldn't be read.",
    text: "Words we read", go: "It's right, explain it", back: "New slip", edit: "Fix the words", listen: "Listen", stop: "Stop", print: "Print the chart",
    chart: "Daily chart", chartNote: "Only medicines whose time is clearly written on the slip are in this chart.", ask: "Ask about this first", meds: "Each medicine", labs: "Your results", unclear: "We couldn't read this line. Don't guess. Show the real paper to a pharmacist.",
    unknown: "This medicine isn't in our list. Ask the pharmacist what it is for.", aiUse: "Written by AI, confirm with a pharmacist", forWhat: "Usually for:", contains: "Contains:",
    antibiotic: "This is an antibiotic. Take it for the number of days written. Don't stop without asking the doctor, even if you feel better.", none: "We didn't recognise a medicine or a test. Fix the words, for example: Tab Dolo 650 1-0-1 x 3 days",
    noText: "Nothing could be read. Take the photo again in good light from straight above, or type it.", err: "The photo couldn't be read. Try again, or type it.", busy: "Too many people are using this now. Try again in a minute.",
    safe: "Parchi only explains what is written on the paper. It doesn't diagnose or tell you to change a medicine. Machines can misread, so confirm with a doctor or pharmacist before taking anything.",
    urgent: "The lab marked this result “critical”. Speak to a doctor today.", out: (n, t) => `${n} of ${t} results are outside the printed range`, allin: "Every result with a printed range is inside it", range: "Printed range", novoice: "No voice for this language was found on this device.", photoAlt: "Your photo",
    labAsk: ["What could be causing these?", "Should I repeat the test? When?", "Should I change anything in my food or medicines?"], labAskHead: "Ask your doctor",
    nothing: "Nothing written for this time", skipped: "Lines we didn't understand", skippedNote: "If one of these is a medicine or a test, fix the words or show it to a pharmacist.",
  },
};

export default function App() {
  const [lang, setLang] = useState("hi");
  const [step, setStep] = useState("start");
  const [text, setText] = useState("");
  const [uses, setUses] = useState([]);
  const [photo, setPhoto] = useState(null);
  const [ai, setAi] = useState(false);
  const [mode, setMode] = useState("device");
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");
  const top = useRef(null);
  const t = T[lang];
  useEffect(() => { hasAI().then((yes) => { setAi(yes); if (yes) setMode("ai"); }); }, []);
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  useEffect(() => { window.speechSynthesis?.cancel(); if (step !== "start") { window.scrollTo(0, 0); top.current?.focus(); } }, [step]);

  async function onPhoto(e) {
    const file = e.target.files[0]; e.target.value = "";
    if (!file) return;
    setError(""); setProgress(0); setStep("reading");
    try {
      const url = await shrink(file); setPhoto(url);
      let out = ""; let use = [];
      if (mode === "ai") { const r = await readWithAI(url); out = r.lines.map((l) => l.text).join("\n"); use = r.lines; }
      else out = (await readOnDevice(url, setProgress)).split("\n").map((l) => l.trim()).filter(Boolean).join("\n");
      if (!out) { setError(t.noText); setStep("start"); return; }
      setText(out); setUses(use); setStep("check");
    } catch (err) { setError(err.message === "busy" ? t.busy : t.err); setStep("start"); }
  }
  const type = (v) => { setPhoto(null); setUses([]); setError(""); setText(v); setStep("check"); };
  const reset = () => { setPhoto(null); setText(""); setUses([]); setError(""); setStep("start"); };

  return (
    <>
      <header className="bar">
        <button className="brand" onClick={reset} aria-label="Parchi, home"><b>पर्ची</b><span>Parchi</span></button>
        <div className="langs" role="group" aria-label="Language">
          {["hi", "en"].map((l) => <button key={l} aria-pressed={lang === l} onClick={() => { window.speechSynthesis?.cancel(); setLang(l); }}>{l === "hi" ? "हिंदी" : "English"}</button>)}
        </div>
      </header>
      <main ref={top} tabIndex={-1}>
        {step === "start" && (
          <section className="start">
            <h1>{t.lead}</h1><p className="sub">{t.sub}</p>
            {error && <p className="error" role="alert">{error}</p>}
            {ai && (
              <fieldset className="modes"><legend>{t.how}</legend>
                {[["ai", t.ai, t.aiNote], ["device", t.dev, t.devNote]].map(([k, name, note]) => (
                  <label key={k} className={mode === k ? "on" : ""}><input type="radio" name="mode" checked={mode === k} onChange={() => setMode(k)} /><span><b>{name}</b><small>{note}</small></span></label>
                ))}
              </fieldset>
            )}
            <label className="primary photo">{t.photo}<input type="file" accept="image/*" onChange={onPhoto} /></label>
            {!ai && <p className="hint">{t.devNote}</p>}
            <button className="plain" onClick={() => type("")}>{t.type}</button>
            <div className="samples"><span>{t.tryit}</span><button onClick={() => type(SAMPLES.rx)}>{t.rx}</button><button onClick={() => type(SAMPLES.lab)}>{t.lab}</button></div>
          </section>
        )}
        {step === "reading" && <section className="reading" role="status"><div className="scan">{photo && <img src={photo} alt="" />}</div><p>{t.reading} {mode === "device" && progress > 0 ? `${Math.round(progress * 100)}%` : ""}</p></section>}
        {step === "check" && (
          <section>
            <h1>{t.check}</h1><p className="sub">{t.checkSub}</p>
            <div className={photo ? "two" : ""}>
              {photo && <a href={photo} target="_blank" rel="noreferrer"><img className="paper" src={photo} alt={t.photoAlt} /></a>}
              <div><label className="lbl" htmlFor="words">{t.text}</label>
                <textarea id="words" lang="en" spellCheck="false" value={text} onChange={(e) => setText(e.target.value)} rows={Math.max(6, text.split("\n").length + 1)} placeholder={"Tab Dolo 650 1-0-1 x 3 days\nHaemoglobin 9.8 g/dL 12 - 15"} /></div>
            </div>
            <div className="row"><button className="primary" disabled={!text.trim()} onClick={() => setStep("result")}>{t.go}</button><button className="plain" onClick={reset}>{t.back}</button></div>
          </section>
        )}
        {step === "result" && <Result {...{ text, uses, lang, t, reset }} edit={() => setStep("check")} />}
      </main>
      <footer>{t.safe}</footer>
    </>
  );
}

function Result({ text, uses, lang, t, reset, edit }) {
  // A lab test and a medicine can share a word (calcium, iron): a line that has a dose form is a medicine.
  const meds = []; const labs = []; const skipped = [];
  text.split("\n").forEach((line) => {
    const m = parsePrescription(line)[0]; const l = parseLabs(line)[0];
    if (m && (m.form || !l)) meds.push(m); else if (l) labs.push(l); else if (line.trim()) skipped.push(line.trim());
  });
  const good = meds.filter((m) => !m.unclear);
  const overlaps = findOverlaps(good);
  const aiUse = (m) => { const u = uses.find((x) => x.text === m.raw); return u && u.use_hi && u.use_en ? { hi: u.use_hi, en: u.use_en } : null; };
  if (!meds.length && !labs.length) return <section><p className="error" role="alert">{t.none}</p><button className="primary" onClick={edit}>{t.edit}</button></section>;

  const speech = [
    ...overlaps.map((o) => overlapText(o, lang)),
    ...meds.map((m) => (m.unclear ? t.unclear : [m.name, purpose(m, lang, null) && `${t.forWhat} ${purpose(m, lang, null)}`, scheduleText(m, lang), foodText(m.food, lang), durationText(m.duration, lang)].filter(Boolean).join(". "))),
    ...labs.map((l) => (l.unclear ? t.unclear : `${l.name}. ${labText(l, lang)}${l.urgent ? ` ${t.urgent}` : ""}`)),
  ];
  return (
    <section className="result">
      <div className="row tools"><Speak parts={speech} lang={lang} t={t} />{good.some((m) => m.schedule?.slots) && <button className="plain" onClick={() => window.print()}>{t.print}</button>}<button className="plain" onClick={edit}>{t.edit}</button><button className="plain" onClick={reset}>{t.back}</button></div>
      {overlaps.length > 0 && <div className="warn"><h2>{t.ask}</h2>{overlaps.map((o, i) => <p key={i}>{overlapText(o, lang)}</p>)}</div>}
      {good.some((m) => m.schedule?.slots) && <Chart meds={good} lang={lang} t={t} />}
      {meds.length > 0 && <><h2>{t.meds}</h2><ul className="cards">{meds.map((m, i) => <Med key={i} {...{ m, lang, t }} ai={m.unclear || m.known ? null : aiUse(m)} />)}</ul></>}
      {labs.length > 0 && <Labs {...{ labs, lang, t }} />}
      {skipped.length > 0 && <div className="skipped"><h2>{t.skipped}</h2><p>{t.skippedNote}</p><ul lang="en">{skipped.map((x, i) => <li key={i}>{x}</li>)}</ul></div>}
    </section>
  );
}

function Chart({ meds, lang, t }) {
  const rows = meds.filter((m) => m.schedule?.slots && !m.schedule.sos);
  if (!rows.length) return null;
  const slots = ["morning", "noon", "evening", "night"].filter((s) => s !== "evening" || rows.some((m) => m.schedule.slots.evening));
  return (
    <div className="chart"><h2>{t.chart}</h2>
      <div className={`slots n${slots.length}`}>{slots.map((s) => (
        <div key={s} className={`slot ${s}`}><h3><Sky slot={s} />{SLOT[s][lang]}</h3>
          <ul>{rows.filter((m) => m.schedule.slots[s]).map((m, i) => <li key={i}><b lang="en">{m.name}</b><span>{dose(m.schedule.slots[s], m.form, lang)}{m.food ? `, ${foodText(m.food, lang).toLowerCase()}` : ""}</span></li>)}</ul>
          {!rows.some((m) => m.schedule.slots[s]) && <p>{t.nothing}</p>}</div>
      ))}</div><p className="hint">{t.chartNote}</p></div>
  );
}

function Sky({ slot }) {
  const p = { morning: <><path d="M4 22h24" /><path d="M9 22a7 7 0 0 1 14 0" fill="currentColor" /><path d="M16 6v4M6 12l3 2M26 12l-3 2" /></>, noon: <><circle cx="16" cy="16" r="6" fill="currentColor" /><path d="M16 3v4M16 25v4M3 16h4M25 16h4M7 7l3 3M22 22l3 3M25 7l-3 3M10 22l-3 3" /></>, evening: <><path d="M4 20h24M8 25h16" /><path d="M9 20a7 7 0 0 1 14 0" fill="currentColor" /></>, night: <path d="M21 5a11 11 0 1 0 6 17A10 10 0 0 1 21 5z" fill="currentColor" /> }[slot];
  return <svg viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">{p}</svg>;
}

function Med({ m, lang, t, ai }) {
  if (m.unclear) return <li className="card unclear"><h3 lang="en">{m.raw}</h3><p>{t.unclear}</p></li>;
  const why = purpose(m, lang, ai);
  return (
    <li className="card"><h3 lang="en">{m.name}</h3>
      <p>{why ? <>{t.forWhat} <b>{why}</b>{ai && <small className="tag">{t.aiUse}</small>}</> : t.unknown}</p>
      {m.known && <p className="muted">{t.contains} <span lang="en">{m.known.ingredients.join(" + ")}</span></p>}
      <p className="when">{scheduleText(m, lang)}</p>
      <p className="chips">{m.food && <span>{foodText(m.food, lang)}</span>}<span className={m.duration ? "" : "miss"}>{durationText(m.duration, lang)}</span></p>
      {isAntibiotic(m) && <p className="note">{t.antibiotic}</p>}
    </li>
  );
}

function Labs({ labs, lang, t }) {
  const ok = labs.filter((l) => !l.unclear); const out = ok.filter((l) => l.status === "low" || l.status === "high");
  const rated = ok.filter((l) => l.status !== "unknown").length;
  return (
    <><h2>{t.labs}</h2>{rated > 0 && <p className="sum">{out.length ? t.out(out.length, ok.length) : t.allin}</p>}
      <ul className="cards">{[...labs].sort((a, b) => rank(a) - rank(b)).map((l, i) => (l.unclear ? <li key={i} className="card unclear"><h3 lang="en">{l.raw}</h3><p>{t.unclear}</p></li> : (
        <li key={i} className={`card lab ${l.status}`}><div className="head"><h3 lang="en">{l.name}</h3><span className="st">{STATUS[l.status][lang]}</span></div>
          <p className="val"><b>{l.valueText}</b> {l.unit}{l.range && <span className="muted"> {t.range}: {l.range.text}</span>}</p><Scale l={l} /><p>{labText(l, lang)}</p>{l.urgent && <p className="note">{t.urgent}</p>}</li>
      )))}</ul>
      {out.length > 0 && <div className="ask"><h2>{t.labAskHead}</h2><ul>{t.labAsk.map((q) => <li key={q}>{q}</li>)}</ul></div>}</>
  );
}
const rank = (l) => (l.urgent ? 0 : l.unclear ? 2 : { low: 1, high: 1, unknown: 3, ok: 4 }[l.status]);

/** The middle band is the printed range. Drawn only when the report prints both ends. */
function Scale({ l }) {
  if (l.range?.low === undefined || l.range?.high === undefined) return null;
  const { low, high } = l.range; const x = Math.max(3, Math.min(97, 30 + ((l.value - low) / (high - low)) * 40));
  return <div className="scale" aria-hidden="true"><i /><em style={{ left: `${x}%` }} /></div>;
}

function Speak({ parts, lang, t }) {
  const [on, setOn] = useState(false); const [miss, setMiss] = useState(false);
  const synth = window.speechSynthesis;
  useEffect(() => { setOn(false); setMiss(false); return () => synth?.cancel(); }, [lang]);
  if (!synth) return null;
  const go = () => {
    if (on) { synth.cancel(); setOn(false); return; }
    const voices = synth.getVoices(); const voice = voices.find((v) => v.lang.toLowerCase().startsWith(lang === "hi" ? "hi" : "en-in")) || (lang === "en" && voices.find((v) => v.lang.startsWith("en")));
    if (!voice) { setMiss(true); return; }
    synth.cancel(); setOn(true);
    parts.forEach((p, i) => { const u = new SpeechSynthesisUtterance(p); u.voice = voice; u.lang = voice.lang; u.rate = 0.9; if (i === parts.length - 1) u.onend = () => setOn(false); synth.speak(u); });
  };
  return <><button className="primary listen" onClick={go}>{on ? t.stop : t.listen}</button>{miss && <span role="status" className="hint">{t.novoice}</span>}</>;
}
