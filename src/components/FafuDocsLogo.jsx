import React from "react";
import logoSvg from "../assets/graphics/fafudocs-logo.svg";

export function FafuDocsLogo({
  size = 36,
  showText = true,
  subtitle = null,
  suffix = null,
  className = "",
}) {
  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <img
        src={logoSvg}
        alt="FAFUDOCS Logo"
        style={{ width: size, height: size, borderRadius: Math.round(size * 0.22) }}
        className="shrink-0 shadow-sm"
      />
      {showText && (
        <div className="flex flex-col leading-none">
          <div className="flex items-baseline gap-1.5">
            <span
              className="font-bold tracking-tight text-white"
              style={{
                fontFamily: "'Space Grotesk', 'Plus Jakarta Sans', sans-serif",
                fontSize: Math.max(16, Math.round(size * 0.52)),
              }}
            >
              FAFU<span className="text-emerald-400">DOCS</span>
            </span>
            {suffix && (
              <span className="text-[11px] font-mono uppercase tracking-widest text-gray-400">
                {suffix}
              </span>
            )}
          </div>
          {subtitle && (
            <span className="text-[10px] font-mono tracking-wider text-gray-400 mt-0.5">
              {subtitle}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

export default FafuDocsLogo;

