
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  hardwareComponents,
  buildStorageKey,
  type HardwareCategory,
  type HardwareComponent,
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

type SortOption =
  | "name-asc"
  | "name-desc"
  | "brand-asc"
  | "price-low"
  | "price-high";

function getSpecification(component: HardwareComponent): string | undefined {
  switch (component.category) {
    case "CPU":
      return component.socket;

    case "GPU":
      return component.gpuMemoryGB != null
        ? `${component.gpuMemoryGB} GB`
        : undefined;

    case "Motherboard":
      return component.formFactor;

    case "Memory":
      return component.memoryType;

    case "Power Supply":
      return component.wattage != null
        ? `${component.wattage} W`
        : undefined;

    case "Case":
      return component.caseFormFactor;

    default:
      return undefined;
  }
}

function getSpecificationLabel(category: string): string {
  switch (category) {
    case "CPU":
      return "CPU Socket";
    case "GPU":
      return "GPU Memory";
    case "Motherboard":
      return "Motherboard Form Factor";
    case "Memory":
      return "Memory Generation";
    case "Power Supply":
      return "PSU Wattage";
    case "Case":
      return "Case Form Factor";
    default:
      return "Specification";
  }
}

function getComponentDetails(
  component: HardwareComponent
): { label: string; value: string }[] {
  const details: { label: string; value: string }[] = [];

  function add(label: string, value: string | number | undefined) {
    if (value !== undefined && value !== null && value !== "") {
      details.push({ label, value: String(value) });
    }
  }

  switch (component.category) {
    case "CPU":
      add("Socket", component.socket);
      add("Cores", component.cores);
      add("Threads", component.threads);
      add(
        "Base Clock",
        component.baseClockGHz != null
          ? `${component.baseClockGHz} GHz`
          : undefined
      );
      add(
        "Boost Clock",
        component.boostClockGHz != null
          ? `${component.boostClockGHz} GHz`
          : undefined
      );
      add(
        "Cache",
        component.cacheMB != null
          ? `${component.cacheMB} MB`
          : undefined
      );
      break;

    case "GPU":
      add(
        "VRAM",
        component.gpuMemoryGB != null
          ? `${component.gpuMemoryGB} GB ${component.gpuMemoryType ?? ""}`.trim()
          : undefined
      );
      add("Architecture", component.architecture);
      add(
        "Board Power",
        component.boardPowerW != null
          ? `${component.boardPowerW} W`
          : undefined
      );
      add(
        "Recommended PSU",
        component.recommendedPsu != null
          ? `${component.recommendedPsu} W`
          : undefined
      );
      add(
        "Length",
        component.lengthMm != null
          ? `${component.lengthMm} mm`
          : undefined
      );
      add(
        "Slot Width",
        component.slotWidth != null
          ? `${component.slotWidth} slots`
          : undefined
      );
      add(
        "Power Connectors",
        component.powerConnectors?.join(", ")
      );
      add("Cooling", component.coolingType);
      break;

    case "Motherboard":
      add("Socket", component.socket);
      add("Chipset", component.chipset);
      add("Form Factor", component.formFactor);
      add("Memory Type", component.memoryType);
      add(
        "Maximum Memory",
        component.maxMemoryGB != null
          ? `${component.maxMemoryGB} GB`
          : undefined
      );
      add("Memory Slots", component.memorySlots);
      add("PCIe Slots", component.pcieSlots?.length);
      break;

    case "Memory":
      add("Memory Type", component.memoryType);
      break;

    case "Power Supply":
      add(
        "Wattage",
        component.wattage != null
          ? `${component.wattage} W`
          : undefined
      );
      break;

    case "Case":
      add("Form Factor", component.caseFormFactor);
      add(
        "Maximum GPU Length",
        component.maxGpuLengthMm != null
          ? `${component.maxGpuLengthMm} mm`
          : undefined
      );
      add("Maximum GPU Slots", component.maxGpuSlots);
      add("Expansion Slots", component.expansionSlots);
      add(
        "Included PSU",
        component.psuIncludedW != null
          ? `${component.psuIncludedW} W`
          : undefined
      );
      break;

    case "Storage":
      break;
  }

  return details;
}

export default function ComponentsPage() {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [specFilter, setSpecFilter] = useState("All");
  const [sortBy, setSortBy] = useState<SortOption>("name-asc");
  const [addedId, setAddedId] = useState<number | null>(null);

  const specificationOptions = useMemo(() => {
    if (selectedCategory === "All" || selectedCategory === "Storage") {
      return [];
    }

    const values = hardwareComponents
      .filter((component) => component.category === selectedCategory)
      .map(getSpecification)
      .filter((value): value is string => Boolean(value));

    return [...new Set(values)].sort((a, b) => a.localeCompare(b));
  }, [selectedCategory]);

  const filteredComponents = useMemo(() => {
    const searchTerm = search.toLowerCase().trim();

    const results = hardwareComponents.filter((component) => {
      const matchesCategory =
        selectedCategory === "All" ||
        component.category === selectedCategory;

      const searchText = [
        component.name,
        component.brand,
        component.category,
        component.specs,
        component.socket,
        component.chipset,
        component.memoryType,
        component.formFactor,
        component.caseFormFactor,
        component.gpuMemoryGB?.toString(),
        component.wattage?.toString(),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matchesSearch = searchText.includes(searchTerm);

      const matchesSpecification =
        specFilter === "All" ||
        getSpecification(component) === specFilter;

      return (
        matchesCategory &&
        matchesSearch &&
        matchesSpecification
      );
    });

    return results.sort((a, b) => {
      switch (sortBy) {
        case "name-desc":
          return b.name.localeCompare(a.name);

        case "brand-asc":
          return a.brand.localeCompare(b.brand);

        case "price-low":
          return (
            (a.price ?? Number.POSITIVE_INFINITY) -
            (b.price ?? Number.POSITIVE_INFINITY)
          );

        case "price-high":
          return (
            (b.price ?? Number.NEGATIVE_INFINITY) -
            (a.price ?? Number.NEGATIVE_INFINITY)
          );

        case "name-asc":
        default:
          return a.name.localeCompare(b.name);
      }
    });
  }, [search, selectedCategory, specFilter, sortBy]);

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

  function clearFilters() {
    setSearch("");
    setSelectedCategory("All");
    setSpecFilter("All");
    setSortBy("name-asc");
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
        Search PC hardware, filter specifications, compare components,
        and add hardware directly to your PC build.
      </p>

      {/* Search */}
      <div className="mt-10">
        <input
          type="text"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search CPUs, GPUs, brands, or specifications..."
          className="w-full rounded-xl border border-white/10 bg-[#181d25] px-5 py-4 text-white outline-none placeholder:text-gray-500 focus:border-blue-500"
        />
      </div>

      {/* Categories */}
      <div className="mt-6 flex flex-wrap gap-3">
        {categories.map((category) => (
          <button
            key={category}
            onClick={() => {
              setSelectedCategory(category);
              setSpecFilter("All");
            }}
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

      {/* Sorting and specification filters */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {specificationOptions.length > 0 && (
          <div>
            <label
              htmlFor="spec-filter"
              className="mb-2 block text-sm text-gray-400"
            >
              {getSpecificationLabel(selectedCategory)}
            </label>

            <select
              id="spec-filter"
              value={specFilter}
              onChange={(event) => setSpecFilter(event.target.value)}
              className="w-full rounded-lg border border-white/10 bg-[#181d25] px-4 py-3 text-white outline-none focus:border-blue-500"
            >
              <option value="All">All specifications</option>
              {specificationOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>
        )}

        <div>
          <label
            htmlFor="sort-components"
            className="mb-2 block text-sm text-gray-400"
          >
            Sort components
          </label>

          <select
            id="sort-components"
            value={sortBy}
            onChange={(event) =>
              setSortBy(event.target.value as SortOption)
            }
            className="w-full rounded-lg border border-white/10 bg-[#181d25] px-4 py-3 text-white outline-none focus:border-blue-500"
          >
            <option value="name-asc">Name: A to Z</option>
            <option value="name-desc">Name: Z to A</option>
            <option value="brand-asc">Brand: A to Z</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Results heading */}
      <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-semibold">Available Components</h2>

        <div className="flex items-center gap-4">
          <p className="text-sm text-gray-400">
            {filteredComponents.length} results
          </p>

          <button
            onClick={clearFilters}
            className="text-sm text-blue-400 hover:text-blue-300"
          >
            Clear Filters
          </button>
        </div>
      </div>

      {/* Component cards */}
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

              <Link
                href={`/components/${component.id}`}
                className="mt-5 block text-lg font-semibold transition hover:text-blue-400"
              >
                {component.name}
              </Link>
              
              <p className="mt-2 min-h-10 text-sm text-gray-400">
                {component.specs}
              </p>

              {getComponentDetails(component).length > 0 && (
                <div className="mt-5 grid grid-cols-2 gap-3">
                  {getComponentDetails(component).map((detail) => (
                    <div
                      key={detail.label}
                      className="rounded-lg bg-[#101318] p-3"
                    >
                      <p className="text-xs text-gray-500">
                        {detail.label}
                      </p>
                      <p className="mt-1 break-words text-sm font-medium text-gray-200">
                        {detail.value}
                      </p>
                    </div>
                  ))}
                </div>
              )}


              <div className="mt-4 text-xs text-gray-500">
                Source: {component.source ?? "BuildForge Demo Catalog"}
              </div>

              <div className="mt-6 border-t border-white/10 pt-4">
                <p className="text-xs text-gray-500">
                  {component.price != null
                    ? component.source
                      ? "Catalog price (not live)"
                      : "Demo price"
                    : "No price available"}
                </p>

                <p className="mt-1 text-2xl font-bold">
                  {component.price != null
                    ? `$${component.price.toFixed(2)}`
                    : "Unavailable"}
                </p>
              </div>

              <button
                onClick={() =>
                  addToBuild(component.id, component.category)
                }
                className="mt-5 w-full rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold hover:bg-blue-500"
              >
                {addedId === component.id
                  ? "Added to Build"
                  : "Add to Build"}
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="mt-8 rounded-xl border border-white/10 bg-[#181d25] px-6 py-12 text-center">
          <h3 className="text-lg font-semibold">
            No components found
          </h3>

          <p className="mt-2 text-sm text-gray-400">
            Try another search or select a different category.
          </p>

          <button
            onClick={clearFilters}
            className="mt-5 rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium hover:bg-blue-500"
          >
            Clear Filters
          </button>
        </div>
      )}

      <p className="mt-8 text-xs text-gray-500">
        Catalog specifications are provided by their listed sources.
        Prices and availability are not live retailer quotes.
        GPU Ninja data is used under the CC BY 4.0 license.
      </p>
    </main>
  );
}
