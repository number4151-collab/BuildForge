"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  hardwareComponents,
  buildStorageKey,
  type HardwareCategory,
  type HardwareComponent,
} from "../../lib/components";
import { checkCompatibility } from "../../lib/compatibility";

const categories: HardwareCategory[] = [
  "CPU",
  "GPU",
  "Motherboard",
  "Memory",
  "Storage",
  "Power Supply",
  "Case",
];

export default function BuilderPage() {
  const [selected, setSelected] = useState<
    Partial<Record<HardwareCategory, HardwareComponent>>
  >({});

  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const savedBuild = localStorage.getItem(buildStorageKey);

    if (savedBuild) {
      try {
        setSelected(JSON.parse(savedBuild));
      } catch {
        localStorage.removeItem(buildStorageKey);
      }
    }

    setLoaded(true);
  }, []);

  function updateComponent(
    category: HardwareCategory,
    value: string
  ) {
    const component = hardwareComponents.find(
      (item) => item.id === Number(value)
    );

    setSelected((previous) => {
      const next = { ...previous };

      if (!value || !component) {
        delete next[category];
      } else {
        next[category] = component;
      }

      localStorage.setItem(buildStorageKey, JSON.stringify(next));

      return next;
    });
  }

  function clearBuild() {
    setSelected({});
    localStorage.removeItem(buildStorageKey);
  }

  const total = Object.values(selected).reduce(
    (sum, component) => sum + (component?.price ?? 0),
    0
  );

  const compatibilityIssues = checkCompatibility(selected);

  const errorCount = compatibilityIssues.filter(
    (issue) => issue.severity === "error"
  ).length;

  const warningCount = compatibilityIssues.filter(
    (issue) => issue.severity === "warning"
  ).length;

  if (!loaded) {
    return (
      <main className="mx-auto max-w-7xl px-6 py-12">
        <p className="text-gray-400">Loading your build...</p>
      </main>
    );
  }

  return (
    <main className="mx-auto min-h-screen max-w-7xl px-6 py-12">
      <div className="mb-10">
        <p className="text-sm uppercase tracking-widest text-blue-400">
          Configuration
        </p>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-4xl font-bold">PC Builder</h1>

          <Link
            href="/components"
            className="rounded-lg border border-white/10 px-5 py-3 text-sm font-semibold text-gray-300 hover:border-blue-500 hover:text-white"
          >
            Browse Components
          </Link>
        </div>

        <p className="mt-4 text-gray-400">
          Select your components and check whether they work together.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
        <div className="space-y-8">
          <section className="space-y-4">
            {categories.map((category) => {
              const availableComponents = hardwareComponents.filter(
                (component) => component.category === category
              );

              return (
                <div
                  key={category}
                  className="rounded-xl border border-white/10 bg-[#171c24] p-5"
                >
                  <div className="mb-4 flex items-center justify-between">
                    <h2 className="text-lg font-semibold">{category}</h2>

                    <span className="text-xs text-gray-500">
                      {selected[category] ? "Selected" : "Not selected"}
                    </span>
                  </div>

                  <select
                    value={selected[category]?.id ?? ""}
                    onChange={(event) =>
                      updateComponent(category, event.target.value)
                    }
                    className="w-full rounded-lg border border-white/10 bg-[#101318] p-3 text-white outline-none focus:border-blue-500"
                  >
                    <option value="">Choose {category}</option>

                    {availableComponents.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name} — {item.price != null ? `$${item.price.toFixed(2)}` : "Price unavailable"}  
                      </option>
                    ))}
                  </select>

                  {selected[category] && (
                    <p className="mt-3 text-sm text-gray-400">
                      {selected[category]?.specs}
                    </p>
                  )}
                </div>
              );
            })}
          </section>

          {/* Compatibility report */}
          <section className="rounded-xl border border-white/10 bg-[#171c24] p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-xl font-bold">
                Compatibility Check
              </h2>

              {compatibilityIssues.length > 0 && (
                <span className="text-sm text-gray-400">
                  {errorCount} errors · {warningCount} warnings
                </span>
              )}
            </div>

            {compatibilityIssues.length === 0 ? (
              <p className="mt-4 text-sm text-gray-400">
                Select more components to begin checking compatibility.
              </p>
            ) : (
              <div className="mt-5 space-y-3">
                {compatibilityIssues.map((issue, index) => {
                  const styles = {
                    error: {
                      container: "border-red-500/30 bg-red-500/10",
                      text: "text-red-400",
                      label: "Error",
                    },
                    warning: {
                      container: "border-yellow-500/30 bg-yellow-500/10",
                      text: "text-yellow-400",
                      label: "Warning",
                    },
                    success: {
                      container: "border-green-500/30 bg-green-500/10",
                      text: "text-green-400",
                      label: "Compatible",
                    },
                  };

                  const style = styles[issue.severity];

                  return (
                    <div
                      key={`${issue.title}-${index}`}
                      className={`rounded-lg border p-4 ${style.container}`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="font-semibold">{issue.title}</h3>
                        <span className={`text-xs font-semibold ${style.text}`}>
                          {style.label}
                        </span>
                      </div>

                      <p className="mt-2 text-sm text-gray-300">
                        {issue.message}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}

            <p className="mt-5 text-xs leading-5 text-gray-500">
              This is an initial compatibility check, not a guarantee that
              every component will work together. Physical clearances,
              BIOS support, power connectors, and other requirements are
              not checked yet.
            </p>
          </section>
        </div>

        {/* Build Summary */}
        <aside className="h-fit rounded-xl border border-white/10 bg-[#171c24] p-6 lg:sticky lg:top-6">
          <h2 className="text-xl font-bold">Build Summary</h2>

          <div className="my-6 space-y-4">
            {categories.map((category) => {
              const item = selected[category];

              return (
                <div
                  key={category}
                  className="flex justify-between gap-3 text-sm"
                >
                  <span className="text-gray-400">{category}</span>

                  <span className="text-right">
                    {item ? (item.price != null ? `$${item.price.toFixed(2)}` : "Price unavailable") : "—"}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="border-t border-white/10 pt-5">
            <div className="flex justify-between">
              <span className="font-semibold">Total</span>

              <span className="text-2xl font-bold text-blue-400">
                ${total.toFixed(2)}
              </span>
            </div>
          </div>

          <button
            onClick={clearBuild}
            className="mt-6 w-full rounded-lg border border-white/15 px-4 py-3 text-sm hover:bg-white/5"
          >
            Clear Build
          </button>

          <p className="mt-4 text-xs leading-5 text-gray-500">
            Prices are demonstration values, not live retailer prices.
          </p>
        </aside>
      </div>
    </main>
  );
}