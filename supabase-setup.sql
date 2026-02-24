-- Run this in Supabase: SQL Editor → New query → paste → Run

create table if not exists public.questions (
  id uuid primary key default gen_random_uuid(),
  message text not null,
  category text not null,
  created_at timestamptz default now()
);

alter table public.questions enable row level security;

-- Anyone can read (so the feed works for everyone)
create policy "Anyone can read questions"
  on public.questions for select
  to anon
  using (true);

-- Anyone can insert (so anyone can send a message)
create policy "Anyone can insert questions"
  on public.questions for insert
  to anon
  with check (true);
