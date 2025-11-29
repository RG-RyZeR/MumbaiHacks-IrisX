// Source URL mappings for fact-checking sources
export const SOURCE_URLS: Record<string, string> = {
  "CDC.gov": "https://www.cdc.gov",
  "WHO.int": "https://www.who.int",
  "NIH.gov": "https://www.nih.gov",
  "FDA.gov": "https://www.fda.gov",
  "OSHA.gov": "https://www.osha.gov",
  "NIOSH": "https://www.cdc.gov/niosh",
  "Mayo Clinic": "https://www.mayoclinic.org",
  "Johns Hopkins": "https://www.hopkinsmedicine.org",
  "Nature": "https://www.nature.com",
  "The Lancet": "https://www.thelancet.com",
  "JAMA": "https://jamanetwork.com",
  "PubMed": "https://pubmed.ncbi.nlm.nih.gov",
  "Google Scholar": "https://scholar.google.com",
  "Fact-Check.org": "https://www.factcheck.org",
  "Snopes.com": "https://www.snopes.com",
  "IEEE.org": "https://www.ieee.org",
  "FCC.gov": "https://www.fcc.gov",
  "PLOS Medicine": "https://journals.plos.org/plosmedicine",
  "Nature Medicine": "https://www.nature.com/nm",
  "Nature Immunology": "https://www.nature.com/ni",
  "BMJ": "https://www.bmj.com",
  "Lancet": "https://www.thelancet.com",
  "NEJM": "https://www.nejm.org",
  "Science Magazine": "https://www.science.org",
  "Scientific American": "https://www.scientificamerican.com",
  "Astronomy Magazine": "https://www.astronomy.com",
  "Physics Today": "https://physicstoday.scitation.org",
  "ADA.org": "https://www.ada.org",
  "ACS.org": "https://www.acs.org",
  "IPCC": "https://www.ipcc.ch",
  "NOAA.gov": "https://www.noaa.gov",
  "NASA.gov": "https://www.nasa.gov",
  "ESA.int": "https://www.esa.int",
  "Justice.gov": "https://www.justice.gov",
  "DHS.gov": "https://www.dhs.gov",
  "Election Assistance Commission": "https://www.eac.gov",
  "Vaccine Information Statements": "https://www.cdc.gov/vaccines/hcp/vis",
  "Government Emergency Portal": "https://www.ready.gov",
  "Scientific studies": "https://scholar.google.com",
};

export function getSourceUrl(sourceName: string): string {
  // Check if it's already a URL
  if (sourceName.startsWith("http://") || sourceName.startsWith("https://")) {
    return sourceName;
  }

  // Check known sources first
  if (SOURCE_URLS[sourceName]) {
    return SOURCE_URLS[sourceName];
  }

  // If looks like a domain, construct proper URL
  if (sourceName.includes(".") && !sourceName.includes(" ")) {
    const domain = sourceName.toLowerCase().replace(/^www\./, "");
    return `https://${domain.includes("://") ? domain : "www." + domain}`;
  }

  // Default to Google search for the term
  return `https://www.google.com/search?q=${encodeURIComponent(sourceName)}`;
}
