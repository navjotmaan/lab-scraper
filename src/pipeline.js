const fs = require("fs");
const path = require("path");
const universities = require("../config/universities");
const { scrapeUniversity } = require("./scraper");
const { verifyLabs } = require("./verifier");
const { classifyDomain } = require("./classifier");

const VERIFY_LIMIT = 20;

// Small delay between universities to be polite to servers
function sleep(ms) {
  return new Promise(r => setTimeout(r, ms));
}

// Add domain classification to each lab
function classifyLabs(labs) {
  return labs.map(lab => {
    const { domain, sub_domains } = classifyDomain(lab.lab_name);
    return {
      ...lab,
      domain,
      sub_domains,
      principal_investigator: null, // scraper doesn't extract PI yet
      description: null,            // scraper doesn't extract description yet
      affiliated_with_university: true
    };
  });
}

function formatLab(lab) {
  return {
    lab_name: lab.lab_name,
    lab_url: lab.lab_url,
    lab_url_verified: lab.lab_url_verified ?? false,
    university: lab.university,
    country: lab.country,
    country_code: lab.country_code,
    domain: lab.domain,
    sub_domains: lab.sub_domains,
    principal_investigator: lab.principal_investigator,
    description: lab.description,
    affiliated_with_university: lab.affiliated_with_university,
    source_url: lab.source_url,
    scraped_at: lab.scraped_at,
    verification: lab.verification ?? {
      lab_url_status_code: 0,
      lab_url_reachable: false,
      is_lab_page: false,
      confidence: 0
    }
  };
}

function printSummary(allLabs) {
  console.log("\n========== RESULTS SUMMARY ==========");

  // Group by country
  const byCountry = {};
  for (const lab of allLabs) {
    if (!byCountry[lab.country]) {
      byCountry[lab.country] = { total: 0, verified: 0, universities: new Set() };
    }
    byCountry[lab.country].total++;
    byCountry[lab.country].universities.add(lab.university);
    if (lab.lab_url_verified) byCountry[lab.country].verified++;
  }

  console.log("\nCountry          | Universities | Labs Found | Verified | Rate");
  console.log("-----------------|--------------|------------|----------|------");

  for (const [country, data] of Object.entries(byCountry)) {
    const rate = data.total > 0
      ? ((data.verified / data.total) * 100).toFixed(1) + "%"
      : "0%";
    console.log(
      `${country.padEnd(17)}| ${String(data.universities.size).padEnd(13)}| ${String(data.total).padEnd(11)}| ${String(data.verified).padEnd(9)}| ${rate}`
    );
  }

  console.log("\nTotal labs found:", allLabs.length);
  console.log("Total verified:", allLabs.filter(l => l.lab_url_verified).length);
  console.log("=====================================\n");
}

// MAIN
async function runPipeline() {
  console.log("====================================");
  console.log("   Global Lab Scraper — Starting    ");
  console.log("====================================\n");

  const allLabs = [];

  for (const uni of universities) {
    try {
      // Step 1: Scrape lab links from university
      const scrapedLabs = await scrapeUniversity(uni);

      if (scrapedLabs.length === 0) {
        console.log(`  → No labs found, skipping.`);
        await sleep(1000);
        continue;
      }

      // Step 2: Limit how many we verify (for speed)
      const toVerify = scrapedLabs.slice(0, VERIFY_LIMIT);

      // Step 3: Verify each lab URL
      const verifiedLabs = await verifyLabs(toVerify);

      // Step 4: Classify domain for each lab
      const classifiedLabs = classifyLabs(verifiedLabs);

      // Step 5: Format to match output schema
      const formattedLabs = classifiedLabs.map(formatLab);

      allLabs.push(...formattedLabs);

      console.log(`Done with ${uni.university} — ${formattedLabs.length} labs added`);

      await sleep(2000);

    } catch (err) {
      console.log(`Error processing ${uni.university}: ${err.message}`);
    }
  }

  // Step 6: Save output JSON
  const outputPath = path.join(__dirname, "../output/labs.json");
  fs.writeFileSync(outputPath, JSON.stringify(allLabs, null, 2));
  console.log(`\n Saved ${allLabs.length} labs to output/labs.json`);

  // Step 7: Print summary
  printSummary(allLabs);
}

runPipeline();
