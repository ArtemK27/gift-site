import React from 'react';

interface ApartmentFloorplanSvgProps {
  /** Compact mode simplifies micro-annotations inside chat bubble previews */
  compact?: boolean;
  /** Optional active focus highlight in fullscreen mode */
  focusTarget?: 'all' | 'user' | 'wardrobe';
  className?: string;
}

/**
 * Exact Apple Find My / Apple Maps Dark architectural floorplan of Igor's apartment
 * traced from the real robot-vacuum layout:
 * - Left living room (sofa / pulsing Apple blue "Вы здесь" beacon)
 * - Upper-left room, top-center alcove, upper-right hallway & terracotta room
 * - Long central vertical corridor opening into the opposite warm-sand room
 * - Opposite room with bed (bottom-left) & wardrobe "Шкаф" (bottom-right corner)
 * - Lower entrance hallway with 3 lower branches
 */
export const ApartmentFloorplanSvg: React.FC<ApartmentFloorplanSvgProps> = ({
  compact = false,
  focusTarget = 'all',
  className = 'w-full h-full',
}) => {
  return (
    <svg
      viewBox="0 0 400 320"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label="План квартиры с маршрутом от дивана через коридор к шкафу"
    >
      <defs>
        {/* Subtle directional heading beam for Apple Find My blue dot */}
        <radialGradient id="apt-user-cone" cx="0%" cy="50%" r="100%">
          <stop offset="0%" stopColor="#0a84ff" stopOpacity="0.42" />
          <stop offset="100%" stopColor="#0a84ff" stopOpacity="0" />
        </radialGradient>

        {/* Soft warm pin halo */}
        <radialGradient id="apt-target-halo" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ff9f0a" stopOpacity="0.34" />
          <stop offset="65%" stopColor="#ff9f0a" stopOpacity="0.1" />
          <stop offset="100%" stopColor="#ff9f0a" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Matte Apple Maps Dark Canvas */}
      <rect width="400" height="320" fill="#141517" />

      {/* ==================== EXACT ARCHITECTURAL ROOM ZONES ==================== */}
      {/* 1. Upper-left cool slate-blue room */}
      <path
        d="M 88 18 H 154 V 36 H 176 V 98 H 104 V 82 H 66 V 52 H 84 V 34 H 88 Z"
        fill="#1e2736"
      />

      {/* 2. Top-center utility alcove */}
      <rect x="182" y="36" width="32" height="38" fill="#1c272d" />

      {/* 3. Upper-right horizontal branch */}
      <path
        d="M 214 76 H 226 V 64 H 256 V 76 H 282 V 104 H 214 Z"
        fill="#1e2736"
      />

      {/* 4. Upper-right vertical terracotta room */}
      <rect x="282" y="20" width="42" height="84" fill="#2e221e" />

      {/* 5. Left main living room (sofa room) */}
      <path
        d="M 32 98 H 104 V 116 H 176 V 178 H 28 V 162 H 24 V 146 H 32 Z"
        fill="#222a33"
      />

      {/* 6. Long central vertical corridor + lower entrance hallway ("Прихожая") */}
      <path
        d="M 176 74 H 214 V 198 H 322 V 228 H 176 Z"
        fill="#1c1e22"
      />

      {/* 7. Opposite warm-sand yellow room (bed + wardrobe in bottom-right) */}
      <rect x="214" y="104" width="110" height="74" fill="#2f291e" />

      {/* 8a. Lower-center-left branch (bathroom/closet below entrance) */}
      <rect x="224" y="228" width="44" height="46" fill="#1d242a" />

      {/* 8b. Lower-center-right narrow warm alcove (flush with entrance wall y=228) */}
      <rect x="272" y="228" width="32" height="46" fill="#29241b" />

      {/* 8c. Far bottom-right L-shaped wing */}
      <path
        d="M 322 204 H 374 V 288 H 350 V 302 H 322 Z"
        fill="#1d242a"
      />

      {/* ==================== MINIMAL ARCHITECTURAL FURNITURE ==================== */}
      {/* Sofa in lower-left living room (matches red circle on ref) */}
      <g opacity={focusTarget === 'wardrobe' ? 0.45 : 0.95}>
        <rect
          x="60"
          y="148"
          width="68"
          height="26"
          rx="6"
          fill="#2c3542"
          stroke="#4b596b"
          strokeWidth="1"
        />
        <rect x="64" y="165" width="60" height="7" rx="3" fill="#354152" />
        <line x1="94" y1="149" x2="94" y2="165" stroke="#4b596b" strokeOpacity="0.5" strokeWidth="1" />
      </g>

      {/* Bed + nightstand in bottom-left of opposite yellow room */}
      <g opacity={focusTarget === 'user' ? 0.5 : 0.85}>
        <rect
          x="222"
          y="150"
          width="38"
          height="24"
          rx="4"
          fill="#3b3324"
          stroke="#594d36"
          strokeWidth="1"
        />
        <rect x="225" y="153" width="9" height="18" rx="2" fill="#4a402d" />
        {/* Nightstand */}
        <rect
          x="264"
          y="162"
          width="11"
          height="11"
          rx="2.5"
          fill="#3b3324"
          stroke="#594d36"
          strokeWidth="0.9"
        />
      </g>

      {/* Wardrobe ("Шкаф") in bottom-right corner of opposite yellow room (matches green circle) */}
      <g opacity={focusTarget === 'user' ? 0.55 : 1}>
        <rect
          x="284"
          y="144"
          width="34"
          height="30"
          rx="5"
          fill="#4a3c24"
          stroke="#d99b38"
          strokeOpacity="0.72"
          strokeWidth="1.2"
        />
        <line x1="301" y1="145" x2="301" y2="173" stroke="#d99b38" strokeOpacity="0.4" strokeWidth="1" />
      </g>

      {/* ==================== CLEAN ARCHITECTURAL WALLS (SINGLE SEAMLESS GRID) ==================== */}
      <g stroke="#424751" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        {/* Upper-left room perimeter (doorway open right y=60..82) */}
        <path d="M 176 58 V 36 H 154 V 18 H 88 V 34 H 84 V 52 H 66 V 82 H 104 V 98 H 176 V 84" />

        {/* Top-center utility alcove */}
        <path d="M 182 74 V 36 H 214 V 76" />

        {/* Upper-right hallway + terracotta room (doorway open at x=282 y=80..98) */}
        <path d="M 214 76 H 226 V 64 H 256 V 76 H 282 V 20 H 324 V 104" />
        <line x1="214" y1="104" x2="324" y2="104" />
        <line x1="282" y1="76" x2="282" y2="79" />
        <line x1="282" y1="99" x2="282" y2="104" />

        {/* Left living room perimeter (doorway open right y=132..160) */}
        <path d="M 176 130 V 116 H 104 V 98 H 32 V 146 H 24 V 162 H 28 V 178 H 176 V 162" />

        {/* Central corridor left wall down to entrance */}
        <path d="M 176 178 V 228 H 224" />

        {/* Opposite yellow room perimeter (single shared corridor wall at x=214, doorway open y=118..146) */}
        <path d="M 214 116 V 104 H 324 V 178 H 214 V 148" />

        {/* Central corridor right wall below yellow room -> entrance */}
        <path d="M 214 178 V 198 H 322" />

        {/* Lower branches (flush at y=228 & x=322) */}
        <path d="M 224 228 V 274 H 268 V 228 H 272" />
        <path d="M 272 228 V 274 H 304 V 228 H 322" />
        <path d="M 322 204 H 374 V 288 H 350 V 302 H 322 V 228" />
      </g>

      {/* Subtle room micro-labels (quiet Apple Maps hierarchy, full view only) */}
      {!compact && (
        <g
          fontFamily="-apple-system, BlinkMacSystemFont, sans-serif"
          fontSize="9"
          fontWeight="500"
          fill="#ffffff"
          fillOpacity="0.36"
        >
          <text x="94" y="128" textAnchor="middle">
            Гостиная
          </text>
          <text
            x="195"
            y="180"
            textAnchor="middle"
            fontSize="8.5"
            fillOpacity="0.3"
            transform="rotate(-90 195 180)"
          >
            Коридор
          </text>
          <text x="256" y="216" textAnchor="middle" fontSize="8.5" fillOpacity="0.34">
            Прихожая
          </text>
          <text x="268" y="119" textAnchor="middle" fill="#f5d996" fillOpacity="0.54">
            Комната напротив
          </text>
          <text x="303" y="64" textAnchor="middle" fontSize="8" fillOpacity="0.28">
            Комната
          </text>
        </g>
      )}

      {/* ==================== APPLE MAPS WALKING ROUTE ==================== */}
      {/* Dark casing for crisp contrast */}
      <path
        d="M 94 156 C 122 156, 146 146, 184 146 Q 195 146 195 138 Q 195 132 210 132 H 268 Q 301 132 301 159"
        stroke="#0b0c0e"
        strokeOpacity="0.7"
        strokeWidth="6.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      {/* Crisp Apple Blue animated dotted walking path */}
      <path
        d="M 94 156 C 122 156, 146 146, 184 146 Q 195 146 195 138 Q 195 132 210 132 H 268 Q 301 132 301 159"
        stroke="#0a84ff"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray="1 7.5"
        fill="none"
        className="animate-route-dash"
      />

      {/* ==================== APPLE FIND MY BLUE DOT: «ВЫ ЗДЕСЬ» ==================== */}
      <g transform="translate(94, 156)">
        {/* Subtle heading beam toward doorway */}
        <path d="M 0 0 L 24 -13 A 27 27 0 0 1 24 13 Z" fill="url(#apt-user-cone)" />
        {/* Soft pulse ring */}
        <circle r="17" fill="#0a84ff" fillOpacity="0.22" className="animate-beacon-pulse" />
        {/* Authentic iOS blue location dot */}
        <circle r="7" fill="#0a84ff" stroke="#ffffff" strokeWidth="2.5" />
      </g>

      {/* Clean label below user dot (clear of wall) */}
      <g transform="translate(59, 186)">
        <rect x="0" y="0" width="70" height="20" rx="10" fill="#1c1c1e" fillOpacity="0.94" />
        <text
          x="35"
          y="13.5"
          textAnchor="middle"
          fill="#ffffff"
          fontFamily="-apple-system, BlinkMacSystemFont, sans-serif"
          fontSize="10"
          fontWeight="600"
        >
          Вы здесь
        </text>
      </g>

      {/* ==================== APPLE MAPS TARGET PIN: «ШКАФ» ==================== */}
      <g transform="translate(301, 159)">
        <circle r="22" fill="url(#apt-target-halo)" />
        <circle
          r="14"
          fill="none"
          stroke="#ff9f0a"
          strokeOpacity="0.55"
          strokeWidth="1.4"
          className="animate-beacon-pulse"
        />
        <circle r="7.5" fill="#ff9f0a" stroke="#ffffff" strokeWidth="2.2" />
        <circle r="2.2" fill="#1c1c1e" />
      </g>

      {/* Clean callout pill to the right of wardrobe (clear of walls & rooms) */}
      <g transform="translate(332, 149)">
        <rect x="0" y="0" width="58" height="20" rx="10" fill="#1c1c1e" fillOpacity="0.95" />
        <circle cx="11" cy="10" r="3" fill="#ff9f0a" />
        <text
          x="20"
          y="13.5"
          fill="#ffffff"
          fontFamily="-apple-system, BlinkMacSystemFont, sans-serif"
          fontSize="10"
          fontWeight="600"
        >
          Шкаф
        </text>
      </g>
    </svg>
  );
};
