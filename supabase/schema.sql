-- FinSniper AI — Idempotent Supabase PostgreSQL Schema & RLS Policies
-- Run this entire script in the Supabase SQL Editor.

create extension if not exists "pgcrypto";

-- ============================================================================
-- 1. TABLES
-- ============================================================================

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  mode text not null default 'candidate' check (mode in ('candidate', 'recruiter')),
  cv_text text not null default '',
  target_roles text not null default 'Investment Banking Analyst, M&A Associate, Private Equity Associate, Corporate Development, Financial Strategy',
  plan text not null default 'free' check (plan in ('free', 'pro')),
  stripe_customer_id text,
  stripe_subscription_id text,
  ai_generations_used integer not null default 0,
  custom_agencies text[] not null default '{}',
  exclude_keywords text[] not null default '{}',
  custom_locations text[] not null default '{London,Germany,DACH,Benelux,Nordics}',
  custom_keywords text[] not null default '{}',
  created_at timestamptz not null default now()
);

create table if not exists public.sources (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  name text not null,
  type text not null check (type in ('rss', 'ats_greenhouse', 'ats_lever', 'linkedin_email')),
  url_or_slug text not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists idx_sources_user_id on public.sources (user_id);

create table if not exists public.jobs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  source_id uuid references public.sources (id) on delete set null,
  external_url text not null,
  title text not null,
  company text not null,
  category text not null default 'Other',
  seniority text not null default 'Other',
  location text not null default 'Remote / Unspecified',
  raw_description text not null default '',
  match_score integer not null default 5 check (match_score >= 1 and match_score <= 10),
  match_verdict text not null default '',
  strengths jsonb not null default '[]'::jsonb,
  gaps jsonb not null default '[]'::jsonb,
  status text not null default 'new' check (status in ('new', 'applied', 'interview', 'rejected', 'archived')),
  cover_letter text,
  linkedin_dm text,
  telegram_sent boolean not null default false,
  is_agency boolean not null default false,
  created_at timestamptz not null default now(),
  constraint jobs_user_external_url_unique unique (user_id, external_url)
);

-- Idempotent column upgrades for existing installations
alter table public.jobs add column if not exists is_agency boolean not null default false;
alter table public.profiles add column if not exists custom_agencies text[] not null default '{}';
alter table public.profiles add column if not exists exclude_keywords text[] not null default '{}';
alter table public.profiles add column if not exists custom_locations text[] not null default '{London,Germany,DACH,Benelux,Nordics}';
alter table public.profiles add column if not exists custom_keywords text[] not null default '{}';

create index if not exists idx_jobs_user_id on public.jobs (user_id);
create index if not exists idx_jobs_user_score on public.jobs (user_id, match_score desc);
create index if not exists idx_jobs_user_status on public.jobs (user_id, status);

-- ============================================================================
-- 2. ROW LEVEL SECURITY (RLS)
-- ============================================================================

alter table public.profiles enable row level security;
alter table public.sources enable row level security;
alter table public.jobs enable row level security;

-- Profiles policies
drop policy if exists "Users can view own profile" on public.profiles;
create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

drop policy if exists "Users can insert own profile" on public.profiles;
create policy "Users can insert own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Sources policies
drop policy if exists "Users can view own sources" on public.sources;
create policy "Users can view own sources"
  on public.sources for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own sources" on public.sources;
create policy "Users can insert own sources"
  on public.sources for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own sources" on public.sources;
create policy "Users can update own sources"
  on public.sources for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete own sources" on public.sources;
create policy "Users can delete own sources"
  on public.sources for delete
  using (auth.uid() = user_id);

-- Jobs policies
drop policy if exists "Users can view own jobs" on public.jobs;
create policy "Users can view own jobs"
  on public.jobs for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own jobs" on public.jobs;
create policy "Users can insert own jobs"
  on public.jobs for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own jobs" on public.jobs;
create policy "Users can update own jobs"
  on public.jobs for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete own jobs" on public.jobs;
create policy "Users can delete own jobs"
  on public.jobs for delete
  using (auth.uid() = user_id);

-- ============================================================================
-- 3. AUTO-PROVISION PROFILE & DEFAULT FREE SOURCES ON SIGN-UP
-- ============================================================================

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email)
  on conflict (id) do nothing;

  -- Seed verified HTTP 200 default free sources (top 3 active for Free plan limit)
  if not exists (select 1 from public.sources where user_id = new.id) then
    insert into public.sources (user_id, name, type, url_or_slug, is_active)
    values
      (
        new.id,
        'Google News — EU IB / M&A / PE Hiring',
        'rss',
        'https://news.google.com/rss/search?q=("Investment+Banking"+OR+"M%26A"+OR+"Private+Equity")+("London"+OR+"Frankfurt"+OR+"Paris"+OR+"Amsterdam"+OR+"Dublin"+OR+"Zurich"+OR+"Europe")+(hiring+OR+analyst+OR+associate)&hl=en-GB&gl=GB&ceid=GB:en',
        true
      ),
      (
        new.id,
        'Stripe — Finance & CorpDev EU (Greenhouse)',
        'ats_greenhouse',
        'stripe',
        true
      ),
      (
        new.id,
        'Adyen — Finance & Risk EU (Greenhouse)',
        'ats_greenhouse',
        'adyen',
        true
      ),
      (
        new.id,
        'Monzo — Investments & Finance UK/IE (Greenhouse)',
        'ats_greenhouse',
        'monzo',
        false
      ),
      (
        new.id,
        'N26 — Finance & Audit EU (Greenhouse)',
        'ats_greenhouse',
        'n26',
        false
      ),
      (
        new.id,
        'Robinhood — Capital Markets EU (Greenhouse)',
        'ats_greenhouse',
        'robinhood',
        false
      ),
      (
        new.id,
        'Coinbase — Finance & Risk EU (Greenhouse)',
        'ats_greenhouse',
        'coinbase',
        false
      );
  end if;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ============================================================================
-- 4. BACKFILL EXISTING USERS (IN CASE ACCOUNT WAS CREATED BEFORE MIGRATION)
-- ============================================================================

insert into public.profiles (id, email)
select id, email from auth.users
on conflict (id) do nothing;

insert into public.sources (user_id, name, type, url_or_slug, is_active)
select u.id, s.name, s.type, s.url_or_slug, s.is_active
from auth.users u
cross join (
  values
    (
      'Google News — IB / M&A / PE Hiring',
      'rss',
      'https://news.google.com/rss/search?q=("Investment+Banking"+OR+"M%26A"+OR+"Private+Equity")+hiring+OR+analyst+OR+associate&hl=en-US&gl=US&ceid=US:en',
      true
    ),
    (
      'Stripe — Finance & CorpDev (Greenhouse)',
      'ats_greenhouse',
      'stripe',
      true
    ),
    (
      'Wealthfront — Finance & Investment (Lever)',
      'ats_lever',
      'wealthfront',
      true
    ),
    (
      'Reddit r/FinancialCareers Feed',
      'rss',
      'https://old.reddit.com/r/FinancialCareers/new/.rss',
      false
    ),
    (
      'Coinbase — Finance & Strategy (Greenhouse)',
      'ats_greenhouse',
      'coinbase',
      false
    ),
    (
      'Robinhood — Finance & Markets (Greenhouse)',
      'ats_greenhouse',
      'robinhood',
      false
    ),
    (
      'Brex — Finance & Strategy (Greenhouse)',
      'ats_greenhouse',
      'brex',
      false
    )
) as s(name, type, url_or_slug, is_active)
where not exists (
  select 1 from public.sources existing where existing.user_id = u.id
);

-- Refresh PostgREST schema cache immediately
notify pgrst, 'reload schema';
