import { Suspense } from "react";
import { connection } from "next/server";
import { readCatalog } from "@/lib/catalog";
import PerfumeMaker from "./perfume-maker";

async function Storefront() {
  await connection();
  const { items: essences } = await readCatalog();
  if (!essences.length) {
    return (
      <div className="grid min-h-dvh place-content-center gap-2 text-center">
        <p>No essences are available right now.</p>
        <p lang="fa" dir="rtl">در حال حاضر اسانسی موجود نیست.</p>
      </div>
    );
  }
  return <PerfumeMaker essences={essences} />;
}

export default function Home() {
  return <Suspense fallback={null}><Storefront /></Suspense>;
}
