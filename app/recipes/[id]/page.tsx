"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { RECIPE_TEMPLATES } from "@/lib/recipeTemplates";
import { getRecipeById, updateRecipe, SavedRecipe } from "@/lib/recipesStore";
import { getPantry, addIngredientsToGroceryList } from "@/lib/pantryStore";

const handFont = `"Comic Sans MS", "Bradley Hand", "Segoe Print", "Chalkboard SE", cursive`;

function cleanIngredientLine(s: string) {
  return String(s || "")
    .trim()
    .replace(/^[-•\u2022]\s*/, "")
    .trim();
}

export default function RecipeDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = (params?.id as string) || "";

  const [recipe, setRecipe] = useState<SavedRecipe | null>(null);
  const [editing, setEditing] = useState(false);
  const [values, setValues] = useState<Record<string, string>>({});
  const [pantryTick, setPantryTick] = useState(0);

  useEffect(() => {
    const r = getRecipeById(id);
    setRecipe(r);
    if (r) setValues({ ...(r.data || {}), title: r.title });
  }, [id]);

  const template = useMemo(() => {
    if (!recipe) return RECIPE_TEMPLATES[0];
    return RECIPE_TEMPLATES.find((t) => t.id === recipe.templateId) ?? RECIPE_TEMPLATES[0];
  }, [recipe]);

  const pantryMap = useMemo(() => {
    // tick forces refresh after adding to grocery list
    pantryTick;
    const items = getPantry();
    const m = new Map<string, boolean>(); // nameLower -> inStock
    items.forEach((it: any) => {
      const key = String(it.name || "").trim().toLowerCase();
      if (key) m.set(key, !!it.inStock);
    });
    return m;
  }, [pantryTick]);

  const setField = (key: string, val: string) =>
    setValues((prev) => ({ ...prev, [key]: val }));

  const onSave = () => {
    if (!recipe) return;

    const title = String(values.title || "").trim();
    if (!title) {
      alert("Please add a recipe title 🙂");
      return;
    }

    // persist all template keys
    const data: Record<string, string> = {};
    template.fields.forEach((f) => {
      data[f.key] = String(values[f.key] ?? "");
    });

    const updated = updateRecipe(recipe.id, { title, data });
    if (updated) {
      setRecipe(updated);
      setEditing(false);
    }
  };

  if (!recipe) {
    return (
      <div className="min-h-screen bg-black/5 p-8">
        <div className="rounded-2xl bg-white p-6 shadow">
          <div className="text-xl font-semibold">Recipe not found</div>
          <button
            className="mt-4 rounded-xl bg-black/5 px-4 py-2 font-semibold hover:bg-black/10"
            onClick={() => router.push("/recipes")}
          >
            Back to recipes
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className="relative min-h-screen bg-cover bg-center"
      style={{ backgroundImage: "url('/book-open.png')" }}
    >
      <div className="absolute inset-0 bg-black/10" />

      {/* Back */}
      <div className="absolute left-6 top-6 z-20">
        <Link
          href="/recipes"
          className="select-none text-2xl font-semibold text-white drop-shadow hover:opacity-90"
          style={{ fontFamily: handFont }}
        >
          Back
        </Link>
      </div>

      {/* Paper */}
      <div className="relative mx-auto flex min-h-screen max-w-4xl items-start justify-center p-6 pt-20">
        <div className="w-full max-w-2xl rounded-[28px] bg-white p-8 shadow-2xl">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div
                className="text-5xl font-semibold text-black"
                style={{ fontFamily: handFont }}
              >
                {editing ? (
                  <input
                    value={values.title ?? ""}
                    onChange={(e) => setField("title", e.target.value)}
                    className="w-full rounded-xl border border-black/15 px-4 py-3 text-3xl outline-none focus:border-black/30"
                    placeholder="Recipe title"
                  />
                ) : (
                  recipe.title
                )}
              </div>

              <div className="mt-2 text-black/60">
                Template:{" "}
                <span className="font-semibold">
                  {RECIPE_TEMPLATES.find((t) => t.id === recipe.templateId)?.name ??
                    recipe.templateId}
                </span>
              </div>
            </div>

            {/* Edit controls */}
            <div className="flex items-center gap-2">
              {!editing ? (
                <button
                  onClick={() => setEditing(true)}
                  className="rounded-xl bg-black/5 px-4 py-2 text-sm font-semibold hover:bg-black/10"
                  style={{ fontFamily: handFont }}
                >
                  Edit
                </button>
              ) : (
                <>
                  <button
                    onClick={onSave}
                    className="rounded-xl bg-black px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
                    style={{ fontFamily: handFont }}
                  >
                    Save
                  </button>
                  <button
                    onClick={() => {
                      setEditing(false);
                      setValues({ ...(recipe.data || {}), title: recipe.title });
                    }}
                    className="rounded-xl bg-black/5 px-4 py-2 text-sm font-semibold hover:bg-black/10"
                    style={{ fontFamily: handFont }}
                  >
                    Cancel
                  </button>
                </>
              )}
            </div>
          </div>

          <div className="mt-8 space-y-6">
            {template.fields
              .filter((f) => f.key !== "title")
              .map((f) => {
                const v = String((editing ? values[f.key] : recipe.data?.[f.key]) ?? "");

                const isIngredients = f.key.toLowerCase().includes("ingredient");

                return (
                  <div key={f.key}>
                    <div className="mb-2 text-sm font-semibold text-black/80">
                      {f.label}
                    </div>

                    {/* INGREDIENTS special render in view mode */}
                    {!editing && isIngredients ? (
                      <div className="space-y-2">
                        {(v || "")
                          .split("\n")
                          .map((line) => cleanIngredientLine(line))
                          .filter(Boolean)
                          .map((line) => {
                            const key = line.toLowerCase();
                            const status = pantryMap.has(key)
                              ? pantryMap.get(key)
                                ? "HAVE"
                                : "NEED"
                              : "ADD";

                            return (
                              <div
                                key={line}
                                className="flex items-center justify-between gap-3 rounded-xl border border-black/10 px-4 py-3"
                              >
                                <div className="font-semibold text-black">{line}</div>

                                {status === "HAVE" ? (
                                  <div className="rounded-full bg-black/5 px-3 py-1 text-xs font-semibold text-black/70">
                                    HAVE
                                  </div>
                                ) : status === "NEED" ? (
                                  <div className="rounded-full bg-black/10 px-3 py-1 text-xs font-semibold text-black/70">
                                    NEED
                                  </div>
                                ) : (
                                  <button
                                    onClick={() => {
                                      addIngredientsToGroceryList([line]);
                                      setPantryTick((t) => t + 1);
                                    }}
                                    className="rounded-full bg-black px-3 py-1 text-xs font-semibold text-white hover:opacity-90"
                                    style={{ fontFamily: handFont }}
                                  >
                                    Add to grocery list
                                  </button>
                                )}
                              </div>
                            );
                          })}

                        {(v || "").trim() ? null : (
                          <div className="text-black/40">—</div>
                        )}
                      </div>
                    ) : (
                      // Default editable/view render
                      <>
                        {editing ? (
                          f.type === "text" ? (
                            <input
                              value={values[f.key] ?? ""}
                              onChange={(e) => setField(f.key, e.target.value)}
                              className="w-full rounded-xl border border-black/15 px-4 py-3 text-base outline-none focus:border-black/30"
                              placeholder={f.label}
                            />
                          ) : (
                            <textarea
                              value={values[f.key] ?? ""}
                              onChange={(e) => setField(f.key, e.target.value)}
                              className="w-full resize-none rounded-xl border border-black/15 px-4 py-3 text-base outline-none focus:border-black/30"
                              rows={f.rows ?? 6}
                              placeholder={f.label}
                            />
                          )
                        ) : (
                          <div className="rounded-xl border border-black/10 px-4 py-3 text-black/70">
                            {(v || "").trim() ? v : "—"}
                          </div>
                        )}
                      </>
                    )}
                  </div>
                );
              })}
          </div>
        </div>
      </div>
    </div>
  );
}
