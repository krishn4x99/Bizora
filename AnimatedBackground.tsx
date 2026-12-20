export function AnimatedBackground() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-bizora-navy" aria-hidden="true">
      {/* Subtle architectural grid */}
      <div className="absolute inset-0 bizora-grid-bg opacity-55" />

      {/* Atmospheric gradient depth orbs */}
      <div className="absolute -top-40 -left-40 h-[520px] w-[520px] rounded-full bg-bizora-steel/25 blur-[120px] animate-pulseSlow" />
      <div className="absolute top-1/3 -right-32 h-[480px] w-[480px] rounded-full bg-bizora-midnight/90 blur-[110px] animate-float-slow" />
      <div className="absolute -bottom-32 left-1/4 h-[460px] w-[460px] rounded-full bg-bizora-soft/15 blur-[120px] animate-float-delayed" />

      {/* Floating 3D-inspired abstract geometric ribbons */}
      <svg
        viewBox="0 0 800 600"
        fill="none"
        className="absolute -top-24 right-[-10%] w-[640px] opacity-30 animate-float"
      >
        <defs>
          <linearGradient id="ribbon_a" x1="0" y1="0" x2="800" y2="600" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#9BA8AB" stopOpacity="0.45" />
            <stop offset="50%" stopColor="#253745" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#06141B" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d="M120 40C280 180 460 120 680 340C740 400 720 500 640 540C480 440 310 380 120 180V40Z"
          fill="url(#ribbon_a)"
        />
        <path
          d="M210 20C360 140 540 90 740 280"
          stroke="#4A5C6A"
          strokeOpacity="0.5"
          strokeWidth="1.5"
        />
      </svg>

      <svg
        viewBox="0 0 600 500"
        fill="none"
        className="absolute bottom-[-8%] left-[-8%] w-[520px] opacity-25 animate-float-delayed"
      >
        <defs>
          <linearGradient id="ribbon_b" x1="0" y1="500" x2="600" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#4A5C6A" stopOpacity="0.45" />
            <stop offset="60%" stopColor="#11212D" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#06141B" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d="M0 420C140 240 300 320 520 80C560 120 560 220 480 280C320 410 180 450 0 500V420Z"
          fill="url(#ribbon_b)"
        />
      </svg>

      {/* Subtle vignette */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_30%,rgba(6,20,27,0.75)_100%)]" />
    </div>
  );
}
