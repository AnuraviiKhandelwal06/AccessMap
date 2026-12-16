-- AccessMap schema (demo-friendly open policies)
-- Run in the Supabase SQL editor.

create extension if not exists "pgcrypto";

create table if not exists public.reports (
  id text primary key,
  category text not null,
  status text not null check (
    status in ('accessible', 'partially accessible', 'inaccessible')
  ),
  description text not null default '',
  lat double precision not null,
  lng double precision not null,
  image_url text,
  report_state text not null default 'pending' check (
    report_state in ('pending', 'verified', 'resolved')
  ),
  is_sample boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists reports_created_at_idx on public.reports (created_at desc);
create index if not exists reports_is_sample_idx on public.reports (is_sample);

alter table public.reports enable row level security;

-- Demo open policies (NOT for production)
drop policy if exists "Public read reports" on public.reports;
create policy "Public read reports"
  on public.reports for select
  using (true);

drop policy if exists "Public insert reports" on public.reports;
create policy "Public insert reports"
  on public.reports for insert
  with check (true);

drop policy if exists "Public update reports" on public.reports;
create policy "Public update reports"
  on public.reports for update
  using (true)
  with check (true);

drop policy if exists "Public delete reports" on public.reports;
create policy "Public delete reports"
  on public.reports for delete
  using (true);

-- Optional: image uploads
insert into storage.buckets (id, name, public)
values ('report-images', 'report-images', true)
on conflict (id) do update set public = true;

drop policy if exists "Public read report images" on storage.objects;
create policy "Public read report images"
  on storage.objects for select
  using (bucket_id = 'report-images');

drop policy if exists "Public upload report images" on storage.objects;
create policy "Public upload report images"
  on storage.objects for insert
  with check (bucket_id = 'report-images');

drop policy if exists "Public update report images" on storage.objects;
create policy "Public update report images"
  on storage.objects for update
  using (bucket_id = 'report-images');
