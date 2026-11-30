import RevealOnView from "@/components/RevealOnView";
import SectionHeader from "@/components/SectionHeader";
import ProofLinks, { type ProofLink } from "@/components/ProofLinks";

type MergedPR = { repo: string; title: string; href: string; merged: string };

// Add each upstream PR here once it is merged (newest first).
const MERGED: MergedPR[] = [];

const TARGETS = ["EleutherAI/lm-evaluation-harness", "huggingface/transformers"];

const PROOF: ProofLink[] = [
  {
    label: "Merged PRs on GitHub",
    href: "https://github.com/pulls?q=is%3Apr+author%3AKumarsujay03+is%3Amerged",
  },
];

const OpenSource = ({ animateOnView = false, isPage = false }: { animateOnView?: boolean; isPage?: boolean }) => {
  const content = (
    <div>
      <SectionHeader index="07" title="open source" className="mb-8" />

      <div className="hud-frame p-5">
        <p className="font-mono text-[13px] text-foreground">
          <span className="font-medium">{MERGED.length}</span> pull requests merged upstream
        </p>

        {MERGED.length > 0 ? (
          <ul className="mt-4 divide-y divide-border/60">
            {MERGED.map((pr) => (
              <li key={pr.href} className="flex flex-wrap items-baseline gap-x-3 py-2.5">
                <span className="font-mono text-[11px] text-muted-foreground">{pr.merged}</span>
                <span className="font-mono text-[12px] text-muted-foreground">{pr.repo}</span>
                <a
                  href={pr.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[13px] text-foreground hover:text-accent"
                >
                  {pr.title}
                </a>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-[13px] leading-relaxed text-muted-foreground">
            None merged yet. Working on contributions to{" "}
            {TARGETS.map((t, i) => (
              <span key={t}>
                <a
                  href={`https://github.com/${t}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono text-[12px] text-foreground hover:text-accent"
                >
                  {t}
                </a>
                {i < TARGETS.length - 1 ? " and " : ""}
              </span>
            ))}
            ; each one is listed here with a link once it is merged.
          </p>
        )}

        <ProofLinks links={PROOF} className="mt-4" />
      </div>
      {!isPage && (
        <ProofLinks className="mt-6" links={[{ label: "open source page →", href: "/open-source" }]} />
      )}
    </div>
  );

  return (
    <section id="open-source" className="py-14 md:py-16 relative scroll-offset">
      <div className="container-page">
        {animateOnView ? <RevealOnView amount={0.05}>{content}</RevealOnView> : content}
      </div>
    </section>
  );
};

export default OpenSource;
