
import { readFile, copyFile, writeFile, rename } from "node:fs/promises";
import path from "node:path";

const API = "https://gpuninja.com/api/v1";
const CATALOG_PATH = path.join(process.cwd(), "lib/components.json");

type HardwareCategory =
  | "CPU"
  | "GPU"
  | "Motherboard"
  | "Memory"
  | "Storage"
  | "Power Supply"
  | "Case";

type HardwareComponent = {
  id: number;
  name: string;
  brand: string;
  category: HardwareCategory;
  price?: number;
  specs: string;

  socket?: string;
  gpuMemoryGB?: number;
  gpuMemoryType?: string;
  boostClockGHz?: number;
  boardPowerW?: number;
  recommendedPsu?: number;
  tdpW?: number;
  lengthMm?: number;
  widthMm?: number;
  slotWidth?: number;
  powerConnectors?: string[];
  coolingType?: string;

  formFactor?: string;
  caseFormFactor?: string;
  pcieSlots?: {
    position: number;
    physicalLanes: number;
    electricalLanes: number;
    pcieGen: number;
  }[];

  maxGpuLengthMm?: number;
  maxGpuSlots?: number;
  expansionSlots?: number;
  psuIncludedW?: number;
  verticalMountSlots?: number;

  source?: string;
  sourceSlug?: string;
};

type Catalog = {
  version: number;
  lastUpdated: string;
  components: HardwareComponent[];
};

type ApiEntry = Record<string, unknown>;

function record(value: unknown): ApiEntry {
  return value && typeof value === "object"
    ? value as ApiEntry
    : {};
}

function number(value: unknown): number | undefined {
  return typeof value === "number" && Number.isFinite(value)
    ? value
    : undefined;
}

function string(value: unknown): string | undefined {
  return typeof value === "string" && value.length > 0
    ? value
    : undefined;
}

function socketName(value: unknown): string | undefined {
  if (typeof value === "string") return value;

  return string(record(value).name);
}

function normalizeFormFactor(value: unknown): string | undefined {
  const form = string(value)?.toLowerCase();

  const known: Record<string, string> = {
    "atx": "ATX",
    "micro-atx": "Micro-ATX",
    "mini-itx": "Mini-ITX",
    "e-atx": "E-ATX",
    "eatx": "E-ATX",
  };

  return form ? known[form] ?? form : undefined;
}

function powerConnectorList(value: unknown): string[] | undefined {
  if (Array.isArray(value)) {
    const connectors = value.map((item) => {
      const connector = record(item);
      const count = number(connector.count) ?? 1;
      const type = string(connector.type);

      return type ? `${count}x ${type}` : undefined;
    }).filter((item): item is string => Boolean(item));

    return connectors.length ? connectors : undefined;
  }

  const text = string(value);
  return text ? [text] : undefined;
}

async function fetchJson(url: string): Promise<ApiEntry> {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Request failed (${response.status}): ${url}`);
  }

  return await response.json() as ApiEntry;
}

function makeComponent(
  entry: ApiEntry,
  detail: ApiEntry
): HardwareComponent | null {
  const kind = string(entry.kind);
  const slug = string(entry.slug);
  const vendor = string(detail.vendor) ?? string(entry.vendor);
  const name = string(detail.name) ?? string(entry.name);

  if (!slug || !vendor || !name) return null;

  const base = {
    id: 0,
    name,
    brand: vendor,
    price: undefined,
    specs: "",
    source: "GPU Ninja",
    sourceSlug: slug,
  };

  if (kind === "board") {
    const vram = number(detail.vramGb) ?? number(entry.vramGb);
    const vramType = string(detail.vramType) ?? string(entry.vramType);
    const tdp = number(detail.tdpW) ?? number(entry.tdpW);
    const length = number(detail.lengthMm) ?? number(entry.lengthMm);
    const memoryClock = number(detail.factoryBoostClockMhz);

    const specs = [
      vram ? `${vram} GB` : undefined,
      vramType,
      tdp ? `${tdp} W` : undefined,
      length ? `${length} mm long` : undefined,
    ].filter(Boolean).join(" · ");

    return {
      ...base,
      category: "GPU",
      specs: specs || "Specifications unavailable",
      gpuMemoryGB: vram,
      gpuMemoryType: vramType,
      boostClockGHz: memoryClock ? memoryClock / 1000 : undefined,
      boardPowerW: tdp,
      tdpW: tdp,
      recommendedPsu:
        number(detail.recommendedPsuW) ??
        number(entry.recommendedPsuW),
      lengthMm: length,
      widthMm:
        number(detail.widthMm) ?? number(entry.widthMm),
      slotWidth:
        number(detail.slotWidth) ?? number(entry.slotWidth),
      powerConnectors: powerConnectorList(
        entry.powerConnectors ?? detail.powerConnectors
      ),
      coolingType: string(detail.coolingType),
    };
  }

  if (kind === "motherboard") {
    const socket = socketName(detail.socket);
    const formFactor = normalizeFormFactor(detail.formFactor);

    const pcieSlots = Array.isArray(detail.pcieSlots)
      ? detail.pcieSlots.map((slot) => {
          const item = record(slot);

          return {
            position: number(item.position) ?? 0,
            physicalLanes: number(item.physicalLanes) ?? 0,
            electricalLanes: number(item.electricalLanes) ?? 0,
            pcieGen: number(item.pcieGen) ?? 0,
          };
        })
      : undefined;

    const specs = [
      socket,
      formFactor,
      pcieSlots?.length
        ? `${pcieSlots.length} PCIe slots`
        : undefined,
    ].filter(Boolean).join(" · ");

    return {
      ...base,
      category: "Motherboard",
      specs: specs || "Specifications unavailable",
      socket,
      formFactor,
      pcieSlots,
    };
  }

  if (kind === "chassis") {
    const caseFormFactor = string(detail.formFactor);

    const maxGpuLength =
      number(detail.maxGpuLengthMm) ??
      number(entry.maxGpuLengthMm);

    const maxGpuSlots =
      number(detail.maxGpuSlots) ??
      number(entry.maxGpuSlots);

    const expansionSlots = number(detail.expansionSlots);

    const specs = [
      caseFormFactor,
      maxGpuLength ? `GPU clearance: ${maxGpuLength} mm` : undefined,
      maxGpuSlots ? `${maxGpuSlots} GPU slots` : undefined,
    ].filter(Boolean).join(" · ");

    return {
      ...base,
      category: "Case",
      specs: specs || "Specifications unavailable",
      caseFormFactor,
      maxGpuLengthMm: maxGpuLength,
      maxGpuSlots,
      expansionSlots,
      psuIncludedW: number(detail.psuIncludedW),
      verticalMountSlots: number(detail.verticalMountSlots),
    };
  }

  return null;
}

async function main() {
  console.log("Downloading GPU Ninja index...");

  const index = await fetchJson(`${API}/index`);
  const entries = index.entries;

  if (!Array.isArray(entries)) {
    throw new Error("GPU Ninja index did not contain an entries array.");
  }

  const targets = entries.filter((raw) => {
    const entry = record(raw);

    return (
      ["board", "motherboard", "chassis"].includes(
        String(entry.kind)
      ) &&
      entry.status === "active"
    );
  }).map(record);

  console.log(`Found ${targets.length} active products.`);

  const imported: HardwareComponent[] = [];

  // Fetch details in small batches to avoid overwhelming the API.
  for (let i = 0; i < targets.length; i += 8) {
    const batch = targets.slice(i, i + 8);

    const results = await Promise.all(
      batch.map(async (entry) => {
        const slug = string(entry.slug);
        const kind = string(entry.kind);

        if (!slug || !kind) return null;

        const endpoint =
          kind === "board" ? "boards" :
          kind === "motherboard" ? "motherboards" :
          "chassis";

        const response = await fetchJson(
          `${API}/${endpoint}/${encodeURIComponent(slug)}`
        );

        const detail = record(response.data);

        if (!Object.keys(detail).length) {
          throw new Error(`Missing detail data for ${slug}`);
        }

        return makeComponent(entry, detail);
      })
    );

    imported.push(
      ...results.filter(
        (item): item is HardwareComponent => item !== null
      )
    );

    console.log(
      `Fetched ${Math.min(i + 8, targets.length)} / ${targets.length}`
    );
  }

  console.log(`Successfully retrieved ${imported.length} products.`);

  // Read the existing catalog only after all API requests succeed.
  const originalText = await readFile(CATALOG_PATH, "utf8");
  const catalog = JSON.parse(originalText) as Catalog;

  if (!Array.isArray(catalog.components)) {
    throw new Error("Existing catalog has no components array.");
  }

  const components = [...catalog.components];
  let added = 0;
  let updated = 0;

  for (const incoming of imported) {
    const existingIndex = components.findIndex((item) => {
      if (item.sourceSlug) {
        return (
          item.source === incoming.source &&
          item.sourceSlug === incoming.sourceSlug
        );
      }

      return (
        item.category === incoming.category &&
        item.brand.toLowerCase() === incoming.brand.toLowerCase() &&
        item.name.toLowerCase() === incoming.name.toLowerCase()
      );
    });

    if (existingIndex >= 0) {
      const existing = components[existingIndex];

      components[existingIndex] = {
        ...existing,
        ...incoming,
        id: existing.id,
        // Preserve an existing price; GPU Ninja sample prices
        // are not treated as retailer pricing.
        price: existing.price,
      };

      updated++;
    } else {
      const nextId = Math.max(
        0,
        ...components.map((item) => item.id)
      ) + 1;

      components.push({
        ...incoming,
        id: nextId,
      });

      added++;
    }
  }

  const updatedCatalog: Catalog = {
    version: catalog.version,
    lastUpdated: new Date().toISOString(),
    components,
  };

  const backupPath = `${CATALOG_PATH}.backup`;

  await copyFile(CATALOG_PATH, backupPath);

  const tempPath = `${CATALOG_PATH}.tmp`;

  await writeFile(
    tempPath,
    JSON.stringify(updatedCatalog, null, 2) + "\n",
    "utf8"
  );

  await rename(tempPath, CATALOG_PATH);

  console.log("\nImport completed!");
  console.log(`Added: ${added}`);
  console.log(`Updated: ${updated}`);
  console.log(`Total catalog products: ${components.length}`);
  console.log(`Backup saved: ${backupPath}`);
}

main().catch((error: unknown) => {
  console.error("\nGPU Ninja import failed:");
  console.error(error);
  process.exitCode = 1;
});
