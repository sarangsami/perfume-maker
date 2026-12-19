import { useLayoutEffect, useRef } from "react";

type LabelProps = {
  name: string;
  glass: { size: number; neck: number; base: number; side: number };
};

export function BottleLabel({ name, glass }: LabelProps) {
  const text = useRef<HTMLSpanElement>(null);
  const vertical = glass.size <= 10;

  useLayoutEffect(() => {
    const element = text.current;
    if (!element) return;
    // Fit long names and different scripts inside the printable area.
    function fit() {
      if (!element) return;
      let size = 8.6;
      element.style.fontSize = `${size}cqw`;
      while (size > 2 && (element.scrollHeight > element.clientHeight || element.scrollWidth > element.clientWidth)) {
        size -= 0.25;
        element.style.fontSize = `${size}cqw`;
      }
    }
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(element);
    return () => observer.disconnect();
  }, [name]);

  return (
    <div
      className={`sticker${vertical ? " vertical" : ""}`}
      style={{
        top: `${(glass.neck + 5 + 100 - glass.base) / 2}%`,
        width: `${100 - 2 * glass.side}%`,
        height: `${(95 - glass.base - glass.neck) * (vertical ? 0.85 : 0.6)}%`,
      }}
    >
      <div className="label-paper" lang="en" dir="ltr">
        <small lang="en">FLORENCE PERFUME</small>
        <span ref={text} dir="auto">{name}</span>
      </div>
    </div>
  );
}
