import { detectKnownAgency } from "@/lib/agencies";
import { isExplicitlyNonEu } from "@/lib/constants";
import { generateGeminiJson, getGeminiClient } from "@/lib/gemini";
import { callMcpTool } from "@/lib/mcp-client";
import type {
  JobCategory,
  JobSeniority,
  RawFeedJob,
  ScoutedJob,
  Source,
} from "@/lib/types";

const VALID_CATEGORIES: JobCategory[] = [
  "IB",
  "M&A",
  "PE",
  "CorpFin",
  "VC",
  "Other",
];
const VALID_SENIORITIES: JobSeniority[] = [
  "Analyst",
  "Associate",
  "VP",
  "Director",
  "Other",
];

function heuristicClassify(
  job: RawFeedJob,
  customAgencies?: string[]
): ScoutedJob {
  const hay = `${job.title} ${job.description}`.toLowerCase();

  let category: JobCategory = "Other";
  if (
    hay.includes("investment bank") ||
    hay.includes("ibd") ||
    hay.includes("capital markets")
  ) {
    category = "IB";
  } else if (
    hay.includes("m&a") ||
    hay.includes("mergers") ||
    hay.includes("acquisitions") ||
    hay.includes("corporate development") ||
    hay.includes("corp dev")
  ) {
    category = "M&A";
  } else if (
    hay.includes("private equity") ||
    hay.includes("buyout") ||
    hay.includes("lbo")
  ) {
    category = "PE";
  } else if (
    hay.includes("venture capital") ||
    hay.includes("vc ") ||
    hay.includes("venture partner")
  ) {
    category = "VC";
  } else if (
    hay.includes("finance") ||
    hay.includes("fp&a") ||
    hay.includes("treasury") ||
    hay.includes("strategic finance") ||
    hay.includes("valuation") ||
    hay.includes("investment")
  ) {
    category = "CorpFin";
  }

  let seniority: JobSeniority = "Other";
  if (
    hay.includes("director") ||
    hay.includes("md") ||
    hay.includes("managing director") ||
    hay.includes("head of")
  ) {
    seniority = "Director";
  } else if (
    hay.includes("vp") ||
    hay.includes("vice president") ||
    hay.includes("principal")
  ) {
    seniority = "VP";
  } else if (hay.includes("associate")) {
    seniority = "Associate";
  } else if (hay.includes("analyst") || hay.includes("intern")) {
    seniority = "Analyst";
  }

  const isAgency = detectKnownAgency(
    job.company,
    customAgencies,
    job.description
  );

  return {
    external_url: job.external_url,
    title: job.title,
    company: job.company,
    category,
    seniority,
    location: job.location || "Global / Remote",
    summary: job.description.slice(0, 320),
    raw_description: job.description.slice(0, 2000),
    is_agency: isAgency,
    source_id: job.source_id ?? null,
  };
}

export function deduplicateRawJobs(
  jobs: RawFeedJob[],
  existingUrls: Set<string>
): RawFeedJob[] {
  const seenUrls = new Set<string>(existingUrls);
  const seenKeys = new Set<string>();
  const unique: RawFeedJob[] = [];

  for (const job of jobs) {
    const cleanUrl = job.external_url.trim();
    if (!cleanUrl || seenUrls.has(cleanUrl)) continue;

    const normKey = `${job.title.toLowerCase().replace(/\W+/g, "")}::${job.company
      .toLowerCase()
      .replace(/\W+/g, "")}`;
    if (seenKeys.has(normKey)) continue;

    seenUrls.add(cleanUrl);
    seenKeys.add(normKey);
    unique.push(job);
  }

  return unique;
}

export async function classifyJobsWithScoutAgent(
  rawJobs: RawFeedJob[],
  customAgencies?: string[]
): Promise<ScoutedJob[]> {
  if (rawJobs.length === 0) return [];

  const ai = getGeminiClient();
  if (!ai) {
    return rawJobs.map((raw) => heuristicClassify(raw, customAgencies));
  }

  const results: ScoutedJob[] = [];
  const batchSize = 10;

  for (let i = 0; i < rawJobs.length; i += batchSize) {
    const batch = rawJobs.slice(i, i + batchSize);
    const prompt = `You are FinSniper AI's Scout Agent. Normalize and classify these finance/IB/M&A/PE/VC/CorpFin job postings, and detect whether each posting is published by a third-party recruiting / executive search agency (intermediary) vs a direct employer.

MULTILINGUAL AGENCY DETECTION RULES (set "is_agency": true if the company is a recruiting/headhunting/executive-search firm OR if the job description signals a third-party recruiter in any of these languages):
- EN: "our client", "partnered with a leading PE fund / boutique / bank", "on behalf of our client", "exclusively mandated", "acting for a", "confidential client"
- DE (DACH): "im Auftrag unseres Kunden", "unser Mandant", "für unseren Mandanten", "Personalberatung", "im Kundenauftrag"
- NL (Benelux): "onze opdrachtgever", "voor onze klant", "namens onze opdrachtgever", "werving en selectie"
- FR (BeLux / CH): "pour le compte de notre client", "notre client recherche", "cabinet de recrutement"
Otherwise set "is_agency": false for direct employers (banks, PE funds, fintechs, corporates hiring directly).

For each item in the input array, return a JSON array of objects (same order) with:
- "index": number
- "company": clean company name string
- "title": clean role title string
- "category": one of "IB" | "M&A" | "PE" | "CorpFin" | "VC" | "Other"
- "seniority": one of "Analyst" | "Associate" | "VP" | "Director" | "Other"
- "location": clean location string
- "summary": concise 1-2 sentence summary of the role
- "is_agency": boolean

Input postings:
${JSON.stringify(
  batch.map((j, idx) => ({
    index: idx,
    title: j.title,
    company: j.company,
    location: j.location,
    description: j.description.slice(0, 700),
  }))
)}

Return ONLY a valid JSON array.`;

    try {
      const parsed = await generateGeminiJson<
        Array<{
          index: number;
          company?: string;
          title?: string;
          category?: string;
          seniority?: string;
          location?: string;
          summary?: string;
          is_agency?: boolean;
        }>
      >({
        prompt,
        temperature: 0.1,
      });

      const byIndex = new Map(parsed.map((item) => [item.index, item]));

      batch.forEach((raw, idx) => {
        const aiItem = byIndex.get(idx);
        const fallback = heuristicClassify(raw, customAgencies);
        if (!aiItem) {
          results.push(fallback);
          return;
        }

        const cat = VALID_CATEGORIES.includes(aiItem.category as JobCategory)
          ? (aiItem.category as JobCategory)
          : fallback.category;
        const sen = VALID_SENIORITIES.includes(aiItem.seniority as JobSeniority)
          ? (aiItem.seniority as JobSeniority)
          : fallback.seniority;

        const cleanCompany = (aiItem.company || raw.company).trim().slice(0, 100);
        const finalIsAgency =
          detectKnownAgency(cleanCompany, customAgencies, raw.description) ||
          detectKnownAgency(raw.company, customAgencies) ||
          Boolean(aiItem.is_agency);

        results.push({
          external_url: raw.external_url,
          title: (aiItem.title || raw.title).trim().slice(0, 220),
          company: cleanCompany,
          category: cat,
          seniority: sen,
          location: (aiItem.location || raw.location || "Global / Remote")
            .trim()
            .slice(0, 120),
          summary: (aiItem.summary || fallback.summary).trim().slice(0, 500),
          raw_description: raw.description.slice(0, 2000),
          is_agency: finalIsAgency,
          source_id: raw.source_id ?? null,
        });
      });
    } catch {
      batch.forEach((raw) =>
        results.push(heuristicClassify(raw, customAgencies))
      );
    }
  }

  return results;
}

export async function runScoutAgent(params: {
  sources: Source[];
  existingUrls: Set<string>;
  baseUrl?: string;
  maxJobs?: number;
  region?: "eu" | "global";
  customAgencies?: string[];
}): Promise<{
  scoutedJobs: ScoutedJob[];
  rawCount: number;
  mcpErrors: string[];
}> {
  const {
    sources,
    existingUrls,
    baseUrl,
    maxJobs = 18,
    region = "eu",
    customAgencies = [],
  } = params;
  const activeSources = sources.filter((s) => s.is_active);

  const rssSources = activeSources.filter((s) => s.type === "rss");
  const atsSources = activeSources.filter(
    (s) => s.type === "ats_greenhouse" || s.type === "ats_lever"
  );

  const rawJobs: RawFeedJob[] = [];
  const mcpErrors: string[] = [];

  const calls: Promise<void>[] = [];

  if (rssSources.length > 0) {
    calls.push(
      callMcpTool<{
        jobs: RawFeedJob[];
        errors: Array<{ url: string; error: string }>;
      }>(
        "fetch_rss_jobs",
        {
          urls: rssSources.map((s) => s.url_or_slug),
          limitPerFeed: 8,
          region,
        },
        baseUrl
      )
        .then((res) => {
          for (const j of res.jobs || []) {
            rawJobs.push({
              ...j,
              source_id: rssSources[0]?.id ?? null,
            });
          }
          for (const e of res.errors || []) {
            mcpErrors.push(`RSS (${e.url}): ${e.error}`);
          }
        })
        .catch((err) => {
          mcpErrors.push(
            `MCP fetch_rss_jobs error: ${err instanceof Error ? err.message : String(err)}`
          );
        })
    );
  }

  if (atsSources.length > 0) {
    calls.push(
      callMcpTool<{
        jobs: RawFeedJob[];
        errors: Array<{ board: string; error: string }>;
      }>(
        "fetch_ats_jobs",
        {
          boards: atsSources.map((s) => ({
            provider: s.type === "ats_lever" ? "lever" : "greenhouse",
            slug: s.url_or_slug,
          })),
          region,
        },
        baseUrl
      )
        .then((res) => {
          for (const j of res.jobs || []) {
            const matchedSource = atsSources.find((s) =>
              j.company.toLowerCase().includes(s.url_or_slug.toLowerCase())
            );
            rawJobs.push({
              ...j,
              source_id: matchedSource?.id ?? atsSources[0]?.id ?? null,
            });
          }
          for (const e of res.errors || []) {
            mcpErrors.push(`ATS (${e.board}): ${e.error}`);
          }
        })
        .catch((err) => {
          mcpErrors.push(
            `MCP fetch_ats_jobs error: ${err instanceof Error ? err.message : String(err)}`
          );
        })
    );
  }

  await Promise.all(calls);

  const uniqueJobs = deduplicateRawJobs(rawJobs, existingUrls).slice(0, maxJobs);
  const classified = await classifyJobsWithScoutAgent(
    uniqueJobs,
    customAgencies
  );
  const scoutedJobs =
    region === "eu"
      ? classified.filter(
          (j) => !isExplicitlyNonEu(`${j.location} ${j.title}`)
        )
      : classified;

  return {
    scoutedJobs,
    rawCount: rawJobs.length,
    mcpErrors,
  };
}
