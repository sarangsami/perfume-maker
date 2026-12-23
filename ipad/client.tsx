import "core-js/stable";
import { createRoot } from "react-dom/client";
import PerfumeMaker from "@/app/perfume-maker";

// Size the artwork from the free space between the heading and the controls.
function layout() {
  const main = document.querySelector("main");
  if (!main) return;
  document.body.classList.toggle("dark", main.dataset.theme === "dark");
  main.style.height = `${window.innerHeight}px`;
  const preview = main.querySelector<HTMLElement>(".preview")!;
  const bottle = main.querySelector<HTMLElement>(".bottle")!;
  const halo = main.querySelector<HTMLElement>(".halo")!;
  const [w, h] = bottle.dataset.aspect!.split("/").map(Number);
  const height = Math.min(preview.clientHeight * .84, 510);
  bottle.style.height = `${height}px`;
  bottle.style.width = `${height * w / h}px`;
  halo.style.width = halo.style.height = `${height * .92}px`;
  const pump = main.querySelector<SVGElement>(".pump");
  if (pump) pump.style.width = `${height * .3 * 160 / 110}px`;
  const paper = main.querySelector<HTMLElement>(".label-paper");
  if (paper) {
    const sticker = paper.parentElement!;
    const { clientWidth: x, clientHeight: y } = sticker;
    const width = sticker.classList.contains("vertical") ? Math.min(y, x * 2.38) : Math.min(x, y * 2.38);
    paper.style.width = `${width}px`;
    paper.style.height = `${width / 2.38}px`;
    paper.style.fontSize = `${width * .0335}px`;
  }
}

const essences = JSON.parse(document.getElementById("catalog")!.textContent!);
if (essences.length) {
  const store = document.getElementById("store")!;
  new MutationObserver(layout).observe(store, {
    childList: true, subtree: true, attributeFilter: ["data-theme", "data-aspect"],
  });
  window.addEventListener("resize", layout);
  createRoot(store).render(<PerfumeMaker essences={essences} />);
}
