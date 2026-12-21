export const DEFAULT_CUSTOM_LOCATIONS = [
  "London",
  "Germany",
  "DACH",
  "Benelux",
  "Nordics",
];

/**
 * Curated directory of European Investment Banking, M&A, Private Equity,
 * Executive Search, and Finance recruiting agencies (London/UK, DACH, Benelux, Pan-EU).
 */
export const KNOWN_EUROPEAN_AGENCIES: readonly string[] = [
  // London / UK (Buy-side, IB, M&A & PE specialists)
  "PER",
  "Private Equity Recruitment",
  "Kea Consultants",
  "Dartmouth Partners",
  "Blackwood",
  "Blackwood Group",
  "Walker Hamill",
  "Circle Square",
  "Selby Jennings",
  "Arkesden Partners",
  "One Search",
  "Logan Naidu",
  "Finatal",
  "Drax Executive",
  "Leathwaite",
  "Sheffield Haworth",
  "Marks Sattin",
  "Edgworth Partners",
  "Robertson Wright",
  "Goodman Masson",
  "Bruin Financial",
  "Bruin",
  "Dore Partnership",
  "Wilton & Bain",
  "Saxton Bampfylde",
  "Ferguson Partners",
  "Glocap Search",
  "Henkel Search Partners",
  "Odyssey Search Partners",
  "BellCast Partners",
  "Halliday Executive",
  "Greenwich Partners",
  "Rice Search Partners",
  "Phaidon International",

  // DACH (Germany — Frankfurt/Munich, Switzerland — Zurich/Geneva/Zug, Austria)
  "Fricke Finance & Legal",
  "Fricke Finance",
  "Amadeus FiRe",
  "Kienbaum",
  "Departer",
  "Keller Executive Search",
  "Chaberton Partners",
  "Ganci Partners",
  "Schilling Partners",
  "Wirz & Partners",
  "Nordwand Group",
  "Alec Allan & Associés",
  "Meister Executive Search",
  "Witena Executive Search",
  "Finders SA",
  "Consult & Pepper",
  "CJ Recruitment",
  "Level Consulting AG",

  // Benelux (Netherlands — Amsterdam, Luxembourg, Belgium — Brussels/Antwerp)
  "Greenfield",
  "Greenfield Talent Advisory",
  "Austin Bright",
  "Abiomis",
  "AP Executive",
  "Axis Group",
  "Sander",
  "Winsearch",
  "Financial Talents",
  "Schelstraete Delacourt",
  "Altior Executive Search",
  "Noël Franklin",
  "YouConnect",
  "The Headhunter Group",
  "Gresham Executive",
  "Greenberg Nielsen",
  "Greenberg Financial Services",
  "Ebbinge",
  "Whyz Executive Search",
  "ROI Consultancy",
  "FinStars",
  "People For Finance",
  "Impactsearch",
  "RD Recruitment",
  "KAYAK Recruitment",

  // Global / Pan-European Executive Search & Finance Recruiters
  "Korn Ferry",
  "AMS",
  "Alexander Mann Solutions",
  "Egon Zehnder",
  "Heidrick & Struggles",
  "Spencer Stuart",
  "Russell Reynolds Associates",
  "Russell Reynolds",
  "Odgers Berndtson",
  "Odgers",
  "EMA Partners",
  "Michael Page",
  "PageGroup",
  "Page Executive",
  "Robert Walters",
  "Robert Half",
  "Hays",
  "Randstad",
  "LHH",
  "Badenoch + Clark",
  "Adecco",
  "Manpower",
  "Larson Maddox",
  "Glocomms",
  "LVI Associates",
  "DSJ Global",
  "EPM Scientific",
] as const;

const COMPANY_NAME_MARKERS = [
  "recruitment",
  "recruiting",
  "executive search",
  "headhunter",
  "headhunting",
  "staffing",
  "talent advisory",
  "talent solutions",
  "personalberatung",
  "werving selectie",
  "werving en selectie",
  "cabinet de recrutement",
];

// Explicit 4-language recruiting-intermediary cues in job descriptions
const DESCRIPTION_AGENCY_PHRASES = [
  // EN
  "on behalf of our client",
  "partnered with a leading pe",
  "partnered with a leading private equity",
  "partnered with a boutique",
  "partnered with a leading bank",
  "exclusively mandated",
  "acting for a confidential",
  "confidential client",
  "our client is a leading",
  "our client, a leading",
  // DE (DACH)
  "im auftrag unseres kunden",
  "unser mandant",
  "fur unseren mandanten",
  "personalberatung",
  "im kundenauftrag",
  // NL (Benelux)
  "onze opdrachtgever",
  "voor onze klant",
  "namens onze opdrachtgever",
  "werving en selectie",
  // FR (BeLux / CH)
  "pour le compte de notre client",
  "notre client recherche",
  "cabinet de recrutement",
];

const LEGAL_SUFFIX_REGEX =
  /\b(limited|ltd|llp|llc|lp|gmbh|ag|bv|nv|sa|sarl|sas|plc|inc|corp|corporation|co|se|kg|ohg|ug|srl|spa)\b/gi;

export function normalizeCompanyName(raw: string): string {
  if (!raw) return "";
  return raw
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[&+]/g, " ")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(LEGAL_SUFFIX_REGEX, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const NORMALIZED_KNOWN_AGENCIES = KNOWN_EUROPEAN_AGENCIES.map((name) =>
  normalizeCompanyName(name)
).filter(Boolean);

function matchesNormalizedAgencyName(
  normalizedCompany: string,
  normalizedAgency: string
): boolean {
  if (!normalizedCompany || !normalizedAgency) return false;
  if (normalizedCompany === normalizedAgency) return true;

  // For short acronyms (<= 4 chars like "per", "ams", "lhh", "hays"), require exact token boundary match
  if (normalizedAgency.length <= 4) {
    const tokens = normalizedCompany.split(" ");
    return tokens.includes(normalizedAgency);
  }

  // For longer agency names, check whole-phrase boundary containment
  const paddedCompany = ` ${normalizedCompany} `;
  const paddedAgency = ` ${normalizedAgency} `;
  return paddedCompany.includes(paddedAgency);
}

/**
 * Layer 1 deterministic agency detector:
 * 1) Checks user's custom_agencies list
 * 2) Checks built-in European agency directory (85+ firms)
 * 3) Checks company-name recruiting/executive-search heuristics
 * 4) Checks explicit 4-language intermediary phrases in description (if provided)
 */
export function detectKnownAgency(
  companyName: string,
  customAgencies?: string[],
  description?: string
): boolean {
  const normCompany = normalizeCompanyName(companyName);

  if (normCompany) {
    // 1. User's custom agencies first
    if (customAgencies && customAgencies.length > 0) {
      for (const custom of customAgencies) {
        const normCustom = normalizeCompanyName(custom);
        if (matchesNormalizedAgencyName(normCompany, normCustom)) {
          return true;
        }
      }
    }

    // 2. Built-in European directory
    for (const known of NORMALIZED_KNOWN_AGENCIES) {
      if (matchesNormalizedAgencyName(normCompany, known)) {
        return true;
      }
    }

    // 3. Company name heuristic markers
    const paddedCompany = ` ${normCompany} `;
    for (const marker of COMPANY_NAME_MARKERS) {
      if (paddedCompany.includes(` ${marker} `)) {
        return true;
      }
    }
  }

  // 4. Optional description context check (4 languages)
  if (description && description.trim().length > 0) {
    const normDesc = description
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/\s+/g, " ");

    for (const phrase of DESCRIPTION_AGENCY_PHRASES) {
      if (normDesc.includes(phrase)) {
        return true;
      }
    }
  }

  return false;
}

const REGION_ALIASES: Record<string, string[]> = {
  dach: [
    "dach",
    "germany",
    "deutschland",
    "frankfurt",
    "munich",
    "munchen",
    "berlin",
    "hamburg",
    "dusseldorf",
    "stuttgart",
    "cologne",
    "switzerland",
    "zurich",
    "geneva",
    "zug",
    "basel",
    "austria",
    "vienna",
    "wien",
  ],
  germany: [
    "germany",
    "deutschland",
    "frankfurt",
    "munich",
    "munchen",
    "berlin",
    "hamburg",
    "dusseldorf",
    "stuttgart",
    "cologne",
  ],
  benelux: [
    "benelux",
    "netherlands",
    "holland",
    "amsterdam",
    "rotterdam",
    "utrecht",
    "belgium",
    "brussels",
    "bruxelles",
    "antwerp",
    "luxembourg",
  ],
  nordics: [
    "nordics",
    "nordic",
    "sweden",
    "stockholm",
    "norway",
    "oslo",
    "denmark",
    "copenhagen",
    "finland",
    "helsinki",
  ],
  uk: ["uk", "united kingdom", "london", "edinburgh", "manchester", "england"],
  london: ["london"],
};

export function matchesLocationTag(
  locationAndTitle: string,
  tag: string
): boolean {
  const normTag = tag
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
  if (!normTag || normTag === "all") return true;

  const hay = locationAndTitle
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

  const aliases = REGION_ALIASES[normTag];
  if (aliases) {
    return aliases.some((a) => hay.includes(a));
  }
  return hay.includes(normTag);
}

export function matchesExcludeKeywords(
  text: string,
  excludeKeywords?: string[]
): boolean {
  if (!excludeKeywords || excludeKeywords.length === 0) return false;
  const hay = text.toLowerCase();
  return excludeKeywords.some((kw) => {
    const clean = kw.trim().toLowerCase();
    return clean.length > 0 && hay.includes(clean);
  });
}

export function sanitizeTagList(items: unknown): string[] {
  if (!Array.isArray(items)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of items) {
    if (typeof item !== "string") continue;
    const clean = item.trim();
    if (!clean || clean.length > 80) continue;
    const key = clean.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(clean);
  }
  return out;
}
