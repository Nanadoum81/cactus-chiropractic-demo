import Link from "next/link";
import { addressLine, business, cityLine, mapsUrl, nav } from "@/data/business";
import Hours from "@/components/Hours";

export default function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-24 border-t border-rule bg-paper-deep">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-10">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="font-display text-3xl leading-tight text-ink">
              Cactus Chiropractic Clinic
            </p>
            <address className="mt-5 not-italic text-ink-soft">
              <a href={mapsUrl} target="_blank" rel="noreferrer" className="block hover:text-clay-deep">
                {addressLine}
                <br />
                {cityLine}
              </a>
              <a href={business.phone.href} className="tap-link mt-4 text-ink hover:text-clay-deep">
                {business.phone.display}
              </a>
              <span className="mt-1 block text-sm text-ink-faint">
                Fax {business.fax.display}
              </span>
            </address>
          </div>

          <div className="md:col-span-4">
            <h2 className="eyebrow">Office hours</h2>
            <div className="mt-4">
              <Hours summary />
            </div>
          </div>

          <div className="md:col-span-3">
            <h2 className="eyebrow">Pages</h2>
            <ul className="mt-4 space-y-2.5">
              {nav.slice(1).map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="tap-link text-ink-soft hover:text-clay-deep">
                    {item.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/request-appointment" className="tap-link text-ink-soft hover:text-clay-deep">
                  Request an appointment
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="rule mt-14 pt-6">
          <p className="text-sm text-ink-faint">
            © {year} {business.legalName}. Information on this site is general and is not
            medical advice, diagnosis, or treatment. Chiropractic care is not a substitute for
            the care of your physician. Please speak with {business.doctor.shortName} about your
            individual situation.
          </p>
        </div>
      </div>
    </footer>
  );
}
