-- QuickBill UPI — Supabase Postgres Schema & Row Level Security (RLS)
-- Run this once in your Supabase Dashboard -> SQL Editor.

-- 1. Shared updated_at trigger function (SECURITY INVOKER, locked search_path)
create or replace function public.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 2. User Profiles (Pro status + Business identity + Logo + Signature)
create table if not exists public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  is_pro boolean not null default false,
  pro_license_key text not null default '',
  pro_unlocked_at timestamptz,
  business_name text not null default '',
  upi_id text not null default '',
  contact text not null default '',
  gstin text not null default '',
  logo_data_url text not null default '',
  signature_data_url text not null default '',
  signature_label text not null default 'Authorized Signatory',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row
  execute function public.set_updated_at();

alter table public.profiles enable row level security;

drop policy if exists "Users can view own profile" on public.profiles;
create policy "Users can view own profile"
  on public.profiles
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can insert own profile" on public.profiles;
create policy "Users can insert own profile"
  on public.profiles
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- 3. Saved Business Presets
create table if not exists public.business_presets (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  client_id text not null,
  name text not null,
  contact text not null default '',
  gstin text not null default '',
  upi_id text not null default '',
  logo_data_url text not null default '',
  updated_at timestamptz not null default now(),
  unique (user_id, client_id)
);

create index if not exists business_presets_user_id_idx
  on public.business_presets (user_id);

drop trigger if exists business_presets_set_updated_at on public.business_presets;
create trigger business_presets_set_updated_at
  before update on public.business_presets
  for each row
  execute function public.set_updated_at();

alter table public.business_presets enable row level security;

drop policy if exists "Users can view own presets" on public.business_presets;
create policy "Users can view own presets"
  on public.business_presets
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can insert own presets" on public.business_presets;
create policy "Users can insert own presets"
  on public.business_presets
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can update own presets" on public.business_presets;
create policy "Users can update own presets"
  on public.business_presets
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete own presets" on public.business_presets;
create policy "Users can delete own presets"
  on public.business_presets
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- 4. Invoice History
create table if not exists public.invoices (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  client_id text not null,
  invoice_number text not null,
  client_name text not null default '',
  invoice_date date,
  due_date date,
  grand_total numeric(12,2) not null default 0,
  snapshot jsonb not null,
  saved_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, invoice_number)
);

create index if not exists invoices_user_id_saved_at_idx
  on public.invoices (user_id, saved_at desc);

drop trigger if exists invoices_set_updated_at on public.invoices;
create trigger invoices_set_updated_at
  before update on public.invoices
  for each row
  execute function public.set_updated_at();

alter table public.invoices enable row level security;

drop policy if exists "Users can view own invoices" on public.invoices;
create policy "Users can view own invoices"
  on public.invoices
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can insert own invoices" on public.invoices;
create policy "Users can insert own invoices"
  on public.invoices
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can update own invoices" on public.invoices;
create policy "Users can update own invoices"
  on public.invoices
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete own invoices" on public.invoices;
create policy "Users can delete own invoices"
  on public.invoices
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- 5. Explicit least-privilege Data API grants (required for Supabase Data API access)
revoke all on public.profiles, public.business_presets, public.invoices from anon, public;
grant usage on schema public to authenticated;
grant select, insert, update on public.profiles to authenticated;
grant select, insert, update, delete on public.business_presets, public.invoices to authenticated;
grant usage, select on sequence public.business_presets_id_seq, public.invoices_id_seq to authenticated;

-- OPTIONAL HARDENING (uncomment once Razorpay Webhook is active so clients cannot self-promote is_pro):
-- create or replace function public.prevent_client_pro_escalation()
-- returns trigger
-- language plpgsql
-- security invoker
-- set search_path = ''
-- as $$
-- begin
--   if current_setting('request.jwt.claim.role', true) = 'authenticated' then
--     if tg_op = 'INSERT' then
--       new.is_pro := false;
--       new.pro_license_key := '';
--       new.pro_unlocked_at := null;
--     elsif tg_op = 'UPDATE' then
--       new.is_pro := old.is_pro;
--       new.pro_license_key := old.pro_license_key;
--       new.pro_unlocked_at := old.pro_unlocked_at;
--     end if;
--   end if;
--   return new;
-- end;
-- $$;
-- drop trigger if exists profiles_guard_pro on public.profiles;
-- create trigger profiles_guard_pro
--   before insert or update on public.profiles
--   for each row
--   execute function public.prevent_client_pro_escalation();
