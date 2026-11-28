-- Fresh Supabase project: paste this whole file into the SQL Editor and run it once.

-- Storage buckets (private, 5 MB per file)
insert into storage.buckets (id, name, public, file_size_limit)
values ('project-images', 'project-images', false, 5242880),
       ('cv-files', 'cv-files', false, 5242880)
on conflict (id) do nothing;

-- supabase/migrations/20260827143913_3a1b1a83-53c4-43ca-acbf-f836fbd7930e.sql
CREATE TYPE public.app_role AS ENUM ('admin', 'user');

CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can read their own roles" ON public.user_roles FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END;
$$;

CREATE TABLE public.projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  slug text NOT NULL UNIQUE,
  subtitle text,
  description text NOT NULL DEFAULT '',
  technologies text[] NOT NULL DEFAULT '{}',
  live_url text,
  github_url text,
  image_url text,
  featured boolean NOT NULL DEFAULT false,
  display_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.projects TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.projects TO authenticated;
GRANT ALL ON public.projects TO service_role;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Projects are publicly viewable" ON public.projects FOR SELECT USING (true);
CREATE POLICY "Admins can insert projects" ON public.projects FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can update projects" ON public.projects FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can delete projects" ON public.projects FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE TRIGGER projects_set_updated_at BEFORE UPDATE ON public.projects FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE public.contact_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL,
  message text NOT NULL,
  read boolean NOT NULL DEFAULT false,
  status text NOT NULL DEFAULT 'new',
  ip_hash text,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, UPDATE, DELETE ON public.contact_messages TO authenticated;
GRANT ALL ON public.contact_messages TO service_role;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins can read messages" ON public.contact_messages FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can update messages" ON public.contact_messages FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can delete messages" ON public.contact_messages FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE INDEX contact_messages_created_at_idx ON public.contact_messages (created_at DESC);

CREATE POLICY "Project images are publicly readable" ON storage.objects FOR SELECT USING (bucket_id = 'project-images');
CREATE POLICY "Admins can upload project images" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'project-images' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can update project images" ON storage.objects FOR UPDATE TO authenticated USING (bucket_id = 'project-images' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can delete project images" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'project-images' AND public.has_role(auth.uid(), 'admin'));

INSERT INTO public.projects (title, slug, subtitle, description, technologies, live_url, github_url, image_url, featured, display_order)
VALUES (
  'RE7LA',
  're7la-travel-website',
  'Travel Website',
  'RE7LA is a modern travel website designed to make discovering and planning your next journey simple and enjoyable in Egypt. The project focuses on creating a clean, responsive, and user-friendly experience that helps users explore destinations, discover new places, and find travel inspiration.',
  ARRAY['HTML','CSS','JavaScript','Responsive Web Design'],
  'https://re7la-travel-website.vercel.app/',
  'https://github.com/Mohamedelzeney/RE7LA-Travel-Website',
  NULL,
  true,
  0
);

-- supabase/migrations/20260827143925_5298b301-409a-47a4-9e86-61b702c2c1d2.sql
REVOKE ALL ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;

-- drizzle/migrations/0000_create_certificates.sql
CREATE TABLE public.certificates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  organization text NOT NULL,
  issue_date date NOT NULL,
  image_url text NOT NULL,
  credential_url text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.certificates TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.certificates TO authenticated;
GRANT ALL ON public.certificates TO service_role;
ALTER TABLE public.certificates ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public can read certificates" ON public.certificates FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Admins insert certificates" ON public.certificates FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins update certificates" ON public.certificates FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins delete certificates" ON public.certificates FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- drizzle/migrations/0001_create_cv_settings.sql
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
