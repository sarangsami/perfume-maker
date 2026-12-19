"use client";

import { useState, useSyncExternalStore } from "react";
import { Maximize } from "lucide-react";
import { Button } from "@/components/ui/button";

function subscribe(notify: () => void) {
  const display = window.matchMedia("(display-mode: fullscreen)");
  document.addEventListener("fullscreenchange", notify);
  display.addEventListener("change", notify);
  window.addEventListener("resize", notify);
  return () => {
    document.removeEventListener("fullscreenchange", notify);
    display.removeEventListener("change", notify);
    window.removeEventListener("resize", notify);
  };
}

function canEnterFullscreen() {
  return Boolean(document.fullscreenEnabled && !document.fullscreenElement &&
    !window.matchMedia("(display-mode: fullscreen)").matches);
}

export function FullscreenButton({ label, error }: { label: string; error: string }) {
  const available = useSyncExternalStore(subscribe, canEnterFullscreen, () => false);
  const [failed, setFailed] = useState(false);
  if (!available) return null;

  return (
    <div className="relative">
      <Button
        type="button"
        size="icon"
        variant="outline"
        aria-label={label}
        title={label}
        onClick={async () => {
          setFailed(false);
          try {
            await document.documentElement.requestFullscreen();
          } catch {
            setFailed(true);
          }
        }}
      >
        <Maximize size={19} />
      </Button>
      {failed && <span role="alert" className="absolute bottom-full end-0 mb-2 w-52 rounded-lg bg-background p-2 text-sm shadow">{error}</span>}
    </div>
  );
}
