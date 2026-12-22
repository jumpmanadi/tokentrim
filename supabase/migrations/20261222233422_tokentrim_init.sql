-- TokenTrim database schema. Run this in the Supabase SQL editor.
create extension if not exists pgcrypto;

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  public_payload jsonb not null,
  created_at timestamptz not null default now(),
  constraint report_payload_object check (jsonb_typeof(public_payload) = 'object')
);

create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null references public.reports(id) on delete cascade,
  email text not null,
  company_name text,
  role text,
  monthly_spend_band text,
  wants_contact boolean not null default false,
  wants_price_alert boolean not null default false,
  created_at timestamptz not null default now(),
  constraint lead_email_length check (char_length(email) between 3 and 254)
);
create index if not exists leads_report_id_idx on public.leads(report_id);
create index if not exists leads_created_at_idx on public.leads(created_at desc);

create table if not exists public.rate_limit_buckets (
  bucket_key text not null,
  window_start timestamptz not null,
  request_count integer not null default 0,
  primary key (bucket_key, window_start)
);

create table if not exists public.llm_daily_budget (
  budget_date date primary key,
  reserved_usd numeric(12,6) not null default 0 check (reserved_usd >= 0)
);

-- Fixed-window, atomic per-IP rate limiter. IP addresses are hashed by the API;
-- the raw address is never persisted.
create or replace function public.consume_rate_limit(
  p_bucket_key text,
  p_limit integer,
  p_window_seconds integer
) returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_start timestamptz;
  v_count integer;
begin
  if p_limit < 1 or p_window_seconds < 1 or p_bucket_key is null then
    return false;
  end if;
  v_start := to_timestamp(
    floor(extract(epoch from clock_timestamp()) / p_window_seconds) * p_window_seconds
  );
  insert into public.rate_limit_buckets(bucket_key, window_start, request_count)
  values (p_bucket_key, v_start, 1)
  on conflict (bucket_key, window_start)
  do update set request_count = public.rate_limit_buckets.request_count + 1
  returning request_count into v_count;
  return v_count <= p_limit;
end;
$$;

-- Atomic daily reservation. Each AI intake reserves a fixed $0.01 ceiling;
-- with a $5 cap, no more than 500 requests can be admitted in one UTC day.
create or replace function public.reserve_llm_budget(
  p_budget_date date,
  p_reserve_usd numeric,
  p_daily_cap_usd numeric
) returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_reserved numeric;
begin
  if p_reserve_usd <= 0 or p_daily_cap_usd <= 0 or p_reserve_usd > p_daily_cap_usd then
    return false;
  end if;
  insert into public.llm_daily_budget(budget_date, reserved_usd)
  values (p_budget_date, p_reserve_usd)
  on conflict (budget_date)
  do update set reserved_usd = public.llm_daily_budget.reserved_usd + excluded.reserved_usd
  where public.llm_daily_budget.reserved_usd + excluded.reserved_usd <= p_daily_cap_usd
  returning reserved_usd into v_reserved;
  return found;
end;
$$;

alter table public.reports enable row level security;
alter table public.leads enable row level security;
alter table public.rate_limit_buckets enable row level security;
alter table public.llm_daily_budget enable row level security;

-- No anon/authenticated policies are created. Only the server's service-role
-- key accesses these tables. Never expose that key in browser code.
revoke all on public.reports, public.leads, public.rate_limit_buckets, public.llm_daily_budget from anon, authenticated;
grant all on public.reports, public.leads, public.rate_limit_buckets, public.llm_daily_budget to service_role;
revoke all on function public.consume_rate_limit(text, integer, integer) from public, anon, authenticated;
revoke all on function public.reserve_llm_budget(date, numeric, numeric) from public, anon, authenticated;
grant execute on function public.consume_rate_limit(text, integer, integer) to service_role;
grant execute on function public.reserve_llm_budget(date, numeric, numeric) to service_role;

-- Operational cleanup (run periodically from a trusted scheduler):
-- delete from public.rate_limit_buckets where window_start < now() - interval '2 days';
