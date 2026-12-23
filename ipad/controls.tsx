import { Fragment, useRef, type ComponentProps, type ReactNode } from "react";

export function Button({ variant, size, ...props }: ComponentProps<"button"> & {
  variant?: string; size?: string;
}) {
  return <button data-variant={variant} data-size={size} {...props} />;
}

export function Slider({ value, onValueChange, ...props }: Omit<ComponentProps<"input">, "value"> & {
  value: number[]; onValueChange: (value: number[]) => void;
}) {
  return <input {...props} type="range" value={value[0]}
    onChange={event => onValueChange([Number(event.target.value)])} />;
}

export default function Image({ src, alt, style, className }: ComponentProps<"img">) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} className={className} style={{
    WebkitClipPath: style?.clipPath, transform: style?.translate ? "translateX(-2.5%)" : undefined,
  }} />;
}

type MotionProps = {
  className: string;
  children: ReactNode;
  onPanEnd?: (event: unknown, info: { offset: { x: number; y: number } }) => void;
};

function Panel({ className, children, onPanEnd }: MotionProps) {
  const start = useRef<{ clientX: number; clientY: number } | null>(null);
  return <div className={className}
    onTouchStart={event => { start.current = event.touches[0]; }}
    onTouchEnd={event => {
      if (!start.current || !onPanEnd) return;
      const end = event.changedTouches[0];
      onPanEnd(event, { offset: {
        x: end.clientX - start.current.clientX, y: end.clientY - start.current.clientY,
      } });
    }}>{children}</div>;
}

export const motion = {
  div: Panel,
  span: ({ className, children }: MotionProps) => <span className={className}>{children}</span>,
};
export const MotionConfig = ({ children }: { children: ReactNode }) => <Fragment>{children}</Fragment>;
export const useReducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
export const FullscreenButton = () => null;
