import { build, transform } from "esbuild";
import ts from "typescript";
import { readFile, writeFile } from "node:fs/promises";

// Keep the storefront and pricing shared; bypass the modern Next runtime on iOS 10.
const target = "safari10";
const bundle = await build({
  entryPoints: ["ipad/client.tsx"],
  bundle: true,
  target: "es2015",
  write: false,
  minify: true,
  define: { "process.env.NODE_ENV": '"production"' },
  alias: {
    "next/image": "./ipad/controls.tsx",
    "motion/react": "./ipad/controls.tsx",
    "@/components/ui/button": "./ipad/controls.tsx",
    "@/components/ui/slider": "./ipad/controls.tsx",
    "@/components/fullscreen-button": "./ipad/controls.tsx",
  },
  outfile: "public/ipad.js",
});
// Lower block-scoped declarations too, avoiding Safari 10's loop scoping bugs.
const legacy = ts.transpileModule(bundle.outputFiles[0].text, {
  compilerOptions: { target: ts.ScriptTarget.ES5, downlevelIteration: true, module: ts.ModuleKind.None },
});
await writeFile("public/ipad.js", legacy.outputText);

const shared = (await readFile("app/globals.css", "utf8"))
  .replace('@import "tailwindcss";', "")
  .replace("@theme", ":root")
  .replace("body:has(main[data-theme=\"dark\"])", "body.dark")
  .replaceAll("@media (prefers-reduced-motion: no-preference)", "@media all");
const overrides = await readFile("ipad/style.css", "utf8");
const { code } = await transform(shared + overrides, { loader: "css", target });
await writeFile("public/ipad.css", code);
