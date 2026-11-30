"use client";

import { Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  createTagAction,
  deleteCategoryAction,
  deleteTagAction,
  upsertCategoryAction,
} from "@/server/actions/admin-portfolio";

function slugify(val: string) {
  return val
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function CategoriesAndTagsManager({
  categories,
  tags,
}: {
  categories: Array<{
    id: string;
    name: string;
    slug: string;
    description: string | null;
    sortOrder: number;
    isActive: boolean;
    _count: { projects: number };
  }>;
  tags: Array<{
    id: string;
    name: string;
    slug: string;
    _count: { projects: number };
  }>;
}) {
  const router = useRouter();
  const [catName, setCatName] = useState("");
  const [catSlug, setCatSlug] = useState("");
  const [catDesc, setCatDesc] = useState("");
  const [tagName, setTagName] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function handleCreateCategory(e: FormEvent) {
    e.preventDefault();
    setError(null);
    const res = await upsertCategoryAction(null, {
      name: catName,
      slug: catSlug || slugify(catName),
      description: catDesc,
      sortOrder: categories.length + 1,
      isActive: true,
    });
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setCatName("");
    setCatSlug("");
    setCatDesc("");
    router.refresh();
  }

  async function handleCreateTag(e: FormEvent) {
    e.preventDefault();
    setError(null);
    const res = await createTagAction({
      name: tagName,
      slug: slugify(tagName),
    });
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setTagName("");
    router.refresh();
  }

  return (
    <div className="space-y-8">
      {error ? (
        <div
          role="alert"
          className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-destructive"
        >
          {error}
        </div>
      ) : null}

      <div className="grid gap-8 lg:grid-cols-2">
        <section className="space-y-5 rounded-2xl border border-border bg-surface p-6">
          <h2 className="font-heading text-lg font-semibold text-foreground">
            Portfolio Categories
          </h2>

          <form onSubmit={handleCreateCategory} className="space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <Label htmlFor="cat-name">Category Name</Label>
                <Input
                  id="cat-name"
                  required
                  value={catName}
                  onChange={(e) => {
                    setCatName(e.target.value);
                    setCatSlug(slugify(e.target.value));
                  }}
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="cat-slug">Slug</Label>
                <Input
                  id="cat-slug"
                  required
                  value={catSlug}
                  onChange={(e) => setCatSlug(slugify(e.target.value))}
                />
              </div>
            </div>
            <div className="space-y-1">
              <Label htmlFor="cat-desc">Description (Optional)</Label>
              <Input
                id="cat-desc"
                value={catDesc}
                onChange={(e) => setCatDesc(e.target.value)}
              />
            </div>
            <Button type="submit" size="sm">
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add Category</span>
            </Button>
          </form>

          <div className="divide-y divide-border border-t border-border">
            {categories.map((cat) => (
              <div
                key={cat.id}
                className="flex items-center justify-between gap-3 py-3"
              >
                <div>
                  <p className="font-medium text-foreground">{cat.name}</p>
                  <p className="text-xs text-foreground-muted">
                    /{cat.slug} • {cat._count.projects} project
                    {cat._count.projects === 1 ? "" : "s"}
                  </p>
                </div>
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  disabled={cat._count.projects > 0}
                  title={
                    cat._count.projects > 0
                      ? "Cannot delete category in use"
                      : "Delete category"
                  }
                  onClick={async () => {
                    const res = await deleteCategoryAction(cat.id);
                    if (!res.ok) setError(res.error);
                    else router.refresh();
                  }}
                >
                  <Trash2 className="h-4 w-4 text-destructive" aria-hidden="true" />
                </Button>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-5 rounded-2xl border border-border bg-surface p-6">
          <h2 className="font-heading text-lg font-semibold text-foreground">
            Portfolio Tags
          </h2>

          <form onSubmit={handleCreateTag} className="flex gap-2">
            <Input
              aria-label="New tag name"
              required
              placeholder="e.g., Edge AI, Real-Time, IEEE"
              value={tagName}
              onChange={(e) => setTagName(e.target.value)}
            />
            <Button type="submit">Add Tag</Button>
          </form>

          <div className="flex flex-wrap gap-2">
            {tags.length === 0 ? (
              <p className="text-sm text-foreground-muted">
                No tags created yet. Tags are also created automatically when
                saving a portfolio item.
              </p>
            ) : (
              tags.map((tag) => (
                <Badge
                  key={tag.id}
                  variant="secondary"
                  className="gap-2 px-3 py-1"
                >
                  <span>
                    #{tag.name} ({tag._count.projects})
                  </span>
                  <button
                    type="button"
                    aria-label={`Delete tag ${tag.name}`}
                    onClick={async () => {
                      await deleteTagAction(tag.id);
                      router.refresh();
                    }}
                    className="hover:text-destructive cursor-pointer"
                  >
                    ×
                  </button>
                </Badge>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
