# GoSCORP Bulgaria Website — Decision Record

> Lives at `docs/DECISIONS.md`. This is the source of truth for architecture. If a task needs a decision that is not recorded here, stop and ask the project owner instead of improvising. Content facts come from `docs/GoSCORP_Bulgaria_Website_Brief.md` (copy the brief into `docs/`).

## 1. Purpose and hard constraints

- Long-term home base for GoSCORP Bulgaria (medical student exchange under IFMSA SCORP). **Not a single-event microsite**: it must serve every future edition.
- **Free hosting, no credit card on file, ever.**
- **Editable by non-technical student leaders who rotate annually.** Next year's team must update dates, team, fee and theme without a developer.
- **Fast: static output.**
- **No third-party credential custody.** Nothing may hand repo or data credentials to an external broker (DecapBridge was explicitly rejected).

## 2. Evergreen vs edition-specific (the architectural spine)

- **Evergreen:** organization, mission, mascot, brand, general eligibility framework, visa guidance, cancellation policy framework, social links.
- **Edition-specific (one record per year):** year, theme, dates, host cities, fee, team roster, agenda, social program, application config, cancellation cutoff dates.
- Pages read the *current edition* via `settings.yaml → currentEdition`. **Never hardcode 2026 facts in templates.** Next year's update is a data edit.
- A Past Editions archive exists structurally from day one (empty at launch).
- The site supports English and Bulgarian on the same URL. English is the default; visitors can switch languages and their choice persists in the browser. Shared interface copy lives in the locale YAML collection; edition, team, and evergreen translations live beside their English source records in those YAML files. Numeric facts, organization/brand names, and original name spellings remain shared in source data. Bulgarian display spellings for people and places live in the relevant `translations.bg` maps; use approved forms and ask before filling uncertain spellings. Unresolved names stay visible as `TODO(confirm)` placeholders.

## 3. Stack (locked)

| Area | Decision |
|---|---|
| Framework | Astro, **static output only** (no SSR adapter) |
| Content | Astro Content Collections, YAML/Markdown, validated by Zod schemas (a malformed edit must fail the build) |
| Hosting | Netlify Free plan (credit-based, no card). If free limits are exceeded the site pauses for the month rather than charging; keep deploys batched |
| CMS | Decap CMS at `/admin`, GitHub backend, content committed straight to `main` (simple workflow) |
| Repo | Private, single repo under a GitHub **Organization** (not a personal account), at least two org owners |
| Editor/dev | VS Code, local dev with `astro dev` |
| Domain | Launch on the free `*.netlify.app` subdomain; custom domain later (a DNS change only). **Open item: who funds/owns the domain** |

## 4. CMS authentication (locked)

- Editors log in with **Google Sign-In**. They never need a GitHub account.
- A self-hosted **OAuth proxy** (Netlify Function) implements the `/auth` and `/callback` routes described in Decap's "External OAuth Clients" docs. It sends the editor through Google, verifies the Google ID token (`iss`, `aud`, `email_verified`), checks the email against the allowlist, then returns a repo-scoped token to Decap.
- **Shared service identity:** one machine-user GitHub account owned by the org, collaborator on this repo only. Its token is a **fine-grained PAT, this repo only, contents read/write only, indefinite lifetime**. It lives only in a Netlify env var, never in the repo.
  - The org's PAT maximum-lifetime policy must be relaxed at setup (default is 366 days). If the UI does not allow no limit, fall back to a classic token on the same single-repo machine user.
  - **Known trade-off:** the token reaches allowlisted editors' browsers (Decap calls GitHub from the browser). Accepted. Mitigations: tight scope, revoke and regenerate if a leak is suspected or someone leaves on bad terms. All commits show the machine user as author.
  - **Spike required first:** confirm Decap's GitHub backend works with a machine-user PAT (it calls GitHub's `/user`). A GitHub App installation token is *not* expected to work for that reason.
  - **Upgrade path (not now):** a full server-side git gateway so the token never leaves the server.
- **Allowlist:** `admins.yaml` (fields: `email`, `name`, `role: admin | editor`), editable through the CMS, plus a `ROOT_ADMINS` env var as break-glass so a bad edit can never lock everyone out. The function reads `admins.yaml` bundled at deploy time.
- The function also issues its own **signed session cookie** so future admin features (applicant review, access-list management) can reuse the same auth, allowlist and roles.
- **Admin scope now: content editing only.**

## 5. Application form and applicant data (locked)

- Native form on the Apply page, plain static HTML with `data-netlify="true"`, honeypot field, optional free reCAPTCHA. Netlify Forms submissions are unlimited on the free plan.
- Relay: Netlify **outgoing webhook** → a small **Netlify Function** (`netlify/functions/apply-relay.mjs`) → **Google Apps Script Web App** bound to the edition's Google Sheet → appends a row. The function forwards the JSON submission, follows the Apps Script ContentService redirect, and only acknowledges Netlify after a successful response. It validates the incoming webhook with `APPS_SCRIPT_SECRET`; the same secret is held in the Apps Script Script Properties and passed to the Web App. Store `APPS_SCRIPT_SECRET` and the Web App's base `/exec` URL as Netlify environment variables; the webhook URL to the Function also includes `?secret=...`. The Apps Script deduplicates retries using Netlify's submission ID. Deploy the Web App as: execute as me, access anyone.
- **One Sheet file per edition** (Google Sheets only enforces access at file level). Edition YAML holds:
  ```yaml
  applicationData:
    sheetId: ""
    relayEndpoint: ""
    accessList:            # who the Sheet must be shared with this year
      - { name: "", email: "", role: "" }
    dataRetentionNote: ""  # filled in manually by that year's OC
  ```
- `accessList` is **configurable per edition** and is the sharing checklist. **Retention is decided manually by each year's OC**; no auto-delete logic.
- **Known duplication:** Netlify also keeps a copy of each submission in its Forms dashboard. Documented, accepted for now (auto-deleting it is possible later).
- Applicant data is PII from EU and non-EU applicants. Add a consent checkbox and a short privacy notice on the Apply page. **Open item:** confirm with IFMSA whether a federation-wide privacy policy/DPA template exists. This is not legal advice.

## 6. Repo and workflow

```
src/                  Astro pages, components, content collections
netlify/functions/    Google-login OAuth proxy
public/admin/         Decap entry + config.yml (mirrors the Zod schemas)
apps-script/          Apps Script template for the form relay
docs/                 DECISIONS.md, brief, keeper handoff, new-edition checklist
```

- `main` = production. Code changes use feature branches and PRs (Netlify deploy previews). Decap commits content directly to `main`.
- Build must pass before merge: `npm run build` and `npx astro check`. A failed Netlify build keeps the last good deploy live.
- Netlify Forms do not work locally; test them on a deploy preview. Test Apps Script directly in the Sheet.

## 7. Roles and annual handoff

- **Keeper** (technical-ish person, at least two with org/Netlify owner access): updates the Netlify webhook URL for the new edition, manages `ROOT_ADMINS`, revokes/regenerates the token if needed.
- **New-edition ritual:** copy last year's Sheet (script comes with it) → redeploy the Web App for a new URL and set the secret → share the Sheet with the new `accessList` → add the new edition YAML and update `currentEdition` → update the Netlify webhook field.

## 8. Content gaps — do NOT guess these; use `TODO(confirm)` placeholders

1. 2026 date ranges conflict: the package lists 01–14 Sept on its cover and 31 Aug–13 Sept in its detailed agenda (Varna 31.08–03.09, Plovdiv 04.09–08.09, Sofia 09.09–13.09).
2. Full daily agenda: image-only in the source; selected city highlights have been transcribed from the invitation screenshots but still need confirmation.
3. Co-Head name: "Edzhe Ahmed" (team page) vs "Edzhe Berkant" (contact page).
4. Ambiguous name/role pairings: PR coordinator/assistant (Monica Genkova, Vasilena Tsvetkova); Varna Local coordinator/Assistant (Aleksandra Dimitrova, Nurchin Nazim); Plovdiv Local coordinator/Assistant (Suzana Pandzhurova, Gergana Lambeva).
5. Fee line item "Boarding (pocket money)": meaning unconfirmed.
6. Vector logo and brand guide: not available; a transparent raster logo is available for local review. Confirm publication rights before public use.
7. Resolved: provide a Bulgarian version of all public pages and controls. English remains the default; the language toggle switches between ENG and BG without changing the URL. Use the existing cream, forest, sage, and gold palette for the toggle.
8. Resolved for 2027: carry forward the tagline "Pack Your Bags and come to Bulgaria."
9. Visual design direction: supplied by the project owner for the MVP; use a warm, outdoorsy editorial style with a sage, olive, forest, cream, and gold palette. Use IFMSA.cz's Survival Guide as layout inspiration for a prominent guide header, pill navigation, and rounded disclosure cards; retain GoSCORP's own palette and do not copy its assets or text. The global navigation uses section-accented semantic links styled as buttons, a current-page highlight, and the Lionardo illustration on hover/focus; Instagram and Linktree are accessible icon links in the navbar. Home overview cards link to the host cities, Program, and Team. City disclosures keep their expandable behavior and show a manually controlled photo carousel above the city description and program highlights. Honor reduced-motion preferences. Confirm asset rights before public use.
10. Practical Guide details: accommodation addresses, check-in details, arrival guidance, transfer meeting points, and local transport instructions are not supplied; keep explicit `TODO(confirm)` markers in source data and use neutral pending copy on public pages.
11. The project owner directed that 2026 campaign information be carried forward to the 2027 edition. Preserve source markers for unresolved 2026 gaps, shift edition dates to 2027 only where their month/day is known, and keep the 2027 application form non-submittable until its privacy and sheet/relay setup is configured.

## 9. Verify at setup (assumptions to check, not facts)

- Creating the Google OAuth client does not prompt for billing; the consent screen is set to "In production" (basic `openid email` scopes).
- The org's fine-grained PAT policy allows no expiry.
- Decap's GitHub backend accepts the machine-user PAT (spike).
- GitHub free-plan limits on private repos (branch protection is assumed unavailable).
- Netlify's outgoing webhook accepts the Apps Script `/exec` URL as a target.
