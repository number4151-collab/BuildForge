import catalog from "./components.json";

export type HardwareCategory =
  | "CPU"
  | "GPU"
  | "Motherboard"
  | "Memory"
  | "Storage"
  | "Power Supply"
  | "Case";

export type HardwareComponent = {
  id: number;
  name: string;
  brand: string;
  category: HardwareCategory;
  price?: number;
  specs: string;

  // CPU specifications
  socket?: string;
  cores?: number;
  threads?: number;
  baseClockGHz?: number;
  boostClockGHz?: number;
  cacheMB?: number;

  // GPU specifications
  gpuMemoryGB?: number;
  gpuMemoryType?: string;
  architecture?: string;
  boardPowerW?: number;
  recommendedPsu?: number;

  // Motherboard and memory compatibility
  memoryType?: string;
  maxMemoryGB?: number;
  memorySlots?: number;
  chipset?: string;
  formFactor?: string;

  // Case compatibility
  supportedFormFactors?: string[];

  // Power supply
  wattage?: number;
  // GPU specifications
  tdpW?: number;
  lengthMm?: number;
  widthMm?: number;
  slotWidth?: number;
  powerConnectors?: string[];
  coolingType?: string;

  // Motherboard specifications
  pcieSlots?: {
    position: number;
    physicalLanes: number;
    electricalLanes: number;
    pcieGen: number;
  }[];

  // Case specifications
  maxGpuLengthMm?: number;
  maxGpuSlots?: number;
  expansionSlots?: number;
  psuIncludedW?: number;
  verticalMountSlots?: number;
  caseFormFactor?: string;
    // Data source tracking
  source?: string;
  sourceSlug?: string;
};

// Hardware data is now loaded from components.json
export const hardwareComponents: HardwareComponent[] =
  catalog.components as HardwareComponent[];

// Local storage key for saved builds
export const buildStorageKey = "buildforge-build";