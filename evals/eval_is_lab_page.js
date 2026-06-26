const labs = require("../output/labs.json");

// Sample 50 entries randomly
const shuffled = [...labs].sort(() => Math.random() - 0.5);
const sample = shuffled.slice(0, 50);

const isLabPage = sample.filter(l => l.verification.is_lab_page).length;
const notLabPage = sample.filter(l => !l.verification.is_lab_page).length;
const avgConfidence = (
  sample.reduce((sum, l) => sum + l.verification.confidence, 0) / sample.length
).toFixed(2);

const highConfidence = sample.filter(l => l.verification.confidence >= 0.7).length;
const lowConfidence = sample.filter(l => l.verification.confidence < 0.5).length;

console.log("====== Is Lab Page Eval (sample 50) ======");
console.log(`Identified as lab page:     ${isLabPage}/50 (${((isLabPage/50)*100).toFixed(1)}%)`);
console.log(`Not identified as lab page: ${notLabPage}/50`);
console.log(`Average confidence:         ${avgConfidence}`);
console.log(`High confidence (>=0.7):    ${highConfidence}`);
console.log(`Low confidence (<0.5):      ${lowConfidence}`);
console.log("\nSample of 5 entries:");
sample.slice(0, 5).forEach(l => {
  console.log(`  [${l.verification.is_lab_page ? "✓" : "✗"}] conf:${l.verification.confidence} — ${l.lab_name.slice(0, 50)}`);
  console.log(`       ${l.lab_url}`);
});
console.log("==========================================");