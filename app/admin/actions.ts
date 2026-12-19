"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { BlobPreconditionFailedError } from "@vercel/blob";
import { toRials } from "@/lib/prices";
import { CatalogConflict, needsStorage, readCatalog, saveCatalog } from "@/lib/catalog";
import { createSession, endSession, signedIn, validCredentials } from "./session";

export async function login(_: string, form: FormData) {
  if (!validCredentials(form)) {
    return "Incorrect username or password.";
  }
  await createSession();
  redirect("/admin");
}

export async function logout() {
  await endSession();
  redirect("/admin");
}

export async function changeEssence(form: FormData) {
  if (!(await signedIn())) redirect("/admin");
  if (needsStorage) return "Connect a private Blob store to this Vercel project and redeploy.";
  const operation = form.get("operation");
  if (operation !== "add" && operation !== "edit" && operation !== "remove") {
    return "Invalid operation.";
  }

  try {
    const catalog = await readCatalog();
    const { items } = catalog;
    const index = items.findIndex((item) => JSON.stringify(item) === form.get("original"));
    if (operation !== "add" && index < 0) {
      return "This essence has changed. Reload the page before editing.";
    }
    if (operation === "remove") {
      items.splice(index, 1);
    } else {
      const nameEn = String(form.get("nameEn") ?? "").trim();
      const nameFa = String(form.get("nameFa") ?? "").trim();
      const aed = String(form.get("aed") ?? "");
      const toman = String(form.get("toman") ?? "");
      if ([nameEn, nameFa].some((name) => !name || name.length > 32 || /\p{Cc}/u.test(name))) {
        return "Enter both names, using 1 to 32 characters each.";
      }
      if (items.some((item, i) => (operation === "add" || i !== index) &&
          (item.nameEn.toLowerCase() === nameEn.toLowerCase() || item.nameFa === nameFa))) {
        return "An essence with that English or Persian name already exists.";
      }
      if (!/^\d{1,8}(\.\d{1,2})?$/.test(aed) || !/^\d{1,10}(\.\d)?$/.test(toman)) {
        return "Use non-negative prices with up to two decimal places for AED and one for Toman.";
      }
      const item = { nameEn, nameFa, pricePerMlFils: Math.round(Number(aed) * 100), pricePerMlRial: toRials(Number(toman)) };
      if (operation === "add") items.push(item);
      else items[index] = item;
    }
    await saveCatalog(catalog);
  } catch (error) {
    if (error instanceof CatalogConflict || error instanceof BlobPreconditionFailedError) {
      return "The catalog changed during this edit. Reload and try again.";
    }
    console.error("Catalog save failed:", error instanceof Error ? error.name : "Unknown error");
    return "Could not save the catalog. Check storage access and try again.";
  }
  revalidatePath("/");
  revalidatePath("/admin");
  return "";
}
