import { Link } from "react-router-dom";

export type ProofLink = { label: string; href: string };

const isInternal = (href: string) => href.startsWith("/");

/** Row of bracketed proof links: [GitHub ↗] [Release v1.4.0 ↗] [Live demo ↗]. */
const ProofLinks = ({ links, className }: { links?: ProofLink[]; className?: string }) => {
  if (!links?.length) return null;
  return (
    <div className={`flex flex-wrap gap-x-4 gap-y-1.5 ${className ?? ""}`.trim()}>
      {links.map((link) =>
        isInternal(link.href) ? (
          <Link key={link.href} to={link.href} className="proof-link">
            {link.label}
          </Link>
        ) : (
          <a
            key={link.href}
            href={link.href}
            target={link.href.startsWith("mailto:") ? undefined : "_blank"}
            rel="noopener noreferrer"
            className="proof-link"
          >
            {link.label}
            <span aria-hidden className="ml-1">↗</span>
          </a>
        ),
      )}
    </div>
  );
};

export default ProofLinks;
