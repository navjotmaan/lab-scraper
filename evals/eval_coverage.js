const labs = require("../output/labs.json");

// Group by country
const countries = {};
for (const lab of labs) {
  if (!countries[lab.country]) {
    countries[lab.country] = {
      universities: new Set(),
      labs: 0,
      verified: 0,
      domains: {}
    };
  }
  countries[lab.country].labs++;
  countries[lab.country].universities.add(lab.university);
  if (lab.lab_url_verified) countries[lab.country].verified++;
  countries[lab.country].domains[lab.domain] =
    (countries[lab.country].domains[lab.domain] || 0) + 1;
}

console.log("====== Coverage Eval ======");
console.log(`\nCountries covered: ${Object.keys(countries).length} (minimum required: 5)`);
console.log(`\n${"Country".padEnd(20)} | ${"Univs".padEnd(6)} | ${"Labs".padEnd(6)} | ${"Verified".padEnd(9)} | Rate`);
console.log("-".repeat(60));

let totalLabs = 0;
let totalVerified = 0;

for (const [country, data] of Object.entries(countries)) {
  const rate = ((data.verified / data.labs) * 100).toFixed(1) + "%";
  console.log(
    `${country.padEnd(20)} | ${String(data.universities.size).padEnd(6)} | ${String(data.labs).padEnd(6)} | ${String(data.verified).padEnd(9)} | ${rate}`
  );
  totalLabs += data.labs;
  totalVerified += data.verified;
}

console.log("-".repeat(60));
console.log(`${"TOTAL".padEnd(20)} | ${String(Object.values(countries).reduce((acc, data) => acc + data.universities.size, 0)).padEnd(6)} | ${String(totalLabs).padEnd(6)} | ${String(totalVerified).padEnd(9)} | ${((totalVerified/totalLabs)*100).toFixed(1)}%`);

console.log("\nTop domains per country:");
for (const [country, data] of Object.entries(countries)) {
  const topDomain = Object.entries(data.domains)
    .sort((a, b) => b[1] - a[1])[0];
  console.log(`  ${country}: ${topDomain[0]} (${topDomain[1]} labs)`);
}

const meetsRequirement = Object.keys(countries).length >= 5;
console.log(`\nCountry requirement (>=5): ${meetsRequirement ? "PASS ✓" : "FAIL ✗"}`);
console.log("===========================");