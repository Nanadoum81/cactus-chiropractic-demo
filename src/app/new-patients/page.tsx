import Link from "next/link";
import type { Metadata } from "next";
import { addressLine, business, cityLine, firstVisit, mapsUrl } from "@/data/business";
import Hours from "@/components/Hours";
import PhotoSlot from "@/components/PhotoSlot";

export const metadata: Metadata = {
  title: "New Patients",
  description:
    `What happens on a first visit to ${business.name} in Peoria, Arizona — how to get in touch, what the visit involves, and what to bring. Request an appointment or call ${business.phone.display}.`,
  alternates: { canonical: "/new-patients" },
};

export default function NewPatientsPage() {
  return (
    <>
      <section className="mx-auto max-w-6xl px-4 pb-16 pt-14 sm:px-6 sm:pt-20 lg:px-10 lg:pt-24">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-7">
            <p className="eyebrow">New patients</p>
            <h1 className="mt-5 font-display text-[2.5rem] leading-[1.08] text-ink sm:text-6xl">
              Nothing about this should be a surprise.
            </h1>
            <p className="prose-measure-wide mt-7 text-lg leading-relaxed text-ink-soft">
              Most people who put off seeing a chiropractor are not avoiding the care. They
              are avoiding not knowing what they are walking into. So here is the entire
              visit, step by step, before you commit to anything.
            </p>
          </div>
          <div className="lg:col-span-5">
            <PhotoSlot
              ratio="4 / 5"
              tone="sage"
              brief="The waiting area or the door into Suite B, as a patient first sees it. Quiet, tidy, empty of people."
            />
          </div>
        </div>
      </section>

      <section className="border-y border-rule bg-paper-warm">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-10 lg:py-24">
          <h2 className="font-display text-3xl leading-tight text-ink sm:text-4xl">
            From the first call to walking out
          </h2>

          <ol className="mt-12 grid gap-px bg-rule md:grid-cols-5">
            {firstVisit.map((s, i) => (
              <li key={s.step} className="bg-paper-warm py-7 md:px-5">
                <span className="font-display text-sm text-clay-deep tabular-nums">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-3 font-display text-xl leading-snug text-ink">{s.step}</h3>
                <p className="mt-3 text-sm leading-relaxed text-ink-soft">{s.body}</p>
              </li>
            ))}
          </ol>

          <p className="prose-measure-wide mt-10 text-sm text-ink-faint">
            Every practice works a little differently, and the specifics of your visit are
            set by Dr. DeVore-Meehan once she has examined you. The sequence above is what
            you can count on: you talk first, you are examined, and you are told what she
            found before anything else happens.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-10 lg:py-24">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-6">
            <h2 className="font-display text-3xl leading-tight text-ink sm:text-4xl">
              Worth having with you
            </h2>
            <ul className="mt-8">
              {[
                {
                  t: "Your ID and your insurance card",
                  d: "Bring them even if you are not sure the plan applies — the office can check far faster with the card in hand.",
                },
                {
                  t: "The short version of the story",
                  d: "When it started, what you were doing, what makes it worse, and anything you have already tried.",
                },
                {
                  t: "Anything from an accident",
                  d: "A claim number, an adjuster's details, a police report. These can also be faxed ahead to " + business.fax.display + ".",
                },
                {
                  t: "Clothes you can move in",
                  d: "Nothing special is required. Comfortable is enough.",
                },
              ].map(({ t, d }) => (
                <li key={t} className="border-t border-rule py-5 last:border-b">
                  <h3 className="font-display text-lg text-ink">{t}</h3>
                  <p className="mt-1.5 text-ink-soft">{d}</p>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-6">
            <div className="border border-rule bg-paper-deep p-7 sm:p-9">
              <p className="eyebrow">Getting here</p>
              <address className="mt-4 not-italic text-lg text-ink">
                {addressLine}
                <br />
                {cityLine}
              </address>
              <a
                href={mapsUrl}
                target="_blank"
                rel="noreferrer"
                className="tap-link mt-3 text-sm text-clay-deep underline underline-offset-4"
              >
                Open in Maps
              </a>

              <div className="rule mt-7 pt-7">
                <p className="eyebrow">When the office is open</p>
                <div className="mt-4">
                  <Hours compact />
                </div>
              </div>

              <div className="rule mt-7 pt-7">
                <p className="text-ink-soft">
                  Requests sent through this site are answered when the office next opens.
                  If it is urgent, calling is faster.
                </p>
                <div className="mt-6 flex flex-col gap-3">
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
        </div>
      </section>
    </>
  );
}
