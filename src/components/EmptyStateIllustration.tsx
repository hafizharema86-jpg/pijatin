import React from "react";

export default function EmptyStateIllustration() {
  return (
    <div className="relative w-64 h-64 flex items-center justify-center">
      <svg
        viewBox="0 0 320 320"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full"
      >
        {/* Wall Frame / Picture on Right */}
        <rect
          x="220"
          y="70"
          width="55"
          height="80"
          rx="4"
          fill="#D1D5DB"
          stroke="#9CA3AF"
          strokeWidth="3"
        />
        <rect
          x="233"
          y="85"
          width="28"
          height="50"
          rx="2"
          fill="#2EB8A3"
        />

        {/* Small Wall Frame / Sign on Left */}
        <rect
          x="45"
          y="78"
          width="48"
          height="35"
          rx="3"
          fill="#6B7280"
        />
        <rect
          x="52"
          y="85"
          width="15"
          height="20"
          fill="#9CA3AF"
        />
        <rect
          x="70"
          y="85"
          width="15"
          height="20"
          fill="#9CA3AF"
        />

        {/* Potted Plant 1 (Left - Blue Pot with Teal Leaves) */}
        <g>
          {/* Pot */}
          <path
            d="M58 245 L62 275 L92 275 L96 245 Z"
            fill="#1E40AF"
          />
          <rect x="55" y="240" width="44" height="6" rx="2" fill="#1D4ED8" />
          {/* Leaves */}
          <path
            d="M77 240 C60 210, 40 180, 50 140 C65 170, 75 190, 77 240 Z"
            fill="#38BDF8"
          />
          <path
            d="M77 220 C95 190, 105 160, 95 130 C80 160, 77 190, 77 220 Z"
            fill="#0284C7"
          />
          <path
            d="M60 210 C45 190, 35 170, 48 155 C55 175, 62 195, 60 210 Z"
            fill="#38BDF8"
          />
          <path
            d="M90 200 C105 180, 115 160, 105 145 C95 165, 88 185, 90 200 Z"
            fill="#0284C7"
          />
          <path
            d="M65 175 C50 155, 45 135, 60 125 C68 145, 70 160, 65 175 Z"
            fill="#7DD3FC"
          />
          <path
            d="M85 170 C100 150, 105 130, 90 120 C82 140, 80 155, 85 170 Z"
            fill="#38BDF8"
          />
        </g>

        {/* Potted Plant 2 (Right - Terracotta Coral Pot with Cactus / Succulent) */}
        <g>
          {/* Pot */}
          <path
            d="M228 245 L232 275 L268 275 L272 245 Z"
            fill="#F87171"
          />
          <rect x="224" y="240" width="52" height="6" rx="2" fill="#EF4444" />
          {/* Cactus Stems */}
          <rect x="233" y="180" width="12" height="60" rx="6" fill="#374151" />
          <rect x="250" y="160" width="13" height="80" rx="6.5" fill="#4B5563" />
          <rect x="264" y="195" width="10" height="45" rx="5" fill="#374151" />
        </g>

        {/* Character Illustration */}
        <g>
          {/* Legs / Dark Trousers */}
          <rect x="135" y="170" width="22" height="105" rx="4" fill="#1F2937" />
          <rect x="163" y="170" width="22" height="105" rx="4" fill="#1F2937" />
          {/* Shoes */}
          <path
            d="M130 275 C130 270, 145 270, 157 275 Z"
            fill="#111827"
          />
          <path
            d="M163 275 C163 270, 178 270, 190 275 Z"
            fill="#111827"
          />

          {/* Belt */}
          <rect x="133" y="168" width="54" height="6" rx="1" fill="#111827" />
          <rect x="156" y="167" width="8" height="8" rx="1" fill="#E5E7EB" />

          {/* Torso / Green Blouse */}
          <path
            d="M130 135 C130 120, 190 120, 190 135 L187 170 L133 170 Z"
            fill="#439A86"
          />

          {/* Arms Pressed Together (Greeting / Apology Pose 🙏) */}
          {/* Left Arm */}
          <path
            d="M130 135 C120 155, 142 165, 155 145"
            stroke="#439A86"
            strokeWidth="12"
            strokeLinecap="round"
          />
          {/* Right Arm */}
          <path
            d="M190 135 C200 155, 178 165, 165 145"
            stroke="#439A86"
            strokeWidth="12"
            strokeLinecap="round"
          />
          {/* Hands Together */}
          <ellipse cx="160" cy="142" rx="6" ry="11" fill="#FBCFE8" />

          {/* Neck */}
          <rect x="155" y="115" width="10" height="10" fill="#FED7AA" />

          {/* Head & Face */}
          <ellipse cx="160" cy="105" rx="13" ry="15" fill="#FED7AA" />
          
          {/* Facial Features (Pleading/Sorry Eyes, Gentle Eyebrows, Small mouth) */}
          {/* Brows tilted down */}
          <path d="M152 98 Q155 96 158 99" stroke="#374151" strokeWidth="1.2" strokeLinecap="round" fill="none" />
          <path d="M162 99 Q165 96 168 98" stroke="#374151" strokeWidth="1.2" strokeLinecap="round" fill="none" />
          {/* Eyes */}
          <circle cx="155" cy="103" r="1.5" fill="#1F2937" />
          <circle cx="165" cy="103" r="1.5" fill="#1F2937" />
          {/* Soft sad smile */}
          <path d="M157 112 Q160 110 163 112" stroke="#374151" strokeWidth="1" strokeLinecap="round" fill="none" />
          {/* Blush */}
          <ellipse cx="152" cy="108" rx="2.5" ry="1.5" fill="#FCA5A5" opacity="0.6" />
          <ellipse cx="168" cy="108" rx="2.5" ry="1.5" fill="#FCA5A5" opacity="0.6" />

          {/* Hair (Short Black Hair with bangs) */}
          <path
            d="M147 105 C145 90, 175 90, 173 105 C175 115, 172 118, 170 118 C168 118, 168 110, 168 105 C164 100, 156 100, 152 105 C152 110, 152 118, 150 118 C148 118, 145 115, 147 105 Z"
            fill="#1F2937"
          />
          {/* Hair Bun / Back detail */}
          <circle cx="173" cy="112" r="5" fill="#1F2937" />
        </g>

        {/* Speech Bubble "MAAF" on Left of Character */}
        <g>
          {/* Cloud bubble */}
          <path
            d="M95 100 C85 100 80 90 90 85 C85 70 110 65 115 75 C125 70 135 80 130 90 C140 100 125 110 115 105 C110 115 100 110 95 100 Z"
            fill="white"
            stroke="#9CA3AF"
            strokeWidth="1.5"
          />
          {/* Tail pointing down-right toward person */}
          <path
            d="M120 105 L125 115 L128 104"
            fill="white"
            stroke="#9CA3AF"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <text
            x="110"
            y="93"
            fontSize="9"
            fontWeight="bold"
            fill="#111827"
            textAnchor="middle"
            fontFamily="sans-serif"
            letterSpacing="0.5"
          >
            MAAF
          </text>
        </g>

        {/* Ground Line */}
        <line
          x1="40"
          y1="275"
          x2="280"
          y2="275"
          stroke="#E5E7EB"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}
