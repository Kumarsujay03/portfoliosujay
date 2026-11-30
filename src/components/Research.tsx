import RevealOnView from "@/components/RevealOnView";
import SectionHeader from "@/components/SectionHeader";
import ProofLinks, { type ProofLink } from "@/components/ProofLinks";

type ResearchItem = {
  title: string;
  status: string;
  summary: string;
  plan: string[];
  links: ProofLink[];
};

// Work in progress only. No results are listed until they exist; each entry
// gets its repo, write-up and numbers linked here as they are published.
const RESEARCH: ResearchItem[] = [
  {
    title: "IndicToolBench",
    status: "in progress",
    summary:
      "Do small open models still call tools correctly when users write in Hindi, Kannada or Hinglish? A tool-use benchmark for Indic-language and code-mixed requests.",
    plan: ["task taxonomy", "dataset", "runs on open models", "preprint"],
    links: [],
  },
  {
    title: "gpt2.go",
    status: "in progress",
    summary:
      "GPT-2 (124M) inference and training in pure Go with hand-written AVX2 kernels, tested against PyTorch reference outputs.",
    plan: ["inference matching PyTorch", "training", "CPU throughput numbers"],
    links: [],
  },
];

const Research = ({ animateOnView = false, isPage = false }: { animateOnView?: boolean; isPage?: boolean }) => {
  const content = (
    <div>
      <SectionHeader index="06" title="research" className="mb-8" />

      <div className="space-y-4">
        {RESEARCH.map((item) => (
          <article key={item.title} className="hud-frame p-5">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <h3 className="font-mono text-[15px] font-medium text-foreground">{item.title}</h3>
              <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-accent">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-accent" />
                {item.status}
              </span>
            </div>
            <p className="mt-3 max-w-3xl text-[13px] leading-relaxed text-muted-foreground">
              {item.summary}
            </p>
            <p className="mt-3 font-mono text-[11px] text-muted-foreground/70">
              plan: {item.plan.join(" → ")}
            </p>
            {item.links.length > 0 ? (
              <ProofLinks links={item.links} className="mt-4" />
            ) : (
              <p className="mt-4 font-mono text-[11px] text-muted-foreground/60">
                no results yet · repo and numbers will be linked here when published
              </p>
            )}
          </article>
        ))}
      </div>
      {!isPage && (
        <ProofLinks className="mt-6" links={[{ label: "research page →", href: "/research" }]} />
      )}
    </div>
  );

  return (
    <section id="research" className="py-14 md:py-16 relative scroll-offset">
      <div className="container-page">
        {animateOnView ? <RevealOnView amount={0.05}>{content}</RevealOnView> : content}
      </div>
    </section>
  );
};

export default Research;
