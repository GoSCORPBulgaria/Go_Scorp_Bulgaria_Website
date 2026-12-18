# GoSCORP Bulgaria — Website Build Brief

**Purpose of this document:** a self-contained brief you can hand to a developer, a no-code builder, or an AI coding tool (e.g. Claude Code) to build GoSCORP Bulgaria's first-ever website. Content is sourced from the 2026 invitation package plus the organization's current live channels (Instagram, Linktree). Where something was ambiguous, incomplete, or is a suggestion rather than a confirmed decision, it's flagged rather than guessed.

**Design/style/feature specifics** (visual direction, UX preferences, feature list) will be shared separately by the project owner in more detail — this brief covers content, structure, and information architecture, and gives a provisional visual baseline drawn from the existing invitation package.

---

## 1. Project Context

- **The organization has no website today.** GoSCORP Bulgaria currently communicates entirely through Instagram (**@goscorp_bulgaria**) and a Linktree (**linktr.ee/goscorpbulgaria**), which links out to a Google Drive PDF (the invitation package) and a Google Form (the application form) for each year's edition.
- **The goal is a state-of-the-art, brand-new website** — a real home base that replaces ad-hoc social posts and hosted-elsewhere documents/forms with a proper, permanent site.
- **Critical requirement: this is not a single-event microsite.** GoSCORP Bulgaria runs every year, and the 2026 edition ("Health, Humanity, and Resilience through the Lenses of Disaster Medicine and Human Rights") is only this year's content. The site must be built as a **long-term, reusable platform** — future OC teams should be able to update it for 2027, 2028, etc. without a rebuild. Treat everything year-specific (dates, cities, fee, team, theme, agenda) as **data to be swapped out**, not as hardcoded page content. Section 5 below covers this in detail.

---

## 2. Current Digital Presence (for reference / continuity)

| Channel | Link | Notes |
|---|---|---|
| Instagram | instagram.com/goscorp_bulgaria | Primary channel today; should be linked prominently from the new site, not replaced |
| Linktree | linktr.ee/goscorpbulgaria | Current "link in bio" hub; the new site should eventually supersede this, but keep it linked during the transition |
| Invitation package (PDF) | hosted on Google Drive, linked from Linktree | Source for most of this brief's content (2026 edition) |
| Application form | Google Form, linked from Linktree (forms.gle) | This year's live application intake — see Section 6 for how to treat this |

---

## 3. Site Philosophy: Built to Last

Because this is the org's first website and needs to serve every future edition, not just 2026:

- **Separate "evergreen" content from "edition-specific" content.** Evergreen = things that don't change yearly (what GoSCORP/SCORP is, the org's mission, the general application process, brand identity, contact structure). Edition-specific = things that reset every year (theme, dates, cities, fee, team roster, daily agenda, this year's application link).
- **Make edition-specific content easy for a non-developer to update.** Next year's OC will not necessarily include the people who built the site. Whatever is built should let a future OC change the year's dates, team, fee, and theme without touching code — e.g. a structured content file (JSON/YAML/Markdown front-matter) or a lightweight CMS (Notion-as-CMS, a headless CMS, or even a well-organized `/content/editions/2027.yaml` file that a semi-technical successor could edit).
- **Plan for an edition archive from day one**, even though 2026 is the only edition that will exist at launch. A future "Past Editions" page (2026, 2027, 2028…) with short recaps and photos builds the org's track record and credibility for prospective applicants and partners — the data structure should make adding a new edition (and archiving the old one) trivial.
- **Treat the 2026 content in this brief as the first entry in that system, not as the site's permanent content.** Everywhere below marked with a 📅 icon is 2026-specific and should live in the edition data layer, not be hand-coded into page templates.

---

## 4. Known Gaps / Confirm Before Building

1. **Date inconsistency (📅 2026):** the invitation package contains conflicting ranges: 01–14 September 2026 on the cover and 31 August–13 September 2026 in the detailed agenda (Varna 31.08–03.09, Plovdiv 04.09–08.09, Sofia 09.09–13.09). Confirm the correct dates.
2. **Day-by-day agenda content (📅 2026):** the "Agenda" pages in the invitation package are image-only — no extractable schedule text. Get this from the OC directly, or transcribe it from the design file.
3. **Co-Head name discrepancy (📅 2026):** listed as "Edzhe Ahmed" on the team page and "Edzhe Berkant" on the contact page — likely the same person, confirm correct name.
4. **Ambiguous name/role pairings (📅 2026):** a few team-page name/role pairs weren't reliably matchable from the source layout — see Section 6.5, flagged inline.
5. **"Boarding (pocket money)" fee line item (📅 2026)** — unclear what this covers; confirm before publishing.
6. **Existing Google Form vs. a native site form:** decide whether the new site should embed/link the existing Google Form (fast, zero extra backend, but off-site and not reusable-by-design) or replace it with a native form on the new site (better long-term UX and data ownership, more build effort). See Section 6.
7. **No logo/brand asset files:** only a flattened cover image exists in the invitation package. Request the vector logo, and any brand/color guide, from the OC.
8. **Style/design/feature direction:** the project owner has indicated more detail is coming separately — treat Section 7 (Brand & Visual Identity) as a placeholder baseline, not final direction.

---

## 5. Content Architecture (evergreen vs. edition-specific)

Recommended data model — this is the backbone that makes the site reusable:

**Evergreen (site-wide, rarely changes):**
- Organization name, logo, mascot, color palette, tone of voice
- What is GoSCORP / what is SCORP — mission and recurring objectives (the 2026 objectives listed in Section 6.2 can serve as a first draft of "what this program always aims to do," but confirm which are genuinely permanent vs. specific to the 2026 theme)
- General eligibility framework (medical students / recent graduates — likely stable year to year, confirm)
- General visa/Schengen guidance for Bulgaria (stable unless Bulgaria's Schengen status changes)
- Standing OC roles/structure (the *role titles* — Co-Head, Local Coordinator, etc. — are likely evergreen; the *people* filling them are edition-specific)
- Social/contact links (Instagram, general contact email if one exists)

**Edition-specific (one record per year, e.g. `editions/2026.yaml`):**
- Year, theme, dates
- Host cities and their order/dates
- Fee amount and what it covers
- This year's team roster (names, roles, photos)
- Daily agenda / social program activities
- This year's application form link (or native form config) and deadline
- Cancellation policy dates (the tiered refund percentages are likely a standing policy, but the specific cutoff dates are edition-specific)

**Practical implication for the build:** pages like Home, Program, Team, Fees, and Apply should pull from "the current edition" record rather than having 2026 facts written directly into the page markup/templates. This is what makes next year's update a data edit instead of a redesign.

---

## 6. Sitemap

1. **Home** — evergreen brand intro + current edition highlight banner + CTA to Apply
2. **About** — evergreen: what GoSCORP/SCORP Bulgaria is, mission, recurring objectives
3. **This Year's Program** *(current edition)* — theme, cities, dates, agenda, social program
4. **Meet the Team** *(current edition)* — this year's OC, by role/city
5. **Eligibility & Fees** — evergreen eligibility framework + current edition's fee/cost breakdown
6. **Practical Guide** — evergreen visa/logistics guidance + current edition's accommodation/transport specifics
7. **Apply** *(current edition)* — link/embed to this year's application intake
8. **Past Editions** *(archive, empty at launch but structurally ready)* — recap of previous years once they exist
9. **Contact** — evergreen contact structure + current edition's named contacts; Instagram link

---

## 6.1 Home

- Hero headline: "Pack Your Bags and come to Bulgaria" (2026's tagline — confirm whether this is a recurring tagline or edition-specific)
- Sub-headline: "3 Cities. Endless Perspectives. One Unforgettable Experience!" 📅
- Current edition highlight: dates, cities, theme, CTA "Apply Now"
- Link out to Instagram @goscorp_bulgaria

## 6.2 About (evergreen candidate — confirm which parts are truly recurring)

**2026 welcome-letter framing**, usable as a first draft of the org's voice:

> Dear SCORPions, I have the privilege of serving as Co-Head of the Organizing Committee for this year's Go-SCORP. On behalf of our entire team, it is my great pleasure to warmly invite you to the second edition of the GoSCORP Exchange Program in Bulgaria, centered around the theme "Health, Humanity, and Resilience through the Lenses of Disaster Medicine and Human Rights."
>
> This year's edition turns attention to the growing global crisis created by natural disasters and its reflection in Bulgaria. As a country of vast and varied nature — seas, mountains, plains, and lowlands — Bulgaria faces a wide range of worsening disaster risks alongside a growing healthcare access gap. The program uses Bulgaria as a model to explore how to reverse environmental issues like global warming, pollution, and urbanisation, while also improving healthcare structures to better serve a changing world.
>
> Through this exchange, participants are invited to experience Bulgarian culture and cuisine while becoming part of the effort for change.
>
> — Darko Stavrev

**2026 objectives** (by the end of the program, participants will) 📅 — review with the OC which of these are theme-specific to 2026 vs. a standing template for "what GoSCORP always delivers":
1. Gain insight into the scale of disaster risk and human rights during times of emergencies in Bulgaria.
2. Acquire knowledge on problem-solving of global healthcare issues.
3. Be able to advocate for vulnerable populations and develop leadership skills crucial for solving real-world challenges.
4. Gain an enhanced understanding of the effects of depopulation on the economic, social, and health status of citizens.
5. Develop practical skills in the medical field crucial for their future careers.

## 6.3 This Year's Program 📅

**Narrative intro to Bulgaria** (works as evergreen "why Bulgaria" copy, reusable across editions since the cities are a fixed rotation):
- **Varna** — coastal city; highlights include the Varna Archaeological Museum and the Aladzha Monastery.
- **Plovdiv** — ancient and artistic; highlights include the Kapana Creative District and its cobblestone old town.
- **Sofia** — the capital; highlights include the ancient Serdica archaeological complex and Vitosha Mountain.

**2026 dates** (pending confirmation, see Section 4):
| City | Dates |
|---|---|
| Varna | 31 Aug – 3 Sept 2026 |
| Plovdiv | 4 – 8 Sept 2026 |
| Sofia | 9 – 13 Sept 2026 |

**Daily agenda:** not available as text — placeholder or "detailed schedule coming soon" until supplied (Section 4, item 2).

**Social program** — activities named in the 2026 package: Wine & Paint; historical tour of Plovdiv's Old Town; Ravadinovo Castle; Rila Monastery; traditional Bulgarian cuisine; Bear Sanctuary visit; galleries and museums; welcome dinners; opera under the stars; city nightlife. (Likely to vary by year — treat as this edition's activity list, not a fixed annual program.)

## 6.4 Eligibility & Fees

**Eligibility criteria** (confirm if this is a standing IFMSA/SCORP policy — likely evergreen):
- Medical students currently enrolled in a "Medicine" program at a recognized institution
- Recent graduates — medical doctors who graduated within the last six months
- SCORP-related/human-rights experience is a plus, not mandatory

**2026 fee: 400 €** 📅, covering: accommodation, transportation, welcome package, workshop/session materials, "Boarding (pocket money)" ⚠️ *(confirm wording — see Section 4)*, and the social program (partially).

**2026 indicative living costs** 📅:
| Item | Approx. cost |
|---|---|
| Bottle of water (1.5 L) | 0.75 € |
| Bread | 0.80 € |
| Pasta | 1.30 € |
| Chicken fillet (1 kg) | 5 € |
| Meal at an inexpensive restaurant | 7.70 € |

**Currency note (evergreen, until further notice):** Bulgaria has used the Euro as its national currency since 1 January 2026; old Leva are no longer accepted.

## 6.5 Meet the Team 📅

All names below are this year's roster — confirm ambiguous pairings before publishing:

**Core OC:**
- Darko Stavrev — Co-Head of OC
- Edzhe Ahmed / Edzhe Berkant — Co-Head of OC ⚠️ *name discrepancy, see Section 4*
- Monica Genkova and Vasilena Tsvetkova hold "PR coordinator" and "PR coordinator assistant" ⚠️ *pairing unconfirmed*
- Anastasiya Yordanova — Sessions coordinator
- Ema Dobreva — Logistics coordinator
- Sophia Doychinova — Social program coordinator

**Sofia local team:** Elizabeth Valentinova (Local coordinator), Marina Milcheva (Assistant), Hristo Hristov (Assistant)

**Varna local team:** Aleksandra Dimitrova and Nurchin Nazim hold "Local coordinator" and "Assistant" ⚠️ *pairing unconfirmed*; Mihaela Stamenova (Assistant); Marina Vladeva (Assistant)

**Plovdiv local team:** Suzana Pandzhurova and Gergana Lambeva hold "Local coordinator" and "Assistant" ⚠️ *pairing unconfirmed*; Iva Ilieva (Assistant); Nely Danailova (Assistant)

**Mascot (likely evergreen):** "Lionardo Di Scorpio" — a plush lion-with-a-horn mascot for "the green team." Worth keeping as a recurring brand element across years even as the human team changes.

## 6.6 Practical Guide

**Logistics 📅:** accommodation in student dormitories at each university (changes communicated but stay within amount paid); transportation between cities by bus/train, public transport within cities.

**Visa (evergreen unless Bulgaria's status changes):** Bulgaria has been part of the Schengen area since 1 January 2025. Applicants should check requirements at `https://www.mfa.bg/en/services-travel/consular-services/travel-bulgaria/visa-bulgaria`. The OC provides an official invitation letter and application assistance; some countries lack a local Embassy/Consulate, requiring travel to a neighboring country.

**Cancellation policy (likely a standing policy, confirm):**
| Cancellation window | Refund |
|---|---|
| By 14 July | 100% |
| 15–31 July | 50% |
| 1–15 August | 20% |
| After 15 August | 0% |
| OC cancels before program starts | 100% |
| OC cancels due to force majeure | 50% |

## 6.7 Apply 📅

Should clearly restate eligibility and fee before directing to the application step, and link to Eligibility & Fees. See Section 4, item 6 for the build decision (embed/link existing Google Form vs. build native).

## 6.8 Past Editions (new section, structurally important)

Empty at launch — first entry will be 2026 once the event happens. Build this as a repeatable "edition card" (year, theme, cities, photo, short recap) so each future edition gets added the same way. This is what turns the site into a growing institutional record rather than a one-off flyer.

## 6.9 Contact

| Name | Role | Email | Phone |
|---|---|---|---|
| Darko Stavrev | Co-Head of OC / National Officer on Human Rights and Peace & SCORP Regional Assistant for Europe | norp.amsbulgaria@gmail.com, ra.scorp.europe@ifmsa.org | +359 87 928 5330 |
| Edzhe Berkant | Co-Head of OC | edjeberkant@gmail.com | +359 88 526 8875 |
| Zeliha Tayran | Director, Standing Committee on Human Rights and Peace | scorpd@ifmsa.org | +90 552 214 4761 |
| Yassine Laamarti | SCORP Engagement & Innovation Assistant | eia.scorp@ifmsa.org | +212 649 784 992 |

Include Instagram @goscorp_bulgaria prominently in the footer sitewide, not just this page.

---

## 7. Brand & Visual Identity (provisional — fuller direction coming separately)

Drawn from the invitation package only; treat as a starting point, not final direction:

- **Logo:** "GoSCORP" wordmark with a lion's head worked into the "O," a mountain range above, "BULGARIA" beneath in green script.
- **Color palette (approximate):** sage/olive and forest green as primary, white/cream backgrounds, gold as an accent; a secondary Bulgarian-flag palette (white/green/red) appears on map graphics.
- **Typography feel:** bold rounded sans-serif for headings; handwritten/brush-script for taglines and city names over photography.
- **Photography style:** full-bleed landscape/city photography with frosted-glass text overlays.
- **Mascot:** "Lionardo Di Scorpio," a playful recurring brand character — good candidate for a favicon/illustration motif that persists across editions even as event-specific photography changes yearly.
- **Tone of voice:** warm and a little playful ("SCORPions," pun-named mascot), balanced with a serious statement of purpose in mission-driven copy.

---

## 8. Application Flow

Two viable approaches — decide with the OC (Section 4, item 6):

**Option A — Link/embed the existing Google Form (fastest to launch):**
- Site's Apply page embeds or deep-links to `forms.gle/PjkjLUZ88FaYtzVy6` (2026 form — will change every year).
- Pros: zero extra backend, OC already knows how to manage Google Form responses.
- Cons: visually breaks from the site's design, form URL becomes another piece of edition-specific data to update yearly, no shared database with the rest of the site.

**Option B — Native form on the new site (better long-term):**
- A form embedded in the site's own design, submitting to the OC's email or a simple database/spreadsheet.
- Suggested fields (not sourced from the PDF — draft only, confirm with OC): full name, email, phone, country of residence, date of birth, university/institution, country of study, applicant type (enrolled student / recent graduate), year of study or graduation date, SCORP/human-rights experience (optional), motivation statement, visa requirement (yes/no/unsure), dietary restrictions, emergency contact, acknowledgement checkboxes (fee understood, cancellation policy read, eligibility met).
- Pros: consistent branding, data ownership, reusable form schema for every future edition (just update the deadline/year in the data layer).
- Cons: more build effort up front.

**Recommendation for a "built to last" site:** Option B is more aligned with the long-term goal, but Option A is a reasonable stopgap for a fast launch if timeline is tight — the important part is that whichever is chosen, the form's target link/config lives in the edition data layer (Section 5), not hardcoded into a page template.

---

## 9. Functional & Technical Requirements

- **Responsive, mobile-first** — most traffic will likely come from Instagram referral on phones.
- **Content editability:** whoever runs next year's OC should be able to update the current edition's data (dates, team, fee, theme) without a developer. Favor a CMS or structured data file over hardcoded HTML.
- **Language:** English only in the source material — confirm if Bulgarian is also needed.
- **SEO basics:** per-page titles/meta descriptions, Open Graph image for social sharing (important given Instagram is the current primary channel).
- **Performance:** compress/lazy-load the high-resolution city and event photography.
- **Accessibility:** verify contrast for text over photo overlays and the sage-green palette; alt text on all images; accessible form labels.
- **Analytics:** worth adding basic analytics given there's currently none — helps future OCs know whether the site or Instagram drives applications.

---

## 10. Assets Inventory

From the 2026 invitation package (raster only — request source-quality/vector files from the OC):
- Cover/hero image (mountains + village + fog, with logo lockup)
- Team intro graphics (pages 2–6) — confirm if real individual headshots exist separately
- Mascot photo ("Lionardo Di Scorpio")
- Three city banner photos (Varna, Plovdiv, Sofia)
- No vector logo file — request the original
- No brand/color guide document — request if one exists

From current channels:
- Instagram (@goscorp_bulgaria) — likely has additional/more recent photography worth pulling for the site
- Linktree avatar image

---

## 11. Quick Facts Reference (2026 edition — first entry in the edition-data system)

- **Event:** GoSCORP Bulgaria 2026 (2nd edition)
- **Cities:** Varna → Plovdiv → Sofia
- **Fee:** 400 €
- **Eligibility:** medical students (enrolled) or recent graduates (within 6 months)
- **Currency:** Euro (as of 1 Jan 2026)
- **Visa:** Schengen rules apply (as of 1 Jan 2025)
- **Instagram:** @goscorp_bulgaria
- **Current application form:** forms.gle/PjkjLUZ88FaYtzVy6 (2026 only — will change next year)
