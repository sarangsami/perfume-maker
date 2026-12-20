import "server-only";
import { get, head, put } from "@vercel/blob";
import { readFileSync, renameSync, writeFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { randomUUID } from "node:crypto";

export type Essence = {
  nameEn: string;
  nameFa: string;
  pricePerMlFils: number;
  pricePerMlRial: number;
};

const pathname = "data/essences.json";
const file = join(process.cwd(), pathname);
const useBlob = Boolean(process.env.BLOB_STORE_ID || process.env.BLOB_READ_WRITE_TOKEN);
export const needsStorage = process.env.VERCEL === "1" && !useBlob;

type Catalog = { items: Essence[]; version: string | null };
export class CatalogConflict extends Error {}

// Older Blob catalogs keep their numeric prices when switching to AED.
function parseCatalog(source: string): Essence[] {
  const items = JSON.parse(source);
  if (!Array.isArray(items)) throw new Error("Invalid catalog");
  return items.map(({ pricePerMlCents, ...item }) => ({
    ...item,
    pricePerMlFils: item.pricePerMlFils ?? pricePerMlCents,
  }));
}

export async function readCatalog(): Promise<Catalog> {
  if (useBlob) {
    const result = await get(pathname, {
      access: "private",
      useCache: false,
      // Compression can turn the storage ETag into a weak HTTP validator.
      headers: { "Accept-Encoding": "identity" },
    });
    if (result) {
      if (!result.stream || !result.blob.etag) throw new Error("Incomplete catalog response");
      const items = parseCatalog(await new Response(result.stream).text());
      return { items, version: result.blob.etag };
    }
    // A new store starts with the deployed catalog until the first admin save.
  }
  const source = readFileSync(file, "utf8");
  return { items: parseCatalog(source), version: useBlob ? null : source };
}

export async function saveCatalog({ items, version }: Catalog) {
  const rows = items.map((item) => `  ${JSON.stringify(item)}`);
  const json = `[\n${rows.join(",\n")}\n]\n`;
  if (useBlob) {
    if (version?.startsWith("W/")) {
      const { etag } = await head(pathname);
      // Never use a newer version to authorize a write based on older data.
      if (etag !== version.slice(2)) throw new CatalogConflict();
      version = etag;
    }
    await put(pathname, json, {
      access: "private",
      contentType: "application/json",
      addRandomSuffix: false,
      allowOverwrite: version !== null,
      ifMatch: version ?? undefined,
    });
    return;
  }
  if (needsStorage) throw new Error("Missing Vercel Blob store");
  if (readFileSync(file, "utf8") !== version) throw new CatalogConflict();
  const temp = `${file}.${randomUUID()}.tmp`;
  try {
    writeFileSync(temp, json, { flag: "wx" });
    renameSync(temp, file);
  } finally {
    rmSync(temp, { force: true });
  }
}
