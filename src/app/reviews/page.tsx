import Link from "next/link";
import type { Metadata } from "next";
import { business, patientVoice, reviewThemes } from "@/data/business";

export const metadata: Metadata = {
  title: "Reviews",
  description:
    `What patients consistently say about ${business.doctor.shortName} and ${business.name} in Peoria, Arizona — drawn from publicly posted reviews.`,
  alternates: { canonical: "/reviews" },
};

export default function ReviewsPage() {
  return (
    <>
      <section className="mx-auto max-w-6xl px-4 pb-14 pt-14 sm:px-6 sm:pt-20 lg:px-10 lg:pt-24">
        <p className="eyebrow">Reviews</p>
        <h1 className="mt-5 max-w-3xl font-display text-[2.5rem] leading-[1.08] text-ink sm:text-6xl">
          The same four things, over and over.
        </h1>
        <p className="prose-measure-wide mt-7 text-lg leading-relaxed text-ink-soft">
          Patients have been leaving reviews of this practice on public sites for years.
          What is striking is not the volume — it is the consistency. Read enough of them
          and the same vocabulary keeps surfacing.
        </p>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6 lg:px-10 lg:pb-24">
        <dl className="border-t border-rule">
          {reviewThemes.map((t) => (
            <div
              key={t.theme}
              className="grid gap-3 border-b border-rule py-8 md:grid-cols-12 md:gap-10"
            >
              <dt className="font-display text-2xl leading-tight text-ink md:col-span-4 lg:text-3xl">
                {t.theme}
              </dt>
              <dd className="prose-measure-wide text-ink-soft md:col-span-8">{t.body}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="border-y border-rule bg-paper-warm">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-10 lg:py-24">
          <figure className="mx-auto max-w-3xl">
            <p className="eyebrow text-center">In a patient&rsquo;s own words</p>
            <blockquote className="mt-7 text-center font-display text-2xl leading-[1.45] text-ink sm:text-[2rem]">
              “{patientVoice.quote}”
            </blockquote>
            <figcaption className="mt-7 text-center text-sm text-ink-faint">
              {patientVoice.attribution}
            </figcaption>
          </figure>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-10 lg:py-20">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-7">
            <h2 className="font-display text-2xl leading-tight text-ink sm:text-3xl">
              Why there is no star rating on this page
            </h2>
            <p className="prose-measure-wide mt-5 text-ink-soft">
              Review scores are scattered across half a dozen directories, several of which
              carry outdated hours and dead links to websites this practice no longer uses.
              Averaging them into a number and printing it here would look impressive and
              mean very little.
            </p>
            <p className="prose-measure-wide mt-4 text-ink-soft">
              So this page does what can be done honestly: it describes what patients
              repeatedly say, and it quotes one of them directly, with the source named. If
              you want to read the reviews yourself, search the practice by name — they are
              public, and they say the same things this page does.
            </p>
            <p className="prose-measure-wide mt-4 text-ink-soft">
              And if you have been treated here, the most useful thing you can do for the
              next nervous patient is leave a review of your own.
            </p>
          </div>

          <div className="lg:col-span-5">
            <div className="border border-rule bg-paper-deep p-7 sm:p-9">
              <h2 className="font-display text-2xl leading-tight text-ink">
                Ready when you are
              </h2>
              <p className="mt-3 text-ink-soft">
                A request takes about a minute, and you choose how you would like to be
                reached.
              </p>
              <div className="mt-7 flex flex-col gap-3">
                <Link href="/request-appointment" className="btn btn-primary w-full">
                  Request an appointment
                </Link>
                <a href={business.phone.href} className="btn btn-secondary w-full">
                  Call {business.phone.display}
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
