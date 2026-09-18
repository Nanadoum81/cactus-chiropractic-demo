import type { Metadata } from "next";
import { addressLine, business, cityLine, mapsUrl } from "@/data/business";
import AppointmentForm from "@/components/AppointmentForm";
import Hours from "@/components/Hours";

export const metadata: Metadata = {
  title: "Request an Appointment",
  description:
    `Request an appointment with ${business.doctor.shortName} at ${business.name} in Peoria, Arizona. Takes about a minute, and you choose whether the office calls, texts or emails you back.`,
  alternates: { canonical: "/request-appointment" },
};

export default function RequestAppointmentPage() {
  return (
    <section className="mx-auto max-w-6xl px-4 pb-24 pt-14 sm:px-6 sm:pt-20 lg:px-10">
      <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-7">
          <p className="eyebrow">Request an appointment</p>
          <h1 className="mt-5 font-display text-[2.5rem] leading-[1.08] text-ink sm:text-[3.5rem]">
            Tell us how to reach you.
          </h1>
          <p className="prose-measure-wide mt-6 text-lg leading-relaxed text-ink-soft">
            This is not a booking system and it will not put anything on the schedule by
            itself. It gets your request in front of the office, and someone gets back to
            you the way you asked — so you can send it at ten at night and stop thinking
            about it.
          </p>

          <AppointmentForm />
        </div>

        <aside className="lg:col-span-5">
          <div className="border border-rule bg-paper-warm p-7 sm:p-9 lg:sticky lg:top-28">
            <h2 className="font-display text-2xl leading-tight text-ink">
              Rather just call?
            </h2>
            <p className="mt-3 text-ink-soft">
              During office hours, the telephone is still the fastest way to get a time on
              the books.
            </p>
            <a href={business.phone.href} className="btn btn-secondary mt-5 w-full">
              {business.phone.display}
            </a>

            <div className="rule mt-8 pt-7">
              <p className="eyebrow">When the office is open</p>
              <div className="mt-4">
                <Hours compact />
              </div>
            </div>

            <div className="rule mt-8 pt-7">
              <p className="eyebrow">Where to come</p>
              <address className="mt-3 not-italic text-ink-soft">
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
              <p className="mt-4 text-sm text-ink-faint">
                Records can be faxed to {business.fax.display}.
              </p>
            </div>

            <div className="rule mt-8 pt-7">
              <p className="text-sm text-ink-faint">
                This form is for scheduling only. Please keep medical details, insurance
                identifiers and other sensitive information off it — bring them with you
                instead. If this is an emergency, call 911.
              </p>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}
