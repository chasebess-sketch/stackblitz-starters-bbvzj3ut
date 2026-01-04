"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { RECIPE_TEMPLATES, TemplateField } from "@/lib/recipeTemplates";
import { createRecipe } from "@/lib/recipesStore";

const handFont = `"Comic Sans MS", "Bradley Hand", "Segoe Print", "Chalkboard SE", cursive`;

export default function RecipeEditor() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const templateId = searchParams.get("template") || "classic";

  const template = useMemo(() => {
    return (
      RECIPE_TEMPLATES.find((t) => t.id === templateId) ?? RECIPE_TEMPLATES[0]
    );
  }, [templateId]);

  const [values, setValues] = useState<Record<string, string>>({});
  const [ingredientLines, setIngredientLines] = useState<string[]>([""]);

  // Reset form when template changes
  useEffect(() => {
    const init: Record<string, string> = {};
    template.fields.forEach((f) => {
      init[f.key] = "";
    });
    setValues(init);
    setIngredientLines([""]);
  }, [template]);

  const setField = (key: string, val: string) =>
    setValues((prev) => ({ ...prev, [key]: val }));

  const setIngredientLine = (idx: number, val: string) => {
    setIngredientLines((prev) => {
      const next = [...prev];
      next[idx] = val;
      return next;
    });
  };

  const addIngredientLine = () => {
    setIngredientLines((prev) => [...prev, ""]);
  };

  const removeIngredientLine = (idx: number) => {
    setIngredientLines((prev) => {
      if (prev.length <= 1) return prev;
      const next = [...prev];
      next.splice(idx, 1);
      return next.length ? next : [""];
    });
  };

  const onSave = () => {
    const title = (values.title || "").trim();
    if (!title) {
      alert("Please add a recipe title 🙂");
      return;
    }

    // Save all fields (including title)
    const data: Record<string, string> = {};
    template.fields.forEach((f) => {
      if (f.key === "ingredients") {
        const joined = ingredientLines
          .map((x) => x.trim())
          .filter(Boolean)
          .join("\n");
        data[f.key] = joined;
      } else {
        data[f.key] = (values[f.key] ?? "").toString();
      }
    });

    createRecipe({
      title,
      templateId: template.id,
      data,
    });

    router.push("/recipes");
  };

  return (
    <div
      className="relative min-h-screen bg-cover bg-center"
      style={{ backgroundImage: "url('/menu-closed.png')" }}
    >
      <div className="absolute inset-0 bg-black/10" />

      {/* Back (true top-left) */}
      <div className="absolute left-6 top-6 z-20">
        <Link
          href="/recipes/new"
          className="select-none text-2xl font-semibold text-white drop-shadow hover:opacity-90 focus:outline-none"
          style={{ fontFamily: handFont }}
        >
          Back
        </Link>
      </div>

      <div className="relative mx-auto flex min-h-screen max-w-6xl gap-6 p-6">
        {/* LEFT: sidebar */}
        <div className="w-full max-w-sm pt-12">
          <h1
            className="text-4xl font-semibold text-white drop-shadow"
            style={{ fontFamily: handFont }}
          >
            {template.name}
          </h1>
          <p className="mt-2 text-white/90 drop-shadow">{template.description}</p>

          <div className="mt-6 space-y-3">
            <button
              className="w-full rounded-2xl bg-white/90 px-5 py-3 text-lg font-semibold shadow hover:bg-white"
              style={{ fontFamily: handFont }}
              onClick={onSave}
            >
              Save Recipe
            </button>

            <button
              className="w-full rounded-2xl bg-white/70 px-5 py-3 text-lg font-semibold shadow hover:bg-white/90"
              style={{ fontFamily: handFont }}
              onClick={() => router.push("/recipes/new")}
            >
              Change Template
            </button>
          </div>
        </div>

        {/* RIGHT: paper editor */}
        <div className="flex flex-1 items-start justify-end pt-12">
          <div className="w-full max-w-xl rounded-[28px] bg-white p-8 shadow-2xl">
            <div
              className="mb-4 text-3xl font-semibold text-black"
              style={{ fontFamily: handFont }}
            >
              Fill in your recipe
            </div>

            <div className="space-y-5">
              {template.fields.map((f: TemplateField) => (
                <div key={f.key}>
                  <label className="mb-2 block text-sm font-semibold text-black/80">
                    {f.label}
                  </label>

                  {/* Special Ingredients Editor (line-by-line + plus button) */}
                  {f.key === "ingredients" ? (
                    <div className="space-y-2">
                      {ingredientLines.map((line, idx) => (
                        <div key={idx} className="flex items-center gap-2">
                          <input
                            value={line}
                            onChange={(e) => setIngredientLine(idx, e.target.value)}
                            className="w-full rounded-xl border border-black/15 px-4 py-3 text-base outline-none focus:border-black/30"
                            placeholder={`Ingredient ${idx + 1}`}
                          />

                          {/* plus on the right */}
                          {idx === ingredientLines.length - 1 ? (
                            <button
                              type="button"
                              onClick={addIngredientLine}
                              className="h-[46px] w-[46px] shrink-0 rounded-xl border border-black/15 bg-black/5 text-xl font-bold text-black/70 hover:bg-black/10"
                              aria-label="Add ingredient line"
                            >
                              +
                            </button>
                          ) : (
                            <div className="h-[46px] w-[46px] shrink-0" />
                          )}

                          {/* remove */}
                          <button
                            type="button"
                            onClick={() => removeIngredientLine(idx)}
                            disabled={ingredientLines.length <= 1}
                            className="h-[46px] w-[46px] shrink-0 rounded-xl border border-black/15 bg-black/5 text-lg font-bold text-black/50 hover:bg-black/10 disabled:opacity-30"
                            aria-label="Remove ingredient line"
                          >
                            ×
                          </button>
                        </div>
                      ))}

                      <div className="text-xs text-black/50">
                        Tip: Each line counts as one ingredient (helps searching later).
                      </div>
                    </div>
                  ) : f.type === "text" ? (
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
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
