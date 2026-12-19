"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { readCatalog, saveCatalog } from "@/lib/catalog";
import { createSession, endSession, signedIn } from "./session";

export async function login(_: string, form: FormData) {
  const { ADMIN_USERNAME, ADMIN_PASSWORD } = process.env;
  if (!ADMIN_USERNAME || !ADMIN_PASSWORD) return "Admin access is not configured.";
  if (form.get("username") !== ADMIN_USERNAME || form.get("password") !== ADMIN_PASSWORD) {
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
  const operation = form.get("operation");
  if (operation !== "add" && operation !== "edit" && operation !== "remove") {
    return "Invalid operation.";
  }

  try {
    // Keep the read/check/write synchronous for this single-process JSON store.
    const items = readCatalog();
    const index = items.findIndex((item) => JSON.stringify(item) === form.get("original"));
    if (operation !== "add" && index < 0) {
      return "This essence has changed. Reload the page before editing.";
    }
    if (operation === "remove") {
      items.splice(index, 1);
    } else {
      const nameEn = String(form.get("nameEn") ?? "").trim();
      const nameFa = String(form.get("nameFa") ?? "").trim();
      const usd = String(form.get("usd") ?? "");
      const rial = String(form.get("rial") ?? "");
      if ([nameEn, nameFa].some((name) => !name || name.length > 32 || /\p{Cc}/u.test(name))) {
        return "Enter both names, using 1 to 32 characters each.";
      }
      if (items.some((item, i) => (operation === "add" || i !== index) &&
          (item.nameEn.toLowerCase() === nameEn.toLowerCase() || item.nameFa === nameFa))) {
        return "An essence with that English or Persian name already exists.";
      }
      if (!/^\d{1,8}(\.\d{1,2})?$/.test(usd) || !/^\d{1,11}$/.test(rial)) {
        return "Enter a non-negative USD price and a whole number of rials.";
      }
      const item = { nameEn, nameFa, pricePerMlCents: Math.round(Number(usd) * 100), pricePerMlRial: Number(rial) };
      if (operation === "add") items.push(item);
      else items[index] = item;
    }
    saveCatalog(items);
  } catch {
    return "Could not save the catalog. Check the server’s file permissions.";
  }
  revalidatePath("/");
  revalidatePath("/admin");
  return "";
}
