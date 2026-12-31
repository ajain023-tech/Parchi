// Self-hosts the text reader, so a photo read "on this phone" never touches another server.
import { cpSync, mkdirSync, readdirSync } from "node:fs";
const out = "public/ocr"; const nm = "node_modules/";
mkdirSync(out, { recursive: true });
cpSync(`${nm}tesseract.js/dist/worker.min.js`, `${out}/worker.min.js`);
for (const f of readdirSync(`${nm}tesseract.js-core`)) if (/lstm\.wasm\.js$/.test(f)) cpSync(`${nm}tesseract.js-core/${f}`, `${out}/${f}`);
cpSync(`${nm}@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz`, `${out}/eng.traineddata.gz`);
