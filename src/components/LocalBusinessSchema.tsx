import { business, siteUrl } from "@/data/business";

/**
 * Structured data.
 *
 * Type choice: `Chiropractic` is the precise schema.org type for this
 * practice — it is a subtype of MedicalBusiness, which is itself both a
 * LocalBusiness and a MedicalOrganization, so a single node satisfies local
 * search, healthcare search and map surfaces at once. Nesting several
 * overlapping types instead would just create competing entities.
 *
 * Every property below traces to a verified fact. Notably absent, on purpose:
 * aggregateRating and review (no rating we can stand behind), priceRange (no
 * current prices), geo (no published coordinates for the suite), image (no
 * photograph of the practice), and medicalSpecialty beyond the type itself.
 */
export default function LocalBusinessSchema() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "Chiropractic",
    "@id": `${siteUrl}/#practice`,
    name: business.name,
    legalName: business.legalName,
    url: siteUrl,
    telephone: business.phone.e164,
    faxNumber: business.fax.display,
    address: {
      "@type": "PostalAddress",
      streetAddress: `${business.address.line1}, ${business.address.line2}`,
      addressLocality: business.address.city,
      addressRegion: business.address.state,
      postalCode: business.address.postalCode,
      addressCountry: business.address.country,
    },
    openingHours: business.hoursSchema,
    areaServed: [
      { "@type": "City", name: "Peoria" },
      { "@type": "City", name: "Glendale" },
      { "@type": "City", name: "Sun City" },
    ],
    employee: {
      "@type": "Person",
      name: `${business.doctor.name}, ${business.doctor.credential}`,
      jobTitle: "Chiropractor",
    },
    availableService: [
      { "@type": "MedicalTherapy", name: "Chiropractic adjustment" },
      { "@type": "MedicalTherapy", name: "Care following an auto accident" },
      { "@type": "MedicalTherapy", name: "Massage therapy" },
    ],
    potentialAction: {
      "@type": "ReserveAction",
      name: "Request an appointment",
      target: `${siteUrl}/request-appointment`,
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}
