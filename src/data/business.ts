/**
 * The single source of business fact for this site.
 *
 * Every address, phone number, hour, service and name rendered anywhere in the
 * application reads from this file. Nothing is duplicated into a component, so
 * when the practice confirms a change there is exactly one place to change it.
 *
 * Each block below carries the provenance of the fact it holds. The rule this
 * site was built under: if research could not verify it, it is not here, and
 * it does not appear on a page. See research/cactus-source-of-truth.md.
 */

export const business = {
  /** NPPES organizational NPI 1538267760. */
  legalName: "Cactus Chiropractic Clinic LLC",
  /** The name the practice uses publicly, on its own former site and in every listing. */
  name: "Cactus Chiropractic Clinic",
  shortName: "Cactus Chiropractic",

  address: {
    line1: "8426 W Peoria Ave",
    line2: "Suite B",
    city: "Peoria",
    state: "AZ",
    postalCode: "85345",
    country: "US",
    /** Peoria, AZ city centre coordinates are not the clinic's; no verified
     *  geocode is published, so none is asserted in structured data. */
  },

  /** NPPES + the practice's own published materials agree on both. */
  phone: { display: "(623) 979-3998", href: "tel:+16239793998", e164: "+16239793998" },
  fax: { display: "(623) 878-5976" },

  /** Archived practice website + Healthgrades + Fresha. Closed Thursday. */
  hours: [
    { day: "Monday", spans: ["8:00 AM – 12:00 PM", "1:45 PM – 6:00 PM"] },
    { day: "Tuesday", spans: ["8:00 AM – 12:00 PM"] },
    { day: "Wednesday", spans: ["8:00 AM – 12:00 PM", "1:45 PM – 6:00 PM"] },
    { day: "Thursday", spans: [] },
    { day: "Friday", spans: ["8:00 AM – 12:00 PM", "1:45 PM – 6:00 PM"] },
    { day: "Saturday", spans: [] },
    { day: "Sunday", spans: [] },
  ],

  /** Schema.org openingHours, derived from the same rows above. */
  hoursSchema: [
    "Mo 08:00-12:00",
    "Mo 13:45-18:00",
    "Tu 08:00-12:00",
    "We 08:00-12:00",
    "We 13:45-18:00",
    "Fr 08:00-12:00",
    "Fr 13:45-18:00",
  ],

  doctor: {
    /** NPPES individual NPI 1497865661; organizational record names her as owner. */
    name: "Catherine A. DeVore-Meehan",
    credential: "D.C.",
    shortName: "Dr. DeVore-Meehan",
    role: "Chiropractor and owner",
    /** No school, graduation year, technique certification or award is
     *  published anywhere we could verify, so none is claimed. */
  },

  /**
   * A claim the practice itself published ("Over Thirty Years of Chiropractic
   * Care") on a website that has since gone offline. It is almost certainly
   * true, but "almost certainly" is not the standard this build holds itself
   * to. It stays off until the owner confirms a founding year on the call.
   */
  longevity: {
    publish: false as boolean,
    /** Set alongside publish: true once confirmed, e.g. "since 1992". */
    line: "",
  },
} as const;

export const addressLine = `${business.address.line1}, ${business.address.line2}`;
export const cityLine = `${business.address.city}, ${business.address.state} ${business.address.postalCode}`;
export const fullAddress = `${addressLine}, ${cityLine}`;

export const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
  `${business.name}, ${fullAddress}`,
)}`;

/**
 * Care offered. Each entry is drawn from the practice's own published
 * description of its services. Nothing here names a technique, a modality, a
 * condition or an outcome, because none of those were verifiable.
 */
export const careAreas = [
  {
    slug: "chiropractic",
    title: "Chiropractic adjustment",
    standfirst: "The core of the practice, and what most patients come in for.",
    body: [
      "Dr. DeVore-Meehan sees patients for the ordinary complaints that bring people to a chiropractor — a back that has stopped cooperating, a neck that will not turn, stiffness that has outstayed its welcome. She examines, she explains what she finds, and she adjusts.",
      "What that looks like depends entirely on the person in front of her. There is no standard programme here and no volume to get through: this is a single-doctor office, so the person who examines you is the person who treats you, every visit.",
    ],
  },
  {
    slug: "auto-accident",
    title: "After an auto accident",
    standfirst: "Whiplash and soft-tissue injury care — including the paperwork.",
    body: [
      "Collisions leave people sore, rattled, and suddenly responsible for a stack of correspondence. The practice sees patients for whiplash and soft-tissue injuries following an accident, and handles the part most people dread: it explains the course of care and corresponds with the insurance carrier on the patient's behalf.",
      "If you were in an accident, the office can tell you over the phone what to bring and what it will need from you. Records can be faxed directly to the clinic.",
    ],
  },
  {
    slug: "massage",
    title: "Massage therapy",
    standfirst: "Available in the same office, for muscular pain and mobility.",
    body: [
      "Massage therapy is offered on site, used to ease muscular pain and improve how freely the spine moves. Some patients book it alongside chiropractic care; some book it on its own.",
      "Availability and current rates are set by the office — call and ask, and you will get a straight answer rather than a menu that went stale two years ago.",
    ],
  },
] as const;

/**
 * The first-visit sequence. Deliberately describes only what any chiropractic
 * office must do — talk, examine, explain — and stops short of naming a
 * procedure, an imaging step or a treatment plan structure that research could
 * not confirm this practice uses.
 */
export const firstVisit = [
  {
    step: "Get in touch",
    body: "Call the office, or send an appointment request from this site. The request form takes about a minute and does not ask for anything medical.",
  },
  {
    step: "Find a time",
    body: "Someone from the practice gets back to you the way you asked to be reached — a call, a text, or an email — to settle on a day and time that works.",
  },
  {
    step: "Arrive and talk",
    body: "The visit starts with a conversation. What is bothering you, how long it has been going on, what makes it worse, what you have already tried. Nothing happens to you before this part.",
  },
  {
    step: "An examination",
    body: "Dr. DeVore-Meehan examines you to understand what she is dealing with. She will tell you what she is checking and why as she goes.",
  },
  {
    step: "What she recommends, and what you decide",
    body: "She explains what she found in plain language and what she would suggest. You are free to ask questions, take time, or say no. Nothing is done without your agreement.",
  },
] as const;

/**
 * Review themes, not review counts. Drawn from publicly posted patient reviews
 * across Superpages, Healthgrades and RateMDs listings. No star rating and no
 * review count appears anywhere on this site — see source-of-truth §6.
 */
export const reviewThemes = [
  {
    theme: "Gentle",
    body: "The word that recurs most often. Patients who describe themselves as nervous about being adjusted write about being handled carefully and without hurry.",
  },
  {
    theme: "Compassionate",
    body: "Reviewers repeatedly describe Dr. DeVore-Meehan as kind and genuinely invested in the people she treats, rather than efficient with them.",
  },
  {
    theme: "Well trained",
    body: "Alongside the warmth, patients note competence — the sense of being in the hands of someone who knows precisely what she is doing.",
  },
  {
    theme: "A small, professional office",
    body: "Reviews describe a professional practice where staff go out of their way, and where you are seen by the doctor rather than processed by a clinic.",
  },
] as const;

/**
 * One publicly posted review, used verbatim and attributed to its source.
 * Lightly trimmed only for punctuation. A second public review exists but
 * describes a clinical outcome, so it is deliberately not reproduced here.
 */
export const patientVoice = {
  quote:
    "A very professional office. They went out of their way to help when I hurt so badly. Dr. Devore is kind, compassionate and well trained. I definitely would recommend Dr. Devore and Cactus Chiropractic Clinic for chiropractic care.",
  attribution: "Patient review published on Superpages",
} as const;

export const nav = [
  { href: "/", label: "Home" },
  { href: "/care", label: "Care" },
  { href: "/new-patients", label: "New Patients" },
  { href: "/about", label: "About" },
  { href: "/reviews", label: "Reviews" },
] as const;

export const CTA = {
  primary: { href: "/request-appointment", label: "Request an appointment" },
  secondary: { href: business.phone.href, label: `Call ${business.phone.display}` },
} as const;

/**
 * Absolute base URL — canonicals, Open Graph and the sitemap.
 *
 * The fallback is the Blair-controlled preview this demo is deployed to. At
 * launch this is set to the practice's own domain via NEXT_PUBLIC_SITE_URL,
 * once that domain is confirmed as theirs.
 */
export const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
  "https://cactus-chiropractic-demo-emmanuel-nanandoums-projects.vercel.app";
