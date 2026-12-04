"use client";

import { useState } from "react";
import Link from "next/link";
import {
  hardwareComponents,
  buildStorageKey,
  type HardwareCategory,
} from "../../lib/components";

const categories = [
  "All",
  "CPU",
  "GPU",
  "Motherboard",
  "Memory",
  "Storage",
  "Power Supply",
  "Case",
];

export default function ComponentsPage() {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [addedId, setAddedId] = useState<number | null>(null);

  const filteredComponents = hardwareComponents.filter((component) => {
    const matchesCategory =
      selectedCategory === "All" ||
      component.category === selectedCategory;

    const searchText =
      `${component.name} ${component.brand} ${component.category} ${component.specs}`.toLowerCase();

    return matchesCategory && searchText.includes(search.toLowerCase());
  });

  function addToBuild(id: number, category: HardwareCategory) {
    const component = hardwareComponents.find((item) => item.id === id);

    if (!component) return;

    const savedBuild = localStorage.getItem(buildStorageKey);
    const build = savedBuild ? JSON.parse(savedBuild) : {};

    // One selected component per category for now.
    build[category] = component;

    localStorage.setItem(buildStorageKey, JSON.stringify(build));
    setAddedId(id);
  }

  return (
    <main className="mx-auto min-h-screen max-w-7xl px-6 py-12">
      <p className="text-sm uppercase tracking-widest text-blue-400">
        Hardware Catalog
      </p>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-4xl font-bold">Component Explorer</h1>

        <Link
          href="/builder"
          className="rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold hover:bg-blue-500"
        >
          View My Build
        </Link>
      </div>

      <p className="mt-4 max-w-2xl text-gray-400">
        Search PC hardware, browse categories, and add components directly
        to your PC build.
      </p>

      <div className="mt-10">
        <input
          type="text"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search CPUs, GPUs, brands, or specifications..."
          className="w-full rounded-xl border border-white/10 bg-[#181d25] px-5 py-4 text-white outline-none placeholder:text-gray-500 focus:border-blue-500"
        />
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        {categories.map((category) => (
          <button
            key={category}
            onClick={() => setSelectedCategory(category)}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
              selectedCategory === category
                ? "bg-blue-600 text-white"
                : "border border-white/10 bg-[#181d25] text-gray-400 hover:border-blue-500 hover:text-white"
            }`}
          >
            {category}
          </button>
        ))}
      </div>

      <div className="mt-8 flex items-center justify-between">
        <h2 className="text-xl font-semibold">Available Components</h2>
        <p className="text-sm text-gray-400">
          {filteredComponents.length} results
        </p>
      </div>

      {filteredComponents.length > 0 ? (
        <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredComponents.map((component) => (
            <div
              key={component.id}
              className="rounded-xl border border-white/10 bg-[#181d25] p-6 transition hover:border-blue-500/50"
            >
              <div className="flex items-start justify-between gap-3">
                <span className="rounded-md bg-blue-500/10 px-3 py-1 text-xs font-medium text-blue-400">
                  {component.category}
                </span>
                <span className="text-sm text-gray-500">
                  {component.brand}
                </span>
              </div>

              <h3 className="mt-5 text-lg font-semibold">
                {component.name}
              </h3>

              <p className="mt-2 min-h-10 text-sm text-gray-400">
                {component.specs}
              </p>

              <div className="mt-6 border-t border-white/10 pt-4">
                <p className="text-xs text-gray-500">
                  {component.price != null ? "Demo price" : "Retail pricing"}
                </p>
                <p className="mt-1 text-2xl font-bold">
                  {component.price != null ? `$${component.price.toFixed(2)}` : "Price unavailable"}
                </p>
              </div>

              <button
                onClick={() =>
                  addToBuild(component.id, component.category)
                }
                className="mt-5 w-full rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold hover:bg-blue-500"
              >
                {addedId === component.id ? "Added to Build" : "Add to Build"}
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="mt-8 rounded-xl border border-white/10 bg-[#181d25] px-6 py-12 text-center">
          <h3 className="text-lg font-semibold">No components found</h3>
          <p className="mt-2 text-sm text-gray-400">
            Try another search or select a different category.
          </p>
          <button
            onClick={() => {
              setSearch("");
              setSelectedCategory("All");
            }}
            className="mt-5 rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium hover:bg-blue-500"
          >
            Clear Filters
          </button>
        </div>
      )}

      <p className="mt-8 text-xs text-gray-500">
        Demo components and prices only. Live retailer pricing is not
        connected yet.
      </p>
    </main>
  );
}