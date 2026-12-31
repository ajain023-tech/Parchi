import test from "node:test";
import assert from "node:assert/strict";
import { parsePrescription, parsePrescriptionLine as rx, findOverlaps, isAntibiotic } from "../src/lib/prescription.js";
import { parseLabLine as lab, parseLabs } from "../src/lib/labs.js";
import { identify, BRANDS, INGREDIENTS } from "../src/lib/medicines.js";

test("reads 1-0-1, days and food", () => {
  const m = rx("1. Tab. Dolo 650 mg 1-0-1 x 5 days after food");
  assert.equal(m.name, "Dolo 650 mg");
  assert.deepEqual(m.schedule.slots, { morning: 1, noon: 0, night: 1 });
  assert.deepEqual(m.duration, { n: 5, unit: "day" });
  assert.equal(m.food, "after");
});
test("BD, TDS and OD give a count, never invented hours", () => {
  assert.deepEqual(rx("Tab Azithral 500 OD x 3 days").schedule, { times: 1 });
  assert.deepEqual(rx("Tab Augmentin 625 BD").schedule, { times: 2 });
  assert.deepEqual(rx("Tab Calpol 500 TDS").schedule, { times: 3 });
});
test("half tablets, four slots, night, SOS and weekly", () => {
  assert.deepEqual(rx("Tab Amlong 5mg ½-0-0").schedule.slots, { morning: 0.5, noon: 0, night: 0 });
  assert.deepEqual(rx("Tab Crocin 1-1-1-1").schedule.slots, { morning: 1, noon: 1, evening: 1, night: 1 });
  assert.deepEqual(rx("Tab Atorva 10 HS").schedule.slots, { night: 1 });
  assert.equal(rx("Tab Dolo 650 SOS").schedule.sos, true);
  assert.equal(rx("Cap Uprise D3 60K once weekly").schedule.weekly, true);
});
test("SOS survives beside a pattern", () => assert.equal(rx("Tab Dolo 650 1-1-1 SOS").schedule.sos, true));
test("a date is not a dose pattern", () => assert.equal(rx("Tab Dolo 650 12-01-2027").schedule, null));
test("strength is not a duration", () => assert.equal(rx("Tab Uprise D3 1000").duration, null));
test("missing timing stays missing", () => assert.equal(rx("Tab Pan 40").schedule, null));
test("names, addresses and advice are not medicines", () => {
  assert.equal(parsePrescription("Dr. A. Sharma MBBS\nDate 12/01/2027\nDrink water\nReview after 5 days").length, 0);
});
test("an unreadable line is kept as unclear, not guessed", () => assert.equal(rx("Tab [?] 40 1-0-0").unclear, true));
test("longest brand wins, near misses are unknown", () => {
  assert.deepEqual(identify("Pan D").ingredients, ["pantoprazole", "domperidone"]);
  assert.deepEqual(identify("Pan 40").ingredients, ["pantoprazole"]);
  assert.equal(identify("Pann 40"), null);
  assert.equal(identify("Panadol"), null);
});
test("every brand's ingredients are described", () => Object.values(BRANDS).flat().forEach((i) => assert.ok(INGREDIENTS[i], i)));
test("finds the same ingredient in two brands", () => {
  const o = findOverlaps(parsePrescription("Tab Dolo 650 1-1-1\nTab Combiflam 1-0-1\nTab Pan 40 1-0-0"));
  assert.equal(o.length, 1); assert.equal(o[0].ingredient, "paracetamol"); assert.deepEqual(o[0].names, ["Dolo 650", "Combiflam"]);
});
test("finds two medicines of one family", () => {
  const o = findOverlaps(parsePrescription("Tab Voveran 50 BD\nTab Brufen 400 BD"));
  assert.equal(o.length, 1); assert.equal(o[0].cls, "nsaid");
});
test("no false overlap", () => assert.equal(findOverlaps(parsePrescription("Tab Telma 40 OD\nTab Amlong 5 OD")).length, 0));
test("antibiotics are marked", () => { assert.ok(isAntibiotic(rx("Tab Azithral 500 OD"))); assert.ok(!isAntibiotic(rx("Tab Dolo 650 OD"))); });

test("compares with the printed range", () => {
  const h = lab("Haemoglobin 9.8 L g/dL 12.0 - 15.0");
  assert.equal(h.value, 9.8); assert.equal(h.unit, "g/dL"); assert.equal(h.status, "low");
  assert.equal(lab("Total Cholesterol 230 mg/dL < 200").status, "high");
  assert.equal(lab("HDL Cholesterol 52 mg/dL > 40").status, "ok");
  assert.equal(lab("SGPT (ALT) 38 U/L Up to 40").status, "ok");
});
test("no printed range means no verdict", () => assert.equal(lab("Serum Creatinine 1.9 mg/dL").status, "unknown"));
test("digits in a test's name are not its value", () => {
  assert.equal(lab("Vitamin B12 180 pg/mL 211 - 911").value, 180);
  assert.equal(lab("HbA1c 7.4 % 4.0 - 5.6").value, 7.4);
  assert.equal(lab("25-OH Vitamin D 14.2 ng/mL 30 - 100").value, 14.2);
});
test("Indian and western digit grouping", () => {
  const p = lab("Platelet Count 1,20,000 /cumm 1,50,000 - 4,10,000");
  assert.equal(p.value, 120000); assert.equal(p.status, "low");
  assert.equal(lab("WBC 8,200 /cumm 4,000-11,000").status, "ok");
});
test("a range alone is unclear, never a value", () => {
  assert.equal(lab("Haemoglobin 12.0 - 15.0").unclear, true);
  assert.equal(lab("Cholesterol < 200").unclear, true);
  assert.equal(lab("LIPID PROFILE - CHOLESTEROL"), null);
});
test("HbAlc, a common misreading of HbA1c, is understood", () => assert.equal(lab("HbAlc 7.4 % 4.0 - 5.6").status, "high"));
test("edges of the range are inside it", () => { assert.equal(lab("TSH 4.5 uIU/mL 0.4 - 4.5").status, "ok"); });
test("critical flag printed by the lab is passed on", () => assert.equal(lab("Potassium 6.8 critical mmol/L 3.5 - 5.1").urgent, true));
test("headings are skipped", () => assert.equal(parseLabs("COMPLETE BLOOD COUNT\nName: Test Patient\nAge 42").length, 0));
