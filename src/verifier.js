const axios = require("axios");
const cheerio = require("cheerio");

// Keywords that suggest a page is a real lab page
const LAB_CONTENT_KEYWORDS = [
  "principal investigator", "research interest", "research area",
  "our research", "lab members", "team members", "publications",
  "phd students", "postdoc", "professor", "faculty", "research group",
  "research lab", "current projects", "ongoing research", "research focus"
];

// Keywords that suggest it's a generic university page (NOT a lab page)
const GENERIC_PAGE_KEYWORDS = [
  "undergraduate admission", "tuition fee", "campus map",
  "student portal", "academic calendar", "alumni network",
  "parking", "library hours", "financial aid"
];

async function fetchPage(url) {
  try {
    const response = await axios.get(url, {
      timeout: 10000,
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; LabScraper/1.0)"
      },
      maxRedirects: 5,
      validateStatus: () => true 
    });

    const finalUrl = response.request?.res?.responseUrl || url;

    return {
      status: response.status,
      html: response.data,
      finalUrl
    };
  } catch (err) {
    return {
      status: 0,
      html: "",
      finalUrl: url,
      error: err.message
    };
  }
}

function analyzeContent(html, originalUrl, finalUrl) {
  const $ = cheerio.load(html);

  $("script, style, nav, footer").remove();
  const pageText = $("body").text().toLowerCase();

  const labKeywordHits = LAB_CONTENT_KEYWORDS.filter(kw =>
    pageText.includes(kw)
  ).length;

  const genericKeywordHits = GENERIC_PAGE_KEYWORDS.filter(kw =>
    pageText.includes(kw)
  ).length;

  // Check if final URL redirected to homepage
  const originalBase = new URL(originalUrl).hostname;
  const finalBase = new URL(finalUrl).hostname;
  const redirectedToHomepage =
    originalBase === finalBase &&
    new URL(finalUrl).pathname.length <= 1; // pathname is just "/"

  let confidence = 0.5; 

  if (labKeywordHits >= 3) confidence += 0.3;
  else if (labKeywordHits >= 1) confidence += 0.15;

  if (genericKeywordHits >= 2) confidence -= 0.3;

  if (redirectedToHomepage) confidence -= 0.4;

  // Clamp between 0 and 1
  confidence = Math.max(0, Math.min(1, confidence));
  confidence = Math.round(confidence * 100) / 100;

  const isLabPage = confidence >= 0.5 && !redirectedToHomepage;

  return {
    is_lab_page: isLabPage,
    confidence,
    redirectedToHomepage,
    labKeywordHits
  };
}

// Main function: verify a single lab entry
async function verifyLab(lab) {
  process.stdout.write(`Verifying: ${lab.lab_url.slice(0, 60)}...`);

  const { status, html, finalUrl, error } = await fetchPage(lab.lab_url);

  if (error && status === 0) {
    console.log(`(network error)`);
    return {
      ...lab,
      lab_url_verified: false,
      verification: {
        lab_url_status_code: 0,
        lab_url_reachable: false,
        is_lab_page: false,
        confidence: 0,
        error
      }
    };
  }

  const reachable = status >= 200 && status < 400;

  if (!reachable) {
    console.log(`(status ${status})`);
    return {
      ...lab,
      lab_url_verified: false,
      verification: {
        lab_url_status_code: status,
        lab_url_reachable: false,
        is_lab_page: false,
        confidence: 0
      }
    };
  }
  
  const analysis = analyzeContent(html, lab.lab_url, finalUrl);

  const verified = reachable && analysis.is_lab_page;

  console.log(` ${verified ? "✓" : "~"} (${status}, confidence: ${analysis.confidence})`);

  return {
    ...lab,
    lab_url_verified: verified,
    verification: {
      lab_url_status_code: status,
      lab_url_reachable: true,
      is_lab_page: analysis.is_lab_page,
      confidence: analysis.confidence
    }
  };
}

// Verify a list of labs with a small delay between requests
async function verifyLabs(labs) {
  console.log(`\n[Verifying] ${labs.length} labs...`);
  const results = [];

  for (const lab of labs) {
    const verified = await verifyLab(lab);
    results.push(verified);

    // Small delay to avoid hammering servers
    await new Promise(r => setTimeout(r, 300));
  }

  const verifiedCount = results.filter(l => l.lab_url_verified).length;
  console.log(`\n ${verifiedCount}/${results.length} labs verified`);

  return results;
}

module.exports = { verifyLabs };
