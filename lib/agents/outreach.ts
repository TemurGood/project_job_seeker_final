import { generateGeminiJson } from "@/lib/gemini";
import type { Job, OutreachResult, UserMode } from "@/lib/types";

function enforceWordLimit(text: string, maxWords: number): string {
  const trimmed = text.trim();
  const words = trimmed.split(/\s+/).filter(Boolean);
  if (words.length <= maxWords) return trimmed;
  return `${words.slice(0, maxWords).join(" ")}...`;
}

export async function generateOutreachWithAgent(params: {
  job: Pick<
    Job,
    "title" | "company" | "category" | "seniority" | "location" | "raw_description" | "match_verdict"
  >;
  cvText: string;
  targetRoles: string;
  mode: UserMode;
}): Promise<OutreachResult> {
  const { job, cvText, targetRoles, mode } = params;

  const modeInstructions =
    mode === "recruiter"
      ? `MODE: HEADHUNTER / EXECUTIVE RECRUITER (B2B Business Development)
Generate:
1. "cover_letter": A crisp, authoritative B2B Client Pitch Email (180–240 words) from a specialist IB/M&A/PE headhunter to the Hiring Manager or Managing Director at ${job.company}, positioning our search firm to fill the "${job.title}" mandate with pre-vetted institutional finance talent. Include a clear subject line at the top.
2. "linkedin_dm": A sharp, high-conversion LinkedIn BD message (STRICTLY under 300 words, ideally 120–240 words) to the Hiring Manager / VP / MD at ${job.company} offering 2–3 anonymized top-decile candidates for "${job.title}".`
      : `MODE: CANDIDATE (Institutional Finance Application)
Generate:
1. "cover_letter": A crisp, institutional Investment Banking / M&A / PE Cover Letter (200–260 words) tailored specifically to "${job.title}" at ${job.company}, highlighting concrete modeling, transaction, or analytical strengths from the user's CV. No fluff or generic clichés.
2. "linkedin_dm": A concise, high-signal LinkedIn Cold DM (STRICTLY under 300 words, ideally 100–220 words) addressed to a Recruiter, Associate, or VP at ${job.company} expressing focused interest in "${job.title}" and referencing 1–2 quantifiable credentials from the CV.`;

  const prompt = `You are FinSniper AI's institutional Outreach Agent specializing in Investment Banking, M&A, Private Equity, and Corporate Finance.

${modeInstructions}

TARGET ROLE:
- Title: ${job.title}
- Company: ${job.company}
- Track: ${job.category} (${job.seniority})
- Location: ${job.location}
- AI Fit Summary: ${job.match_verdict}
- Description Snippet: ${(job.raw_description || "").slice(0, 1200)}

USER PROFILE / CV / AGENCY BIO:
- Target Focus: ${targetRoles}
- Background:
${(cvText || "Institutional finance professional with strong financial modeling, valuation (DCF/LBO), and M&A execution experience.").slice(0, 3500)}

Return ONLY valid JSON with keys "cover_letter" (string) and "linkedin_dm" (string).`;

  const parsed = await generateGeminiJson<OutreachResult>({
    prompt,
    temperature: 0.4,
  });

  if (!parsed.cover_letter || !parsed.linkedin_dm) {
    throw new Error("Gemini returned an incomplete outreach payload.");
  }

  return {
    cover_letter: parsed.cover_letter.trim(),
    linkedin_dm: enforceWordLimit(parsed.linkedin_dm, 300),
  };
}
