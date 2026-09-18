import { business } from "@/data/business";

/**
 * Hours, rendered from the single source in data/business.ts.
 *
 * The practice's schedule is genuinely unusual — a midday break, a half day on
 * Tuesday, closed Thursday — so it is shown in full rather than compressed
 * into "Mon–Fri". Somebody planning a visit needs the real shape of the week.
 */
export default function Hours({
  compact = false,
  summary = false,
}: {
  compact?: boolean;
  summary?: boolean;
}) {
  // The footer sits directly beneath the homepage's own hours table, so it
  // shows the shape of the week rather than a second identical grid.
  if (summary) {
    return (
      <dl className="text-sm">
        <div className="flex items-baseline justify-between gap-6 border-b border-rule/70 py-2">
          <dt className="text-ink">Mon · Wed · Fri</dt>
          <dd className="text-right text-ink-soft">
            <span className="block whitespace-nowrap">8:00 AM – 12:00 PM</span>
            <span className="block whitespace-nowrap">1:45 PM – 6:00 PM</span>
          </dd>
        </div>
        <div className="flex items-baseline justify-between gap-6 border-b border-rule/70 py-2">
          <dt className="text-ink">Tuesday</dt>
          <dd className="whitespace-nowrap text-right text-ink-soft">8:00 AM – 12:00 PM</dd>
        </div>
        <div className="flex items-baseline justify-between gap-6 py-2">
          <dt className="text-ink-faint">Thu · Sat · Sun</dt>
          <dd className="text-right text-ink-faint">Closed</dd>
        </div>
      </dl>
    );
  }

  return (
    <dl className={compact ? "text-sm" : ""}>
      {business.hours.map(({ day, spans }) => {
        const closed = spans.length === 0;
        return (
          <div
            key={day}
            className="flex items-baseline justify-between gap-6 border-b border-rule/70 py-2 last:border-0"
          >
            <dt className={closed ? "text-ink-faint" : "text-ink"}>{day}</dt>
            <dd className={`text-right tabular-nums ${closed ? "text-ink-faint" : "text-ink-soft"}`}>
              {closed ? (
                "Closed"
              ) : (
                spans.map((span) => (
                  <span key={span} className="block whitespace-nowrap">
                    {span}
                  </span>
                ))
              )}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}
