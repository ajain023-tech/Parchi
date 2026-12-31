let aiReady;
export const hasAI = () => (aiReady ||= fetch("./api/read").then((r) => (r.ok ? r.json() : {})).then((d) => d.ai === true).catch(() => false));

/** Re-encoding through a canvas shrinks the photo and drops its location data. */
export async function shrink(file, max = 1800) {
  const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
  const k = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
  const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(bmp, 0, 0, c.width, c.height);
  return c.toDataURL("image/jpeg", 0.88);
}

export async function readWithAI(dataUrl) {
  const [head, image] = dataUrl.split(",");
  const r = await fetch("./api/read", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ image, mime: head.slice(5, head.indexOf(";")) }) });
  if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error || "ai");
  return r.json();
}

export async function readOnDevice(dataUrl, onProgress) {
  const { createWorker } = await import("tesseract.js");
  const base = new URL("./ocr", document.baseURI).href;
  const worker = await createWorker("eng", 1, {
    workerPath: `${base}/worker.min.js`, corePath: base, langPath: base, workerBlobURL: false,
    logger: (m) => m.status === "recognizing text" && onProgress(m.progress),
  });
  try {
    await worker.setParameters({ preserve_interword_spaces: "1", tessedit_pageseg_mode: "6" });
    return (await worker.recognize(dataUrl)).data.text;
  } finally { await worker.terminate(); }
}
