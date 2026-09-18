import Link from "next/link";
import type { Metadata } from "next";
import { business, patientVoice } from "@/data/business";
import PhotoSlot from "@/components/PhotoSlot";

export const metadata: Metadata = {
  title: "About",
  description:
    `${business.doctor.name}, ${business.doctor.credential}, owns and practises at ${business.name} on W Peoria Ave in Peoria, Arizona — a single-doctor chiropractic office.`,
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <>
      {/* Name and role, at the scale they deserve. No card, no grid, no badge. */}
      <section className="mx-auto max-w-6xl px-4 pb-14 pt-14 sm:px-6 sm:pt-20 lg:px-10 lg:pt-28">
        <p className="eyebrow">The doctor</p>
        <h1 className="mt-6 font-display text-[3rem] leading-[0.98] text-ink sm:text-7xl lg:text-[5.5rem]">
          Catherine
          <br />
          DeVore-Meehan,
          <span className="text-clay-deep"> D.C.</span>
        </h1>
        <p className="mt-7 max-w-xl font-display text-xl italic leading-relaxed text-ink-soft sm:text-2xl">
          Chiropractor. Owner. The only doctor in the building.
        </p>
      </section>

      <section className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-10">
        <PhotoSlot
          ratio="16 / 9"
          tone="clay"
          brief={`A wide portrait of Dr. DeVore-Meehan in her own office. This is the most important photograph on the site and the one thing that cannot be designed around — no image of her exists publicly, and this build will not invent one.`}
        />
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-10 lg:py-24">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-7">
            <p className="prose-measure-wide font-display text-2xl leading-[1.5] text-ink sm:text-[1.75rem]">
              Cactus Chiropractic Clinic is hers — she is listed as its owner on the
              federal provider record, and she is the clinician it exists around.
            </p>

            <p className="prose-measure-wide mt-8 text-ink-soft">
              That arrangement explains most of what patients notice about the place. There
              is no schedule to feed and no associate to hand you to. When you book here,
              you book her. When you come back, it is still her, and she already knows what
              she found last time.
            </p>

            <p className="prose-measure-wide mt-5 text-ink-soft">
              The reviews patients have left over the years land on the same handful of
              words, which is unusual: gentle, compassionate, professional, well trained.
              Two of those are about manner and two are about skill, and it is the
              combination that keeps showing up. People write about being treated carefully
              by someone who plainly knows what she is doing.
            </p>

            <p className="prose-measure-wide mt-5 text-ink-soft">
              Practically, that matters most to the patients who arrive uneasy — the ones
              who have heard something alarming about being adjusted, or who have put this
              off for a year, or who are sore and rattled after a collision and now have an
              insurance company to deal with on top of it. Those are the people this office
              is set up for.
            </p>

            <p className="prose-measure-wide mt-5 text-ink-soft">
              The practice sits in a suite on W Peoria Ave, and it has been part of this
              stretch of the West Valley for a long time. It is not a franchise, it is not
              a chain, and it does not keep chain hours: mornings and afternoons Monday,
              Wednesday and Friday, a half day Tuesday, closed Thursday. A small practice,
              run on purpose.
            </p>
          </div>

          <aside className="lg:col-span-5">
            <figure className="border-l-2 border-clay-deep pl-6">
              <blockquote className="font-display text-xl leading-[1.5] text-ink">
                “{patientVoice.quote}”
              </blockquote>
              <figcaption className="mt-4 text-sm text-ink-faint">
                {patientVoice.attribution}
              </figcaption>
            </figure>

            <div className="rule mt-10 pt-8">
              <p className="text-ink-soft">
                Credentials, training and the year the practice opened are deliberately not
                listed on this page. They belong to her to state, not to a website to
                assume.
              </p>
            </div>
          </aside>
        </div>
      </section>

      <section className="border-t border-rule bg-paper-warm">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-10 lg:py-20">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <h2 className="max-w-xl font-display text-3xl leading-tight text-ink sm:text-4xl">
              If any of that sounds like the kind of care you have been looking for
            </h2>
            <div className="flex flex-col gap-3 sm:flex-row lg:shrink-0">
              <Link href="/request-appointment" className="btn btn-primary">
                Request an appointment
              </Link>
              <a href={business.phone.href} className="btn btn-secondary">
                Call {business.phone.display}
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
