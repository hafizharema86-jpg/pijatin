import React from "react";

export default function RescheduleSuccessIllustration() {
  return (
    <div className="relative w-64 h-64 flex items-center justify-center">
      <svg
        viewBox="0 0 320 320"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full"
      >
        {/* Soft mint green background circular blobs */}
        <ellipse cx="160" cy="200" rx="105" ry="48" fill="#D3F4EC" />
        <ellipse cx="195" cy="145" rx="55" ry="60" fill="#E3F8F2" />

        {/* Floating decorative mint leaves in background */}
        <path
          d="M210 120 C225 110, 235 125, 225 140 C215 130, 212 125, 210 120 Z"
          fill="#A4E5D4"
        />
        <path
          d="M228 135 C242 130, 248 145, 238 155 C230 148, 228 142, 228 135 Z"
          fill="#76D4BE"
        />
        <path
          d="M218 160 C234 162, 236 178, 222 182 C218 174, 218 168, 218 160 Z"
          fill="#A4E5D4"
        />
        <path
          d="M214 95 C226 88, 234 100, 226 112 C218 104, 216 100, 214 95 Z"
          fill="#86DCBA"
        />

        {/* Giant Notepad / Calendar Book in Center */}
        {/* Notepad shadow / back layer */}
        <rect
          x="118"
          y="72"
          width="96"
          height="124"
          rx="8"
          fill="#E5E7EB"
        />
        {/* Main notepad sheet */}
        <rect
          x="114"
          y="68"
          width="96"
          height="124"
          rx="6"
          fill="#FFFFFF"
          stroke="#2D3748"
          strokeWidth="2.5"
        />

        {/* Spiral binder rings at top */}
        {[126, 148, 172, 194].map((xPos, idx) => (
          <g key={idx}>
            <rect
              x={xPos}
              y="61"
              width="6.5"
              height="15"
              rx="3.2"
              fill="#FFFFFF"
              stroke="#2D3748"
              strokeWidth="2.5"
            />
            <path
              d={`M${xPos + 1} 71 L${xPos + 5.5} 71`}
              stroke="#A0AEC0"
              strokeWidth="1.5"
            />
          </g>
        ))}

        {/* Notepad horizontal rule lines */}
        <line x1="138" y1="92" x2="198" y2="92" stroke="#2D3748" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="124" y1="108" x2="198" y2="108" stroke="#2D3748" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="124" y1="124" x2="198" y2="124" stroke="#2D3748" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="124" y1="140" x2="162" y2="140" stroke="#2D3748" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="124" y1="156" x2="150" y2="156" stroke="#2D3748" strokeWidth="2.5" strokeLinecap="round" />

        {/* Curled page effect flipped by the person */}
        <path
          d="M142 104 C158 116, 176 142, 146 190 L208 190 C209 180, 210 148, 204 104 Z"
          fill="#F7FAFC"
          stroke="#2D3748"
          strokeWidth="2"
        />

        {/* Small potted plant at bottom right */}
        <ellipse cx="190" cy="198" rx="14" ry="10" fill="#FFFFFF" stroke="#2D3748" strokeWidth="2" />
        <path d="M185 190 C182 182, 192 180, 192 188 C194 182, 202 184, 198 192" fill="#5CD4BA" stroke="#2D3748" strokeWidth="1.2" />

        {/* Green Badge / Add-Schedule circle on the right */}
        <circle
          cx="204"
          cy="166"
          r="19"
          fill="#48D1B2"
          stroke="#FFFFFF"
          strokeWidth="3.5"
        />
        {/* White Plus inside circle */}
        <line x1="204" y1="157" x2="204" y2="175" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" />
        <line x1="195" y1="166" x2="213" y2="166" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" />

        {/* Character / Person standing on the left */}
        {/* Legs & Shoes */}
        <path
          d="M93 148 L91 210 L108 214 L110 210 L102 152 Z"
          fill="#1A202C"
        />
        <path
          d="M106 148 L108 200 L122 204 L123 200 L113 148 Z"
          fill="#2D3748"
        />
        {/* Left shoe */}
        <path
          d="M91 210 C86 210, 84 213, 89 216 L108 215 C108 212, 102 210, 91 210 Z"
          fill="#1A202C"
        />
        {/* Right shoe */}
        <path
          d="M108 200 C110 200, 126 202, 123 205 C116 205, 110 203, 108 200 Z"
          fill="#2D3748"
        />

        {/* Torso & Green Shirt */}
        <path
          d="M88 98 L118 98 L114 150 L89 150 Z"
          fill="#34C7A3"
          stroke="#2D3748"
          strokeWidth="2"
        />
        {/* Collar & neckline */}
        <path
          d="M98 98 L104 107 L110 98"
          stroke="#FFFFFF"
          strokeWidth="2"
          fill="none"
        />
        <line x1="104" y1="107" x2="104" y2="116" stroke="#FFFFFF" strokeWidth="1.5" />

        {/* Neck */}
        <rect x="99" y="90" width="7" height="9" fill="#FEEBC8" stroke="#2D3748" strokeWidth="1.5" />

        {/* Head & Hair */}
        <ellipse cx="103" cy="81" rx="9" ry="10" fill="#FEEBC8" stroke="#2D3748" strokeWidth="1.8" />
        {/* Dark stylized hair */}
        <path
          d="M94 80 C93 72, 102 68, 109 70 C113 72, 114 77, 112 81 C109 78, 106 79, 102 78 C98 80, 96 82, 94 80 Z"
          fill="#2D3748"
        />
        {/* Ear & Profile details */}
        <circle cx="95" cy="82" r="2" fill="#FEEBC8" stroke="#2D3748" strokeWidth="1" />
        <ellipse cx="107" cy="80" rx="1" ry="1.2" fill="#2D3748" />

        {/* Right Arm extended holding the page */}
        <path
          d="M116 104 C128 108, 142 116, 147 121 L146 128 C138 124, 126 114, 114 112 Z"
          fill="#FEEBC8"
          stroke="#2D3748"
          strokeWidth="1.8"
        />
        {/* Left Arm relaxed */}
        <path
          d="M88 104 C84 116, 86 130, 91 142 L96 140 C92 130, 90 118, 93 108 Z"
          fill="#34C7A3"
          stroke="#2D3748"
          strokeWidth="1.8"
        />
        <circle cx="92" cy="144" r="3" fill="#FEEBC8" stroke="#2D3748" strokeWidth="1.2" />
      </svg>
    </div>
  );
}

