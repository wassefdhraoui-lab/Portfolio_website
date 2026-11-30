import { PortfolioShell } from "@/experience/PortfolioShell";
import { PortfolioPage } from "@/experience/PortfolioPage";
import { site } from "@/data/site";
import { getSiteUrl } from "@/lib/metadata";

export const dynamic = "force-dynamic";

export default function Home() {
  const siteUrl = getSiteUrl();
  return (
    <>
      {siteUrl && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "ProfilePage",
              name: site.name,
              url: siteUrl.href,
              description: site.description,
              mainEntity: {
                "@type": "Person",
                name: site.owner.name,
                email: site.owner.email,
              },
            }).replace(/</g, "\\u003c"),
          }}
        />
      )}
      <PortfolioShell>
        <PortfolioPage />
      </PortfolioShell>
    </>
  );
}
