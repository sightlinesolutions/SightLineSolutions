"use client";

import {
  ArrowDown,
  ArrowUp,
  ImagePlus,
  Loader2,
  Star,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ChangeEvent, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  PROJECT_STAGE_OPTIONS,
  PROJECT_TYPE_OPTIONS,
} from "@/lib/constants/services";
import { savePortfolioProjectAction } from "@/server/actions/admin-portfolio";

export interface EditorImageItem {
  storageKey: string;
  url: string;
  altText: string;
  caption: string;
  isCover: boolean;
  sortOrder: number;
}

export interface EditorProjectInitial {
  id: string;
  title: string;
  slug: string;
  summary: string;
  description: string;
  problemStatement: string;
  objectives: string[];
  features: string[];
  technologies: string[];
  categoryId: string;
  tagNames: string[];
  projectType: string;
  projectStage: string;
  demoUrl: string;
  repositoryUrl: string;
  featured: boolean;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  seoTitle: string;
  seoDescription: string;
  images: EditorImageItem[];
}

function makeSlug(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120);
}

export function PortfolioEditorForm({
  categories,
  initial,
}: {
  categories: Array<{ id: string; name: string }>;
  initial?: EditorProjectInitial;
}) {
  const router = useRouter();
  const isEditing = Boolean(initial);

  const [title, setTitle] = useState(initial?.title ?? "");
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [slugLocked, setSlugLocked] = useState(Boolean(initial));
  const [summary, setSummary] = useState(initial?.summary ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [problemStatement, setProblemStatement] = useState(
    initial?.problemStatement ?? "",
  );
  const [objectivesText, setObjectivesText] = useState(
    initial?.objectives.join("\n") ?? "",
  );
  const [featuresText, setFeaturesText] = useState(
    initial?.features.join("\n") ?? "",
  );
  const [technologiesText, setTechnologiesText] = useState(
    initial?.technologies.join(", ") ?? "",
  );
  const [tagsText, setTagsText] = useState(initial?.tagNames.join(", ") ?? "");
  const [categoryId, setCategoryId] = useState(
    initial?.categoryId ?? categories[0]?.id ?? "",
  );
  const [projectType, setProjectType] = useState(
    initial?.projectType ?? "MAIN_FINAL_YEAR",
  );
  const [projectStage, setProjectStage] = useState(
    initial?.projectStage ?? "COMPLETED",
  );
  const [demoUrl, setDemoUrl] = useState(initial?.demoUrl ?? "");
  const [repositoryUrl, setRepositoryUrl] = useState(
    initial?.repositoryUrl ?? "",
  );
  const [featured, setFeatured] = useState(initial?.featured ?? false);
  const [status, setStatus] = useState<"DRAFT" | "PUBLISHED" | "ARCHIVED">(
    initial?.status ?? "DRAFT",
  );
  const [seoTitle, setSeoTitle] = useState(initial?.seoTitle ?? "");
  const [seoDescription, setSeoDescription] = useState(
    initial?.seoDescription ?? "",
  );
  const [images, setImages] = useState<EditorImageItem[]>(initial?.images ?? []);

  const [uploadingImage, setUploadingImage] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  async function handleImageUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setError(null);
    if (file.size > 5 * 1024 * 1024) {
      setError("Images must be 5 MB or smaller.");
      return;
    }

    setUploadingImage(true);
    try {
      const presignRes = await fetch("/api/uploads/admin-presign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fileName: file.name,
          mimeType: file.type,
          sizeBytes: file.size,
        }),
      });
      const presignData = (await presignRes.json()) as {
        uploadUrl?: string;
        storageKey?: string;
        publicUrl?: string;
        error?: string;
      };

      if (
        !presignRes.ok ||
        !presignData.uploadUrl ||
        !presignData.storageKey ||
        !presignData.publicUrl
      ) {
        setError(presignData.error || "Could not prepare image upload.");
        return;
      }

      const putRes = await fetch(presignData.uploadUrl, {
        method: "PUT",
        headers: { "Content-Type": file.type },
        body: file,
      });

      if (!putRes.ok) {
        setError("Failed uploading image.");
        return;
      }

      setImages((prev) => [
        ...prev,
        {
          storageKey: presignData.storageKey!,
          url: presignData.publicUrl!,
          altText: `${title || "SightLine project"} showcase image`,
          caption: "",
          isCover: prev.length === 0,
          sortOrder: prev.length,
        },
      ]);
    } catch {
      setError("Network error while uploading image.");
    } finally {
      setUploadingImage(false);
    }
  }

  function moveImage(index: number, delta: -1 | 1) {
    const target = index + delta;
    if (target < 0 || target >= images.length) return;
    setImages((prev) => {
      const copy = [...prev];
      const [item] = copy.splice(index, 1);
      copy.splice(target, 0, item);
      return copy.map((img, i) => ({ ...img, sortOrder: i }));
    });
  }

  function setCover(index: number) {
    setImages((prev) =>
      prev.map((img, i) => ({ ...img, isCover: i === index })),
    );
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSavedNotice(null);
    setSaving(true);

    const objectives = objectivesText
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);
    const features = featuresText
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);
    const technologies = technologiesText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const tagNames = tagsText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    try {
      const res = await savePortfolioProjectAction(initial?.id ?? null, {
        title,
        slug,
        summary,
        description,
        problemStatement,
        objectives,
        features,
        technologies,
        categoryId,
        tagNames,
        projectType,
        projectStage,
        demoUrl,
        repositoryUrl,
        featured,
        status,
        seoTitle,
        seoDescription,
        images,
      });

      if (!res.ok) {
        setError(res.error);
        return;
      }

      if (!isEditing) {
        router.push(`/admin/portfolio/${res.projectId}/edit`);
        router.refresh();
      } else {
        setSavedNotice("Portfolio item saved and cache revalidated.");
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          <section className="space-y-4 rounded-2xl border border-border bg-surface p-6">
            <h2 className="font-heading text-lg font-semibold text-foreground">
              Core Content
            </h2>

            <div className="space-y-1.5">
              <Label htmlFor="pf-title">Project Title</Label>
              <Input
                id="pf-title"
                required
                value={title}
                onChange={(e) => {
                  const val = e.target.value;
                  setTitle(val);
                  if (!slugLocked) {
                    setSlug(makeSlug(val));
                  }
                }}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="pf-slug">URL Slug</Label>
              <Input
                id="pf-slug"
                required
                value={slug}
                onChange={(e) => {
                  setSlugLocked(true);
                  setSlug(makeSlug(e.target.value));
                }}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="pf-summary">Short Summary</Label>
              <Textarea
                id="pf-summary"
                rows={2}
                required
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="pf-description">Full Description</Label>
              <Textarea
                id="pf-description"
                rows={6}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="pf-problem">Problem Statement</Label>
              <Textarea
                id="pf-problem"
                rows={3}
                required
                value={problemStatement}
                onChange={(e) => setProblemStatement(e.target.value)}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="pf-objectives">
                  Objectives (One per line)
                </Label>
                <Textarea
                  id="pf-objectives"
                  rows={5}
                  required
                  value={objectivesText}
                  onChange={(e) => setObjectivesText(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="pf-features">
                  Key Features (One per line)
                </Label>
                <Textarea
                  id="pf-features"
                  rows={5}
                  required
                  value={featuresText}
                  onChange={(e) => setFeaturesText(e.target.value)}
                />
              </div>
            </div>
          </section>

          <section className="space-y-4 rounded-2xl border border-border bg-surface p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-heading text-lg font-semibold text-foreground">
                  Cover &amp; Gallery Images
                </h2>
                <p className="text-xs text-foreground-muted">
                  Only upload genuine project visuals. Alt text is mandatory for
                  accessibility.
                </p>
              </div>
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-border bg-surface-muted px-3.5 py-2 text-xs font-semibold text-foreground hover:bg-surface">
                {uploadingImage ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <ImagePlus className="h-4 w-4 text-primary" aria-hidden="true" />
                )}
                <span>{uploadingImage ? "Uploading..." : "Upload Image"}</span>
                <input
                  type="file"
                  accept=".png,.jpg,.jpeg,.webp"
                  disabled={uploadingImage}
                  onChange={handleImageUpload}
                  className="sr-only"
                />
              </label>
            </div>

            {images.length === 0 ? (
              <p className="rounded-xl border border-dashed border-border p-6 text-center text-sm text-foreground-muted">
                No images uploaded yet.
              </p>
            ) : (
              <div className="space-y-4">
                {images.map((img, idx) => (
                  <div
                    key={img.storageKey}
                    className="grid gap-4 rounded-xl border border-border bg-surface-muted/40 p-4 sm:grid-cols-12"
                  >
                    <div className="sm:col-span-4">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={img.url}
                        alt={img.altText || "Uploaded preview"}
                        className="aspect-video w-full rounded-lg border border-border object-cover"
                      />
                    </div>
                    <div className="space-y-3 sm:col-span-8">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => setCover(idx)}
                          className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium cursor-pointer ${
                            img.isCover
                              ? "bg-primary-fill text-white"
                              : "border border-border bg-surface text-foreground-muted"
                          }`}
                        >
                          <Star className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{img.isCover ? "Cover Image" : "Set Cover"}</span>
                        </button>

                        <div className="flex items-center gap-1">
                          <Button
                            type="button"
                            size="icon"
                            variant="outline"
                            disabled={idx === 0}
                            onClick={() => moveImage(idx, -1)}
                            aria-label="Move image up"
                          >
                            <ArrowUp className="h-4 w-4" aria-hidden="true" />
                          </Button>
                          <Button
                            type="button"
                            size="icon"
                            variant="outline"
                            disabled={idx === images.length - 1}
                            onClick={() => moveImage(idx, 1)}
                            aria-label="Move image down"
                          >
                            <ArrowDown className="h-4 w-4" aria-hidden="true" />
                          </Button>
                          <Button
                            type="button"
                            size="icon"
                            variant="outline"
                            onClick={() =>
                              setImages((prev) =>
                                prev.filter((_, i) => i !== idx),
                              )
                            }
                            aria-label="Remove image"
                          >
                            <Trash2
                              className="h-4 w-4 text-destructive"
                              aria-hidden="true"
                            />
                          </Button>
                        </div>
                      </div>

                      <div className="space-y-1">
                        <Label htmlFor={`alt-${idx}`}>Alt Text (Required)</Label>
                        <Input
                          id={`alt-${idx}`}
                          required
                          value={img.altText}
                          onChange={(e) => {
                            const val = e.target.value;
                            setImages((prev) =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, altText: val } : item,
                              ),
                            );
                          }}
                        />
                      </div>

                      <div className="space-y-1">
                        <Label htmlFor={`cap-${idx}`}>Caption (Optional)</Label>
                        <Input
                          id={`cap-${idx}`}
                          value={img.caption}
                          onChange={(e) => {
                            const val = e.target.value;
                            setImages((prev) =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, caption: val } : item,
                              ),
                            );
                          }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        <div className="space-y-6 lg:col-span-4">
          <section className="space-y-4 rounded-2xl border border-border bg-surface p-6">
            <h2 className="font-heading text-lg font-semibold text-foreground">
              Publishing &amp; Classification
            </h2>

            <div className="space-y-1.5">
              <Label htmlFor="pf-status">Visibility Status</Label>
              <Select
                id="pf-status"
                value={status}
                onChange={(e) =>
                  setStatus(
                    e.target.value as "DRAFT" | "PUBLISHED" | "ARCHIVED",
                  )
                }
              >
                <option value="DRAFT">Draft (Hidden)</option>
                <option value="PUBLISHED">Published (Public)</option>
                <option value="ARCHIVED">Archived (Hidden)</option>
              </Select>
            </div>

            <label className="flex items-center gap-2.5 text-sm font-medium text-foreground">
              <Checkbox
                checked={featured}
                onCheckedChange={(v) => setFeatured(v === true)}
              />
              <span>Feature on Home Page</span>
            </label>

            <div className="space-y-1.5">
              <Label htmlFor="pf-category">Category</Label>
              <Select
                id="pf-category"
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="pf-type">Project Type</Label>
              <Select
                id="pf-type"
                value={projectType}
                onChange={(e) => setProjectType(e.target.value)}
              >
                {PROJECT_TYPE_OPTIONS.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="pf-stage">Project Maturity / Stage</Label>
              <Select
                id="pf-stage"
                value={projectStage}
                onChange={(e) => setProjectStage(e.target.value)}
              >
                {PROJECT_STAGE_OPTIONS.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="pf-tech">Technologies (Comma-separated)</Label>
              <Input
                id="pf-tech"
                required
                placeholder="Python, PyTorch, FastAPI, Next.js"
                value={technologiesText}
                onChange={(e) => setTechnologiesText(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="pf-tags">Tags (Comma-separated)</Label>
              <Input
                id="pf-tags"
                placeholder="Computer Vision, Healthcare, Edge AI"
                value={tagsText}
                onChange={(e) => setTagsText(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="pf-demo">Demo URL (Optional)</Label>
              <Input
                id="pf-demo"
                type="url"
                value={demoUrl}
                onChange={(e) => setDemoUrl(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="pf-repo">Public Repository URL (Optional)</Label>
              <Input
                id="pf-repo"
                type="url"
                value={repositoryUrl}
                onChange={(e) => setRepositoryUrl(e.target.value)}
              />
            </div>
          </section>

          <section className="space-y-4 rounded-2xl border border-border bg-surface p-6">
            <h2 className="font-heading text-lg font-semibold text-foreground">
              SEO Controls
            </h2>

            <div className="space-y-1.5">
              <Label htmlFor="pf-seo-title">SEO Title (Optional)</Label>
              <Input
                id="pf-seo-title"
                value={seoTitle}
                onChange={(e) => setSeoTitle(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="pf-seo-desc">SEO Description (Optional)</Label>
              <Textarea
                id="pf-seo-desc"
                rows={3}
                value={seoDescription}
                onChange={(e) => setSeoDescription(e.target.value)}
              />
            </div>
          </section>

          {error ? (
            <div
              role="alert"
              className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-destructive"
            >
              {error}
            </div>
          ) : null}

          {savedNotice ? (
            <div
              role="status"
              className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-success"
            >
              {savedNotice}
            </div>
          ) : null}

          <div className="flex flex-col gap-2">
            <Button type="submit" size="lg" disabled={saving}>
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Saving...</span>
                </>
              ) : isEditing ? (
                <span>Save Changes</span>
              ) : (
                <span>Create Portfolio Project</span>
              )}
            </Button>

            {isEditing && status === "PUBLISHED" ? (
              <Button asChild variant="secondary">
                <Link href={`/portfolio/${slug}`} target="_blank">
                  View Live Public Page
                </Link>
              </Button>
            ) : null}
          </div>
        </div>
      </div>
    </form>
  );
}
