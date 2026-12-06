import React from "react";

export function SuperTimesLogo({
  size = 44,
  showWordmark = true,
  shopName = "SUPERTIMES",
  dark = false,
}: {
  size?: number;
  showWordmark?: boolean;
  shopName?: string;
  dark?: boolean;
}) {
  return (
    <span className="inline-flex items-center gap-3 select-none">
      {/* Watch-silhouette mark matching user's uploaded brand logo */}
      <svg
        width={size}
        height={size}
        viewBox="0 0 120 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
        aria-hidden="true"
      >
        {/* Top strap lug */}
        <path d="M40 8H80L84 21C69 17 51 17 36 21L40 8Z" fill="#0B0F14" />
        {/* Bottom strap lug */}
        <path d="M36 99C51 103 69 103 84 99L80 112H40L36 99Z" fill="#0B0F14" />
        {/* Circular Watch Dial */}
        <circle
          cx="60"
          cy="60"
          r="38"
          fill="#0B0F14"
          stroke={dark ? "#5CE1E6" : "#FFFFFF"}
          strokeWidth="3"
        />
        <text
          x="60"
          y="40"
          textAnchor="middle"
          fill="#5CE1E6"
          fontSize="9"
          fontWeight="600"
          letterSpacing="1.5"
          fontFamily="sans-serif"
        >
          11:11
        </text>
        <text
          x="60"
          y="58"
          textAnchor="middle"
          fill="#5CE1E6"
          fontSize="12.5"
          fontWeight="800"
          letterSpacing="1.2"
          fontFamily="sans-serif"
        >
          SUPER
        </text>
        <text
          x="60"
          y="72"
          textAnchor="middle"
          fill="#5CE1E6"
          fontSize="12.5"
          fontWeight="800"
          letterSpacing="1.2"
          fontFamily="sans-serif"
        >
          TIMES
        </text>
      </svg>

      {showWordmark && (
        <span className="flex flex-col leading-none">
          <span
            className={`font-brand text-lg sm:text-xl font-extrabold tracking-wider uppercase ${
              dark ? "text-white" : "text-neutral-950"
            }`}
          >
            {shopName}
          </span>
          <span className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#00A8C6] mt-0.5">
            Watch Boutique
          </span>
        </span>
      )}
    </span>
  );
}
