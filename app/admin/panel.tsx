"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { LogOut, Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Essence } from "@/lib/catalog";
import { formatAED, toToman } from "@/lib/prices";
import { changeEssence, login, logout } from "./actions";

const field = "mt-1 block w-full rounded-lg border border-border bg-white px-3 py-2.5 font-normal outline-primary";
const card = "rounded-2xl border border-border bg-background p-6 shadow-sm";

export function SignIn() {
  const [error, submit, pending] = useActionState(login, "");
  return (
    <div className="grid min-h-[calc(100dvh-5rem)] place-items-center">
      <form action={submit} className={`${card} grid w-full max-w-sm gap-5 font-bold`}>
        <div>
          <p className="text-xs tracking-widest">FLORENCE PERFUME</p>
          <h1 className="mt-2 text-3xl">Admin sign in</h1>
        </div>
        <label>Username
          <input className={field} name="username" autoComplete="username" required />
        </label>
        <label>Password
          <input className={field} type="password" name="password" autoComplete="current-password" required />
        </label>
        {error && <p role="alert" className="text-red-800">{error}</p>}
        <Button type="submit" disabled={pending}>{pending ? "Signing in…" : "Sign in"}</Button>
      </form>
    </div>
  );
}

type Edit = { operation: "add" } | { operation: "edit" | "remove"; item: Essence };

function Editor({ edit, close }: { edit: Edit; close: (message?: string) => void }) {
  const modal = useRef<HTMLDialogElement>(null);
  const item = edit.operation === "add" ? undefined : edit.item;
  const removing = edit.operation === "remove";
  const [error, submit, pending] = useActionState(async (_: string, form: FormData) => {
    const message = await changeEssence(form);
    if (!message) close(removing ? "Essence removed." : "Essence saved.");
    return message;
  }, "");

  useEffect(() => {
    const dialog = modal.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={modal}
      className={`${card} m-auto w-[min(400px,92vw)] text-primary backdrop:bg-black/35`}
      aria-labelledby="editor-title"
      onCancel={(event) => pending ? event.preventDefault() : close()}
    >
      <form action={submit} className="grid gap-4 font-bold">
        <input type="hidden" name="operation" value={edit.operation} />
        {item && <input type="hidden" name="original" value={JSON.stringify(item)} />}
        <h2 className="text-2xl" id="editor-title">
          {removing ? `Remove ${item?.nameEn}?` : item ? "Edit essence" : "Add essence"}
        </h2>
        {removing ? (
          <p className="font-normal">This will permanently remove the essence from the catalog.</p>
        ) : (
          <>
            <label>English name
              <input lang="en" dir="ltr" className={field} name="nameEn" defaultValue={item?.nameEn} maxLength={32} required />
            </label>
            <label>Persian name
              <input lang="fa" dir="rtl" className={field} name="nameFa" defaultValue={item?.nameFa} maxLength={32} required />
            </label>
            <label>Price per ml
              <span className="mt-1 flex items-center gap-3 rounded-lg border border-border bg-white px-3 focus-within:ring-2 focus-within:ring-primary">
                <span className="text-sm">AED</span>
                <input className="min-w-0 flex-1 py-2.5 font-normal outline-none" name="aed" type="number"
                  inputMode="decimal" step="0.01" min="0" max="99999999.99" placeholder="0.00"
                  defaultValue={item && (item.pricePerMlFils / 100).toFixed(2)} required />
              </span>
            </label>
            <label>Price per ml
              <span className="mt-1 flex items-center gap-3 rounded-lg border border-border bg-white px-3 focus-within:ring-2 focus-within:ring-primary">
                <span className="text-sm">Toman</span>
                <input className="min-w-0 flex-1 py-2.5 font-normal outline-none" name="toman" type="number"
                  inputMode="decimal" step="0.1" min="0" max="9999999999.9" placeholder="0"
                  defaultValue={item && toToman(item.pricePerMlRial)} required />
              </span>
            </label>
          </>
        )}
        {error && <p role="alert" className="text-red-800">{error}</p>}
        <div className="mt-2 flex gap-3">
          <Button type="button" disabled={pending} variant="outline" onClick={() => close()}>Cancel</Button>
          <Button type="submit" disabled={pending} className={`flex-1 ${removing ? "bg-red-800" : ""}`}>
            {pending ? "Saving…" : removing ? "Remove" : "Save"}
          </Button>
        </div>
      </form>
    </dialog>
  );
}

export function Catalog({ items, readOnly }: { items: Essence[]; readOnly: boolean }) {
  const [edit, setEdit] = useState<Edit | null>(null);
  const [message, setMessage] = useState("");
  return (
    <section className="mx-auto max-w-3xl font-bold">
      <div className="flex items-center justify-between">
        <p className="text-xs tracking-widest">FLORENCE PERFUME</p>
        <form action={logout}>
          <Button variant="outline" type="submit"><LogOut size={16} />Sign out</Button>
        </form>
      </div>
      <div className="mt-9 flex items-center justify-between">
        <h1 className="mt-0 text-3xl sm:text-4xl">Essences</h1>
        <Button disabled={readOnly} onClick={() => setEdit({ operation: "add" })}><Plus size={16} />Add essence</Button>
      </div>
      {readOnly && (
        <p role="alert" className="mt-4 rounded-lg bg-amber-50 p-4 text-amber-950">
          This catalog is read-only. In Vercel, connect a private Blob store to this
          project’s deployment environment, then redeploy to enable editing.
        </p>
      )}
      <p role="status" className="my-1 min-h-6 text-sm">{message}</p>
      <ul className="divide-y divide-border rounded-2xl border border-border bg-background">
        {!items.length && <li className="p-6 text-center">No essences yet.</li>}
        {items.map((item) => (
          <li key={item.nameEn} className="flex items-center justify-between gap-2 p-3 sm:px-6">
            <div className="min-w-0">
              <p className="wrap-anywhere text-lg">
                {item.nameEn} · <bdi lang="fa" dir="rtl">{item.nameFa}</bdi>
              </p>
              <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm font-normal tabular-nums text-[#536258]">
                <span>{formatAED(item.pricePerMlFils)} / ml</span>
                <span>{toToman(item.pricePerMlRial).toLocaleString("en-US")} Toman / ml</span>
              </p>
            </div>
            <div className="flex gap-2">
              <Button disabled={readOnly} variant="outline" aria-label={`Edit ${item.nameEn}`} className="px-3"
                onClick={() => setEdit({ operation: "edit", item })}>
                <Pencil size={16} /><span className="hidden sm:inline">Edit</span>
              </Button>
              <Button disabled={readOnly} variant="outline" aria-label={`Remove ${item.nameEn}`} className="px-3 text-red-800"
                onClick={() => setEdit({ operation: "remove", item })}>
                <Trash2 size={16} /><span className="hidden sm:inline">Remove</span>
              </Button>
            </div>
          </li>
        ))}
      </ul>
      {edit && <Editor edit={edit} close={(result) => {
        setEdit(null);
        setMessage(result ?? "");
      }} />}
    </section>
  );
}
