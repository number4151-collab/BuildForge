
import { writeFile } from "node:fs/promises";
import { resolve } from "node:path";

import { hardwareComponents } from "../lib/components";

async function exportCatalog() {
  const catalog = {
    version: 1,
    lastUpdated: new Date().toISOString(),
    components: hardwareComponents,
  };

  const outputPath = resolve(
    process.cwd(),
    "lib",
    "components.json"
  );

  await writeFile(
    outputPath,
    JSON.stringify(catalog, null, 2),
    "utf-8"
  );

  console.log(
    `Exported ${hardwareComponents.length} components to lib/components.json`
  );
}

exportCatalog().catch((error) => {
  console.error("Catalog export failed:", error);
  process.exitCode = 1;
});
