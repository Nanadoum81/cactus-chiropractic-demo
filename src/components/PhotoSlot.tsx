/**
 * A photography slot.
 *
 * No usable photograph of this practice, its office or its doctor exists in
 * the public domain, and this build does not fabricate one, borrow one from a
 * competitor, or generate one. So the composition is designed to work as
 * typography and colour today, and to accept a real photograph the moment the
 * practice provides one — the slot keeps its aspect ratio either way, so
 * nothing reflows when the image arrives.
 *
 * Each slot states, in the markup, exactly which photograph belongs here.
 */
export default function PhotoSlot({
  brief,
  ratio = "4 / 5",
  tone = "clay",
  className = "",
}: {
  brief: string;
  ratio?: string;
  tone?: "clay" | "sage" | "paper";
  className?: string;
}) {
  const tones = {
    clay: "bg-clay-wash",
    sage: "bg-sage-wash",
    paper: "bg-paper-deep",
  } as const;

  return (
    <figure
      className={`relative overflow-hidden border border-rule ${tones[tone]} ${className}`}
      style={{ aspectRatio: ratio }}
    >
      {/* A quiet horizon line, so the empty slot reads as composed rather than broken. */}
      <span
        aria-hidden
        className="absolute inset-x-0 bottom-[38%] block h-px bg-ink/10"
      />
      <figcaption className="absolute inset-0 flex items-end p-5 sm:p-7">
        <span className="prose-measure text-sm leading-relaxed text-ink-soft">
          <span className="eyebrow block">Photography</span>
          <span className="mt-2 block">{brief}</span>
        </span>
      </figcaption>
    </figure>
  );
}
