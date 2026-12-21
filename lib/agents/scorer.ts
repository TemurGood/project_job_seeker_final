import { GEMINI_MODEL, extractJsonFromText, getGeminiClient } from "@/lib/gemini";
import type { ScoredJobResult, ScoutedJob, UserMode } from "@/lib/types";

function fallbackScoreJob(
  job: ScoutedJob,
  cvText: string,
  targetRoles: string
): ScoredJobResult {
  const hay = `${job.title} ${job.company} ${job.category} ${job.raw_description}`.toLowerCase();
  const profileTokens = `${cvText} ${targetRoles}`
    .toLowerCase()
    .split(/[^a-z0-9&+]+/)
    .filter((w) => w.length > 3);

  const uniqueTokens = Array.from(new Set(profileTokens));
  let hits = 0;
  for (const token of uniqueTokens) {
    if (hay.includes(token)) hits++;
  }

  const isCoreTrack = ["IB", "M&A", "PE", "CorpFin", "VC"].includes(job.category);
  const rawScore = Math.min(10, Math.max(3, (isCoreTrack ? 5 : 3) + Math.min(5, Math.floor(hits / 2))));

  return {
    match_score: rawScore,
    match_verdict: isCoreTrack
      ? `${job.title} at ${job.company} aligns with your ${job.category} focus. Review requirements for modeling and transaction depth.`
      : `${job.title} at ${job.company} has partial overlap with your target finance criteria.`,
    strengths: [
      `Relevant ${job.category} track at ${job.company}`,
      `Matches ${job.seniority} seniority band`,
    ],
    gaps: ["Configure GEMINI_API_KEY for deep CV-to-JD semantic scoring"],
  };
}

export async function scoreJobsWithAgent(params: {
  jobs: ScoutedJob[];
  cvText: string;
  targetRoles: string;
  mode: UserMode;
}): Promise<Array<ScoutedJob & ScoredJobResult>> {
  const { jobs, cvText, targetRoles, mode } = params;
  if (jobs.length === 0) return [];

  const ai = getGeminiClient();
  if (!ai) {
    return jobs.map((job) => ({
      ...job,
      ...fallbackScoreJob(job, cvText, targetRoles),
    }));
  }

  // Score in batches of 8 to keep prompts fast, deterministic, and within token limits
  const results: Array<ScoutedJob & ScoredJobResult> = [];
  const batchSize = 8;

  for (let i = 0; i < jobs.length; i += batchSize) {
    const batch = jobs.slice(i, i + batchSize);
    const prompt = `You are FinSniper AI's institutional Scorer Agent for Investment Banking (IB), M&A, Private Equity (PE), Venture Capital (VC), and Corporate Finance.

User Mode: ${mode === "recruiter" ? "Headhunter / Executive Recruiter evaluating BD leads" : "Candidate evaluating job fit"}
User Target Roles / Mandate: ${targetRoles || "Investment Banking, M&A, Private Equity, Corporate Development"}
User CV / Agency Bio:
${(cvText || "No CV provided yet; score strictly by institutional IB/M&A/PE relevance.").slice(0, 3500)}

Evaluate each job below and return a JSON array of objects (same length and order as input), where each object has:
- "index": number (0-based index in this batch)
- "match_score": integer from 1 to 10 (10 = exact institutional IB/M&A/PE/CorpDev fit with strong CV overlap; 8-9 = high-priority match; 5-7 = moderate fit; 1-4 = weak fit)
- "match_verdict": string (exactly 2 concise, institutional sentences explaining fit)
- "strengths": array of 2-3 short bullet strings (specific skills, deal exposure, or mandate overlap)
- "gaps": array of 1-3 short bullet strings (missing requirements, seniority gap, or location/sector mismatch)

Jobs to score:
${JSON.stringify(
  batch.map((j, idx) => ({
    index: idx,
    title: j.title,
    company: j.company,
    category: j.category,
    seniority: j.seniority,
    location: j.location,
    description: (j.summary || j.raw_description).slice(0, 700),
  }))
)}

Return ONLY valid JSON array, no markdown.`;

    try {
      const response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          temperature: 0.2,
        },
      });

      const parsed = extractJsonFromText<
        Array<{
          index: number;
          match_score: number;
          match_verdict: string;
          strengths: string[];
          gaps: string[];
        }>
      >(response.text || "[]");

      const byIndex = new Map(parsed.map((item) => [item.index, item]));

      batch.forEach((job, idx) => {
        const scored = byIndex.get(idx);
        if (scored) {
          results.push({
            ...job,
            match_score: Math.min(10, Math.max(1, Math.round(Number(scored.match_score) || 5))),
            match_verdict: String(scored.match_verdict || "").trim() || "Evaluated by FinSniper Scorer Agent.",
            strengths: Array.isArray(scored.strengths) ? scored.strengths.map(String).slice(0, 4) : [],
            gaps: Array.isArray(scored.gaps) ? scored.gaps.map(String).slice(0, 4) : [],
          });
        } else {
          results.push({
            ...job,
            ...fallbackScoreJob(job, cvText, targetRoles),
          });
        }
      });
    } catch {
      batch.forEach((job) => {
        results.push({
          ...job,
          ...fallbackScoreJob(job, cvText, targetRoles),
        });
      });
    }
  }

  return results;
}
