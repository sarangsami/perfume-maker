import { connection } from "next/server";
import { readCatalog } from "@/lib/catalog";

export async function GET() {
  await connection();
  const { items } = await readCatalog();
  const catalog = JSON.stringify(items).replace(/</g, "\\u003c");
  return new Response(`<!doctype html>
<html lang="en"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="apple-mobile-web-app-capable" content="yes">
<title>Florence Perfume</title>
<link rel="stylesheet" href="/ipad.css">
</head><body>
<div id="store">${items.length ? "Florence Perfume" : "No essences are available right now. / در حال حاضر اسانسی موجود نیست."}</div>
<script type="application/json" id="catalog">${catalog}</script>
<script src="/ipad.js"></script>
</body></html>`, {
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "private, no-store" },
  });
}
