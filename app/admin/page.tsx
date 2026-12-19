import { Suspense } from "react";
import { connection } from "next/server";
import { readCatalog } from "@/lib/catalog";
import { signedIn } from "./session";
import { Catalog, SignIn } from "./panel";

export const metadata = {
  title: "Essences | Florence Perfume",
  robots: { index: false, follow: false },
};

async function AdminContent() {
  await connection();
  if (!(await signedIn())) return <SignIn />;
  return <Catalog items={readCatalog()} />;
}

export default function AdminPage() {
  return (
    <div className="min-h-dvh px-4 py-10" lang="en" dir="ltr">
      <Suspense fallback={null}><AdminContent /></Suspense>
    </div>
  );
}
