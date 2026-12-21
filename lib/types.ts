export type UserMode = "candidate" | "recruiter";
export type PlanTier = "free" | "pro";
export type SourceType =
  | "rss"
  | "ats_greenhouse"
  | "ats_lever"
  | "linkedin_email";
export type JobStatus = "new" | "applied" | "interview" | "rejected" | "archived";
export type JobCategory = "IB" | "M&A" | "PE" | "CorpFin" | "VC" | "Other";
export type JobSeniority = "Analyst" | "Associate" | "VP" | "Director" | "Other";

export interface UserFilters {
  custom_agencies: string[];
  exclude_keywords: string[];
  custom_locations: string[];
  custom_keywords: string[];
}

export interface Profile {
  id: string;
  email: string | null;
  mode: UserMode;
  cv_text: string;
  target_roles: string;
  plan: PlanTier;
  stripe_customer_id: string | null;
  stripe_subscription_id: string | null;
  ai_generations_used: number;
  custom_agencies?: string[];
  exclude_keywords?: string[];
  custom_locations?: string[];
  custom_keywords?: string[];
  created_at: string;
}

export interface Source {
  id: string;
  user_id: string;
  name: string;
  type: SourceType;
  url_or_slug: string;
  is_active: boolean;
  created_at: string;
}

export interface Job {
  id: string;
  user_id: string;
  source_id: string | null;
  external_url: string;
  title: string;
  company: string;
  category: JobCategory | string;
  seniority: JobSeniority | string;
  location: string;
  raw_description: string;
  match_score: number;
  match_verdict: string;
  strengths: string[];
  gaps: string[];
  status: JobStatus;
  cover_letter: string | null;
  linkedin_dm: string | null;
  telegram_sent: boolean;
  is_agency?: boolean;
  created_at: string;
}

export interface RawFeedJob {
  external_url: string;
  title: string;
  company: string;
  location: string;
  description: string;
  published_at?: string;
  source_name?: string;
  source_id?: string | null;
}

export interface ScoutedJob {
  external_url: string;
  title: string;
  company: string;
  category: JobCategory;
  seniority: JobSeniority;
  location: string;
  summary: string;
  raw_description: string;
  is_agency: boolean;
  source_id?: string | null;
}

export interface ScoredJobResult {
  match_score: number;
  match_verdict: string;
  strengths: string[];
  gaps: string[];
}

export interface OutreachResult {
  cover_letter: string;
  linkedin_dm: string;
}
