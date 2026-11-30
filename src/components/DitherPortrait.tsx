import { useState } from "react";

type DitherPortraitProps = {
  src?: string;
  alt?: string;
  initials?: string;
  label?: string;
  className?: string;
};

const DitherPortrait = ({
  src = "/sujay-1000.png",
  alt = "Sujay Kumar",
  initials = "SK",
  label = "/ ml engineer",
  className,
}: DitherPortraitProps) => {
  const [failed, setFailed] = useState(false);

  return (
    <figure className={className}>
      {!failed ? (
        <img
          src={src}
          alt={alt}
          onError={() => setFailed(true)}
          width={1000}
          height={1094}
          loading="eager"
          decoding="async"
          fetchPriority="high"
          className="block h-auto w-full object-contain"
        />
      ) : (
        <div className="flex aspect-square w-full items-center justify-center rounded-2xl bg-muted/20">
          <span className="text-5xl font-semibold tracking-tight text-muted-foreground/50">
            {initials}
          </span>
        </div>
      )}

      {label && <figcaption className="mono-label mt-3 block">{label}</figcaption>}
    </figure>
  );
};

export default DitherPortrait;
