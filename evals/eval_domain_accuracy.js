const labs = require("../output/labs.json");

// Sample 30 entries
const shuffled = [...labs].sort(() => Math.random() - 0.5);
const sample = shuffled.slice(0, 30);

// Count domain distribution across ALL labs
const domainCounts = {};
for (const lab of labs) {
  domainCounts[lab.domain] = (domainCounts[lab.domain] || 0) + 1;
}

// Check how many have a non-default domain
const defaultDomain = labs.filter(l => l.domain === "Computer Science").length;
const classifiedDomain = labs.filter(l => l.domain !== "Computer Science").length;

console.log("====== Domain Accuracy Eval (sample 30) ======");
console.log(`\nDomain distribution across all ${labs.length} labs:`);

const sorted = Object.entries(domainCounts).sort((a, b) => b[1] - a[1]);
for (const [domain, count] of sorted) {
  const bar = "█".repeat(Math.round(count / labs.length * 40));
  console.log(`  ${domain.padEnd(30)} ${String(count).padStart(3)} ${bar}`);
}

console.log(`\nClassified (non-default): ${classifiedDomain} (${((classifiedDomain/labs.length)*100).toFixed(1)}%)`);
console.log(`Fell back to default:     ${defaultDomain} (${((defaultDomain/labs.length)*100).toFixed(1)}%)`);

console.log("\nSample of 10 — check if domain looks right:");
sample.slice(0, 10).forEach(l => {
  console.log(`  Domain: ${l.domain.padEnd(25)} Lab: ${l.lab_name.slice(0, 45)}`);
});
console.log("===============================================");