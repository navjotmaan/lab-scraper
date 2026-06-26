// Domain keywords map — order matters, more specific first
const DOMAIN_KEYWORDS = {
  "Robotics": [
    "robot", "robotics", "autonomous", "manipulation", "locomotion",
    "drone", "uav", "mechatronics"
  ],
  "Computer Vision": [
    "computer vision", "image recognition", "object detection",
    "visual", "imaging", "image processing", "video analysis"
  ],
  "Machine Learning": [
    "machine learning", "deep learning", "neural network",
    "reinforcement learning", "generative", "llm", "foundation model"
  ],
  "Natural Language Processing": [
    "natural language", "nlp", "text mining", "speech recognition",
    "language model", "computational linguistics"
  ],
  "Cybersecurity": [
    "security", "cybersecurity", "cryptography", "privacy",
    "network security", "malware", "vulnerability"
  ],
  "Biomedical": [
    "biomedical", "bioinformatics", "genomics", "medical imaging",
    "health", "clinical", "neuroscience", "brain", "biology"
  ],
  "Human Computer Interaction": [
    "human computer", "hci", "user interface", "ux", "interaction design",
    "accessibility", "augmented reality", "virtual reality", "ar", "vr"
  ],
  "Systems": [
    "operating system", "distributed system", "cloud computing",
    "parallel computing", "embedded system", "compiler", "architecture"
  ],
  "Data Science": [
    "data science", "data mining", "big data", "analytics",
    "database", "information retrieval", "knowledge graph"
  ],
  "Physics": [
    "quantum", "photonics", "condensed matter", "particle physics",
    "astrophysics", "optics", "plasma"
  ],
  "Computer Science": [
    "algorithm", "software", "programming", "theoretical computer",
    "computational", "graph theory", "complexity"
  ]
};

// Classify a lab based on its name and any description text
function classifyDomain(labName, description = "") {
  const text = `${labName} ${description}`.toLowerCase();

  const matches = [];

  for (const [domain, keywords] of Object.entries(DOMAIN_KEYWORDS)) {
    const hits = keywords.filter(kw => text.includes(kw));
    if (hits.length > 0) {
      matches.push({ domain, hits: hits.length });
    }
  }

  if (matches.length === 0) {
    return {
      domain: "Computer Science",
      sub_domains: []
    };
  }

  // Sort by number of keyword hits
  matches.sort((a, b) => b.hits - a.hits);

  const primary = matches[0].domain;
  const subDomains = matches
    .slice(1, 3) // up to 2 sub-domains
    .map(m => m.domain);

  return {
    domain: primary,
    sub_domains: subDomains
  };
}

module.exports = { classifyDomain };
