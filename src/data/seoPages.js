/**
 * Single source of truth for page SEO. Plain ESM so both the React app
 * (src/components/Seo.tsx) and the Vercel functions (api/prerender.js,
 * api/sitemap.xml.js) import the same titles, descriptions and URLs.
 *
 * SITE_URL is fixed in code on purpose: an environment variable left pointing
 * at an old domain once made every canonical and sitemap URL wrong.
 */

export const SITE_URL = "https://kumarsujay.com";
export const SITE_NAME = "Sujay Kumar";
export const DEFAULT_TITLE = "Sujay Kumar | Machine Learning Engineer Portfolio, Bengaluru";
export const DEFAULT_DESCRIPTION =
  "Sujay Kumar is a machine learning engineer in Bengaluru working on LLM evaluation, tool use and Indic-language NLP. Portfolio of projects, research, experience, certifications and writing.";
export const OG_IMAGE = "/og-image.jpg";

/**
 * title: shown as "<title> | Sujay Kumar" (home uses DEFAULT_TITLE as-is).
 * h1: the page's main heading for search engines and screen readers.
 * priority/changefreq: sitemap hints.
 */
export const PAGES = {
  "/": {
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    h1: "Sujay Kumar, Machine Learning Engineer",
    priority: "1.0",
    changefreq: "weekly",
  },
  "/about": {
    title: "About",
    description:
      "About Sujay Kumar: B.Tech ECE 2025 graduate and ML engineer in Bengaluru focused on LLM evaluation, tool use and Indic-language NLP, building models and drivers from first principles.",
    h1: "About Sujay Kumar",
    priority: "0.9",
    changefreq: "monthly",
  },
  "/experience": {
    title: "Experience",
    description:
      "Sujay Kumar's experience: internships and roles in research, machine learning and web development, including ARIES (Aryabhatta Research Institute of Observational Sciences), Alit Media and Yathaarth Sangam Foundation, plus volunteer work.",
    h1: "Experience of Sujay Kumar",
    priority: "0.9",
    changefreq: "monthly",
  },
  "/projects": {
    title: "Projects",
    description:
      "Projects by Sujay Kumar, ML engineer: face unlock with anti-spoofing, ML algorithms from scratch, LLM pipelines, Linux drivers and developer tools, each linked to source and releases.",
    h1: "Projects by Sujay Kumar",
    priority: "0.9",
    changefreq: "weekly",
  },
  "/certs": {
    title: "Certifications",
    description:
      "33 certifications earned by Sujay Kumar across machine learning, deep learning, NLP, software and web development, from DeepLearning.AI, Stanford University, Meta, Coding Ninjas and more, each with a verify link.",
    h1: "Certifications of Sujay Kumar",
    priority: "0.8",
    changefreq: "monthly",
  },
  "/research": {
    title: "Research",
    description:
      "Research by Sujay Kumar: IndicToolBench, a tool-use benchmark for Hindi, Kannada and Hinglish, and gpt2.go, GPT-2 training and inference in pure Go.",
    h1: "Research by Sujay Kumar",
    priority: "0.8",
    changefreq: "monthly",
  },
  "/open-source": {
    title: "Open Source",
    description:
      "Open-source work by Sujay Kumar: upstream contributions to ML tooling and his own MIT-licensed projects on GitHub.",
    h1: "Open source contributions by Sujay Kumar",
    priority: "0.7",
    changefreq: "monthly",
  },
  "/writing": {
    title: "Writing",
    description:
      "Writing by Sujay Kumar: notes on machine learning papers, LLM evaluation and lessons from turning research into working systems.",
    h1: "Writing by Sujay Kumar",
    priority: "0.8",
    changefreq: "weekly",
  },
  "/skills": {
    title: "Skills",
    description:
      "Skills of Sujay Kumar: machine learning, deep learning, NLP, Python, PyTorch, Go, C and full-stack web development.",
    h1: "Skills of Sujay Kumar",
    priority: "0.7",
    changefreq: "monthly",
  },
  "/contact": {
    title: "Contact",
    description:
      "Contact Sujay Kumar, ML engineer in Bengaluru, open to ML engineer and research engineer roles. Email hello@kumarsujay.com.",
    h1: "Contact Sujay Kumar",
    priority: "0.7",
    changefreq: "yearly",
  },
};

/** "Projects" -> "Projects | Sujay Kumar"; home keeps its full title. */
export const fullTitleFor = (path, title) => {
  if (path === "/" || !title) return DEFAULT_TITLE;
  return title.includes(SITE_NAME) ? title : `${title} | ${SITE_NAME}`;
};

export const absolute = (path = "/") => `${SITE_URL}${path === "/" ? "/" : path}`;
