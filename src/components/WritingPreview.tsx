import { Link } from "react-router-dom";
import { useBlogPosts } from "@/lib/blog";
import { prefetchRoute } from "@/lib/routePrefetch";
import RevealOnView from "@/components/RevealOnView";
import SectionHeader from "@/components/SectionHeader";
import ProofLinks from "@/components/ProofLinks";

const formatDate = (value: string) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en", { month: "short", year: "2-digit" })
    .format(date)
    .replace(" ", " '");
};

const WritingPreview = ({ animateOnView = false, limit = 4 }: { animateOnView?: boolean; limit?: number }) => {
  const { data: posts = [] } = useBlogPosts();
  const shown = posts.slice(0, limit);

  const content = (
    <div>
      <SectionHeader index="05" title="writing" className="mb-8" />

      <ul className="divide-y divide-border/60 border-y border-border/60">
        {shown.map((post) => (
          <li key={post.slug}>
            <Link
              to={`/writing/${post.slug}`}
              onMouseEnter={() => prefetchRoute(`/writing/${post.slug}`)}
              className="group grid gap-x-6 gap-y-1 py-4 sm:grid-cols-[5rem_1fr]"
            >
              <time className="font-mono text-[11px] text-muted-foreground">{formatDate(post.date)}</time>
              <span>
                <span className="text-[14px] text-foreground transition-colors group-hover:text-accent">
                  {post.title}
                </span>
                {post.summary && (
                  <span className="mt-1 block text-[13px] leading-relaxed text-muted-foreground">
                    {post.summary}
                  </span>
                )}
              </span>
            </Link>
          </li>
        ))}
      </ul>

      <ProofLinks
        className="mt-5"
        links={[
          { label: `All posts (${posts.length})`, href: "/writing" },
          { label: "Weekly paper breakdowns on LinkedIn", href: "https://www.linkedin.com/in/kumarsujay03/" },
        ]}
      />
    </div>
  );

  return (
    <section id="writing" className="py-14 md:py-16 relative scroll-offset">
      <div className="container-page">
        {animateOnView ? <RevealOnView amount={0.05}>{content}</RevealOnView> : content}
      </div>
    </section>
  );
};

export default WritingPreview;
