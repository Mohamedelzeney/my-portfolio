import { useMemo, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Award, LayoutGrid, Loader2, Mail, Pencil, Plus, Trash2, Upload } from "lucide-react";
import { CertificatesPanel } from "@/components/admin/CertificatesPanel";
import { supabase } from "@/integrations/supabase/client";
import { getAdminStatus } from "@/lib/admin.functions";
import {
  createImageUploadUrl,
  deleteProject,
  listProjectsAdmin,
  saveProject,
} from "@/lib/projects.functions";
import { deleteMessage, listMessages, setMessageRead } from "@/lib/messages.functions";
import { slugify, type PortfolioProject } from "@/lib/projects.types";
import { projectImageSrc } from "@/lib/project-image";

const TITLE = "Dashboard | Mohamed Elzeny Portfolio Admin";
const DESCRIPTION = "Manage portfolio projects and contact messages.";

export const Route = createFileRoute("/_authenticated/admin")({
  component: AdminPage,
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { name: "robots", content: "noindex, nofollow" },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "twitter:title", content: TITLE },
      { name: "twitter:description", content: DESCRIPTION },
    ],
  }),
});

type FormState = {
  id?: string;
  title: string;
  slug: string;
  subtitle: string;
  description: string;
  technologies: string;
  live_url: string;
  github_url: string;
  image_url: string;
  featured: boolean;
  display_order: number;
};

const EMPTY_FORM: FormState = {
  title: "",
  slug: "",
  subtitle: "",
  description: "",
  technologies: "",
  live_url: "",
  github_url: "",
  image_url: "",
  featured: false,
  display_order: 0,
};

function toForm(project: PortfolioProject): FormState {
  return {
    id: project.id,
    title: project.title,
    slug: project.slug,
    subtitle: project.subtitle ?? "",
    description: project.description,
    technologies: project.technologies.join(", "),
    live_url: project.live_url ?? "",
    github_url: project.github_url ?? "",
    image_url: project.image_url ?? "",
    featured: project.featured,
    display_order: project.display_order,
  };
}

const field =
  "mt-2 w-full border-b border-border bg-transparent pb-2 text-sm outline-none transition-colors placeholder:text-muted-foreground/70 focus:border-crimson";

function AdminPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<"projects" | "certificates" | "messages">("projects");

  const adminStatusFn = useServerFn(getAdminStatus);
  const status = useQuery({
    queryKey: ["admin-status"],
    queryFn: () => adminStatusFn({ data: undefined }),
  });

  const handleSignOut = async () => {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  };

  const navLinks = [
    { key: "projects" as const, label: "Projects", icon: LayoutGrid },
    { key: "certificates" as const, label: "Certificates", icon: Award },
    { key: "messages" as const, label: "Messages", icon: Mail },
  ];

  return (
    <main className="mx-auto w-full max-w-6xl px-6 py-16">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="label-xs text-crimson">Admin</span>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight">Dashboard</h1>
        </div>
        <button
          type="button"
          onClick={handleSignOut}
          className="rounded-full border border-border px-5 py-2 text-xs font-semibold transition-colors hover:border-crimson/45"
        >
          Sign out
        </button>
      </div>

      {status.isLoading ? (
        <p className="mt-10 flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin" /> Checking access…
        </p>
      ) : !status.data?.isAdmin ? (
        <p className="mt-10 text-sm leading-relaxed text-muted-foreground">
          This account does not have admin access.
        </p>
      ) : (
        <div className="mt-10 flex flex-col gap-8 lg:flex-row lg:gap-12">
          <aside className="lg:w-56 lg:shrink-0">
            <nav
              aria-label="Dashboard"
              className="flex gap-2 overflow-x-auto border-b border-border pb-3 lg:sticky lg:top-24 lg:flex-col lg:gap-1 lg:overflow-visible lg:border-b-0 lg:border-l lg:pb-0 lg:pl-0"
            >
              {navLinks.map(({ key, label, icon: Icon }) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setTab(key)}
                  aria-current={tab === key ? "page" : undefined}
                  className={`flex shrink-0 items-center gap-3 rounded-full px-4 py-2.5 text-sm font-semibold transition-colors lg:rounded-none lg:-ml-px lg:border-l-2 lg:px-4 ${
                    tab === key
                      ? "bg-crimson/10 text-foreground lg:bg-transparent lg:border-crimson"
                      : "text-muted-foreground hover:text-foreground lg:border-transparent"
                  }`}
                >
                  <Icon className="size-4" />
                  {label}
                </button>
              ))}
            </nav>
          </aside>
          <div className="min-w-0 flex-1">
            {tab === "projects" ? (
              <ProjectsPanel />
            ) : tab === "certificates" ? (
              <CertificatesPanel />
            ) : (
              <MessagesPanel />
            )}
          </div>
        </div>
      )}
    </main>
  );
}


function ProjectsPanel() {
  const queryClient = useQueryClient();
  const listFn = useServerFn(listProjectsAdmin);
  const saveFn = useServerFn(saveProject);
  const deleteFn = useServerFn(deleteProject);
  const uploadUrlFn = useServerFn(createImageUploadUrl);

  const [form, setForm] = useState<FormState | null>(null);
  const [uploading, setUploading] = useState(false);

  const projects = useQuery({
    queryKey: ["admin-projects"],
    queryFn: () => listFn({ data: undefined }),
  });

  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: ["admin-projects"] });
    void queryClient.invalidateQueries({ queryKey: ["projects"] });
  };

  const save = useMutation({
    mutationFn: (values: FormState) =>
      saveFn({
        data: {
          ...(values.id ? { id: values.id } : {}),
          title: values.title.trim(),
          slug: (values.slug.trim() || slugify(values.title)) as string,
          subtitle: values.subtitle.trim() || null,
          description: values.description.trim(),
          technologies: values.technologies
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean),
          live_url: values.live_url.trim() || null,
          github_url: values.github_url.trim() || null,
          image_url: values.image_url.trim() || null,
          featured: values.featured,
          display_order: Number(values.display_order) || 0,
        },
      }),
    onSuccess: () => {
      toast.success("Project saved");
      setForm(null);
      invalidate();
    },
    onError: (error: Error) => toast.error(error.message || "Could not save the project."),
  });

  const remove = useMutation({
    mutationFn: (id: string) => deleteFn({ data: { id } }),
    onSuccess: () => {
      toast.success("Project deleted");
      invalidate();
    },
    onError: (error: Error) => toast.error(error.message || "Could not delete the project."),
  });

  const onFile = async (file: File) => {
    setUploading(true);
    try {
      const { path, token } = await uploadUrlFn({
        data: { filename: file.name, contentType: file.type },
      });
      const { error } = await supabase.storage
        .from("project-images")
        .uploadToSignedUrl(path, token, file);
      if (error) throw error;
      setForm((f) => (f ? { ...f, image_url: path } : f));
      toast.success("Image uploaded");
    } catch (error) {
      console.error(error);
      toast.error("Image upload failed. Max size is 5MB.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="mt-8">
      <button
        type="button"
        onClick={() => setForm({ ...EMPTY_FORM })}
        className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-xs font-semibold text-primary-foreground transition-all hover:brightness-110"
      >
        <Plus className="size-4" /> New project
      </button>

      {form ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            save.mutate(form);
          }}
          className="surface-panel mt-6 grid gap-6 p-6 sm:grid-cols-2"
        >
          <div>
            <label className="label-xs">Title</label>
            <input
              required
              value={form.title}
              onChange={(e) =>
                setForm({
                  ...form,
                  title: e.target.value,
                  slug: form.id ? form.slug : slugify(e.target.value),
                })
              }
              className={field}
            />
          </div>
          <div>
            <label className="label-xs">Slug</label>
            <input
              required
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
              className={field}
            />
          </div>
          <div>
            <label className="label-xs">Subtitle</label>
            <input
              value={form.subtitle}
              onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
              className={field}
            />
          </div>
          <div>
            <label className="label-xs">Display order</label>
            <input
              type="number"
              min={0}
              value={form.display_order}
              onChange={(e) => setForm({ ...form, display_order: Number(e.target.value) })}
              className={field}
            />
          </div>
          <div className="sm:col-span-2">
            <label className="label-xs">Description</label>
            <textarea
              rows={4}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className={`${field} resize-none`}
            />
          </div>
          <div className="sm:col-span-2">
            <label className="label-xs">Technologies (comma separated)</label>
            <input
              value={form.technologies}
              onChange={(e) => setForm({ ...form, technologies: e.target.value })}
              className={field}
            />
          </div>
          <div>
            <label className="label-xs">Live URL</label>
            <input
              value={form.live_url}
              onChange={(e) => setForm({ ...form, live_url: e.target.value })}
              className={field}
            />
          </div>
          <div>
            <label className="label-xs">GitHub URL</label>
            <input
              value={form.github_url}
              onChange={(e) => setForm({ ...form, github_url: e.target.value })}
              className={field}
            />
          </div>
          <div className="sm:col-span-2">
            <label className="label-xs">Cover image</label>
            <div className="mt-3 flex flex-wrap items-center gap-4">
              {projectImageSrc(form.image_url) ? (
                <img
                  src={projectImageSrc(form.image_url)!}
                  alt="Project cover preview"
                  className="h-20 w-32 rounded-sm border border-border object-cover"
                />
              ) : null}
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-border px-4 py-2 text-xs font-semibold transition-colors hover:border-crimson/45">
                {uploading ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Upload className="size-4" />
                )}
                Upload image
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) void onFile(file);
                  }}
                />
              </label>
              {form.image_url ? (
                <button
                  type="button"
                  onClick={() => setForm({ ...form, image_url: "" })}
                  className="text-xs text-muted-foreground hover:text-destructive"
                >
                  Remove
                </button>
              ) : null}
            </div>
          </div>
          <label className="flex items-center gap-3 text-sm sm:col-span-2">
            <input
              type="checkbox"
              checked={form.featured}
              onChange={(e) => setForm({ ...form, featured: e.target.checked })}
              className="size-4 accent-crimson"
            />
            Featured project
          </label>
          <div className="flex gap-3 sm:col-span-2">
            <button
              type="submit"
              disabled={save.isPending}
              className="rounded-full bg-primary px-6 py-2.5 text-xs font-semibold text-primary-foreground transition-all hover:brightness-110 disabled:opacity-60"
            >
              {save.isPending ? "Saving…" : "Save project"}
            </button>
            <button
              type="button"
              onClick={() => setForm(null)}
              className="rounded-full border border-border px-6 py-2.5 text-xs font-semibold"
            >
              Cancel
            </button>
          </div>
        </form>
      ) : null}

      <ul className="mt-8 space-y-3">
        {projects.data?.map((project) => (
          <li
            key={project.id}
            className="flex flex-wrap items-center justify-between gap-4 border border-border p-4"
          >
            <div>
              <p className="text-sm font-semibold">
                {project.title}
                {project.subtitle ? (
                  <span className="text-muted-foreground"> | {project.subtitle}</span>
                ) : null}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                order {project.display_order}
                {project.featured ? " · featured" : ""}
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setForm(toForm(project))}
                aria-label={`Edit ${project.title}`}
                className="rounded-full border border-border p-2 transition-colors hover:border-crimson/45"
              >
                <Pencil className="size-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  if (window.confirm(`Delete “${project.title}”?`)) remove.mutate(project.id);
                }}
                aria-label={`Delete ${project.title}`}
                className="rounded-full border border-border p-2 text-muted-foreground transition-colors hover:border-destructive hover:text-destructive"
              >
                <Trash2 className="size-4" />
              </button>
            </div>
          </li>
        ))}
      </ul>
      {projects.isLoading ? (
        <p className="mt-6 text-sm text-muted-foreground">Loading projects…</p>
      ) : null}
    </div>
  );
}

function MessagesPanel() {
  const queryClient = useQueryClient();
  const listFn = useServerFn(listMessages);
  const readFn = useServerFn(setMessageRead);
  const deleteFn = useServerFn(deleteMessage);

  const messages = useQuery({
    queryKey: ["admin-messages"],
    queryFn: () => listFn({ data: undefined }),
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["admin-messages"] });

  const toggleRead = useMutation({
    mutationFn: (vars: { id: string; read: boolean }) => readFn({ data: vars }),
    onSuccess: () => void invalidate(),
    onError: () => toast.error("Could not update the message."),
  });

  const remove = useMutation({
    mutationFn: (id: string) => deleteFn({ data: { id } }),
    onSuccess: () => {
      toast.success("Message deleted");
      void invalidate();
    },
    onError: () => toast.error("Could not delete the message."),
  });

  const unread = useMemo(
    () => messages.data?.filter((m) => !m.read).length ?? 0,
    [messages.data],
  );

  return (
    <div className="mt-8">
      <p className="text-xs text-muted-foreground">
        {messages.data?.length ?? 0} messages · {unread} unread
      </p>
      <ul className="mt-6 space-y-4">
        {messages.data?.map((message) => (
          <li
            key={message.id}
            className={`border p-5 ${message.read ? "border-border" : "border-crimson/45"}`}
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-sm font-semibold">{message.name}</p>
                <a
                  href={`mailto:${message.email}`}
                  className="link-underline text-xs text-muted-foreground"
                >
                  {message.email}
                </a>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleRead.mutate({ id: message.id, read: !message.read })}
                  className="rounded-full border border-border px-4 py-1.5 text-xs font-semibold transition-colors hover:border-crimson/45"
                >
                  {message.read ? "Mark unread" : "Mark read"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm("Delete this message?")) remove.mutate(message.id);
                  }}
                  aria-label="Delete message"
                  className="rounded-full border border-border p-2 text-muted-foreground transition-colors hover:border-destructive hover:text-destructive"
                >
                  <Trash2 className="size-4" />
                </button>
              </div>
            </div>
            <p className="mt-4 text-sm leading-relaxed whitespace-pre-wrap text-muted-foreground">
              {message.message}
            </p>
            <p className="mt-3 text-xs text-muted-foreground/70">
              {new Date(message.created_at).toLocaleString()}
            </p>
          </li>
        ))}
      </ul>
      {messages.isLoading ? (
        <p className="mt-6 text-sm text-muted-foreground">Loading messages…</p>
      ) : null}
      {messages.data?.length === 0 ? (
        <p className="mt-6 text-sm text-muted-foreground">No messages yet.</p>
      ) : null}
    </div>
  );
}
