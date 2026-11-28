import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Loader2, Pencil, Plus, Trash2, Upload } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { createImageUploadUrl } from "@/lib/projects.functions";
import {
  certificatesQuery,
  deleteCertificate,
  saveCertificate,
  type Certificate,
} from "@/lib/certificates.functions";
import { projectImageSrc } from "@/lib/project-image";

type Form = {
  id?: string;
  title: string;
  organization: string;
  issue_date: string;
  image_url: string;
  credential_url: string;
};

const EMPTY: Form = { title: "", organization: "", issue_date: "", image_url: "", credential_url: "" };

const field =
  "mt-2 w-full border-b border-border bg-transparent pb-2 text-sm outline-none transition-colors placeholder:text-muted-foreground/70 focus:border-crimson";

export function CertificatesPanel() {
  const queryClient = useQueryClient();
  const saveFn = useServerFn(saveCertificate);
  const deleteFn = useServerFn(deleteCertificate);
  const uploadUrlFn = useServerFn(createImageUploadUrl);
  const [form, setForm] = useState<Form | null>(null);
  const [uploading, setUploading] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<keyof Form, string>>>({});

  const list = useQuery(certificatesQuery);
  const invalidate = () => void queryClient.invalidateQueries({ queryKey: ["certificates"] });

  const save = useMutation({
    mutationFn: (v: Form) =>
      saveFn({
        data: {
          ...(v.id ? { id: v.id } : {}),
          title: v.title.trim(),
          organization: v.organization.trim(),
          issue_date: v.issue_date,
          image_url: v.image_url.trim(),
          credential_url: v.credential_url.trim() || null,
        },
      }),
    onSuccess: () => {
      toast.success("Certificate saved");
      setForm(null);
      invalidate();
    },
    onError: (e: Error) => toast.error(e.message || "Could not save the certificate."),
  });

  const remove = useMutation({
    mutationFn: (id: string) => deleteFn({ data: { id } }),
    onSuccess: () => {
      toast.success("Certificate deleted");
      invalidate();
    },
    onError: (e: Error) => toast.error(e.message || "Could not delete the certificate."),
  });

  const onFile = async (file: File) => {
    setUploading(true);
    try {
      const { path, token } = await uploadUrlFn({ data: { filename: file.name, contentType: file.type } });
      const { error } = await supabase.storage.from("project-images").uploadToSignedUrl(path, token, file);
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

  const submit = (f: Form) => {
    const e: Partial<Record<keyof Form, string>> = {};
    if (!f.title.trim()) e.title = "Title is required.";
    if (!f.organization.trim()) e.organization = "Organization is required.";
    if (!f.issue_date) e.issue_date = "Issue date is required.";
    if (!f.id && !f.image_url) e.image_url = "Image is required.";
    if (f.credential_url.trim() && !/^https?:\/\//.test(f.credential_url.trim()))
      e.credential_url = "Enter a full URL starting with https://";
    setErrors(e);
    if (Object.keys(e).length === 0) save.mutate(f);
  };

  const preview = form ? projectImageSrc(form.image_url || null) : null;
  const err = (k: keyof Form) =>
    errors[k] ? <p className="mt-1 text-xs text-destructive">{errors[k]}</p> : null;

  return (
    <div className="mt-8">
      <button
        type="button"
        onClick={() => {
          setErrors({});
          setForm({ ...EMPTY });
        }}
        className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-xs font-semibold text-primary-foreground transition-all hover:brightness-110"
      >
        <Plus className="size-4" /> New certificate
      </button>

      {form ? (
        <form
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            submit(form);
          }}
          className="surface-panel mt-6 grid gap-6 p-6 sm:grid-cols-2"
        >
          <div>
            <label className="label-xs">Title *</label>
            <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className={field} />
            {err("title")}
          </div>
          <div>
            <label className="label-xs">Issuing organization *</label>
            <input value={form.organization} onChange={(e) => setForm({ ...form, organization: e.target.value })} className={field} />
            {err("organization")}
          </div>
          <div>
            <label className="label-xs">Issue date *</label>
            <input type="date" value={form.issue_date} onChange={(e) => setForm({ ...form, issue_date: e.target.value })} className={field} />
            {err("issue_date")}
          </div>
          <div>
            <label className="label-xs">Certificate URL (optional)</label>
            <input value={form.credential_url} onChange={(e) => setForm({ ...form, credential_url: e.target.value })} placeholder="https://" className={field} />
            {err("credential_url")}
          </div>
          <div className="sm:col-span-2">
            <label className="label-xs">Certificate image {form.id ? "" : "*"}</label>
            <div className="mt-3 flex flex-wrap items-center gap-4">
              {preview ? (
                <img src={preview} alt="Certificate preview" className="h-auto max-h-40 w-full max-w-xs border border-border object-contain" />
              ) : null}
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-border px-4 py-2 text-xs font-semibold transition-colors hover:border-crimson/45">
                {uploading ? <Loader2 className="size-4 animate-spin" /> : <Upload className="size-4" />}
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
            </div>
            {err("image_url")}
          </div>
          <div className="flex gap-3 sm:col-span-2">
            <button
              type="submit"
              disabled={save.isPending || uploading}
              className="rounded-full bg-primary px-6 py-2.5 text-xs font-semibold text-primary-foreground transition-all hover:brightness-110 disabled:opacity-60"
            >
              {save.isPending ? "Saving…" : "Save certificate"}
            </button>
            <button type="button" onClick={() => setForm(null)} className="rounded-full border border-border px-6 py-2.5 text-xs font-semibold">
              Cancel
            </button>
          </div>
        </form>
      ) : null}

      <ul className="mt-8 grid gap-4 sm:grid-cols-2">
        {list.data?.map((c: Certificate) => {
          const img = projectImageSrc(c.image_url || null);
          return (
            <li key={c.id} className="flex flex-col border border-border">
              <div className="flex aspect-[4/3] items-center justify-center border-b border-border bg-surface">
                {img ? (
                  <img src={img} alt={c.title} className="h-full w-full object-contain" />
                ) : (
                  <span className="text-xs text-muted-foreground">No image</span>
                )}
              </div>
              <div className="flex flex-1 items-start justify-between gap-3 p-4">
                <div className="min-w-0">
                  <p className="text-sm font-semibold break-words">{c.title}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {c.organization} · {c.issue_date}
                  </p>
                </div>
                <div className="flex shrink-0 gap-2">
                  <button
                    type="button"
                    aria-label={`Edit ${c.title}`}
                    onClick={() => {
                      setErrors({});
                      setForm({ id: c.id, title: c.title, organization: c.organization, issue_date: c.issue_date, image_url: c.image_url, credential_url: c.credential_url ?? "" });
                    }}
                    className="rounded-full border border-border p-2 transition-colors hover:border-crimson/45"
                  >
                    <Pencil className="size-4" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete ${c.title}`}
                    onClick={() => {
                      if (window.confirm(`Delete “${c.title}”?`)) remove.mutate(c.id);
                    }}
                    className="rounded-full border border-border p-2 text-muted-foreground transition-colors hover:border-destructive hover:text-destructive"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
      {list.isLoading ? <p className="mt-6 text-sm text-muted-foreground">Loading certificates…</p> : null}
    </div>
  );
}
