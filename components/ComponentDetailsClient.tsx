
"use client";

import { useState } from "react";
import Link from "next/link";
import {
  buildStorageKey,
  type HardwareComponent,
} from "../lib/components";

type Props = {
  component: HardwareComponent;
};

export default function ComponentDetailsClient({ component }: Props) {
  const [added, setAdded] = useState(false);

  const specifications: { label: string; value: string }[] = [];

  function add(label: string, value: string | number | undefined) {
    if (value !== undefined && value !== "") {
      specifications.push({ label, value: String(value) });
    }
  }

  add("Brand", component.brand);
  add("Category", component.category);

  if (component.category === "CPU") {
    add("Socket", component.socket);
    add("Cores", component.cores);
    add("Threads", component.threads);
    add("Base Clock", component.baseClockGHz != null ? `${component.baseClockGHz} GHz` : undefined);
    add("Boost Clock", component.boostClockGHz != null ? `${component.boostClockGHz} GHz` : undefined);
    add("Cache", component.cacheMB != null ? `${component.cacheMB} MB` : undefined);
  }

  if (component.category === "GPU") {
    add("GPU Memory", component.gpuMemoryGB != null ? `${component.gpuMemoryGB} GB` : undefined);
    add("Memory Type", component.gpuMemoryType);
    add("Architecture", component.architecture);
    add("Board Power", component.boardPowerW != null ? `${component.boardPowerW} W` : undefined);
    add("Recommended PSU", component.recommendedPsu != null ? `${component.recommendedPsu} W` : undefined);
    add("Length", component.lengthMm != null ? `${component.lengthMm} mm` : undefined);
    add("Width", component.widthMm != null ? `${component.widthMm} mm` : undefined);
    add("Slot Width", component.slotWidth != null ? `${component.slotWidth} slots` : undefined);
    add("Power Connectors", component.powerConnectors?.join(", "));
    add("Cooling", component.coolingType);
  }

  if (component.category === "Motherboard") {
    add("Socket", component.socket);
    add("Chipset", component.chipset);
    add("Form Factor", component.formFactor);
    add("Memory Type", component.memoryType);
    add("Maximum Memory", component.maxMemoryGB != null ? `${component.maxMemoryGB} GB` : undefined);
    add("Memory Slots", component.memorySlots);
  }

  if (component.category === "Memory") {
    add("Memory Type", component.memoryType);
  }

  if (component.category === "Power Supply") {
    add("Wattage", component.wattage != null ? `${component.wattage} W` : undefined);
  }

  if (component.category === "Case") {
    add("Form Factor", component.caseFormFactor);
    add("Maximum GPU Length", component.maxGpuLengthMm != null ? `${component.maxGpuLengthMm} mm` : undefined);
    add("Maximum GPU Slots", component.maxGpuSlots);
    add("Expansion Slots", component.expansionSlots);
    add("Included PSU", component.psuIncludedW != null ? `${component.psuIncludedW} W` : undefined);
  }

  function handleAddToBuild() {
    const savedBuild = localStorage.getItem(buildStorageKey);
    const build = savedBuild ? JSON.parse(savedBuild) : {};

    build[component.category] = component;

    localStorage.setItem(buildStorageKey, JSON.stringify(build));
    setAdded(true);
  }

  return (
    <main className="mx-auto min-h-screen max-w-7xl px-6 py-12">
      <Link
        href="/components"
        className="text-sm text-blue-400 hover:text-blue-300"
      >
        ← Back to Component Explorer
      </Link>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_320px]">
        <section>
          <div className="rounded-xl border border-white/10 bg-[#181d25] p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="rounded-md bg-blue-500/10 px-3 py-1 text-xs font-medium text-blue-400">
                {component.category}
              </span>
              <span className="text-sm text-gray-400">
                {component.brand}
              </span>
            </div>

            <h1 className="mt-5 text-3xl font-bold sm:text-4xl">
              {component.name}
            </h1>

            <p className="mt-4 text-gray-400">
              {component.specs}
            </p>

            <div className="mt-8 border-t border-white/10 pt-6">
              <h2 className="text-xl font-semibold">
                Specifications
              </h2>

              {specifications.length > 0 ? (
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  {specifications.map((spec) => (
                    <div
                      key={spec.label}
                      className="rounded-lg bg-[#101318] p-4"
                    >
                      <p className="text-xs text-gray-500">
                        {spec.label}
                      </p>
                      <p className="mt-1 break-words text-sm font-medium text-gray-200">
                        {spec.value}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-4 text-sm text-gray-400">
                  Detailed specifications are not available yet.
                </p>
              )}
            </div>
          </div>
        </section>

        <aside>
          <div className="rounded-xl border border-white/10 bg-[#181d25] p-6">
            <p className="text-sm text-gray-400">Catalog price</p>

            <p className="mt-2 text-3xl font-bold">
              {component.price != null
                ? `$${component.price.toFixed(2)}`
                : "Unavailable"}
            </p>

            <p className="mt-2 text-xs text-gray-500">
              {component.price != null
                ? component.source
                  ? "Catalog price — not a live retailer quote"
                  : "Demo price — not a retailer quote"
                : "No price currently available"}
            </p>

            <button
              onClick={handleAddToBuild}
              className="mt-6 w-full rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold hover:bg-blue-500"
            >
              {added ? "Added to Build" : "Add to Build"}
            </button>

            <Link
              href="/builder"
              className="mt-3 block rounded-lg border border-white/10 px-4 py-3 text-center text-sm font-medium text-gray-300 hover:border-blue-500 hover:text-white"
            >
              View My Build
            </Link>

            <div className="mt-6 border-t border-white/10 pt-5">
              <p className="text-xs text-gray-500">Catalog source</p>
              <p className="mt-1 text-sm text-gray-300">
                {component.source ?? "BuildForge Demo Catalog"}
              </p>

              {component.sourceSlug && (
                <p className="mt-2 break-all text-xs text-gray-500">
                  Source ID: {component.sourceSlug}
                </p>
              )}
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}
