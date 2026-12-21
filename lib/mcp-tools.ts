import Parser from "rss-parser";
import {
  EU_GOOGLE_NEWS_RSS_URL,
  FINANCE_KEYWORDS,
  isEuLocation,
  isExplicitlyNonEu,
} from "@/lib/constants";
import type { RawFeedJob } from "@/lib/types";

const rssParser = new Parser({
  timeout: 10000,
  headers: {
    "User-Agent":
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
    Accept: "application/rss+xml, application/xml, text/xml, */*",
  },
});

function stripHtml(html: string): string {
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function matchesKeywords(text: string, keywords: string[]): boolean {
  if (!keywords.length) return true;
  const hay = text.toLowerCase();
  return keywords.some((kw) => hay.includes(kw.toLowerCase()));
}

export async function runFetchRssJobs(args: {
  urls: string[];
  limitPerFeed?: number;
  region?: "eu" | "global";
}): Promise<{ jobs: RawFeedJob[]; errors: Array<{ url: string; error: string }> }> {
  const limit = Math.min(Math.max(args.limitPerFeed ?? 12, 1), 30);
  const region = args.region ?? "eu";
  const jobs: RawFeedJob[] = [];
  const errors: Array<{ url: string; error: string }> = [];

  await Promise.all(
    args.urls.map(async (rawUrl) => {
      let cleanUrl = rawUrl.trim();
      if (!cleanUrl) return;

      // When EU-only mode is active and the feed is the default US Google News RSS, query European financial hubs instead
      if (
        region === "eu" &&
        cleanUrl.includes("news.google.com/rss/search") &&
        cleanUrl.includes("gl=US")
      ) {
        cleanUrl = EU_GOOGLE_NEWS_RSS_URL;
      }

      try {
        const res = await fetch(cleanUrl, {
          headers: {
            "User-Agent":
              "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
            Accept:
              "application/rss+xml, application/atom+xml, application/xml, text/xml, */*",
          },
          signal: AbortSignal.timeout(10000),
        });

        if (!res.ok) {
          errors.push({ url: cleanUrl, error: `HTTP ${res.status}` });
          return;
        }

        const xml = await res.text();
        const feed = await rssParser.parseString(xml);
        const feedTitle = feed.title || cleanUrl;

        let kept = 0;
        for (const item of feed.items || []) {
          if (kept >= limit) break;
          const link = (item.link || item.guid || "").trim();
          const title = (item.title || "").trim();
          if (!link || !title) continue;

          const desc = stripHtml(
            item.contentSnippet || item.content || item.summary || ""
          ).slice(0, 1500);

          if (region === "eu") {
            const combined = `${title} ${desc}`;
            if (isExplicitlyNonEu(combined)) continue;
          }

          // Try to infer company from "Title - Company" or "Title at Company"
          let company = feedTitle.replace(/\s*-\s*Google News.*/i, "").trim();
          const atMatch = title.match(/\s+at\s+([^|–-]+)$/i);
          const dashMatch = title.match(/\s+[-–|]\s+([^|–-]+)$/);
          if (atMatch?.[1]) {
            company = atMatch[1].trim();
          } else if (dashMatch?.[1] && dashMatch[1].length < 50) {
            company = dashMatch[1].trim();
          }

          kept++;
          jobs.push({
            external_url: link,
            title: title.slice(0, 220),
            company: company.slice(0, 100) || "Finance Employer",
            location: region === "eu" ? "Europe / EU" : "Global / Remote",
            description: desc || title,
            published_at: item.isoDate || item.pubDate || undefined,
            source_name: feedTitle,
          });
        }
      } catch (err) {
        errors.push({
          url: cleanUrl,
          error: err instanceof Error ? err.message : "Failed to parse RSS feed",
        });
      }
    })
  );

  return { jobs, errors };
}

interface GreenhouseJob {
  id: number;
  title: string;
  absolute_url: string;
  location?: { name?: string };
  updated_at?: string;
  departments?: Array<{ name?: string }>;
  content?: string;
}

interface LeverPosting {
  id: string;
  text: string;
  hostedUrl: string;
  categories?: {
    location?: string;
    team?: string;
    department?: string;
    commitment?: string;
  };
  descriptionPlain?: string;
  description?: string;
  createdAt?: number;
}

export async function runFetchAtsJobs(args: {
  boards: Array<{ provider: "greenhouse" | "lever"; slug: string }>;
  keywords?: string[];
  region?: "eu" | "global";
}): Promise<{ jobs: RawFeedJob[]; errors: Array<{ board: string; error: string }> }> {
  const keywords =
    args.keywords && args.keywords.length > 0 ? args.keywords : FINANCE_KEYWORDS;
  const region = args.region ?? "eu";
  const jobs: RawFeedJob[] = [];
  const errors: Array<{ board: string; error: string }> = [];

  await Promise.all(
    args.boards.map(async (board) => {
      const slug = board.slug.trim().toLowerCase();
      if (!slug) return;
      const companyLabel = slug.charAt(0).toUpperCase() + slug.slice(1);

      try {
        if (board.provider === "greenhouse") {
          const endpoint = `https://boards-api.greenhouse.io/v1/boards/${encodeURIComponent(
            slug
          )}/jobs`;
          const res = await fetch(endpoint, {
            headers: { Accept: "application/json" },
            signal: AbortSignal.timeout(10000),
          });
          if (!res.ok) {
            errors.push({
              board: `greenhouse:${slug}`,
              error: `HTTP ${res.status}`,
            });
            return;
          }

          const data = (await res.json()) as { jobs?: GreenhouseJob[] };
          const list = data.jobs || [];

          // Prefer pure Finance / IB / M&A / CorpDev / Treasury / Capital Markets roles over sales AEs
          const matched = list
            .filter((item) => {
              const deptText = (item.departments || [])
                .map((d) => d.name || "")
                .join(" ");
              const loc = item.location?.name || "";
              const searchable = `${item.title} ${deptText}`;
              if (/\baccount executive\b/i.test(item.title)) return false;
              if (!matchesKeywords(searchable, keywords)) return false;
              if (region === "eu") {
                return isEuLocation(loc);
              }
              return true;
            })
            .slice(0, 12);

          for (const item of matched) {
            const deptText = (item.departments || [])
              .map((d) => d.name || "")
              .join(" ");
            jobs.push({
              external_url: item.absolute_url,
              title: item.title,
              company: companyLabel,
              location: item.location?.name || "Unspecified",
              description: stripHtml(
                item.content || `${item.title} at ${companyLabel}. Department: ${deptText || "Finance & Strategy"}.`
              ).slice(0, 1500),
              published_at: item.updated_at,
              source_name: `Greenhouse (${companyLabel})`,
            });
          }
        } else if (board.provider === "lever") {
          const endpoint = `https://api.lever.co/v0/postings/${encodeURIComponent(
            slug
          )}?mode=json`;
          const res = await fetch(endpoint, {
            headers: { Accept: "application/json" },
            signal: AbortSignal.timeout(10000),
          });
          if (!res.ok) {
            errors.push({
              board: `lever:${slug}`,
              error: `HTTP ${res.status}`,
            });
            return;
          }

          const list = (await res.json()) as LeverPosting[];
          let matchedCount = 0;
          for (const item of list) {
            if (matchedCount >= 12) break;
            const catText = [
              item.categories?.department,
              item.categories?.team,
            ]
              .filter(Boolean)
              .join(" ");
            const loc = item.categories?.location || "";
            const searchable = `${item.text} ${catText}`;
            if (/\baccount executive\b/i.test(item.text)) continue;
            if (!matchesKeywords(searchable, keywords)) continue;
            if (region === "eu" && !isEuLocation(loc)) continue;

            matchedCount++;
            jobs.push({
              external_url: item.hostedUrl,
              title: item.text,
              company: companyLabel,
              location: item.categories?.location || "Unspecified",
              description: stripHtml(
                item.descriptionPlain ||
                  item.description ||
                  `${item.text} at ${companyLabel} (${catText || "Finance"})`
              ).slice(0, 1500),
              published_at: item.createdAt
                ? new Date(item.createdAt).toISOString()
                : undefined,
              source_name: `Lever (${companyLabel})`,
            });
          }
        }
      } catch (err) {
        errors.push({
          board: `${board.provider}:${slug}`,
          error: err instanceof Error ? err.message : "ATS fetch failed",
        });
      }
    })
  );

  return { jobs, errors };
}

const IGNORED_EMAIL_URL_PATTERNS = [
  "unsubscribe",
  "settings",
  "preferences",
  "help.linkedin.com",
  "legal/",
  "privacy",
  "user-agreement",
  "premium",
  "learning",
  "media.licdn.com",
  "static.licdn.com",
  "/jobs/alerts",
  "/comm/jobs/alerts",
  "/jobs/collections",
  "/comm/jobs/collections",
  "/jobs/tracker",
  "/psettings",
  "mypreferences",
  "email-unsubscribe",
  "manage-alerts",
  "google.com/mail",
];

function canonicalizeEmailJobUrl(rawUrl: string): string | null {
  const cleaned = rawUrl.replace(/[.,;)>\]"']+$/, "").trim();
  const lower = cleaned.toLowerCase();

  if (IGNORED_EMAIL_URL_PATTERNS.some((p) => lower.includes(p))) {
    return null;
  }

  // Canonicalize real LinkedIn Job Alert URLs (/comm/jobs/view/12345?... -> /jobs/view/12345/)
  const liJobIdMatch = cleaned.match(
    /linkedin\.com\/(?:comm\/)?jobs\/view\/(\d+)/i
  );
  if (liJobIdMatch?.[1]) {
    return `https://www.linkedin.com/jobs/view/${liJobIdMatch[1]}/`;
  }

  // Allow LinkedIn job search links (e.g. demo alerts)
  if (/linkedin\.com\/(?:comm\/)?jobs\/search/i.test(cleaned)) {
    return cleaned;
  }

  // Skip other generic LinkedIn navigation/footer URLs (profile, feed, homepage, etc.)
  if (/linkedin\.com/i.test(cleaned)) {
    return null;
  }

  // Allow non-LinkedIn external career/ATS links if present
  return cleaned;
}

export function runParseLinkedInEmailAlert(args: {
  rawEmailText: string;
  subject?: string;
}): { jobs: RawFeedJob[]; count: number } {
  const text = args.rawEmailText || "";
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const jobs: RawFeedJob[] = [];
  const seenUrls = new Set<string>();

  const urlRegex = /(https?:\/\/[^\s)>"']+)/i;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const match = line.match(urlRegex);
    if (!match) continue;

    const canonicalUrl = canonicalizeEmailJobUrl(match[1]);
    if (!canonicalUrl || seenUrls.has(canonicalUrl)) {
      continue;
    }

    // Look back 1-4 non-URL lines for title, company, and location
    const prevLines: string[] = [];
    for (let j = i - 1; j >= Math.max(0, i - 5); j--) {
      const candidate = lines[j];
      if (urlRegex.test(candidate)) break;
      if (/^(view job|apply now|see job|fast growing|actively recruiting|be an early applicant)/i.test(candidate)) {
        continue;
      }
      prevLines.unshift(candidate);
      if (prevLines.length >= 3) break;
    }

    const last = prevLines[prevLines.length - 1] || "";
    const secondLast = prevLines[prevLines.length - 2] || "";
    const thirdLast = prevLines[prevLines.length - 3] || "";

    let title = "";
    let company = "LinkedIn Employer";
    let location = "Unspecified";

    if (last.includes("·") || last.includes(" - ") || last.includes(" | ")) {
      // Format: Title \n Company · Location \n URL
      const parts = last.split(/[·|]| - /).map((p) => p.trim());
      company = parts[0] || company;
      location = parts.slice(1).join(" · ") || location;
      title = secondLast.replace(/^\d+\.\s*/, "").trim();
    } else if (prevLines.length >= 3) {
      // Real LinkedIn plain-text format: Title \n Company \n Location \n View job: URL
      title = thirdLast.replace(/^\d+\.\s*/, "").trim();
      company = secondLast.replace(/^\d+\.\s*/, "").trim() || company;
      location = last || location;
    } else if (last) {
      title = last.replace(/^\d+\.\s*/, "").trim();
      if (secondLast && secondLast.length < 80) {
        company = secondLast.replace(/^\d+\.\s*/, "").trim();
      }
    }

    if (!title) {
      title =
        args.subject?.replace(/^Subject:\s*/i, "").trim() ||
        "LinkedIn Finance Opportunity";
    }

    seenUrls.add(canonicalUrl);
    jobs.push({
      external_url: canonicalUrl,
      title: title.slice(0, 200),
      company: company.slice(0, 100),
      location: location.slice(0, 120),
      description: `Forwarded LinkedIn Job Alert${
        args.subject ? ` (${args.subject})` : ""
      }: ${title} at ${company} (${location}).`,
      source_name: "LinkedIn Email Alert",
    });
  }

  return { jobs, count: jobs.length };
}
