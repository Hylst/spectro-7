type Props = { opacity: number }; // 0..1

/** A spectral silhouette that fades in when the ghost is near. */
export default function GhostApparition({ opacity }: Props) {
  if (opacity <= 0.02) return null;
  return (
    <div
      className="pointer-events-none absolute inset-0 z-[25] flex items-center justify-center"
      style={{ opacity }}
    >
      <div
        className="ghost-apparition slow-float"
        style={{ ["--ghost-opacity" as string]: "0.85" }}
      >
        <svg
          width="220"
          height="280"
          viewBox="0 0 220 280"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <radialGradient id="ghostBody" cx="50%" cy="40%" r="60%">
              <stop offset="0%" stopColor="#d7ffe6" stopOpacity="0.95" />
              <stop offset="60%" stopColor="#86e8a8" stopOpacity="0.5" />
              <stop offset="100%" stopColor="#2c6b48" stopOpacity="0" />
            </radialGradient>
          </defs>
          {/* Head */}
          <ellipse cx="110" cy="90" rx="70" ry="72" fill="url(#ghostBody)" />
          {/* Wavy body */}
          <path
            d="M40 130
               C 40 220, 55 250, 60 250
               C 70 230, 78 260, 90 250
               C 100 268, 110 240, 120 260
               C 130 240, 140 268, 150 250
               C 160 260, 170 230, 180 250
               C 185 250, 200 220, 180 130
               Z"
            fill="url(#ghostBody)"
          />
          {/* Hollow eyes */}
          <ellipse cx="86" cy="88" rx="13" ry="17" fill="#04130a" opacity="0.85" />
          <ellipse cx="134" cy="88" rx="13" ry="17" fill="#04130a" opacity="0.85" />
          {/* Eye glow */}
          <circle cx="86" cy="86" r="4" fill="#5cff9d" />
          <circle cx="134" cy="86" r="4" fill="#5cff9d" />
          {/* Mouth */}
          <ellipse cx="110" cy="120" rx="9" ry="13" fill="#04130a" opacity="0.7" />
        </svg>
      </div>
    </div>
  );
}
