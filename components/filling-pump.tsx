import type { CSSProperties } from "react";

type PumpProps = {
  color: string | null;
  percentage: number;
  // Positions measured as percentages of each uncropped bottle image.
  glass: { neck: number; side: number; base: number };
};

export function MixedLiquid({ color, glass, percentage }: PumpProps) {
  const { neck, side, base } = glass;
  return (
    <div
      className={color ? "liquid mixed" : "liquid mixed water"}
      style={{
        color: color ?? undefined,
        top: `${neck + 5}%`, left: `${side}%`, right: `${side}%`, bottom: `${base}%`,
        "--mixed-opacity": 0.53 + 0.27 * percentage / 100,
        opacity: "var(--mixed-opacity)",
      } as CSSProperties}
    />
  );
}

export function FillingPump({ color, glass, percentage, onMixed }: PumpProps & { onMixed?: () => void }) {
  const addingFixator = Boolean(onMixed);
  const { neck, side, base } = glass;
  const full = neck + 5;
  const surface = 100 - base - (100 - base - full) * percentage / 100;
  return (
    <div
      aria-hidden
      className={addingFixator ? "filling fixator" : "filling"}
      onAnimationEnd={(event) => {
        if (event.animationName === "settle-perfume") onMixed?.();
      }}
      style={{
        color: addingFixator || !color ? "#bcbcbc" : color,
        "--neck": `${neck}%`,
        "--surface": `${addingFixator ? full : surface}%`,
        "--base": `${addingFixator ? 100 - surface : base}%`,
        "--side": `${side}%`,
      } as CSSProperties}
    >
      <div className="mouth" />
      {addingFixator && (
        <div
          className={color ? "liquid essence-base" : "liquid essence-base water"}
          style={{ color: color ?? undefined, top: `${surface}%`, bottom: `${base}%` }}
        />
      )}
      <div className={addingFixator || !color ? "stream water" : "stream"} />
      <div className={addingFixator || !color ? "liquid pouring water" : "liquid pouring"} />
      {addingFixator && <MixedLiquid glass={glass} color={color} percentage={percentage} />}
      <svg className="pump" viewBox="0 0 160 110">
        <defs>
          <linearGradient id="brass">
            <stop stopColor="#795020" />
            <stop offset=".18" stopColor="#dbad59" />
            <stop offset=".34" stopColor="#fff5c8" />
            <stop offset=".55" stopColor="#d8ae5b" />
            <stop offset=".85" stopColor="#895922" />
            <stop offset="1" stopColor="#e9c37a" />
          </linearGradient>
          <linearGradient id="enamel">
            <stop stopColor="#112b24" />
            <stop offset=".28" stopColor="#507567" />
            <stop offset=".7" stopColor="#214538" />
            <stop offset="1" stopColor="#12281e" />
          </linearGradient>
          <path id="pipe" d="M37 66 H56 C85 66 64 16 96 16 H110 Q130 16 130 36 V58" />
        </defs>
        <g fill="none">
          <use href="#pipe" xlinkHref="#pipe" stroke="#847963" strokeWidth="12" />
          <use href="#pipe" xlinkHref="#pipe" stroke="#ede7d7" strokeWidth="10" />
          <use href="#pipe" xlinkHref="#pipe" stroke="currentColor" strokeWidth="7" />
          <use href="#pipe" xlinkHref="#pipe" stroke="white" opacity=".65" strokeWidth="2" y="-2" />
        </g>
        <g fill="url(#brass)">
          <g className="piston">
            <rect x="22" y="12" width="14" height="38" />
            <rect x="5" y="3" width="48" height="12" rx="5" />
            <rect x="7" y="4" width="44" height="3" rx="1.5" fill="#fff4c9" opacity=".65" />
          </g>
          <rect x="42" y="56" width="11" height="20" rx="2" />
          <rect x="11" y="36" width="36" height="58" rx="8" fill="url(#enamel)" />
          <rect x="10" y="35" width="38" height="8" rx="3" />
          <rect x="10" y="87" width="38" height="8" rx="3" />
          <rect x="24" y="51" width="10" height="28" rx="5" fill="#0c251c" />
          <rect className="gauge" x="26" y="53" width="6" height="24" rx="3" fill="currentColor" />
          <rect x="126" y="80" width="8" height="30" rx="1" />
          <path d="M118 74 H142 L135 91 H125Z" />
          <rect x="118" y="48" width="24" height="31" rx="4" fill="url(#enamel)" />
          <rect x="117" y="47" width="26" height="7" rx="2" />
          <rect x="117" y="74" width="26" height="6" rx="2" />
        </g>
      </svg>
    </div>
  );
}
