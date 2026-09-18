import Link from "next/link";
import { business } from "@/data/business";

export default function NotFound() {
  return (
    <section className="mx-auto max-w-3xl px-4 py-28 sm:px-6 lg:px-10 lg:py-40">
      <p className="eyebrow">Page not found</p>
      <h1 className="mt-5 font-display text-4xl leading-tight text-ink sm:text-5xl">
        That page isn&rsquo;t here.
      </h1>
      <p className="prose-measure mt-5 text-lg text-ink-soft">
        It may have moved, or the link may have been mistyped. The office is easiest to
        reach directly.
      </p>
      <div className="mt-9 flex flex-col gap-3 sm:flex-row">
        <Link href="/request-appointment" className="btn btn-primary">
          Request an appointment
        </Link>
        <a href={business.phone.href} className="btn btn-secondary">
          Call {business.phone.display}
        </a>
      </div>
      <p className="mt-10 text-sm text-ink-faint">
        Or start again from the <Link href="/" className="underline underline-offset-4">homepage</Link>.
      </p>
    </section>
  );
}
