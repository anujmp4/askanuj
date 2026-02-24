-- If inserts still fail with anon key, run this in Supabase SQL Editor.
-- This drops and recreates the insert policy for anonymous users.

drop policy if exists "Anyone can insert questions" on public.questions;

create policy "Anyone can insert questions"
  on public.questions
  for insert
  to anon
  with check (true);

-- Optional: ensure select also works
drop policy if exists "Anyone can read questions" on public.questions;

create policy "Anyone can read questions"
  on public.questions
  for select
  to anon
  using (true);
