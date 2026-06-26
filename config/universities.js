const universities = [
  // United Kingdom
  { 
    country: "United Kingdom", 
    country_code: "GB", 
    university: "University of Oxford", 
    homepage: "https://www.ox.ac.uk" 
  },
  { 
    country: "United Kingdom", 
    country_code: "GB", 
    university: "University of Cambridge", 
    homepage: "https://www.cam.ac.uk" 
  },
  { 
    country: "United Kingdom", 
    country_code: "GB", 
    university: "Imperial College London", 
    homepage: "https://www.imperial.ac.uk" 
  },

  // Canada
  { 
    country: "Canada", 
    country_code: "CA", 
    university: "University of Toronto", 
    homepage: "https://www.utoronto.ca" 
  },
  { 
    country: "Canada", 
    country_code: "CA", 
    university: "McGill University", 
    homepage: "https://www.mcgill.ca" 
  },
  { 
    country: "Canada", 
    country_code: "CA", 
    university: "University of British Columbia", 
    homepage: "https://www.ubc.ca" 
  },

  // Australia
  {
    country: "Australia",
    country_code: "AU",
    university: "University of Melbourne",
    homepage: "https://www.unimelb.edu.au",
    fallback_listing: "https://research.unimelb.edu.au/strengths/research-institutes-centres"
  },
  {
    country: "Australia",
    country_code: "AU",
    university: "UNSW Sydney",
    homepage: "https://www.unsw.edu.au",
    fallback_listing: "https://research.unsw.edu.au/research-centres-institutes"
  },

  // Germany
  {
    country: "Germany",
    country_code: "DE",
    university: "TU Munich",
    homepage: "https://www.tum.de",
    fallback_listing: "https://www.tum.de/en/research/research-centers"
  },
  {
    country: "Germany",
    country_code: "DE",
    university: "Heidelberg University",
    homepage: "https://www.uni-heidelberg.de",
    fallback_listing: "https://www.uni-heidelberg.de/en/research/research-centers"
  },

  // Singapore
  { 
    country: "Singapore", 
    country_code: "SG", 
    university: "National University of Singapore", 
    homepage: "https://www.nus.edu.sg" 
  },
  { 
    country: "Singapore", 
    country_code: "SG", 
    university: "Nanyang Technological University", 
    homepage: "https://www.ntu.edu.sg" 
  },

  // India
  { 
    country: "India", 
    country_code: "IN", 
    university: "IIT Delhi", 
    homepage: "https://home.iitd.ac.in" 
  },
  { 
    country: "India", 
    country_code: "IN", 
    university: "IIT Bombay", 
    homepage: "https://www.iitb.ac.in" 
  },
  { 
    country: "India", 
    country_code: "IN", 
    university: "Indian Institute of Science", 
    homepage: "https://iisc.ac.in" 
  },
  { 
    country: "India", 
    country_code: "IN", 
    university: "Tata Institute of Fundamental Research | TIFR", 
    homepage: "https://www.tifr.res.in/" 
  }
];

module.exports = universities;