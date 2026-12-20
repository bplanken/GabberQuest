import React from 'react';
import type { ItemId } from '../game/types';

interface ItemIconProps {
  itemId: ItemId;
  className?: string;
}

export const ItemIcon: React.FC<ItemIconProps> = ({
  itemId,
  className = 'w-10 h-10',
}) => {
  switch (itemId) {
    case 'speen':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          {/* Outer ring handle */}
          <circle
            cx="19"
            cy="29"
            r="9.5"
            fill="none"
            stroke="#0f1115"
            strokeWidth="5.5"
          />
          <circle
            cx="19"
            cy="29"
            r="9.5"
            fill="none"
            stroke="#facc15"
            strokeWidth="3.2"
          />
          {/* Butterfly shield */}
          <ellipse
            cx="26"
            cy="22"
            rx="11"
            ry="8"
            transform="rotate(-40 26 22)"
            fill="#eab308"
            stroke="#111317"
            strokeWidth="2.2"
          />
          <ellipse
            cx="25"
            cy="21"
            rx="7"
            ry="4.5"
            transform="rotate(-40 25 21)"
            fill="#fde047"
          />
          {/* Rubber nipple */}
          <path
            d="M29 17 C34 11, 41 10, 41 15 C41 19, 36 22, 31 20 Z"
            fill="#d97706"
            stroke="#111317"
            strokeWidth="2"
          />
          <path
            d="M32 15 C35 12.5, 38.5 12.5, 38.5 14.5"
            fill="none"
            stroke="#fef08a"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          {/* Center stud */}
          <circle
            cx="24"
            cy="24"
            r="3.2"
            fill="#f59e0b"
            stroke="#111317"
            strokeWidth="1.6"
          />
        </svg>
      );

    case 'muntje':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <circle
            cx="24"
            cy="24"
            r="17"
            fill="#9ca3af"
            stroke="#111317"
            strokeWidth="2.4"
          />
          <circle
            cx="24"
            cy="24"
            r="13.5"
            fill="#cbd5e1"
            stroke="#64748b"
            strokeWidth="1.5"
          />
          <circle
            cx="24"
            cy="24"
            r="11"
            fill="none"
            stroke="#f8fafc"
            strokeWidth="0.9"
            strokeDasharray="2 2"
          />
          <text
            x="24"
            y="26.5"
            textAnchor="middle"
            fontSize="7.2"
            fontWeight="800"
            fill="#1f2937"
            fontFamily="Barlow Condensed, sans-serif"
            letterSpacing="0.4"
          >
            MUNTJE
          </text>
        </svg>
      );

    case 'nepmuntje':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <polygon
            points="24,6 37,11 42,24 37,37 24,42 11,37 6,24 11,11"
            fill="#d97706"
            stroke="#111317"
            strokeWidth="2.4"
          />
          <circle
            cx="24"
            cy="24"
            r="11.5"
            fill="#f59e0b"
            stroke="#78350f"
            strokeWidth="1.4"
          />
          <text
            x="24"
            y="27"
            textAnchor="middle"
            fontSize="8.5"
            fontWeight="800"
            fill="#451a03"
            fontFamily="Barlow Condensed, sans-serif"
          >
            NEP
          </text>
        </svg>
      );

    case 'cassette':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <g transform="rotate(-18 24 24)">
            <rect
              x="6"
              y="12"
              width="36"
              height="24"
              rx="2.5"
              fill="#27272a"
              stroke="#09090b"
              strokeWidth="2.2"
            />
            <rect x="9" y="15" width="30" height="12" rx="1" fill="#e5e7eb" />
            <rect x="9" y="15" width="30" height="3.5" fill="#ea580c" />
            <rect x="13" y="20" width="22" height="6" rx="1" fill="#18181b" />
            <circle cx="17.5" cy="23" r="2.2" fill="#f8fafc" />
            <circle cx="30.5" cy="23" r="2.2" fill="#f8fafc" />
            <polygon points="13,36 16,31 32,31 35,36" fill="#3f3f46" />
          </g>
        </svg>
      );

    case 'aansteker':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <g transform="rotate(34 24 24)">
            <rect
              x="17"
              y="14"
              width="14"
              height="26"
              rx="2.5"
              fill="#6b7280"
              stroke="#09090b"
              strokeWidth="2.2"
            />
            <rect
              x="18.5"
              y="15.5"
              width="4"
              height="22"
              rx="1"
              fill="#9ca3af"
              opacity="0.55"
            />
            {/* Metal guard */}
            <rect
              x="17"
              y="7"
              width="14"
              height="8"
              rx="1"
              fill="#cbd5e1"
              stroke="#09090b"
              strokeWidth="2"
            />
            {/* Red striker button */}
            <rect
              x="25"
              y="9"
              width="5"
              height="5"
              rx="0.8"
              fill="#dc2626"
              stroke="#09090b"
              strokeWidth="1.2"
            />
            <circle cx="21" cy="10" r="1.8" fill="#475569" />
          </g>
        </svg>
      );

    case 'energiedrank':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <rect
            x="15"
            y="8"
            width="18"
            height="32"
            rx="3"
            fill="#1d4ed8"
            stroke="#09090b"
            strokeWidth="2.2"
          />
          {/* Silver diagonal quadrant */}
          <path d="M24 9 L32 9 L32 24 L24 24 Z" fill="#e2e8f0" />
          <path d="M16 24 L24 24 L24 39 L16 39 Z" fill="#cbd5e1" />
          {/* Red power stripe */}
          <rect x="16" y="19" width="16" height="9" fill="#dc2626" />
          <polygon points="24,18 28,23.5 24,23.5 25,29 20,23.5 24,23.5" fill="#facc15" />
          {/* Top rim */}
          <ellipse
            cx="24"
            cy="9"
            rx="8.5"
            ry="2.2"
            fill="#cbd5e1"
            stroke="#09090b"
            strokeWidth="1.6"
          />
        </svg>
      );

    case 'sleutel':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          {/* Black spiral wrist coil */}
          <path
            d="M28 11 C36 8, 42 14, 40 21 C38 28, 30 30, 26 26"
            fill="none"
            stroke="#09090b"
            strokeWidth="4.5"
            strokeDasharray="3 2"
          />
          <path
            d="M28 11 C36 8, 42 14, 40 21 C38 28, 30 30, 26 26"
            fill="none"
            stroke="#52525b"
            strokeWidth="2"
            strokeDasharray="3 2"
          />
          {/* Key bow & blade */}
          <g transform="rotate(-40 20 28)">
            <circle
              cx="23"
              cy="22"
              r="6.5"
              fill="#cbd5e1"
              stroke="#09090b"
              strokeWidth="2.2"
            />
            <circle cx="23" cy="22" r="2.2" fill="#18181b" />
            <path
              d="M17 24 L7 34 L10 37 L12 35 L14 37 L16 35 L18 37 L21 34 L19 32 L21 28 Z"
              fill="#e2e8f0"
              stroke="#09090b"
              strokeWidth="2"
              strokeLinejoin="round"
            />
          </g>
          {/* Folded 50-gulden accent tag */}
          <rect
            x="28"
            y="29"
            width="13"
            height="8"
            rx="1"
            fill="#f59e0b"
            stroke="#09090b"
            strokeWidth="1.6"
          />
          <text
            x="34.5"
            y="35"
            textAnchor="middle"
            fontSize="6"
            fontWeight="800"
            fill="#18181b"
          >
            ƒ50
          </text>
        </svg>
      );

    case 'flyer':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <g transform="rotate(-12 24 24)">
            <rect
              x="11"
              y="7"
              width="26"
              height="34"
              rx="1.5"
              fill="#f8fafc"
              stroke="#09090b"
              strokeWidth="2.2"
            />
            <rect x="13.5" y="9.5" width="21" height="9" fill="#18181b" />
            <text
              x="24"
              y="16"
              textAnchor="middle"
              fontSize="5.8"
              fontWeight="800"
              fill="#f97316"
            >
              RAVE ’97
            </text>
            <rect x="14" y="21" width="20" height="4" fill="#ec4899" />
            <rect x="14" y="27" width="14" height="2.4" fill="#334155" />
            <rect x="14" y="31.5" width="18" height="2.4" fill="#334155" />
            <rect x="14" y="36" width="12" height="2.4" fill="#06b6d4" />
          </g>
        </svg>
      );

    case 'poeder':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          {/* Ziplock pouch */}
          <rect
            x="11"
            y="9"
            width="26"
            height="31"
            rx="2"
            fill="#334155"
            fillOpacity="0.65"
            stroke="#09090b"
            strokeWidth="2.2"
          />
          <line x1="12" y1="15" x2="36" y2="15" stroke="#ef4444" strokeWidth="2.2" />
          {/* White powder pile */}
          <path
            d="M13 38 L15 27 Q24 21 33 27 L35 38 Z"
            fill="#f8fafc"
            stroke="#cbd5e1"
            strokeWidth="1.2"
          />
          <path
            d="M17 34 Q24 29 31 34"
            fill="none"
            stroke="#94a3b8"
            strokeWidth="1"
          />
        </svg>
      );
  }
};
