import { readFileSync, renameSync, writeFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { randomUUID } from "node:crypto";

export type Essence = {
  nameEn: string;
  nameFa: string;
  pricePerMlCents: number;
  pricePerMlRial: number;
};

const file = join(process.cwd(), "data", "essences.json");

export function readCatalog(): Essence[] {
  return JSON.parse(readFileSync(file, "utf8"));
}

export function saveCatalog(items: Essence[]) {
  const temp = `${file}.${randomUUID()}.tmp`;
  try {
    const rows = items.map((item) => `  ${JSON.stringify(item)}`);
    writeFileSync(temp, `[\n${rows.join(",\n")}\n]\n`, { flag: "wx" });
    renameSync(temp, file);
  } finally {
    rmSync(temp, { force: true });
  }
}
