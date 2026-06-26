# Global Lab Scraper

A Node.js pipeline that discovers, extracts, and verifies university research labs 
from 6 countries, outputting structured JSON.

---

## How to Run

### Prerequisites
- Node.js v18+
- npm

### Install dependencies
```bash
npm install
```

### Run the scraper pipeline
```bash
node src/pipeline.js
```
Output is saved to `output/labs.json`

### Run evals
```bash
node evals/eval_url_reachability.js
node evals/eval_is_lab_page.js
node evals/eval_domain_accuracy.js
node evals/eval_dedup.js
node evals/eval_schema_compliance.js
node evals/eval_coverage.js
```

---

## Architecture Overview

The pipeline has 4 stages. Starting from a list of university homepages, 
it first **discovers** the research listing page by crawling homepage links 
for keywords like `/research/groups` or `/research/labs`. It then **extracts** 
individual lab links from those listing pages using lab-related keywords. 
Each lab URL is then **verified** via HTTP check and content analysis 
(checking for PI names, publication lists, team members) to confirm it's 
a real lab page and not a generic university page. Finally, each lab is 
**classified** into a research domain using keyword matching against 
categories like Robotics, ML, Biomedical, and NLP.

University Homepage

↓

[Scraper] — discovers listing page → extracts lab links

↓

[Verifier] — HTTP check + content analysis

↓

[Classifier] — domain keyword matching

↓

output/labs.json

---

## Results Summary

| Country        | Universities | Labs Found | Verified | Rate  |
|----------------|-------------|------------|----------|-------|
| United Kingdom | 2           | 40         | 38       | 95.0% |
| Canada         | 3           | 37         | 30       | 81.1% |
| Australia      | 1           | 20         | 20       | 100.0%|
| Germany        | 1           | 20         | 20       | 100.0%|
| Singapore      | 1           | 20         | 20       | 100.0%|
| India          | 2           | 21         | 18       | 85.7% |
| **TOTAL**      | **10**       | **158**    | **146**  | **92.4%** |

---

## Eval Results

| Eval | Result |
|------|--------|
| URL Reachability | 99.4% return status 200 |
| Is Lab Page | 92.0% identified as lab pages (avg confidence: 0.62) |
| Domain Accuracy | 58.9% classified to specific domain, 41.1% fallback to CS |
| Deduplication | 0 duplicate URLs, 1 fuzzy duplicate found |
| Schema Compliance | 100% pass (158/158 entries valid) |
| Country Coverage | 6 countries — PASS ✓ |

---

## Screenshots
**Terminal running pipeline and result summary**
<img width="1920" height="990" alt="Screenshot (311)" src="https://github.com/user-attachments/assets/1ad782ee-d7e8-4b88-9715-e4fe56df17fe" />
<img width="1920" height="970" alt="Screenshot (312)" src="https://github.com/user-attachments/assets/9509c68f-1727-4b50-be78-52e69063e2fa" />

**JSON output**
<img width="1920" height="992" alt="Screenshot (313)" src="https://github.com/user-attachments/assets/b0ec01ab-ba23-4770-b270-468dd942ebef" />

**Evals results**
<img width="1920" height="994" alt="Screenshot (314)" src="https://github.com/user-attachments/assets/f04946fa-770b-4e10-9de6-2db716422b3f" />
<img width="1920" height="992" alt="Screenshot (315)" src="https://github.com/user-attachments/assets/90fbb844-28ca-4823-ae8f-b5bc1ce30d6f" />



## Decisions Made and Why

- **JavaScript over Python** — chose Node.js with axios + cheerio for 
  familiarity and speed of development.
- **Homepage-first discovery** — instead of hardcoding listing URLs (which 
  break), the scraper discovers them automatically from the homepage.
- **Fallback URLs** — for universities whose homepages don't expose listing 
  pages easily (Australia, Germany), a known fallback URL is used.
- **Keyword-based classification** — chose keyword matching over LLM calls 
  to keep the pipeline fast and free. Works well for clear domain names.
- **VERIFY_LIMIT = 20 per university** — kept low to avoid hammering servers 
  and to keep runtime under 10 minutes. Can be raised for production.

---

## What I'd Improve With More Time

- **LLM-based content extraction** — use LLM API to extract PI names, 
  descriptions, and better classify domains from messy HTML
- **Deeper crawling** — currently only goes 1 level deep from listing page; 
  could follow pagination or sub-department pages for more labs
- **Smarter dedup** — fuzzy matching on lab names using string similarity 
  to catch near-duplicates like "ML Lab" vs "Machine Learning Lab"
