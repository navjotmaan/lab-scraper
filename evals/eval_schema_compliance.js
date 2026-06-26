const labs = require("../output/labs.json");

// Required fields from the assignment schema
const REQUIRED_FIELDS = [
  "lab_name", "lab_url", "lab_url_verified", "university",
  "country", "country_code", "domain", "sub_domains",
  "principal_investigator", "description", "affiliated_with_university",
  "source_url", "scraped_at"
];

const REQUIRED_VERIFICATION_FIELDS = [
  "lab_url_status_code", "lab_url_reachable", "is_lab_page", "confidence"
];

let passed = 0;
let failed = 0;
const errors = [];

for (const lab of labs) {
  const labErrors = [];

  // Check top-level fields
  for (const field of REQUIRED_FIELDS) {
    if (!(field in lab)) {
      labErrors.push(`Missing field: ${field}`);
    }
  }

  // Check verification object exists
  if (!lab.verification) {
    labErrors.push("Missing verification object");
  } else {
    for (const field of REQUIRED_VERIFICATION_FIELDS) {
      if (!(field in lab.verification)) {
        labErrors.push(`Missing verification.${field}`);
      }
    }
  }

  // Type checks
  if (typeof lab.lab_url_verified !== "boolean") labErrors.push("lab_url_verified must be boolean");
  if (typeof lab.affiliated_with_university !== "boolean") labErrors.push("affiliated_with_university must be boolean");
  if (!Array.isArray(lab.sub_domains)) labErrors.push("sub_domains must be array");
  if (lab.verification?.confidence < 0 || lab.verification?.confidence > 1) {
    labErrors.push("confidence must be between 0 and 1");
  }

  // URL format check
  try {
    new URL(lab.lab_url);
  } catch {
    labErrors.push("lab_url is not a valid URL");
  }

  if (labErrors.length === 0) {
    passed++;
  } else {
    failed++;
    errors.push({ lab_name: lab.lab_name, errors: labErrors });
  }
}

console.log("====== Schema Compliance Eval ======");
console.log(`Total entries:   ${labs.length}`);
console.log(`Passed:          ${passed} (${((passed/labs.length)*100).toFixed(1)}%)`);
console.log(`Failed:          ${failed}`);

if (errors.length > 0) {
  console.log("\nFirst 5 failures:");
  errors.slice(0, 5).forEach(e => {
    console.log(`  Lab: ${e.lab_name}`);
    e.errors.forEach(err => console.log(`    → ${err}`));
  });
}

const status = failed === 0 ? "PASS ✓" : failed < 5 ? "MOSTLY PASS ⚠" : "FAIL ✗";
console.log(`\nSchema status: ${status}`);
console.log("=====================================");