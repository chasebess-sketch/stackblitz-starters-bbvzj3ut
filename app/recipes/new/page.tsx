"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { RECIPE_TEMPLATES } from "@/lib/recipeTemplates";

const handFont = `"Comic Sans MS", "Bradley Hand", "Segoe Print", "Chalkboard SE", cursive`;

function preload(src: string) {
  if (typeof window === "undefined") return;
  const img = new Image();
  img.src = src;
}

export default function CreateRecipeTemplatePicker() {
  const router = useRouter();
  const [selectedId, setSelectedId] = useState<string>(RECIPE_TEMPLATES[0].id);

  const selected = useMemo(
    () => RECIPE_TEMPLATES.find((t) => t.id === selectedId) ?? RECIPE_TEMPLATES[0],
    [selectedId]
  );

  const previewSections = useMemo(() => {
    const ignoreKeys = new Set(["title"]);
    return selected.fields
      .filter((f) => !ignoreKeys.has(f.key))
      .map((f) => ({
        heading: f.label,
        lines: f.type === "textarea" ? (f.rows ?? 6) : 1,
      }));
  }, [selected]);

  return (
    <div
      className="relative min-h-screen bg-cover bg-center"
      style={{ backgroundImage: "url('/menu-closed.png')" }}
    >
      <div className="absolute inset-0 bg-black/10" />

      {/* Back */}
      <div className="absolute left-6 top-6 z-20">
        <Link
          href="/book"
          prefetch
          onMouseEnter={() => preload("/book-open.png")}
          className="inline-block select-none text-2xl font-semibold text-white drop-shadow hover:opacity-90 focus:outline-none"
          style={{ fontFamily: handFont }}
        >
          Back
        </Link>
      </div>

      {/* Pantry shortcut */}
      <div className="absolute bottom-6 right-6 z-20">
        <Link
          href="/pantry"
          prefetch
          onMouseEnter={() => preload("/pantry.png")}
          className="inline-block select-none text-3xl font-semibold text-white drop-shadow-md hover:opacity-90 focus:outline-none"
          style={{ fontFamily: handFont }}
        >
          Pantry
        </Link>
      </div>

      {/* Content */}
      <div className="relative mx-auto flex min-h-screen max-w-6xl gap-6 p-6">
        {/* LEFT */}
        <div className="w-full max-w-sm pt-12">
          <h1
            className="mb-4 text-4xl font-semibold text-white drop-shadow"
            style={{ fontFamily: handFont }}
          >
            Choose a template
          </h1>

          <div className="space-y-3">
            {RECIPE_TEMPLATES.map((t) => {
              const active = t.id === selectedId;
              return (
                <button
                  key={t.id}
                  onClick={() => setSelectedId(t.id)}
                  className={[
                    "w-full rounded-2xl border p-4 text-left shadow-sm",
                    "focus:outline-none",
                    active
                      ? "border-white/90 bg-white/90"
                      : "border-white/60 bg-white/80 hover:bg-white/90",
                  ].join(" ")}
                >
                  <div
                    className="text-2xl font-semibold text-black"
                    style={{ fontFamily: handFont }}
                  >
                    {t.name}
                  </div>
                  <div className="mt-1 text-sm text-black/80">{t.description}</div>
                </button>
              );
            })}
          </div>

          <div className="mt-6">
            <button
              className="w-full rounded-2xl bg-white/90 px-5 py-3 text-lg font-semibold shadow hover:bg-white"
              style={{ fontFamily: handFont }}
              onClick={() => router.push(`/recipes/new/editor?template=${selectedId}`)}
              onMouseEnter={() => preload("/menu-closed.png")}
            >
              Use this template
            </button>
          </div>
        </div>

        {/* RIGHT */}
        <div className="flex flex-1 items-start justify-end pt-12">
          <div className="w-full max-w-xl rounded-[28px] bg-white p-8 shadow-2xl">
            <div className="mb-4">
              <div
                className="text-3xl font-semibold text-black"
                style={{ fontFamily: handFont }}
              >
                {selected.name}
              </div>
              <div className="text-sm text-black/60">
                Preview (this is what your recipe page will look like)
              </div>
            </div>

            <div className="space-y-5">
              {previewSections.map((s) => (
                <div key={s.heading}>
                  <div className="mb-2 text-sm font-semibold text-black/80">
                    {s.heading}
                  </div>
                  <div className="space-y-2">
                    {Array.from({ length: s.lines }).map((_, idx) => (
                      <div key={idx} className="h-[10px] w-full rounded bg-black/10" />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
