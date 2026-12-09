GCoEAGymkhana — Premium Gymkhana Pages & UI Audit

What changed in this update
- Every Gymkhana directory item now links to its own authenticated detail page:
  Gymkhana, Zenith, NSS, NCC, Dance, Music, Drama, Art, Ladies Activities,
  Design and Documentation, Magazine, Newsletter, Avishkar Trophy, Hobby Center,
  and Mudliyar Trophy.
- Dedicated pages include a breadcrumb, clear organisation title and overview,
  office-bearer cards, official-information notice, student guide sections, and
  a clear route back to Explore Gymkhana.
- The public landing page's solution section, final CTA, and footer now use a
  consistent light palette with readable dark text instead of the prior dark
  sections that created contrast inconsistency.
- The UI continues the white/neutral surfaces, coral-red actions, rounded cards,
  subtle borders, and premium institutional look.
- The existing custom question builder remains in place with all eight types:
  short answer, paragraph, multiple choice, checkboxes, dropdown, date,
  image upload, and video upload. Existing application and CSV code was retained.

Validation performed
- `node --check index.js` passed.
- All EJS templates compiled.
- The dedicated detail template rendered with sample data.
- Checked the directory has 15 organisation page entries and corresponding tree links.
- Full browser-based end-to-end testing was not performed.

Notes
- Office-bearer names/contact details are marked as pending until official details
  are supplied; no real people or contact details were invented.
