-- Draft + published CV settings (single row)
create table public.cv_settings (
  id uuid primary key default gen_random_uuid(),
  title text not null default 'Download My CV',
  description text not null default 'Interested in working together? Download my CV to learn more about my skills, experience, and projects.',
  button_text text not null default 'Download CV',
  file_label text,
  is_enabled boolean not null default true,
  file_path text,
  file_name text,
  file_size bigint,
  file_uploaded_at timestamptz,
  published_title text,
  published_description text,
  published_button_text text,
  published_file_label text,
  published_is_enabled boolean not null default false,
  published_file_path text,
  published_file_name text,
  published_file_size bigint,
  published_at timestamptz,
  updated_at timestamptz not null default now()
);

grant select, insert, update, delete on public.cv_settings to authenticated;
grant all on public.cv_settings to service_role;

alter table public.cv_settings enable row level security;

create policy "Admins can read cv settings"
  on public.cv_settings for select to authenticated
  using (public.has_role(auth.uid(), 'admin'));
create policy "Admins can update cv settings"
  on public.cv_settings for update to authenticated
  using (public.has_role(auth.uid(), 'admin'))
  with check (public.has_role(auth.uid(), 'admin'));
create policy "Admins can insert cv settings"
  on public.cv_settings for insert to authenticated
  with check (public.has_role(auth.uid(), 'admin'));
create policy "Admins can delete cv settings"
  on public.cv_settings for delete to authenticated
  using (public.has_role(auth.uid(), 'admin'));

create trigger cv_settings_updated_at
  before update on public.cv_settings
  for each row execute function public.set_updated_at();

-- Public snapshot exposing ONLY the published columns
create view public.cv_published as
  select
    id,
    published_title as title,
    published_description as description,
    published_button_text as button_text,
    published_file_label as file_label,
    published_is_enabled as is_enabled,
    published_file_path as file_path,
    published_file_name as file_name,
    published_file_size as file_size,
    published_at
  from public.cv_settings;

grant select on public.cv_published to anon, authenticated;

-- Seed the single settings row
insert into public.cv_settings default values;

-- Storage policies for the private cv-files bucket (admins only)
create policy "Admins can upload cv files"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'cv-files' and public.has_role(auth.uid(), 'admin'));
create policy "Admins can read cv files"
  on storage.objects for select to authenticated
  using (bucket_id = 'cv-files' and public.has_role(auth.uid(), 'admin'));
create policy "Admins can update cv files"
  on storage.objects for update to authenticated
  using (bucket_id = 'cv-files' and public.has_role(auth.uid(), 'admin'));
create policy "Admins can delete cv files"
  on storage.objects for delete to authenticated
  using (bucket_id = 'cv-files' and public.has_role(auth.uid(), 'admin'));
