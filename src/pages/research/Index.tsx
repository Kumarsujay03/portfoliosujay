import Research from "@/components/Research";
import FooterBridge from "@/components/FooterBridge";
import Footer from "@/components/Footer";
import PageBackground from "@/components/PageBackground";
import ScrollToTop from "@/components/ScrollToTop";
import Seo from "@/components/Seo";

const Page = () => (
  <div className="min-h-screen bg-background scroll-smooth relative overflow-hidden">
    <PageBackground variant="work" />
    <Seo title="Research" description="Research in progress — IndicToolBench and gpt2.go, with repos and results linked as they are published." />
    <main className="page-main pt-14 cv-auto">
      <Research isPage />
    </main>
    <FooterBridge />
    <Footer showSocialLinks />
    <ScrollToTop />
  </div>
);

export default Page;
