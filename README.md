# Parchi (पर्ची)

**Live demo:** https://ajain023-tech.github.io/Parchi/

Take a photo of a prescription or lab report and get it explained in simple Hindi or English: what each medicine is usually for, when to take it, and which results are outside the lab's printed range. It can read the answer aloud and print a daily chart.

Made by team AY1213 (Anushka Jain, Yug Thakral, JIIT Noida) for **Hacknexus**, healthcare domain. Started on 31 December 2026, during the submission round.

## How it works

1. **Read.** With AI (Gemini, for handwriting) or on the phone itself (Tesseract, for clear print; the photo never leaves the device).
2. **Check.** The person compares every line with the real paper and fixes mistakes.
3. **Explain.** Plain code, not the AI, works out timings, repeated medicines and high/low results.

## Safety choices

- The AI only copies text. If it can't read a part, it writes `[?]`, and the app says to ask a pharmacist.
- A medicine name is matched exactly. A near miss is shown as unknown, never "corrected".
- "BD" means twice a day. The slip doesn't give the hours, so the app doesn't invent them.
- Results are compared only with the range printed on that report. No range, no verdict.
- If two medicines share an ingredient (Dolo and Combiflam both have paracetamol), the app says to ask before taking both.
- Lines it can't understand are listed, not hidden.
- It doesn't diagnose, and it never suggests changing a dose.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173, on-device reading
npm test
npm run build
```

For AI reading, deploy to Vercel and set `GEMINI_API_KEY` (optional: `GEMINI_MODEL`). Without a key the app hides that choice.

## Limits

- The list covers about 50 common Indian brands. Others are explained by the AI (marked as such) or shown as unknown.
- On-device reading doesn't work on handwriting.
- Medicine notes and Hindi wording have not been reviewed by a doctor or pharmacist yet.
- AI reading has not been measured on real handwritten prescriptions yet.

## Built with

React, Vite, Tesseract.js, Gemini API, Vercel Functions. AI tools (Claude) helped write the code, which the Hacknexus rules allow.
