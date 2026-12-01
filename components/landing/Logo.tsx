// Header lockup: the Tapik mark redrawn as a crisp vector (the person, the tap on the shoulder, one ripple) on a
// softly lit teal tile, + the outlined Onest wordmark from docs/brand/tapik-wordmark.svg with a plain i dot.
// Letters use currentColor so they follow `ink` in light and dark.
// Geometry: icon 34px (drawn on a 64 grid), gap 10px, ascender 22px, lowercase x-height centred on the icon.
const WORDMARK = 'M68 0L56.40 0Q44 0 36.40-3.50Q28.80-7 25.20-14.60Q21.60-22.20 21.60-34.40L21.60-34.40L21.60-87L5-87L5-105.40L21.60-105.40L21.60-135.80L42.20-135.80L42.20-105.40L68.80-105.40L68.80-87L42.20-87L42.20-37Q42.20-27.60 45.60-23Q49-18.40 59.80-18.40L59.80-18.40L68-18.40L68 0ZM115.60 1.20L115.60 1.20Q108.40 1.20 101.70-0.70Q95-2.60 89.80-6.50Q84.60-10.40 81.50-16.30Q78.40-22.20 78.40-30.20L78.40-30.20Q78.40-39.80 82.10-46.10Q85.80-52.40 92-55.90Q98.20-59.40 106.30-60.90Q114.40-62.40 123.20-62.40L123.20-62.40L149-62.40Q149-70.20 146.60-76.10Q144.20-82 139.10-85.30Q134-88.60 125.60-88.60L125.60-88.60Q120.60-88.60 116.10-87.50Q111.60-86.40 108.50-84Q105.40-81.60 104-77.60L104-77.60L82.40-77.60Q83.80-85.20 88-90.70Q92.20-96.20 98.30-99.80Q104.40-103.40 111.50-105.10Q118.60-106.80 126-106.80L126-106.80Q141.20-106.80 150.70-100.80Q160.20-94.80 164.60-83.60Q169-72.40 169-57L169-57L169 0L151.20 0L150.40-13.40Q145.80-7.20 139.50-4Q133.20-0.80 127 0.20Q120.80 1.20 115.60 1.20ZM118.80-16.20L118.80-16.20Q127.80-16.20 134.60-19.30Q141.40-22.40 145.20-28.30Q149-34.20 149-42.20L149-42.20L149-46.60L121.60-46.60Q118.20-46.60 114.30-46.20Q110.40-45.80 106.90-44.40Q103.40-43 101.20-40Q99-37 99-31.80L99-31.80Q99-26.40 101.80-23Q104.60-19.60 109.20-17.90Q113.80-16.20 118.80-16.20ZM210 38.40L189.40 38.40L189.40-105.40L209-105.40L210-90.40Q215.60-98.60 224.60-102.70Q233.60-106.80 244.20-106.80L244.20-106.80Q260-106.80 270.20-99.70Q280.40-92.60 285.40-80.30Q290.40-68 290.40-52.80L290.40-52.80Q290.40-37.20 285.30-25Q280.20-12.80 269.70-5.80Q259.20 1.20 243.20 1.20L243.20 1.20Q235.60 1.20 229.30-0.40Q223-2 218.30-5.10Q213.60-8.20 210-12.40L210-12.40L210 38.40ZM240.60-17.20L240.60-17.20Q251.40-17.20 257.80-22.10Q264.20-27 267-35Q269.80-43 269.80-52.40L269.80-52.40Q269.80-62.20 266.90-70.30Q264-78.40 257.50-83.30Q251-88.20 240.20-88.20L240.20-88.20Q230.40-88.20 223.60-83.30Q216.80-78.40 213.30-70.20Q209.80-62 209.80-52.40L209.80-52.40Q209.80-42.60 213.10-34.50Q216.40-26.40 223.30-21.80Q230.20-17.20 240.60-17.20ZM327.80 0L307.20 0L307.20-105.40L327.80-105.40L327.80 0ZM369.40 0L348.80 0L348.80-141.40L369.40-141.40L369.40-61.60L386.40-61.60L416.00-105.40L439.20-105.40L404.60-55.20L442.20 0L418.00 0L388.00-43.40L369.40-43.40L369.40 0Z';

export function Logo({ className = 'h-[34px] w-auto' }: { className?: string }) {
  return (
    <svg viewBox="0 0 115.83 34" role="img" aria-label="Tapik" className={className}>
      {/* Fixed gradient ids: every Logo on a page draws the same defs, so duplicates resolve identically. */}
      <defs>
        <linearGradient id="tapik-tile" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0e7f8a" />
          <stop offset="1" stopColor="#043f48" />
        </linearGradient>
        <linearGradient id="tapik-sheen" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.16" />
          <stop offset="0.55" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="tapik-tap" cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#ffd84d" />
          <stop offset="1" stopColor="#f2b705" />
        </radialGradient>
        <clipPath id="tapik-clip">
          <rect width="64" height="64" rx="15" />
        </clipPath>
      </defs>
      <g transform="scale(0.53125)">
        <rect width="64" height="64" rx="15" fill="url(#tapik-tile)" />
        <g clipPath="url(#tapik-clip)">
          <rect width="64" height="64" fill="url(#tapik-sheen)" />
          <circle cx="41" cy="18" r="14.5" fill="none" stroke="#f2b705" strokeOpacity="0.32" strokeWidth="1.25" />
        </g>
        <rect x="0.5" y="0.5" width="63" height="63" rx="14.5" fill="none" stroke="#ffffff" strokeOpacity="0.12" />
        <rect x="19.5" y="24" width="17" height="30" rx="8.5" fill="#f7f9f8" />
        <circle cx="41" cy="18" r="7.5" fill="url(#tapik-tap)" />
      </g>
      <g transform="translate(43.190 25.538) scale(0.16200)" className="text-ink">
        <path d={WORDMARK} fill="currentColor" />
        {/* Plain ink tittle centred on the i stem (x 307.2-327.8); the yellow tap lives only in the icon. */}
        <circle cx="317.5" cy="-130" r="12.4" fill="currentColor" />
      </g>
    </svg>
  );
}
