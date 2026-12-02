const WINDOW_MULLIONS = [248, 294, 340, 386, 432, 478, 524, 570, 616]
const TACTILE_DOTS = Array.from({ length: 31 }, (_, index) => 16 + index * 21)

/**
 * Decorative transit-poster illustration of a high-speed train
 * waiting at a station platform.
 */
export default function TrainVisual() {
  return (
    <svg
      viewBox="0 0 640 480"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
      className="h-full w-full"
    >
      <rect width="640" height="480" fill="#101c2c" />

      {/* Catenary wire */}
      <line x1="0" y1="126" x2="640" y2="126" stroke="#2a3850" strokeWidth="2" />

      {/* Platform */}
      <rect x="0" y="352" width="640" height="128" fill="#16233a" />
      <rect x="0" y="352" width="640" height="8" fill="#27b7c5" />
      {TACTILE_DOTS.map((x) => (
        <circle key={x} cx={x} cy="382" r="4" fill="#223349" />
      ))}

      {/* Pantograph */}
      <path
        d="M366 188 L400 131 L434 188"
        fill="none"
        stroke="#94a3b8"
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <line
        x1="384"
        y1="129"
        x2="416"
        y2="129"
        stroke="#94a3b8"
        strokeWidth="6"
        strokeLinecap="round"
      />

      {/* Train body */}
      <path
        d="M640 352 L178 352 C130 352 96 338 76 308 C60 286 60 262 78 246 C100 224 150 190 188 188 L640 188 Z"
        fill="#e9eef6"
      />

      {/* Window band */}
      <rect x="204" y="222" width="436" height="40" rx="6" fill="#0b1420" />
      {WINDOW_MULLIONS.map((x) => (
        <rect key={x} x={x} y="222" width="5" height="40" fill="#e9eef6" />
      ))}

      {/* Doors */}
      <rect x="244" y="200" width="38" height="152" rx="4" fill="#d9e1ec" />
      <rect x="476" y="200" width="38" height="152" rx="4" fill="#d9e1ec" />
      <rect x="251" y="222" width="24" height="40" rx="3" fill="#0b1420" />
      <rect x="483" y="222" width="24" height="40" rx="3" fill="#0b1420" />

      {/* Livery stripe */}
      <rect x="196" y="284" width="444" height="20" rx="10" fill="#2463eb" />

      {/* Skirt */}
      <rect x="178" y="329" width="462" height="23" fill="#0e1930" />

      {/* Windshield */}
      <path
        d="M104 252 C122 228 150 212 186 204 L190 234 C156 242 132 256 116 274 Z"
        fill="#0b1420"
      />

      {/* Headlight */}
      <circle cx="92" cy="286" r="14" fill="#27b7c5" opacity="0.22" />
      <circle cx="92" cy="286" r="7" fill="#27b7c5" />
    </svg>
  )
}
