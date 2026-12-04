import type {
  HardwareCategory,
  HardwareComponent,
} from "./components";

export type CompatibilityIssue = {
  severity: "error" | "warning" | "success";
  title: string;
  message: string;
};

export type SelectedComponents = Partial<
  Record<HardwareCategory, HardwareComponent>
>;

export function checkCompatibility(
  selected: SelectedComponents
): CompatibilityIssue[] {
  const issues: CompatibilityIssue[] = [];

  const cpu = selected["CPU"];
  const gpu = selected["GPU"];
  const motherboard = selected["Motherboard"];
  const memory = selected["Memory"];
  const psu = selected["Power Supply"];
  const computerCase = selected["Case"];

  // CPU and motherboard socket
  if (cpu && motherboard) {
    if (!cpu.socket || !motherboard.socket) {
      issues.push({
        severity: "warning",
        title: "CPU Socket",
        message: "Socket information is missing. Compatibility cannot be verified.",
      });
    } else if (cpu.socket !== motherboard.socket) {
      issues.push({
        severity: "error",
        title: "CPU Socket Mismatch",
        message: `${cpu.name} uses ${cpu.socket}, but ${motherboard.name} uses ${motherboard.socket}.`,
      });
    } else {
      issues.push({
        severity: "success",
        title: "CPU Socket",
        message: `Both components use ${cpu.socket}.`,
      });
    }
  }

  // Memory and motherboard generation
  if (memory && motherboard) {
    if (!memory.memoryType || !motherboard.memoryType) {
      issues.push({
        severity: "warning",
        title: "Memory Type",
        message: "Memory generation information is missing.",
      });
    } else if (memory.memoryType !== motherboard.memoryType) {
      issues.push({
        severity: "error",
        title: "Memory Type Mismatch",
        message: `${memory.name} is ${memory.memoryType}, but the motherboard supports ${motherboard.memoryType}.`,
      });
    } else {
      issues.push({
        severity: "success",
        title: "Memory Type",
        message: `Both components use ${memory.memoryType}.`,
      });
    }
  }

  // Motherboard and case form factor
  if (motherboard && computerCase) {
    if (
      !motherboard.formFactor ||
      !computerCase.supportedFormFactors
    ) {
      issues.push({
        severity: "warning",
        title: "Case Compatibility",
        message: "Form factor information is missing.",
      });
    } else if (
      !computerCase.supportedFormFactors.includes(
        motherboard.formFactor
      )
    ) {
      issues.push({
        severity: "error",
        title: "Case Size Mismatch",
        message: `${computerCase.name} does not list support for ${motherboard.formFactor} motherboards.`,
      });
    } else {
      issues.push({
        severity: "success",
        title: "Case Compatibility",
        message: `The case supports ${motherboard.formFactor} motherboards.`,
      });
    }
  }

  // GPU and power supply wattage
  if (gpu && psu) {
    if (
      !gpu.recommendedPsu ||
      !psu.wattage
    ) {
      issues.push({
        severity: "warning",
        title: "Power Supply",
        message: "Wattage recommendation or PSU capacity is missing.",
      });
    } else if (psu.wattage < gpu.recommendedPsu) {
      issues.push({
        severity: "error",
        title: "Power Supply May Be Undersized",
        message: `${gpu.name} has a recommended PSU of ${gpu.recommendedPsu}W, but your PSU is ${psu.wattage}W.`,
      });
    } else {
      issues.push({
        severity: "success",
        title: "Power Supply Wattage",
        message: `${psu.wattage}W meets the GPU's listed ${gpu.recommendedPsu}W recommendation.`,
      });
    }
  }

  return issues;
}