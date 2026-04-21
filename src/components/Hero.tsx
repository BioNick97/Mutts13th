import { LinkButton } from "./Button";
import OpenStatus from "./OpenStatus";
import type { SiteConfig } from "@/types";

export default function Hero({ site }: { site: SiteConfig }) {
  const hp = site.homepage;
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-mustard-100 to-cream-50">
      {/* corner tape */}
      <span
        aria-hidden
        className="absolute left-1/2 top-0 h-3 w-28 -translate-x-1/2 rotate-[-2deg] bg-mustard-300/80"
      />
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 sm:px-6 sm:py-20 md:grid-cols-[1.1fr,1fr]">
        <div>
          <p className="font-hand text-xl text-ketchup-500">{hp.heroKicker}</p>
          <h1 className="mt-3 font-display text-5xl uppercase leading-[0.95] tracking-tight text-char-900 sm:text-6xl md:text-7xl">
            <span className="tape-accent">{hp.heroTitle}</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-char-800">
            {hp.heroSubtitle}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <LinkButton href="/order" size="lg">
              🍔 {hp.ctaPrimaryLabel}
            </LinkButton>
            <LinkButton href="/menu" size="lg" variant="secondary">
              {hp.ctaSecondaryLabel}
            </LinkButton>
            <OpenStatus site={site} className="ml-1" />
          </div>
        </div>

        <BurgerIllustration />
      </div>

      {/* strip */}
      <div className="border-y-2 border-char-900/10 bg-char-900 py-3 text-cream-50">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-10 gap-y-1 px-4 text-center font-display uppercase tracking-wider sm:px-6">
          {hp.stripItems.map((s, i) => (
            <span key={i} className="text-sm text-cream-100">
              <span className="text-mustard-300">★</span> {s}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

function BurgerIllustration() {
  // Pure-SVG burger. No external asset needed; scales, stays crisp, themes with Tailwind colors.
  return (
    <div className="relative mx-auto aspect-square w-full max-w-sm md:max-w-md">
      <div className="absolute inset-4 rounded-full bg-mustard-200/60 blur-2xl" />
      <svg
        viewBox="0 0 200 200"
        className="relative mx-auto h-full w-full drop-shadow-xl"
        role="img"
        aria-label="Illustration of a stacked burger"
      >
        {/* top bun */}
        <path
          d="M30 95 C40 55, 160 55, 170 95 Z"
          fill="#e0a81f"
          stroke="#704d0a"
          strokeWidth="2"
        />
        {/* sesame */}
        {[
          [65, 80],
          [95, 72],
          [125, 78],
          [150, 88],
          [80, 88],
          [115, 85],
          [145, 78],
        ].map(([x, y], i) => (
          <ellipse
            key={i}
            cx={x}
            cy={y}
            rx="2.6"
            ry="1.6"
            fill="#fdf9f0"
            transform={`rotate(${(i * 17) % 40 - 20} ${x} ${y})`}
          />
        ))}
        {/* lettuce */}
        <path
          d="M22 103 L178 103 C172 112, 160 108, 150 114 C140 108, 130 114, 120 108 C110 114, 100 108, 90 114 C80 108, 70 114, 60 108 C50 114, 36 108, 28 112 Z"
          fill="#7dbe54"
          stroke="#4a7a32"
          strokeWidth="1.5"
        />
        {/* cheese */}
        <path
          d="M26 117 L174 117 L166 128 L34 128 Z"
          fill="#f6d572"
          stroke="#9a6a0e"
          strokeWidth="1.5"
        />
        {/* patty */}
        <rect
          x="24"
          y="126"
          width="152"
          height="20"
          rx="6"
          fill="#5a2a14"
          stroke="#2b1108"
          strokeWidth="2"
        />
        {/* bottom bun */}
        <path
          d="M22 146 L178 146 C170 172, 30 172, 22 146 Z"
          fill="#c48a14"
          stroke="#704d0a"
          strokeWidth="2"
        />
      </svg>
    </div>
  );
}
