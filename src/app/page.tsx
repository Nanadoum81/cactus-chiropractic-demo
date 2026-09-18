import Link from "next/link";
import type { Metadata } from "next";
import {
  addressLine,
  business,
  careAreas,
  cityLine,
  firstVisit,
  mapsUrl,
  patientVoice,
} from "@/data/business";
import Hours from "@/components/Hours";
import PhotoSlot from "@/components/PhotoSlot";
import LocalBusinessSchema from "@/components/LocalBusinessSchema";

export const metadata: Metadata = {
  title: `Chiropractor in Peoria, AZ — ${business.name}`,
  description:
    `An independent chiropractic practice on W Peoria Ave. ${business.doctor.shortName} sees patients for chiropractic adjustment, auto-accident care and massage therapy. Request an appointment or call ${business.phone.display}.`,
  alternates: { canonical: "/" },
};

export default function HomePage() {
  return (
    <>
      <LocalBusinessSchema />

      {/* ── Who they are ─────────────────────────────────────────────── */}
      <section className="mx-auto max-w-6xl px-4 pb-20 pt-14 sm:px-6 sm:pt-20 lg:px-10 lg:pb-28 lg:pt-24">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-7">
            <p className="eyebrow">Peoria, Arizona · W Peoria Ave at 84th</p>
            <h1 className="mt-5 font-display text-[2.75rem] leading-[1.05] text-ink sm:text-6xl lg:text-[4.25rem]">
              A chiropractor who
              <br className="hidden sm:block" /> takes her time.
            </h1>
            <p className="prose-measure-wide mt-7 text-lg leading-relaxed text-ink-soft sm:text-xl">
              Cactus Chiropractic is a single-doctor practice in Peoria. The person who
              examines you is the person who treats you, at every visit — which is the
              whole reason patients who are nervous about being adjusted tend to end up
              here.
            </p>

            <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link href="/request-appointment" className="btn btn-primary">
                Request an appointment
              </Link>
              <a href={business.phone.href} className="btn btn-secondary">
                Call {business.phone.display}
              </a>
            </div>

            <p className="mt-5 text-sm text-ink-faint">
              Open Monday, Wednesday and Friday, mornings on Tuesday. Closed Thursday.
            </p>
          </div>

          <div className="lg:col-span-5">
            <PhotoSlot
              ratio="4 / 5"
              tone="clay"
              brief="The treatment room, or the front of the office on W Peoria Ave — daylight, no people in frame. This is the first thing a nervous patient will look at."
            />
          </div>
        </div>
      </section>

      {/* ── Why a patient should feel comfortable ────────────────────── */}
      <section className="border-y border-rule bg-paper-warm">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-10 lg:py-28">
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-4">
              <h2 className="font-display text-3xl leading-tight text-ink sm:text-4xl">
                What it is like to be a patient here
              </h2>
            </div>
            <div className="grid gap-10 lg:col-span-8 sm:grid-cols-2">
              <div>
                <h3 className="font-display text-xl text-ink">One doctor, start to finish</h3>
                <p className="mt-3 text-ink-soft">
                  There is no rotation of providers and no handing you off. Dr.
                  DeVore-Meehan takes the history, does the examination, and does the
                  adjusting herself.
                </p>
              </div>
              <div>
                <h3 className="font-display text-xl text-ink">You are told what is happening</h3>
                <p className="mt-3 text-ink-soft">
                  Before anything is done, she explains what she found and what she
                  would suggest. Questions are welcome at any point — most people
                  have several.
                </p>
              </div>
              <div>
                <h3 className="font-display text-xl text-ink">A small office, not a clinic floor</h3>
                <p className="mt-3 text-ink-soft">
                  Independent, locally owned, and deliberately unhurried. Patients
                  consistently describe the office as professional and willing to go
                  out of its way.
                </p>
              </div>
              <div>
                <h3 className="font-display text-xl text-ink">Nothing happens without your say</h3>
                <p className="mt-3 text-ink-soft">
                  If you would rather talk through an approach before trying it, that
                  is a normal conversation to have here — and a common one.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── What they help with ──────────────────────────────────────── */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-10 lg:py-28">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <h2 className="font-display text-3xl leading-tight text-ink sm:text-4xl">
            Three reasons people come in
          </h2>
          <Link href="/care" className="tap-link text-sm text-clay-deep underline underline-offset-4">
            More about care
          </Link>
        </div>

        <div className="mt-12 grid gap-px bg-rule sm:grid-cols-3">
          {careAreas.map((area, i) => (
            <article key={area.slug} className="bg-paper px-0 pb-8 sm:px-7 sm:py-8">
              <span className="font-display text-sm text-clay-deep">0{i + 1}</span>
              <h3 className="mt-3 font-display text-2xl leading-snug text-ink">{area.title}</h3>
              <p className="mt-3 text-ink-soft">{area.standfirst}</p>
            </article>
          ))}
        </div>

        <p className="prose-measure-wide mt-10 text-sm text-ink-faint">
          Chiropractic care is not a substitute for medical care, and no outcome can be
          promised. What the practice can tell you is what it found and what it would
          suggest — the rest is a conversation.
        </p>
      </section>

      {/* ── Meet the doctor ──────────────────────────────────────────── */}
      <section className="border-y border-rule bg-sage-wash">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-10 lg:py-28">
          <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-5">
              <PhotoSlot
                ratio="1 / 1"
                tone="paper"
                brief={`A portrait of ${business.doctor.name}, ${business.doctor.credential} — in the office, natural light, looking at the camera. No photograph of her is published anywhere, so this slot stays empty until the practice supplies one.`}
              />
            </div>
            <div className="lg:col-span-7">
              <p className="eyebrow">The doctor</p>
              <h2 className="mt-4 font-display text-4xl leading-tight text-ink sm:text-5xl">
                {business.doctor.name}, {business.doctor.credential}
              </h2>
              <p className="prose-measure-wide mt-6 text-lg leading-relaxed text-ink-soft">
                She owns this practice and she runs it. That is not a detail — it is the
                reason the office works the way it does, and the reason the reviews read
                the way they do.
              </p>
              <Link
                href="/about"
                className="tap-link mt-7 border-b border-clay-deep pb-1 text-sm font-semibold text-clay-deep"
              >
                Read more about Dr. DeVore-Meehan
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── First visit ──────────────────────────────────────────────── */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-10 lg:py-28">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <h2 className="font-display text-3xl leading-tight text-ink sm:text-4xl">
              If you have never seen a chiropractor before
            </h2>
            <p className="prose-measure mt-6 text-ink-soft">
              The uncertainty is usually worse than the visit. Here is the whole of it,
              in order, so there is nothing left to guess at.
            </p>
            <Link
              href="/new-patients"
              className="tap-link mt-6 border-b border-clay-deep pb-1 text-sm font-semibold text-clay-deep"
            >
              The full first-visit walkthrough
            </Link>
          </div>

          <ol className="lg:col-span-7">
            {firstVisit.map((s, i) => (
              <li key={s.step} className="grid grid-cols-[2.5rem_1fr] gap-4 border-t border-rule py-6 last:border-b">
                <span className="pt-1 font-display text-base text-clay-deep tabular-nums">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div>
                  <h3 className="font-display text-xl text-ink">{s.step}</h3>
                  <p className="mt-2 text-ink-soft">{s.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ── Patient experience ───────────────────────────────────────── */}
      <section className="border-y border-rule bg-paper-warm">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-10 lg:py-28">
          <figure className="mx-auto max-w-3xl text-center">
            <blockquote className="font-display text-2xl leading-[1.45] text-ink sm:text-[2rem]">
              “{patientVoice.quote}”
            </blockquote>
            <figcaption className="mt-7 text-sm text-ink-faint">
              {patientVoice.attribution}
            </figcaption>
          </figure>
          <div className="mt-12 text-center">
            <Link href="/reviews" className="tap-link text-sm text-clay-deep underline underline-offset-4">
              What patients consistently say
            </Link>
          </div>
        </div>
      </section>

      {/* ── Location, hours, conversion ──────────────────────────────── */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-10 lg:py-28">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <p className="eyebrow">Find the office</p>
            <h2 className="mt-4 font-display text-3xl leading-tight text-ink sm:text-4xl">
              On W Peoria Ave, Suite B
            </h2>
            <address className="mt-6 not-italic text-lg text-ink-soft">
              {addressLine}
              <br />
              {cityLine}
            </address>
            <div className="mt-6 flex flex-col gap-2">
              <a href={business.phone.href} className="tap-link text-lg text-ink hover:text-clay-deep">
                {business.phone.display}
              </a>
              <a
                href={mapsUrl}
                target="_blank"
                rel="noreferrer"
                className="tap-link text-sm text-clay-deep underline underline-offset-4"
              >
                Open in Maps
              </a>
            </div>

            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <Link href="/request-appointment" className="btn btn-primary">
                Request an appointment
              </Link>
              <a href={business.phone.href} className="btn btn-secondary">
                Call the office
              </a>
            </div>
          </div>

          <div className="lg:col-span-7">
            <p className="eyebrow">Hours</p>
            <div className="mt-4">
              <Hours />
            </div>
            <p className="mt-5 text-sm text-ink-faint">
              The office closes between noon and 1:45, and is closed Thursdays. An
              appointment request sent outside those hours is answered as soon as the
              office opens.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
