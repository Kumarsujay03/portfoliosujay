/**
 * Crawler prerender for blog routes. SERVER-SIDE ONLY.
 *
 * Vercel rewrites bot/crawler requests for /writing and /writing/:slug to this
 * function (see vercel.json). It returns the built index.html with real,
 * post-specific <head> tags, JSON-LD, and a server-rendered copy of the post
 * text injected into <div id="root">. Human visitors are NOT rewritten here —
 * they get the static index.html and the normal client SPA.
 *
 * Why inject visible body text: social scrapers and non-JS crawlers read raw
 * HTML. Putting the real title, meta, and body in the response is what makes
 * shared links show correct previews and lets the content be indexed reliably.
 *
 * The React app still hydrates/renders over #root for any crawler that does run
 * JS, so there is no visual difference for real users.
 */

import fs from "node:fs";
import path from "node:path";
import {
  isWarehouseConfigured,
  getWarehouseBlogPosts,
} from "./_lib/warehouse.js";
import {
  buildHeadTags,
  escapeHtml,
  absoluteUrl,
} from "./_lib/seo.js";
import { PAGES, fullTitleFor } from "../src/data/seoPages.js";

let cachedTemplate = null;

/**
 * Load the built index.html shell once per cold start.
 *
 * Primary source: api/_lib/index-template.js, generated after `vite build` by
 * scripts/emit-prerender-template.mjs. It's a static import target so Vercel's
 * bundler reliably ships it with the function (a dynamic fs read of dist/ would
 * be dropped by static analysis).
 *
 * Fallback: read from the filesystem (covers `vercel dev` before a build, or
 * unusual output layouts).
 */
const readTemplate = async () => {
  if (cachedTemplate) return cachedTemplate;

  try {
    const mod = await import("./_lib/index-template.js");
    if (mod?.INDEX_TEMPLATE) {
      cachedTemplate = mod.INDEX_TEMPLATE;
      return cachedTemplate;
    }
  } catch {
    /* not generated yet — fall back to fs */
  }

  const candidates = [
    path.join(process.cwd(), "dist", "index.html"),
    path.join(process.cwd(), "index.html"),
    path.join(process.cwd(), "public", "index.html"),
  ];
  for (const file of candidates) {
    try {
      cachedTemplate = fs.readFileSync(file, "utf8");
      return cachedTemplate;
    } catch {
      /* try next */
    }
  }
  return null;
};

/**
 * Remove the default SEO tags from the template <head> so our post-specific
 * ones win. We strip title, description, canonical, and og/twitter meta.
 */
const stripDefaultHead = (html) =>
  html
    .replace(/<title\b[^>]*>[\s\S]*?<\/title>/i, "")
    .replace(/<meta\b[^>]*\sname="(?:description|robots)"[^>]*>/gi, "")
    .replace(/<link\b[^>]*\srel="canonical"[^>]*>/gi, "")
    .replace(/<meta\b[^>]*\sproperty="og:[^"]*"[^>]*>/gi, "")
    .replace(/<meta\b[^>]*\sname="twitter:[^"]*"[^>]*>/gi, "");

/** Render the post body (plain text with \n) as escaped, paragraph HTML. */
const renderBodyHtml = (text) => {
  const normalized = String(text ?? "").replace(/\r\n/g, "\n");
  // Blank line separates paragraphs; single \n is a line break within one.
  const paragraphs = normalized.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
  return paragraphs
    .map((p) => `<p>${escapeHtml(p).replace(/\n/g, "<br />")}</p>`)
    .join("\n      ");
};

/** Build the visible server-rendered article markup for crawlers. */
const renderArticleHtml = (post) => {
  const heading = `<h1>${escapeHtml(post.title)}</h1>`;
  const meta = [
    post.date ? `<time datetime="${escapeHtml(post.publishedAt || post.date)}">${escapeHtml(post.date)}</time>` : "",
    post.readTime ? `<span>${escapeHtml(post.readTime)} read</span>` : "",
  ]
    .filter(Boolean)
    .join(" · ");
  const hook = post.hook ? `<p><strong>${escapeHtml(post.hook).replace(/\n/g, "<br />")}</strong></p>` : "";
  const tags = (post.tags ?? []).length
    ? `<p>${post.tags.map((t) => `#${escapeHtml(t)}`).join(" ")}</p>`
    : "";
  const image = post.image
    ? `<img src="${escapeHtml(post.image)}" alt="${escapeHtml(post.title)}" width="1200" height="630" />`
    : "";

  return [
    `<article>`,
    `  ${heading}`,
    meta ? `  <p>${meta}</p>` : "",
    image,
    hook,
    `  ${renderBodyHtml(post.body)}`,
    tags,
    `</article>`,
  ]
    .filter(Boolean)
    .join("\n      ");
};

/** Build the blog index markup (list of post links) for crawlers. */
const renderIndexHtml = (posts) => {
  const items = posts
    .map((post) => {
      const href = absoluteUrl(`/writing/${post.slug}`);
      const summary = post.summary ? `<p>${escapeHtml(post.summary)}</p>` : "";
      return [
        `  <article>`,
        `    <h2><a href="${escapeHtml(href)}">${escapeHtml(post.title)}</a></h2>`,
        post.date ? `    <time>${escapeHtml(post.date)}</time>` : "",
        summary,
        `  </article>`,
      ]
        .filter(Boolean)
        .join("\n      ");
    })
    .join("\n      ");

  return [
    `<section>`,
    `  <h1>Writing</h1>`,
    `  <p>Notes on ML, research, and building.</p>`,
    items,
    `</section>`,
  ].join("\n      ");
};

/** Inject head tags and body markup into the template. */
const compose = (template, headTags, bodyHtml) => {
  let html = stripDefaultHead(template);
  html = html.replace(/<\/head>/i, `    ${headTags}\n  </head>`);
  // Seed #root so raw-HTML crawlers see content; React re-renders over it.
  html = html.replace(
    /<div id="root">\s*<\/div>/i,
    `<div id="root"><main data-prerendered="true">\n      ${bodyHtml}\n    </main></div>`,
  );
  return html;
};

const slugFromReq = (req) => {
  // Vercel passes the matched path; support ?slug= and path parsing.
  if (req.query && typeof req.query.slug === "string" && req.query.slug) {
    return req.query.slug;
  }
  const url = req.url || "";
  const match = /\/(?:writing|blog)\/([^/?#]+)/.exec(url);
  return match ? decodeURIComponent(match[1]) : null;
};


let cachedContent = null;
const readContent = async () => {
  if (cachedContent) return cachedContent;
  try {
    const mod = await import("./_lib/site-content.js");
    cachedContent = mod?.SITE_CONTENT ?? null;
  } catch {
    cachedContent = null;
  }
  return cachedContent;
};

const NAV = [
  ["/", "Home"], ["/about", "About"], ["/experience", "Experience"], ["/projects", "Projects"],
  ["/certs", "Certifications"], ["/research", "Research"], ["/open-source", "Open source"],
  ["/writing", "Writing"], ["/skills", "Skills"], ["/contact", "Contact"],
];

const li = (items) => `<ul>${items.map((i) => `<li>${i}</li>`).join("")}</ul>`;
const esc = escapeHtml;

/** Visible text for a static page, so raw-HTML crawlers index real content. */
const renderStaticBody = (route, page, c) => {
  const parts = [`<h1>${esc(page.h1)}</h1>`, `<p>${esc(page.description)}</p>`];
  if (c) {
    const projects = () =>
      li(c.projects.map((p) => `<a href="${esc(p.href || "")}">${esc(p.title)}</a>: ${esc(p.summary)} (${esc((p.stack || []).join(", "))})`));
    const exp = () =>
      li(c.experiences.map((e) => `<strong>${esc(e.role)}</strong>, ${esc(e.company)} (${esc(e.start)} to ${esc(e.end || "")})${e.description ? `: ${esc(e.description)}` : ""}`));
    const certs = () =>
      li(c.certificates.map((x) => `<a href="${esc(x.link || "")}">${esc(x.name)}</a>, ${esc(x.issuer)}${x.date ? `, ${esc(x.date)}` : ""}`));
    const about = () => c.about.paragraphs.map((p) => `<p>${esc(p)}</p>`).join("");
    const skills = () => li(c.skills.map((g) => `<strong>${esc(g.name)}</strong>: ${esc(g.items.join(", "))}`));
    if (route === "/") {
      parts.push(`<h2>About</h2>${about()}`, `<h2>Projects</h2>${projects()}`, `<h2>Experience</h2>${exp()}`);
    } else if (route === "/about") parts.push(about());
    else if (route === "/projects") parts.push(projects());
    else if (route === "/experience") parts.push(exp());
    else if (route === "/certs") parts.push(certs());
    else if (route === "/skills") parts.push(skills());
    else if (route === "/contact")
      parts.push(`<p>Email: <a href="mailto:hello@kumarsujay.com">hello@kumarsujay.com</a></p>`);
  }
  parts.push(`<nav>${li(NAV.map(([href, label]) => `<a href="${esc(absoluteUrl(href))}">${esc(label)}</a>`))}</nav>`);
  return `<section>${parts.join("\n      ")}</section>`;
};

const staticRouteFromReq = (req) => {
  const q = req.query && typeof req.query.path === "string" ? req.query.path : null;
  if (q === null) return null;
  const route = q === "" ? "/" : `/${q.replace(/^\/+|\/+$/g, "")}`;
  return PAGES[route] && route !== "/writing" ? route : null;
};

export default async function handler(req, res) {
  const template = await readTemplate();
  if (!template) {
    // Can't prerender without the built shell; let the request fail soft.
    return res.status(500).send("Prerender template unavailable");
  }

  res.setHeader("Content-Type", "text/html; charset=utf-8");
  // Let CDNs cache prerendered HTML briefly; posts update on next fetch.
  res.setHeader("Cache-Control", "public, max-age=0, s-maxage=300, stale-while-revalidate=600");

  // Static pages (home, about, projects, ...): per-page head + visible text.
  const route = staticRouteFromReq(req);
  if (route) {
    const page = PAGES[route];
    const headTags = buildHeadTags({
      title: fullTitleFor(route, page.title),
      description: page.description,
      canonicalPath: route,
      type: "website",
    });
    const html = compose(template, headTags, renderStaticBody(route, page, await readContent()));
    res.setHeader("Cache-Control", "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400");
    return res.status(200).send(html);
  }

  // No Warehouse config -> return the plain shell so the SPA still works.
  if (!isWarehouseConfigured()) {
    return res.status(200).send(template);
  }

  let posts = [];
  try {
    posts = await getWarehouseBlogPosts();
  } catch (error) {
    console.error("Prerender: Warehouse fetch failed:", error);
    return res.status(200).send(template); // graceful: serve SPA shell
  }

  const slug = slugFromReq(req);

  // Single post
  if (slug) {
    const post = posts.find((p) => p.slug === slug);
    if (!post) {
      const headTags = buildHeadTags({
        title: "Writing",
        description: "Post not found.",
        canonicalPath: "/writing",
        type: "website",
      });
      const html = compose(template, headTags, `<section><h1>Post not found</h1></section>`);
      return res.status(404).send(html);
    }

    const headTags = buildHeadTags({
      title: post.title,
      description: post.summary || post.title,
      canonicalPath: `/writing/${post.slug}`,
      image: post.image || "/og-image.jpg",
      type: "article",
      post,
    });
    const html = compose(template, headTags, renderArticleHtml(post));
    return res.status(200).send(html);
  }

  // Blog index
  const headTags = buildHeadTags({
    title: fullTitleFor("/writing", PAGES["/writing"].title),
    description: PAGES["/writing"].description,
    canonicalPath: "/writing",
    type: "website",
  });
  const html = compose(template, headTags, renderIndexHtml(posts));
  return res.status(200).send(html);
}
