import type { Metadata } from "next";
import "./globals.css";
import { getMenu, getSite } from "@/lib/data";
import { isOnlineOrderingAvailable } from "@/lib/ordering";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import StickyCartBar from "@/components/StickyCartBar";

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSite();
  return {
    title: {
      default: `${site.business.name} — ${site.business.tagline}`,
      template: `%s · ${site.business.shortName}`,
    },
    description: site.seo.description,
    keywords: site.seo.keywords,
    openGraph: {
      title: site.business.name,
      description: site.seo.description,
      type: "website",
    },
  };
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [site, menu] = await Promise.all([getSite(), getMenu()]);
  const orderingEnabled = isOnlineOrderingAvailable(menu);

  return (
    <html lang="en">
      <body className="min-h-dvh flex flex-col">
        <Header site={site} orderingEnabled={orderingEnabled} />
        {/* Spacer matches the fixed header height so page content doesn't
            slip underneath. Heights track the header's py + content (CartButton
            is h-11 = 44px, plus py-2.5/py-3 + 2px border). */}
        <div className="h-[66px] xs:h-[70px]" aria-hidden />
        <main className="flex-1">{children}</main>
        <Footer site={site} />
        {orderingEnabled && <StickyCartBar />}
      </body>
    </html>
  );
}
