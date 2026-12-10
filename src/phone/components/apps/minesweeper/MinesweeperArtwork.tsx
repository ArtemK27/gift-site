import React from 'react';

export const CellScuffOverlay: React.FC<{ index: number; isRevealed: boolean }> = ({
  index,
  isRevealed,
}) => {
  const variant = index % 6;
  const flipX = index % 2 === 1;
  const flipY = Math.floor(index / 6) % 2 === 1;

  return (
    <svg
      viewBox="0 0 60 60"
      fill="none"
      className="pointer-events-none absolute inset-0 w-full h-full"
      style={{ transform: `scale(${flipX ? -1 : 1}, ${flipY ? -1 : 1})` }}
      aria-hidden="true"
    >
      <path
        d="M1 14 L1 1 L15 1"
        stroke={isRevealed ? '#ffffff' : '#cbd5e1'}
        strokeOpacity={isRevealed ? '0.18' : '0.12'}
        strokeWidth="1.2"
      />
      <path
        d="M59 44 L59 59 L43 59"
        stroke="#000000"
        strokeOpacity={isRevealed ? '0.28' : '0.42'}
        strokeWidth="1.4"
      />

      {variant === 0 && (
        <>
          <path
            d="M10 18L24 9M14 21L22 15"
            stroke="#cbd5e1"
            strokeOpacity={isRevealed ? '0.22' : '0.14'}
            strokeWidth="0.75"
            strokeLinecap="round"
          />
          <circle cx="46" cy="42" r="1.1" fill="#000000" fillOpacity="0.25" />
          <circle cx="16" cy="48" r="0.8" fill="#cbd5e1" fillOpacity="0.14" />
        </>
      )}
      {variant === 1 && (
        <>
          <path
            d="M36 12L51 24M41 11L49 18"
            stroke="#cbd5e1"
            strokeOpacity={isRevealed ? '0.2' : '0.13'}
            strokeWidth="0.75"
            strokeLinecap="round"
          />
          <path
            d="M9 43L21 51"
            stroke="#000000"
            strokeOpacity="0.28"
            strokeWidth="0.85"
            strokeLinecap="round"
          />
          <circle cx="14" cy="15" r="0.9" fill="#cbd5e1" fillOpacity="0.15" />
        </>
      )}
      {variant === 2 && (
        <>
          <path
            d="M12 46L31 32M18 48L29 39"
            stroke="#cbd5e1"
            strokeOpacity={isRevealed ? '0.22' : '0.13'}
            strokeWidth="0.7"
            strokeLinecap="round"
          />
          <circle cx="44" cy="14" r="1.2" fill="#000000" fillOpacity="0.24" />
          <circle cx="48" cy="18" r="0.7" fill="#cbd5e1" fillOpacity="0.14" />
        </>
      )}
      {variant === 3 && (
        <>
          <path
            d="M8 26L22 14"
            stroke="#000000"
            strokeOpacity="0.3"
            strokeWidth="0.9"
            strokeLinecap="round"
          />
          <path
            d="M38 47L52 36M43 49L53 41"
            stroke="#cbd5e1"
            strokeOpacity={isRevealed ? '0.22' : '0.14'}
            strokeWidth="0.75"
            strokeLinecap="round"
          />
        </>
      )}
      {variant === 4 && (
        <>
          <path
            d="M28 9L44 17M33 8L42 13"
            stroke="#cbd5e1"
            strokeOpacity={isRevealed ? '0.2' : '0.12'}
            strokeWidth="0.7"
            strokeLinecap="round"
          />
          <path
            d="M11 35L25 48"
            stroke="#000000"
            strokeOpacity="0.26"
            strokeWidth="0.8"
            strokeLinecap="round"
          />
          <circle cx="47" cy="46" r="1" fill="#cbd5e1" fillOpacity="0.14" />
        </>
      )}
      {variant === 5 && (
        <>
          <path
            d="M15 12L32 23"
            stroke="#000000"
            strokeOpacity="0.26"
            strokeWidth="0.8"
            strokeLinecap="round"
          />
          <path
            d="M34 49L50 38M39 51L51 43"
            stroke="#cbd5e1"
            strokeOpacity={isRevealed ? '0.22' : '0.14'}
            strokeWidth="0.75"
            strokeLinecap="round"
          />
          <circle cx="12" cy="47" r="1.1" fill="#000000" fillOpacity="0.24" />
        </>
      )}
    </svg>
  );
};

export const CrimsonCrossMarker: React.FC<{ className?: string }> = ({
  className = 'w-6 h-7',
}) => (
  <svg
    viewBox="0 0 24 30"
    fill="none"
    className={`${className} drop-shadow-[0_0_6px_rgba(220,38,38,0.55)]`}
    aria-hidden="true"
  >
    <path
      d="M12 2L14 5L13.2 23L14.5 25L12 28.5L9.5 25L10.8 23L10 5L12 2Z"
      fill="#cf3434"
    />
    <path d="M4 9.5L7 8.2H17L20 9.5L17 10.8H7L4 9.5Z" fill="#e04343" />
    <line x1="12" y1="3.5" x2="12" y2="26" stroke="#fca5a5" strokeOpacity="0.45" strokeWidth="0.9" />
  </svg>
);

export const BoardSnowOverlay: React.FC = () => (
  <svg
    viewBox="0 0 360 360"
    preserveAspectRatio="none"
    fill="none"
    className="pointer-events-none absolute inset-0 w-full h-full z-20"
    aria-hidden="true"
  >
    <defs>
      <clipPath id="board-rounded-clip">
        <rect x="0" y="0" width="360" height="360" rx="16" ry="16" />
      </clipPath>
      <linearGradient id="snow-cap-top" x1="0" y1="0" x2="0" y2="16" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#f8fafc" stopOpacity="0.95" />
        <stop offset="65%" stopColor="#dbeafe" stopOpacity="0.82" />
        <stop offset="100%" stopColor="#94a3b8" stopOpacity="0.35" />
      </linearGradient>
      <linearGradient id="snow-cap-bottom" x1="0" y1="346" x2="0" y2="360" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#94a3b8" stopOpacity="0.28" />
        <stop offset="50%" stopColor="#e2e8f0" stopOpacity="0.72" />
        <stop offset="100%" stopColor="#f8fafc" stopOpacity="0.9" />
      </linearGradient>
      <linearGradient id="frost-rim-stroke" x1="0" y1="0" x2="360" y2="360" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#e0f2fe" stopOpacity="0.42" />
        <stop offset="35%" stopColor="#94a3b8" stopOpacity="0.08" />
        <stop offset="70%" stopColor="#94a3b8" stopOpacity="0.06" />
        <stop offset="100%" stopColor="#e0f2fe" stopOpacity="0.32" />
      </linearGradient>
    </defs>

    <g clipPath="url(#board-rounded-clip)">
      {/* Subtle frosted inner rim */}
      <rect
        x="1"
        y="1"
        width="358"
        height="358"
        rx="15"
        ry="15"
        stroke="url(#frost-rim-stroke)"
        strokeWidth="1.5"
      />

      {/* Top-left stylized snowdrift resting cleanly inside the top rim */}
      <path
        d="M0 0 H102 C92 5.5 78 6.5 64 5.5 C50 4.5 38 8.5 24 8.5 C13 8.5 6 11 0 14 Z"
        fill="url(#snow-cap-top)"
      />
      <path
        d="M0 0 H84 C74 3.2 61 3.8 49 3.2 C36 2.8 25 5.2 14 5.6 C7 5.8 3 7.5 0 9 Z"
        fill="#ffffff"
        fillOpacity="0.88"
      />

      {/* Top-right stylized snowdrift */}
      <path
        d="M272 0 H360 V11.5 C349 9.5 339 7 325 7.2 C308 7.5 290 4.5 272 0 Z"
        fill="url(#snow-cap-top)"
      />
      <path
        d="M286 0 H360 V6.5 C349 5.5 338 3.8 324 4 C310 4.2 298 2.2 286 0 Z"
        fill="#ffffff"
        fillOpacity="0.85"
      />

      {/* Gentle bottom-right snow cushion along the lower frame edge */}
      <path
        d="M278 360 C292 356 308 355.5 322 353.5 C338 351.5 350 347.5 360 341.5 V360 H278 Z"
        fill="url(#snow-cap-bottom)"
      />
      <path
        d="M296 360 C309 357.5 323 356.5 336 354.5 C347 353 354 350 360 346.5 V360 H296 Z"
        fill="#f8fafc"
        fillOpacity="0.82"
      />

      {/* Gentle bottom-left snow cushion */}
      <path
        d="M0 344 C9 349.5 20 353 34 355.5 C46 357.5 56 358.2 66 360 H0 V344 Z"
        fill="url(#snow-cap-bottom)"
      />
      <path
        d="M0 349.5 C8 353.5 18 356 30 357.5 C40 358.5 48 359 56 360 H0 V349.5 Z"
        fill="#f8fafc"
        fillOpacity="0.82"
      />
    </g>
  </svg>
);
