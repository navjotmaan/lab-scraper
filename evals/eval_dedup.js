const labs = require("../output/labs.json");

// Check for exact duplicate URLs
const urlCounts = {};
for (const lab of labs) {
  urlCounts[lab.lab_url] = (urlCounts[lab.lab_url] || 0) + 1;
}
const duplicateUrls = Object.entries(urlCounts).filter(([, count]) => count > 1);

// Check for same lab name + university combo
const nameCounts = {};
for (const lab of labs) {
  const key = `${lab.lab_name.toLowerCase().trim()}|${lab.university}`;
  nameCounts[key] = (nameCounts[key] || 0) + 1;
}
const duplicateNames = Object.entries(nameCounts).filter(([, count]) => count > 1);

// Fuzzy check — lab names that are very similar (share first 20 chars)
const fuzzyGroups = {};
for (const lab of labs) {
  const key = lab.lab_name.toLowerCase().trim().slice(0, 20);
  if (!fuzzyGroups[key]) fuzzyGroups[key] = [];
  fuzzyGroups[key].push(lab.lab_name);
}
const fuzzyDuplicates = Object.entries(fuzzyGroups).filter(([, names]) => names.length > 1);

console.log("====== Deduplication Eval ======");
console.log(`Total labs:                ${labs.length}`);
console.log(`Duplicate URLs:            ${duplicateUrls.length}`);
console.log(`Duplicate name+university: ${duplicateNames.length}`);
console.log(`Fuzzy name duplicates:     ${fuzzyDuplicates.length}`);

if (duplicateUrls.length > 0) {
  console.log("\nDuplicate URLs found:");
  duplicateUrls.forEach(([url, count]) => {
    console.log(`  (${count}x) ${url}`);
  });
}

if (duplicateNames.length > 0) {
  console.log("\nDuplicate name+university combos:");
  duplicateNames.forEach(([key]) => {
    console.log(`  ${key}`);
  });
}

if (fuzzyDuplicates.length > 0) {
  console.log("\nFuzzy duplicates (first 5):");
  fuzzyDuplicates.slice(0, 5).forEach(([, names]) => {
    console.log(`  ${names.join(" | ")}`);
  });
}

const score = duplicateUrls.length === 0 && duplicateNames.length === 0 ? "PASS ✓" : "NEEDS REVIEW ⚠";
console.log(`\nDedup status: ${score}`);
console.log("================================");