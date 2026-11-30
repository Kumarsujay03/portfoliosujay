import { Helmet } from "react-helmet-async";
import { useLocation } from "react-router-dom";
import { SITE_URL, SITE_NAME, DEFAULT_DESCRIPTION, OG_IMAGE, PAGES, fullTitleFor } from "@/data/seoPages";

type SeoProps = {
  title?: string;
  description?: string;
  imagePath?: string;
  noIndex?: boolean;
  type?: "website" | "article";
  jsonLd?: Record<string, unknown>;
};

const IMAGE_MIME: Record<string, string> = {
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  webp: "image/webp",
  gif: "image/gif",
  avif: "image/avif",
};

const getImageMimeType = (url: string): string | undefined => {
  const match = /\.([a-z0-9]+)(?:[?#]|$)/i.exec(url);
  return match ? IMAGE_MIME[match[1].toLowerCase()] : undefined;
};

const Seo = ({
  title,
  description,
  imagePath = OG_IMAGE,
  noIndex = false,
  type = "website",
  jsonLd,
}: SeoProps) => {
  const { pathname } = useLocation();
  const siteUrl = SITE_URL;
  // Static pages take their title/description from the shared SEO table so the
  // browser and the crawler prerender always agree.
  const page = PAGES[pathname.replace(/\/+$/, "") || "/"];
  const pageTitle = page && !noIndex && type !== "article" ? page.title : title;
  const pageDescription =
    (page && !noIndex && type !== "article" ? page.description : description) ?? DEFAULT_DESCRIPTION;

  // Descriptions must be single-line (Warehouse summaries may contain newlines).
  const metaDescription = pageDescription.replace(/\s+/g, " ").trim();

  const baseTitle = SITE_NAME;
  const fullTitle = fullTitleFor(pathname, pageTitle);

  const normalizedPath = pathname === "/" ? "/" : pathname.replace(/\/+$/, "");
  const canonicalUrl = `${siteUrl}${normalizedPath}`;
  const ogUrl = canonicalUrl;
  const imageIsAbsolute = /^https?:\/\//i.test(imagePath);
  const ogImage = imageIsAbsolute ? imagePath : siteUrl ? `${siteUrl}${imagePath}` : imagePath;
  const ogImageType = getImageMimeType(imagePath);

  // Only declare pixel dimensions for our own generated card, which really is
  // 1200x630. Post images come from Warehouse at arbitrary sizes, and claiming
  // the wrong dimensions makes some crawlers skip the large preview card.
  const imageIsDefault = /(^|\/)og-image\.(?:png|jpg)$/i.test(imagePath);

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={metaDescription} />

      {noIndex ? (
        <meta name="robots" content="noindex,nofollow" />
      ) : (
        <meta name="robots" content="index,follow" />
      )}

      {canonicalUrl && <link rel="canonical" href={canonicalUrl} />}

      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={metaDescription} />
      <meta property="og:site_name" content={baseTitle} />
      <meta property="og:locale" content="en_US" />
      {ogUrl && <meta property="og:url" content={ogUrl} />}
      <meta property="og:type" content={type} />
      <meta property="og:image" content={ogImage} />
      <meta property="og:image:secure_url" content={ogImage} />
      {ogImageType && <meta property="og:image:type" content={ogImageType} />}
      {imageIsDefault && <meta property="og:image:width" content="1200" />}
      {imageIsDefault && <meta property="og:image:height" content="630" />}
      <meta property="og:image:alt" content={`${baseTitle} portfolio preview`} />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={metaDescription} />
      <meta name="twitter:image" content={ogImage} />
      <meta name="twitter:image:alt" content={`${baseTitle} portfolio preview`} />
      {ogUrl && <meta name="twitter:url" content={ogUrl} />}

      {jsonLd && (
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
      )}
    </Helmet>
  );
};

export default Seo;
