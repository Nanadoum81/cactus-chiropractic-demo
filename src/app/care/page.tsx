import Link from "next/link";
import type { Metadata } from "next";
import { business, careAreas } from "@/data/business";
import PhotoSlot from "@/components/PhotoSlot";

export const metadata: Metadata = {
  title: "Care",
  description:
    `Chiropractic adjustment, care after an auto accident including whiplash and soft-tissue injury, and massage therapy — offered at ${business.name} in Peoria, Arizona.`,
  alternates: { canonical: "/care" },
};

export default function CarePage() {
  return (
    <>
      <section className="mx-auto max-w-6xl px-4 pb-16 pt-14 sm:px-6 sm:pt-20 lg:px-10 lg:pt-24">
        <p className="eyebrow">Care</p>
        <h1 className="mt-5 max-w-3xl font-display text-[2.5rem] leading-[1.08] text-ink sm:text-6xl">
          Three things, done properly.
        </h1>
        <p className="prose-measure-wide mt-7 text-lg leading-relaxed text-ink-soft">
          This is a small practice, and it does not pretend to be a wellness centre. What
          follows is what Cactus Chiropractic actually offers. If what you need is not on
          this page, call and ask — you will get a straight answer, including a referral
          elsewhere if that is the right answer.
        </p>
      </section>

      {careAreas.map((area, i) => (
        <section
          key={area.slug}
          id={area.slug}
          className={i % 2 === 0 ? "border-y border-rule bg-paper-warm" : ""}
        >
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-10 lg:py-24">
            <div className={`grid gap-10 lg:grid-cols-12 lg:gap-16 ${i % 2 === 1 ? "lg:[direction:rtl]" : ""}`}>
              <div className="lg:col-span-7 lg:[direction:ltr]">
                <span className="font-display text-sm text-clay-deep">0{i + 1}</span>
                <h2 className="mt-3 font-display text-3xl leading-tight text-ink sm:text-[2.5rem]">
                  {area.title}
                </h2>
                <p className="prose-measure-wide mt-4 font-display text-xl italic leading-relaxed text-clay-deep">
                  {area.standfirst}
                </p>
                {area.body.map((p) => (
                  <p key={p.slice(0, 24)} className="prose-measure-wide mt-5 text-ink-soft">
                    {p}
                  </p>
                ))}
              </div>
              <div className="lg:col-span-5 lg:[direction:ltr]">
                <PhotoSlot
                  ratio="3 / 4"
                  tone={i === 1 ? "sage" : "clay"}
                  brief={
                    i === 0
                      ? "The adjusting table, lit by daylight, unoccupied. Calm and clean — not clinical."
                      : i === 1
                        ? "A detail from the office: the front desk, a corner of the waiting area, or the file wall. Something that reads as a real, long-running practice."
                        : "The massage room, or a neutral detail from it. No stock imagery of hands on a back."
                  }
                />
              </div>
            </div>
          </div>
        </section>
      ))}

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-10 lg:py-24">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <h2 className="font-display text-3xl leading-tight text-ink sm:text-4xl">
              Questions the office answers directly
            </h2>
          </div>
          <div className="lg:col-span-7">
            <dl>
              {[
                {
                  q: "Do you take my insurance?",
                  a: "Call the office and ask. Coverage varies plan by plan and year by year, and it would be careless to publish a list on a webpage that might be out of date by the time you read it.",
                },
                {
                  q: "What does a visit cost?",
                  a: "The office will tell you over the phone, including what a first visit involves. Rates are not published here for the same reason.",
                },
                {
                  q: "I was in an accident. What do I bring?",
                  a: "Call, and the office will tell you exactly what it needs. Documents can also be faxed to " + business.fax.display + ".",
                },
                {
                  q: "Can I book massage therapy on its own?",
                  a: "Yes. Ask when you call or send a request, and note it in the message.",
                },
                {
                  q: "I am nervous about being adjusted.",
                  a: "Say so. It is the single most common thing patients say here, and the examination and conversation come before anything else regardless.",
                },
              ].map(({ q, a }) => (
                <div key={q} className="border-t border-rule py-6 last:border-b">
                  <dt className="font-display text-xl text-ink">{q}</dt>
                  <dd className="prose-measure-wide mt-2 text-ink-soft">{a}</dd>
                </div>
              ))}
            </dl>

            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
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
