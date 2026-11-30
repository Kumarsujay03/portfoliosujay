import OpenSource from "@/components/OpenSource";
import FooterBridge from "@/components/FooterBridge";
import Footer from "@/components/Footer";
import PageBackground from "@/components/PageBackground";
import ScrollToTop from "@/components/ScrollToTop";
import Seo from "@/components/Seo";

const Page = () => (
  <div className="min-h-screen bg-background scroll-smooth relative overflow-hidden">
    <PageBackground variant="work" />
    <Seo title="Open source" description="Open-source contributions — merged upstream pull requests, each linked to source." />
    <main className="page-main pt-14 cv-auto">
      <OpenSource isPage />
    </main>
    <FooterBridge />
    <Footer showSocialLinks />
    <ScrollToTop />
  </div>
);

export default Page;
