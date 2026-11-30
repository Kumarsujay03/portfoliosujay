/**
 * Writes public/llms.txt (short profile) and public/llms-full.txt (everything)
 * from the same JSON the site renders, so AI assistants and AI search engines
 * get an accurate, plain-text answer to "who is Sujay Kumar?".
 * Format follows https://llmstxt.org (H1, blockquote summary, link sections).
 */

import fs from "node:fs/promises";
import path from "node:path";
import { PAGES, SITE_URL } from "../src/data/seoPages.js";

const ROOT = process.cwd();
const read = async (f) => JSON.parse(await fs.readFile(path.join(ROOT, "src", "data", f), "utf8"));

const [about, projects, experiences, certificates, skills] = await Promise.all(
  ["about.json", "projects.json", "experiences.json", "certificates.json", "skills.json"].map(read),
);

const url = (p) => `${SITE_URL}${p === "/" ? "/" : p}`;
const certs = Object.values(certificates).flat();
const roles = experiences.filter((e) => !e.isVolunteer);
const volunteer = experiences.filter((e) => e.isVolunteer);
const span = (e) => `${e.startDate} to ${e.isCurrent ? "present" : e.endDate}`;

const summary = [
  "# Sujay Kumar",
  "",
  "> Sujay Kumar (also written Kumar Sujay; GitHub: Kumarsujay03) is a machine learning engineer based in Bengaluru, India. He works on LLM evaluation, tool use and Indic-language NLP, and builds systems from first principles: ML models without frameworks and Linux drivers without vendor SDKs. B.Tech in Electronics and Communication Engineering (2025), Gurukula Kangri Vishwavidyalaya, Haridwar. Open to ML engineer and research engineer roles.",
  "",
  "## Key facts",
  "",
  "- Role: Machine Learning Engineer",
  "- Location: Bengaluru, Karnataka, India",
  "- Focus: LLM evaluation, tool use, Indic-language NLP (Hindi, Kannada, Hinglish)",
  "- Current research: IndicToolBench (tool-use benchmark for Indic and code-mixed requests) and gpt2.go (GPT-2 inference and training in pure Go)",
  `- Public projects: ${projects.length}, each linked to source on GitHub`,
  `- Certifications: ${certs.length} (machine learning, deep learning, NLP, software and web)`,
  "- Website: https://kumarsujay.com/",
  "- GitHub: https://github.com/Kumarsujay03",
  "- LinkedIn: https://www.linkedin.com/in/kumarsujay03/",
  "- Email: hello@kumarsujay.com",
  "",
  "## Pages",
  "",
  ...Object.entries(PAGES).map(([p, v]) => `- [${v.h1}](${url(p)}): ${v.description}`),
  "",
  "## Projects",
  "",
  ...projects.map((p) => `- [${p.title}](${p.links?.[0]?.href ?? url("/projects")}): ${p.summary} Stack: ${p.stack.join(", ")}.`),
  "",
  "## Experience",
  "",
  ...roles.map((e) => `- ${e.role}, ${e.company} (${span(e)})`),
  "",
  "## Optional",
  "",
  `- [Full profile for language models](${url("/llms-full.txt")}): experience details, all ${certs.length} certifications, skills`,
  "",
];

const full = [
  ...summary.slice(0, summary.indexOf("## Optional")),
  "## About",
  "",
  about.headline,
  "",
  ...about.paragraphs.flatMap((p) => [p, ""]),
  "## Experience in detail",
  "",
  ...roles.flatMap((e) => [
    `### ${e.role}, ${e.company}`,
    `${span(e)}. ${e.description ?? ""}`.trim(),
    e.technologies?.length ? `Technologies: ${e.technologies.join(", ")}.` : "",
    "",
  ]),
  "## Volunteer and leadership",
  "",
  ...volunteer.map((e) => `- ${e.role}, ${e.company} (${span(e)})${e.description ? `: ${e.description}` : ""}`),
  "",
  "## Skills",
  "",
  ...(skills.categories ?? []).map((c) => `- ${c.title ?? c.name}: ${(c.skills ?? []).join(", ")}`),
  "",
  `## Certifications (${certs.length})`,
  "",
  ...certs.map((c) => `- ${c.name.replace(/^\((?:Specialization|Course)\)\s*/i, "")}, ${c.issuer}${c.date ? `, ${c.date}` : ""}${c.link ? ` (verify: ${c.link})` : ""}`),
  "",
];

await fs.writeFile(path.join(ROOT, "public", "llms.txt"), summary.join("\n"), "utf8");
await fs.writeFile(path.join(ROOT, "public", "llms-full.txt"), full.filter((l, i, a) => !(l === "" && a[i - 1] === "")).join("\n"), "utf8");
console.log(`[llms] Wrote public/llms.txt and public/llms-full.txt (${projects.length} projects, ${certs.length} certs).`);
