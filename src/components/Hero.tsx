import { LinkButton } from "./Button";
import OpenStatus from "./OpenStatus";
import type { SiteConfig } from "@/types";

export default function Hero({
  site,
  orderingEnabled,
}: {
  site: SiteConfig;
  orderingEnabled: boolean;
}) {
  const hp = site.homepage;
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-mustard-100 to-cream-50">
      {/* corner tape */}
      <span
        aria-hidden
        className="absolute left-1/2 top-0 h-2.5 w-20 -translate-x-1/2 rotate-[-2deg] bg-mustard-300/80 sm:h-3 sm:w-28"
      />
      <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-10 sm:gap-10 sm:px-6 sm:py-16 md:grid-cols-[1.1fr,1fr] md:py-20">
        <div className="order-2 md:order-1">
          <p className="font-hand text-lg text-ketchup-500 sm:text-xl">
            {hp.heroKicker}
          </p>
          <h1 className="mt-2 font-display text-4xl uppercase leading-[0.95] tracking-tight text-char-900 xs:text-5xl sm:mt-3 sm:text-6xl md:text-7xl">
            <span className="tape-accent">{hp.heroTitle}</span>
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-char-800 sm:mt-6 sm:text-lg">
            {hp.heroSubtitle}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-2.5 sm:mt-8 sm:gap-3">
            <LinkButton
              href={orderingEnabled ? "/order" : site.contact.phoneHref}
              size="lg"
              className="w-full justify-center xs:w-auto"
            >
              {orderingEnabled ? `🍔 ${hp.ctaPrimaryLabel}` : "📞 Call to order"}
            </LinkButton>
            <LinkButton
              href="/menu"
              size="lg"
              variant="secondary"
              className="w-full justify-center xs:w-auto"
            >
              {hp.ctaSecondaryLabel}
            </LinkButton>
            <OpenStatus site={site} className="mt-1 sm:ml-1 sm:mt-0" />
          </div>
        </div>

        <div className="order-1 md:order-2">
          <BurgerIllustration />
        </div>
      </div>

      {/* strip */}
      <div className="border-y-2 border-char-900/10 bg-char-900 py-3 text-cream-50">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-6 gap-y-1 px-4 text-center font-display uppercase tracking-wider sm:gap-x-10 sm:px-6">
          {hp.stripItems.map((s, i) => (
            <span key={i} className="text-xs text-cream-100 sm:text-sm">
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
    <div className="relative mx-auto aspect-square w-full max-w-[260px] xs:max-w-xs sm:max-w-sm md:max-w-md">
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
