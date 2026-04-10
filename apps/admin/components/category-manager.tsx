"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import type { AdminCategory } from "../lib/admin-api";

type CategoryManagerProps = {
  categories: AdminCategory[];
};

type DraftCategory = {
  name: string;
  slug: string;
  description: string;
};

function slugify(input: string) {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function CategoryManager({ categories }: CategoryManagerProps) {
  const router = useRouter();
  const [draft, setDraft] = useState<DraftCategory>({
    name: "",
    slug: "",
    description: "",
  });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingDraft, setEditingDraft] = useState<DraftCategory>({
    name: "",
    slug: "",
    description: "",
  });
  const [message, setMessage] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeletingId, setIsDeletingId] = useState<string | null>(null);

  async function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSaving(true);
    setMessage(null);

    try {
      const response = await fetch("/api/categories", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(draft),
      });

      const body = (await response.json()) as { message?: string };

      if (!response.ok) {
        setMessage(body.message ?? "Unable to create category.");
        return;
      }

      setDraft({ name: "", slug: "", description: "" });
      setMessage("Category created.");
      router.refresh();
    } catch {
      setMessage("Unable to create category right now.");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleUpdate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!editingId) {
      return;
    }

    setIsSaving(true);
    setMessage(null);

    try {
      const response = await fetch(`/api/categories/${editingId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(editingDraft),
      });

      const body = (await response.json()) as { message?: string };

      if (!response.ok) {
        setMessage(body.message ?? "Unable to update category.");
        return;
      }

      setEditingId(null);
      setMessage("Category updated.");
      router.refresh();
    } catch {
      setMessage("Unable to update category right now.");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete(category: AdminCategory) {
    const shouldDelete = window.confirm(
      `Delete ${category.name}? This only works when no products still use it.`,
    );

    if (!shouldDelete) {
      return;
    }

    setIsDeletingId(category.id);
    setMessage(null);

    try {
      const response = await fetch(`/api/categories/${category.id}`, {
        method: "DELETE",
      });

      const body = (await response.json()) as { message?: string };

      if (!response.ok) {
        setMessage(body.message ?? "Unable to delete category.");
        return;
      }

      if (editingId === category.id) {
        setEditingId(null);
      }

      setMessage("Category deleted.");
      router.refresh();
    } catch {
      setMessage("Unable to delete category right now.");
    } finally {
      setIsDeletingId(null);
    }
  }

  function startEditing(category: AdminCategory) {
    setEditingId(category.id);
    setEditingDraft({
      name: category.name,
      slug: category.slug,
      description: category.description ?? "",
    });
    setMessage(null);
  }

  return (
    <div className="stack-gap">
      <form className="form-grid" onSubmit={handleCreate}>
        <label>
          <span>Name</span>
          <input
            onChange={(event) => {
              const name = event.target.value;
              setDraft((current) => ({
                ...current,
                name,
                slug: slugify(name),
              }));
            }}
            placeholder="Clothing"
            type="text"
            value={draft.name}
          />
        </label>
        <label>
          <span>Slug</span>
          <input
            onChange={(event) =>
              setDraft((current) => ({
                ...current,
                slug: slugify(event.target.value),
              }))
            }
            placeholder="clothing"
            type="text"
            value={draft.slug}
          />
        </label>
        <label className="full-span">
          <span>Description</span>
          <textarea
            onChange={(event) =>
              setDraft((current) => ({
                ...current,
                description: event.target.value,
              }))
            }
            placeholder="Short explanation for internal and storefront use."
            rows={3}
            value={draft.description}
          />
        </label>
        <div className="form-actions full-span">
          <button className="primary-action" disabled={isSaving} type="submit">
            {isSaving ? "Saving..." : "Add category"}
          </button>
        </div>
      </form>

      {message ? <p className="data-note">{message}</p> : null}

      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Slug</th>
              <th>Description</th>
              <th>Products</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {categories.map((category) => {
              const isEditing = editingId === category.id;

              return (
                <tr key={category.id}>
                  <td>{category.name}</td>
                  <td>{category.slug}</td>
                  <td>{category.description}</td>
                  <td>{category._count?.products ?? 0}</td>
                  <td>
                    <div className="inline-actions">
                      <button
                        className="ghost-action"
                        onClick={() => startEditing(category)}
                        type="button"
                      >
                        Edit
                      </button>
                      <button
                        className="ghost-action danger-action"
                        disabled={isDeletingId === category.id}
                        onClick={() => handleDelete(category)}
                        type="button"
                      >
                        {isDeletingId === category.id ? "Deleting..." : "Delete"}
                      </button>
                    </div>
                    {isEditing ? (
                      <form className="inline-form" onSubmit={handleUpdate}>
                        <input
                          onChange={(event) =>
                            setEditingDraft((current) => ({
                              ...current,
                              name: event.target.value,
                            }))
                          }
                          placeholder="Name"
                          type="text"
                          value={editingDraft.name}
                        />
                        <input
                          onChange={(event) =>
                            setEditingDraft((current) => ({
                              ...current,
                              slug: slugify(event.target.value),
                            }))
                          }
                          placeholder="Slug"
                          type="text"
                          value={editingDraft.slug}
                        />
                        <textarea
                          onChange={(event) =>
                            setEditingDraft((current) => ({
                              ...current,
                              description: event.target.value,
                            }))
                          }
                          placeholder="Description"
                          rows={3}
                          value={editingDraft.description}
                        />
                        <div className="inline-actions">
                          <button className="primary-action" disabled={isSaving} type="submit">
                            {isSaving ? "Saving..." : "Save"}
                          </button>
                          <button
                            className="ghost-action"
                            onClick={() => setEditingId(null)}
                            type="button"
                          >
                            Cancel
                          </button>
                        </div>
                      </form>
                    ) : null}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
