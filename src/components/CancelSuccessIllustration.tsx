import React from "react";

export default function CancelSuccessIllustration() {
  return (
    <div className="relative w-64 h-64 flex items-center justify-center">
      <svg
        viewBox="0 0 320 320"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full"
      >
        {/* Soft background platform / ellipse */}
        <ellipse cx="160" cy="205" rx="110" ry="46" fill="#38D39F" />
        <ellipse cx="160" cy="195" rx="100" ry="40" fill="#20C997" />
        <ellipse cx="160" cy="180" rx="90" ry="32" fill="#5EE2B8" opacity="0.4" />

        {/* Ambient circular backdrop glow */}
        <circle cx="160" cy="140" r="85" fill="#EBF8F5" />

        {/* Decorative Plants in background */}
        <path
          d="M75 145 C65 130, 80 120, 92 135 C100 125, 115 130, 105 145 C115 155, 95 170, 85 160 Z"
          fill="#38D39F"
          opacity="0.85"
        />
        <path
          d="M235 155 C245 140, 260 145, 255 160 C268 165, 265 180, 250 180 C240 185, 230 170, 235 155 Z"
          fill="#38D39F"
          opacity="0.85"
        />

        {/* Floating papers behind clock */}
        <g transform="translate(100, 75) rotate(-12)">
          <rect x="0" y="0" width="30" height="40" rx="3" fill="#FFFFFF" opacity="0.9" stroke="#E2E8F0" strokeWidth="1" />
          <line x1="5" y1="8" x2="25" y2="8" stroke="#CBD5E1" strokeWidth="2" strokeLinecap="round" />
          <line x1="5" y1="15" x2="25" y2="15" stroke="#CBD5E1" strokeWidth="2" strokeLinecap="round" />
          <line x1="5" y1="22" x2="18" y2="22" stroke="#CBD5E1" strokeWidth="2" strokeLinecap="round" />
        </g>
        <g transform="translate(185, 70) rotate(15)">
          <rect x="0" y="0" width="30" height="40" rx="3" fill="#FFFFFF" opacity="0.9" stroke="#E2E8F0" strokeWidth="1" />
          <line x1="5" y1="8" x2="25" y2="8" stroke="#CBD5E1" strokeWidth="2" strokeLinecap="round" />
          <line x1="5" y1="15" x2="25" y2="15" stroke="#CBD5E1" strokeWidth="2" strokeLinecap="round" />
          <line x1="5" y1="22" x2="20" y2="22" stroke="#CBD5E1" strokeWidth="2" strokeLinecap="round" />
        </g>

        {/* Giant Stopwatch / Clock in Center */}
        {/* Top button of stopwatch */}
        <rect x="150" y="70" width="20" height="12" rx="3" fill="#1E4E79" />
        <rect x="155" y="64" width="10" height="8" rx="2" fill="#2B6CB0" />

        {/* Stopwatch outer blue rim */}
        <circle cx="160" cy="140" r="64" fill="#FFFFFF" stroke="#2B6CB0" strokeWidth="10" />

        {/* Clock ticks / notches */}
        {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
          <line
            key={deg}
            x1="160"
            y1="85"
            x2="160"
            y2={deg % 90 === 0 ? "90" : "88"}
            stroke={deg % 90 === 0 ? "#2B6CB0" : "#94A3B8"}
            strokeWidth={deg % 90 === 0 ? "2.5" : "1.5"}
            transform={`rotate(${deg} 160 140)`}
          />
        ))}

        {/* Stopwatch Hands */}
        {/* Minute hand pointing up-right towards person's hand */}
        <line x1="160" y1="140" x2="190" y2="105" stroke="#4299E1" strokeWidth="4" strokeLinecap="round" />
        {/* Hour hand pointing up */}
        <line x1="160" y1="140" x2="160" y2="110" stroke="#4299E1" strokeWidth="4.5" strokeLinecap="round" />
        {/* Center pivot dot */}
        <circle cx="160" cy="140" r="5" fill="#2B6CB0" />
        <circle cx="160" cy="140" r="2.5" fill="#FFFFFF" />

        {/* Desktop Calendar on bottom left */}
        <g transform="translate(65, 130)">
          {/* Calendar base stand / back */}
          <path d="M12 25 L8 78 L80 78 L76 25 Z" fill="#E2E8F0" />
          {/* Main calendar page */}
          <rect x="12" y="25" width="64" height="52" rx="4" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
          {/* Orange-yellow header */}
          <rect x="12" y="25" width="64" height="15" rx="3" fill="#F6AD55" />
          {/* Binder spirals on top of calendar */}
          {[20, 32, 44, 56, 68].map((x) => (
            <ellipse key={x} cx={x} cy="25" rx="2.5" ry="5" fill="#FFFFFF" stroke="#4A5568" strokeWidth="1.5" />
          ))}

          {/* Grid lines on calendar */}
          <line x1="18" y1="48" x2="70" y2="48" stroke="#EDF2F7" strokeWidth="1" />
          <line x1="18" y1="56" x2="70" y2="56" stroke="#EDF2F7" strokeWidth="1" />
          <line x1="18" y1="64" x2="70" y2="64" stroke="#EDF2F7" strokeWidth="1" />
          <line x1="31" y1="40" x2="31" y2="72" stroke="#EDF2F7" strokeWidth="1" />
          <line x1="44" y1="40" x2="44" y2="72" stroke="#EDF2F7" strokeWidth="1" />
          <line x1="57" y1="40" x2="57" y2="72" stroke="#EDF2F7" strokeWidth="1" />

          {/* Calendar markings: crosses & circles */}
          {/* Black cross */}
          <text x="36" y="52" fontSize="7" fill="#4A5568" fontWeight="bold">✕</text>
          {/* Blue cross */}
          <text x="23" y="60" fontSize="7" fill="#4299E1" fontWeight="bold">✕</text>
          {/* Orange circled date */}
          <circle cx="50" cy="58" r="4.5" fill="none" stroke="#F6AD55" strokeWidth="1.5" />
          {/* Black cross */}
          <text x="49" y="70" fontSize="6" fill="#4A5568">✕</text>
        </g>

        {/* Character / Person standing on the right */}
        {/* Legs & Navy Pants */}
        <path d="M205 165 L200 220 L206 222 L212 170 Z" fill="#1A365D" />
        <path d="M211 165 L228 210 L234 207 L218 165 Z" fill="#2A4365" />
        {/* Left shoe */}
        <path d="M195 220 C195 217, 208 220, 208 223 L195 223 Z" fill="#2C5282" />
        {/* Right shoe */}
        <path d="M230 207 C234 204, 240 212, 233 214 L228 210 Z" fill="#2C5282" />

        {/* Torso & Yellow Sweater */}
        <path d="M205 130 L226 132 L223 168 L204 167 Z" fill="#ECC94B" />

        {/* White shirt collar */}
        <polygon points="212,130 216,136 220,130" fill="#FFFFFF" />

        {/* Head & Hair & Beard */}
        <circle cx="215" cy="120" r="7" fill="#FBD38D" />
        {/* Dark hair */}
        <path d="M210 118 C208 112, 218 108, 222 113 C223 116, 222 119, 219 119 Z" fill="#1A202C" />
        {/* Beard / jawline */}
        <path d="M211 121 C211 125, 217 127, 220 123 Z" fill="#1A202C" />

        {/* Left Arm extended reaching up to the clock hand */}
        <path
          d="M205 134 C198 128, 192 118, 187 110 L191 107 C196 114, 202 124, 208 130 Z"
          fill="#ECC94B"
        />
        {/* Hand touching clock */}
        <circle cx="187" cy="108" r="3" fill="#FBD38D" />

        {/* Right Arm resting down */}
        <path
          d="M225 134 C228 142, 227 152, 225 160 L221 159 C223 152, 224 144, 222 136 Z"
          fill="#ECC94B"
        />
        <circle cx="224" cy="162" r="2.5" fill="#FBD38D" />
      </svg>
    </div>
  );
}

