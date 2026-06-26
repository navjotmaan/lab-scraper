const axios = require("axios");
const cheerio = require("cheerio");

// Keywords to find the research listing page from homepage
const LISTING_KEYWORDS = [
  "research/groups", "research/labs", "research-groups", "research-labs",
  "research/areas", "research/themes", "research/centres", "research/centers",
  "departments/research", "research/projects"
];

// Keywords to identify individual lab links on the listing page
const LAB_KEYWORDS = [
  "lab", "laboratory", "group", "centre", "center", "clinic",
  "institute", "unit", "project", "research"
];

// Keywords to SKIP — these are not lab pages
const SKIP_KEYWORDS = [
  "login", "signin", "contact", "about", "news", "event",
  "career", "job", "alumni", "donate", "admission", "apply",
  "facebook", "twitter", "linkedin", "instagram", "youtube",
  "faq", "award", "health-centre", "health_centre", "healthcentre",
  "animal-welfare", "conducting-research", "why-does", "guinea",
  "standard-operating", "innovation-resources", "funding-opportunit",
  "opportunities-for-current", "institute-support", "talent-outreach",
  "interdisciplinary-collaborative-core", "icc-awards", "inspire",
  "financial", "library", "parking", "calendar", "portal",
  "policy", "procedure", "welfare", "ethics"
];

// Helper: make a GET request safely (returns null if it fails)
async function fetchPage(url) {
  try {
    const response = await axios.get(url, {
      timeout: 10000, 
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; LabScraper/1.0)"
      },
      maxRedirects: 5
    });
    return { html: response.data, finalUrl: response.request.res?.responseUrl || url };
  } catch (err) {
    console.log(`Failed to fetch: ${url} — ${err.message}`);
    return null;
  }
}

// Step 1: From the university homepage, find the research listing page
async function discoverListingPage(homepage) {
  console.log(`Discovering listing page from: ${homepage}`);
  const result = await fetchPage(homepage);
  if (!result) return null;

  const $ = cheerio.load(result.html);
  const links = [];

  $("a[href]").each((_, el) => {
    const href = $(el).attr("href") || "";
    const text = $(el).text().trim().toLowerCase();

    // Build absolute URL
    let fullUrl = href;
    if (href.startsWith("/")) fullUrl = homepage + href;
    if (!fullUrl.startsWith("http")) return;

    // Check if URL path matches our listing keywords
    const urlLower = fullUrl.toLowerCase();
    const matchesKeyword = LISTING_KEYWORDS.some(kw => urlLower.includes(kw));
    const textMatchesResearch = text.includes("research");

    if (matchesKeyword || textMatchesResearch) {
      links.push(fullUrl);
    }
  });

  // Remove duplicates and return the best match
  const unique = [...new Set(links)];
  console.log(`  → Found ${unique.length} candidate listing pages`);
  return unique.length > 0 ? unique[0] : null;
}

// Step 2: From the listing page, extract individual lab entries
async function extractLabs(listingUrl, universityInfo) {
  console.log(`Extracting labs from: ${listingUrl}`);
  const result = await fetchPage(listingUrl);
  if (!result) return [];

  const $ = cheerio.load(result.html);
  const labs = [];
  const seenUrls = new Set();

  $("a[href]").each((_, el) => {
    const href = $(el).attr("href") || "";
    const name = $(el).text().trim();

    if (!name || name.length < 5) return;
    if (name.split(" ").length < 2) return; // skip single-word links
    if (name.toLowerCase().includes("faq")) return;
    if (name.toLowerCase().includes("guinea")) return;
    if (name.toLowerCase().includes("award")) return;
    if (name.toLowerCase().includes("health centre")) return;
    if (name.toLowerCase().includes("read more")) return;
    if (name.toLowerCase().includes("click here")) return;

    // Build absolute URL
    let fullUrl = href;
    if (href.startsWith("/")) {
      const base = new URL(listingUrl);
      fullUrl = base.origin + href;
    }
    if (!fullUrl.startsWith("http")) return;

    const urlLower = fullUrl.toLowerCase();
    const nameLower = name.toLowerCase();

    // Skip if URL contains skip keywords
    if (SKIP_KEYWORDS.some(kw => urlLower.includes(kw))) return;

    // Must match at least one lab keyword in URL or name
    const isLabLike =
      LAB_KEYWORDS.some(kw => urlLower.includes(kw)) ||
      LAB_KEYWORDS.some(kw => nameLower.includes(kw));

    if (!isLabLike) return;

    // Skip duplicates
    if (seenUrls.has(fullUrl)) return;
    seenUrls.add(fullUrl);

    // Skip if it's the same as the listing page
    if (fullUrl === listingUrl) return;

    labs.push({
      lab_name: name,
      lab_url: fullUrl,
      university: universityInfo.university,
      country: universityInfo.country,
      country_code: universityInfo.country_code,
      source_url: listingUrl,
      scraped_at: new Date().toISOString()
    });
  });

  console.log(`  → Extracted ${labs.length} lab candidates`);
  return labs;
}

// Main export: scrape one university
async function scrapeUniversity(universityInfo) {
  console.log(`\n[Scraping] ${universityInfo.university} (${universityInfo.country})`);

  // Try auto-discovery first
  let listingUrl = await discoverListingPage(universityInfo.homepage);

  // If discovery failed and we have a fallback, use it
  if (!listingUrl && universityInfo.fallback_listing) {
    console.log(`Discovery failed, using fallback: ${universityInfo.fallback_listing}`);
    listingUrl = universityInfo.fallback_listing;
  }

  if (!listingUrl) {
    console.log(`Could not find listing page for ${universityInfo.university}`);
    return [];
  }

  const labs = await extractLabs(listingUrl, universityInfo);
  return labs;
}

module.exports = { scrapeUniversity };
