import type { Metadata } from "next";
import "./globals.css";
import { getSite } from "@/lib/data";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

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
  const site = await getSite();

  return (
    <html lang="en">
      <body className="min-h-dvh flex flex-col">
        <Header site={site} />
        <main className="flex-1">{children}</main>
        <Footer site={site} />
      </body>
    </html>
  );
}
