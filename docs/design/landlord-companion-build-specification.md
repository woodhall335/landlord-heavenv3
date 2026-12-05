# Landlord Heaven app build specification

Updated 4 December 2026.

Build a landlord companion covering tenant move-in, ongoing management and move-out. The agreed commercial direction is three monthly plans: Essential at GBP 4.99, Professional at GBP 9.99 and Portfolio at GBP 19.99. Legal document packs and external checks are purchased separately on every plan. All features below belong in the product scope; delivery is staged so that each release provides a complete, reliable workflow.

This specification records the intended build. The existing app mockups are interactive demonstrations; the new mobile product and integrations are not implemented by this specification.

## Product principles

- Enter property, tenancy and financial information once and reuse it with permission.
- Show the next useful action, the information it relies on and anything still missing.
- Keep the light Landlord Heaven design and five main destinations: Today, Properties, Money, Files and Ask Heaven.
- Put inspections, maintenance and tenancy workflows within the relevant property.
- Give the landlord control of financial records, correspondence and submissions. AI suggestions require confirmation before becoming authoritative records or external actions.
- Design for small landlords first, with capacity increasing from three properties on Essential to ten on Professional and thirty on Portfolio.
- Connect ongoing tenancy management to the existing paid legal products through reusable confirmed records and a separate purchase decision.
- Support a jurisdiction field from the outset. Release only the nation-specific workflows and documents that have been implemented and reviewed; do not treat England rules as UK-wide rules.
- Measure success through completed tasks, accuracy, time saved, accessibility and retention. Feature count alone is not a release criterion.

## Complete feature scope

| Area | Required capabilities | Completion criteria |
| --- | --- | --- |
| Account and portfolio | Sign-in, property and tenancy setup, ownership and jurisdiction, household contacts, reusable details | A landlord can manage multiple properties without mixing their tenants, documents or records |
| Today | Relevant actions, deadlines, missing records and upcoming appointments | Every action links to the underlying property and explains why it appears; completed or superseded actions disappear |
| Compliance | Configurable certificate dates, reminders, recorded delivery, missing information and jurisdiction-specific checklists | File receipt, date extraction, landlord confirmation and compliance assessment remain distinct states |
| Document storage | Property and tenancy folders, search, versions, upload history, selected downloads and export | Private access is enforced on both file storage and metadata; earlier versions remain identifiable |
| Tenant onboarding | Tenant details, applicable checks, deposit records, information delivery, agreement purchase, inventory, readings, keys and handover | Progress records who completed an action and when; agreement purchase is separate from subscription access |
| Inspections | Move-in, routine and move-out templates; room-by-room observations, condition, photos and dictated notes | Landlord can review and finalise a dated PDF with clear observations and evidence references |
| Inspection comparisons | Compare rooms, observations and photos against earlier inspections; optional tenant comments and acknowledgement | AI does not invent damage, determine causation or convert acknowledgement into agreement |
| Tenant repair reporting | Secure property-specific link for issue details, photographs and access availability without an app installation | Link reveals no other property or landlord records; submissions are rate-limited and appear in the landlord's task list |
| Maintenance | Triage, appointments, access arrangements, contractor contacts, estimates, repair status, completion evidence and invoices | A reported issue can be followed through to resolution and a linked expense without re-entering the details |
| Rent records | Due dates, charges, payments, partial payments, credits, allocation and arrears schedule | Correcting a payment recalculates the balance with an audit history; credits and overpayments are supported |
| Reconciliation | Manual entry and transaction imports first; bank feeds through a validated provider | Reimports do not duplicate transactions; suggested matches need confirmation and unmatched amounts remain visible |
| Expenses and receipts | Photograph or upload bills, extract suggested fields, assign property and category, confirm and retain source | Amounts, dates, VAT where relevant, duplicates and uncertain extraction are checked before saving |
| MTD and tax | Eligibility questions, digital records, periods, review, supported authorisation and submissions, status and receipts | Supported income sources, filing scope, provider availability and cost are confirmed; failures cannot appear as successful submissions |
| Ask Heaven text | Questions using permitted property records and maintained sources, jurisdiction awareness, links to useful tasks | Answers distinguish recorded facts, missing facts and suggestions; sources and effective dates are available where relevant |
| Ask Heaven speech | Two-way speech, interruption and text fallback; dictate observations and prepare actions | Microphone permission, visible session state, metered usage and confirmation of consequential actions are implemented |
| Correspondence | Prepare inspection invitations, repair updates, rent reminders and other supported messages from saved facts | Landlord previews recipient, content and attachments before sending; delivery and acknowledgement are distinct |
| Move-out | Record the basis for ending, checkout, key return, final readings, condition comparison, reconciliation, deposit process and archive | Notice expiry alone does not mark a tenancy ended; disputed amounts stay distinguishable from agreed deductions |
| Property timeline | Dated history of inspections, repairs, certificates, correspondence, money and tenancy changes | Events preserve actor, event date, record date and subsequent corrections; historical entries are not silently overwritten |
| Shared access | Joint-owner and accountant invitations, property-level permissions, read-only roles and revocation | Each role sees only authorised data; revocation removes future access, including access through file links |
| Portfolio analytics | Cross-property views of recorded rent, arrears, expenses, maintenance and compliance actions, with property and date filters | Totals reconcile to underlying records; missing data and incomplete periods are visible, and recorded cash flow is not presented as a tax calculation |
| Handover and export | Selected property and tenancy records, certificates, repair history and financial exports for an agent change or sale | Export scope is previewed and private tenant information is included only when selected and appropriate |
| Emergency information | Utility and stopcock locations, appliance manuals, emergency contacts and selected tenant access | Tenant access is explicit, limited and revocable; emergency guidance is not an unattended AI-only workflow |
| Paid document packs | Existing supported packs, prefilled from current confirmed facts, review, purchase, generation and downloads | Subscription does not grant free packs; generated documents use the reviewed facts snapshot and order status |
| E-signatures | Signature requests, signer identity, document version, signing events and completed copy | Choose or adapt a provider after cost and implementation review; preserve the exact signed document and event trail |
| Optional paid checks | Referencing, identity checks and other supported third-party services | Show separate price, provider, scope and consent before purchase; do not represent a checklist tick as a completed check |
| Membership | Three recurring plans, property capacity, feature entitlements, usage visibility, upgrades, downgrades, cancellation and access to purchased documents | Webhooks are idempotent; plan changes are reflected correctly, pack ownership remains distinct from subscription status, and mobile billing distribution rules are reviewed |

The marketplace remains a later commercial option. The subscription must have viable operating economics without relying on marketplace commissions or assumed document purchases.

## Connected journeys

### New tenancy

Add property and incoming tenancy, complete applicable checks, record deposit arrangements, prepare and purchase the agreement, record information delivery, complete the inventory and alarm checks, then record keys and check-in. Use the saved inventory as the baseline for later inspections.

### Repair and expense

Tenant reports a leak with photographs. Landlord reviews it, records access arrangements and optionally creates an inspection. The landlord approves a prepared message and appointment. Completion evidence and invoice link to the repair; receipt extraction proposes an expense. The landlord confirms it before it enters the ledger and the relevant tax review.

### Rent shortfall

Record a partial payment, reconcile it to rent due and calculate the outstanding balance. Prepare a reminder for review. If the landlord chooses a paid notice or claim pack, transfer confirmed data into the supported wizard with a review step. Neither an arrears balance nor an AI recommendation establishes entitlement to possession.

### Inspection and handover

Prepare an inspection, save observations and photographs, review dictated notes, then finalise a report. Finalisation creates a fixed report version; later corrections create a new version. At checkout, compare against the check-in baseline, record disputed items and follow the deposit process. Archive only after the landlord confirms the actual tenancy outcome.

### Quarterly tax review

Check records and suggested categories, resolve missing information, review supported totals and approve a submission through the selected integration. Retain provider status, HMRC receipt where supplied and any subsequent corrections. Quarterly updates, annual return support and other income sources must be described accurately and independently.

## Subscription and usage

The tiered model below replaces the single GBP 5 subscription proposal. Monthly prices are the agreed product targets; validate operating economics before release. Display applicable tax and the total payable consistently across plan selection, marketing and checkout. Annual billing and introductory discounts are not specified.

| Feature | Essential | Professional | Portfolio |
| --- | --- | --- | --- |
| Monthly price | GBP 4.99 | GBP 9.99 | GBP 19.99 |
| Property capacity | 3 | 10 | 30 |
| Compliance tracking and calendar | Included | Included | Included |
| Rent and arrears management | Included | Included | Included |
| Inspections and standard reports | Included | Included | Included |
| Maintenance and tenant repair reporting | Included | Included | Included |
| Move-in and move-out checklists | Included | Included | Included |
| Property files, timeline and emergency details | Included, with storage limits | Included, with storage limits | Included, with storage limits |
| Manual income and expense records and standard exports | Included | Included | Included |
| Ask Heaven text | Limited allowance | Allowance to be defined | Higher allowance than Professional |
| Automated receipt scanning | Not included | Metered allowance | Metered allowance |
| Two-way AI voice and AI-assisted dictation | Not included | Metered allowance | Higher AI allowance than Professional |
| Bank feeds | Not included | Conditional integration | Conditional integration |
| MTD support | Not included | Conditional integration | Conditional integration |
| Shared owner and accountant access | Not included | Not included | Included, with permission controls |
| Portfolio analytics | Not included | Not included | Included |
| Support | Standard | Standard | Priority |
| Legal document packs | Purchased separately | Purchased separately | Purchased separately |
| Referencing, identity and other external checks | Purchased separately | Purchased separately | Purchased separately |

Professional includes everything in Essential. Portfolio includes everything in Professional. Features with their own costs or provider dependencies retain those conditions when inherited by a higher plan. Standard inspection entry and reports remain available on Essential without AI voice or automated image analysis. Optional AI-assisted comparisons and correspondence consume the applicable AI allowance; no tier promises unlimited AI use.

Bank feeds and MTD support are subject to integration availability, supplier costs and supported filing scope. They must not be shown as live benefits until operational and verified. Decide and disclose any connection, account, submission or fair-use limits before checkout. MTD support must identify the supported income sources, quarterly updates, annual return coverage and any separately chargeable provider service. Manual record keeping or exports alone must not be marketed as direct HMRC filing.

The earlier mockup allowances of 250 documents, 20 receipt scans, 100 text questions and 15 voice minutes are superseded as a combined subscription offer. Set plan-specific storage, scan, text and voice allowances after measuring provider costs and pilot usage. No numeric usage allowance beyond property capacity has yet been agreed. Portfolio must have higher AI allowances than Professional; neither plan includes unlimited voice. Define priority support channels and response targets before marketing them, without implying round-the-clock or professional advisory services.

Keep property capacity and subscription entitlements configurable and enforce them on the server. Tenant reporting links and tenant acknowledgement are limited workflows, distinct from shared owner or accountant account access. Define how active properties count toward capacity and how archived records are retained before launch. An upgrade, downgrade, cancellation or exhausted allowance must not silently delete records or purchased documents. Show the consequences before a plan change; prevent new activity above capacity while preserving permitted access and export of existing records.

Cost bank feeds, MTD services, speech, AI retrieval, scanning, e-signatures, SMS and external checks before finalising included allowances or any separate service fees. E-signature inclusion and charging remain undecided; do not advertise unlimited signatures on any plan. Ordinary text and speech guidance is distinct from the paid preparation of legal documents. Document and external-check charges remain separate even when a subscription has spare usage capacity.

Evaluate contribution for each plan using the actual applicable tax treatment, payment or distribution fees, storage, AI, scanning, notifications, support, bank feeds and MTD costs. Track heavy usage as well as averages. The illustrative GBP 5 cost breakdown and qualitative business ratings supplied during planning are not verified supplier quotations, measured margins or market validation.

## Existing systems to assess for reuse

Repository inspection identified these foundations. Their presence does not establish readiness for the mobile product:

- `src/lib/supabase/`: existing database and authentication clients. Add app-specific relational records, typed interfaces, migrations and tested row-level access policies.
- `src/lib/stripe/index.ts`: one-off payments and subscription helpers. Review existing product assumptions before adding the landlord membership and its entitlements.
- `src/app/api/wizard/upload-evidence/route.ts`: authenticated case evidence upload and analysis. Extract suitable shared capabilities after reviewing permissions; property files must not require an artificial eviction case.
- `src/app/api/ask-heaven/chat/route.ts`, `case/route.ts` and `src/app/api/section13/ask-heaven/route.ts`: existing assistance routes. Assess grounding, property permissions, provider costs and reusable orchestration before extending them.
- Existing product pricing, generation, payment and fulfilment flows: keep document purchases connected to the website and preserve confirmed facts through regeneration.

Reuse the existing Supabase project where appropriate through additive migrations and explicit relationships. Do not repurpose the existing case facts store as the entire property-management database. Review schema, identity and access boundaries before connecting the app to production data.

## Delivery sequence

| Stage | Deliverable | Release evidence |
| --- | --- | --- |
| Foundation | Architecture decision, mobile client approach, authenticated accounts, property and tenancy model, access policies, private storage, ledger model, audit events and entitlements | Cross-account access tests, reversible staging migrations, billing-event replay and data export checks |
| Complete daily workflows | Today, compliance, files, onboarding, inspections, tenant repair link, maintenance, manual rent and expense records, timeline, move-out, emergency details and paid pack handoff | Complete the connected journeys with real device capture, interrupted uploads, corrections and downloadable reports |
| Shared work and automation | Plan-specific text assistance, correspondence approval, receipt extraction, inspection comparison, dictated notes and two-way voice; Portfolio shared access, analytics and priority support workflows | Permission and plan boundaries, analytics reconciliation, confirmation flows, data extraction accuracy, measured provider costs and accessible fallbacks |
| Regulated and provider integrations | MTD, bank feeds, e-signatures, optional checks and supported mobile distribution billing | Provider agreements, required production access, end-to-end sandbox and production verification, accurate filing scope and failure recovery |
| Paid pilot and wider release | Invite landlords, measure task success, support load, renewals, expenses and willingness to pay | Resolve material failures, validate allowances and compare actual subscription receipts with operating costs before expanding |

Stages describe implementation dependencies, not removal of agreed features or a commitment to build all features before testing demand. Validate an Essential workflow first, then release Professional and Portfolio when their advertised benefits are ready. MTD feasibility, provider discussions and cost validation should begin during the foundation stage because they can affect pricing, acquisition and architecture. Do not delay that investigation until after building the rest of the product.

## Engineering requirements

- Separate account membership from property ownership and user access. Every server read, write, AI retrieval and signed file URL must enforce the current permission.
- Model Essential, Professional and Portfolio as explicit entitlements with property capacities of 3, 10 and 30. Centralise plan configuration; test direct API requests, stale clients, billing replay, upgrade and downgrade boundaries rather than relying on hidden interface controls.
- Store money in integer minor units with explicit currency; distinguish rent charges, payments, allocations, expenses and adjustments. Keep an auditable correction path.
- Separate tenancy, property, inspection, maintenance, document and tax records with stable identifiers and explicit links.
- Keep observed dates, capture dates, upload dates, report versions, signatures and corrections distinct. Photograph metadata is not independent proof of an event date.
- Mobile inspections need local draft saving, clear offline status, resumable media upload, retry handling and conflict resolution. A failed sync must never appear saved to the server.
- Tenant reporting links need expiry, revocation, upload limits and abuse protection. They must not provide unrestricted property browsing or accept unauthorised instructions for the landlord's assistant.
- Treat uploaded documents, tenant messages and extracted text as untrusted content. Ask Heaven cannot follow embedded instructions that override permissions or the landlord's request.
- Use idempotent keys for payment, receipt import, reminders, message sending and tax submissions. A retry must not create a duplicate expense, payment, notice or submission.
- Use one coordinated reminder and outbound-message service with deduplication, appropriate preferences and delivery history. Keep operational notifications separate from marketing preferences.
- Preserve source files and confirmed extraction. Mark uncertainty and ask for missing facts instead of silently inventing certificate dates, rent amounts or tax treatment.
- Define accessible touch targets, text scaling, keyboard navigation and text alternatives to speech. Show explicit listening and processing states; stop microphone capture when a session ends.
- Provide retention, deletion and export controls; document how shared access, signed files, voice recordings and external providers are handled.

## Definition of readiness

The product is ready for a paid pilot when a landlord can complete the supported connected journeys, recover from interrupted work and export correct records without staff repairing data behind the scenes. Test representative edge cases: joint ownership, tenant changes, partial payments, corrections, duplicate imports, failed uploads, revoked invitations and provider failures.

Evaluate Ask Heaven against maintained, jurisdiction-specific examples before enabling actionable housing or tax guidance. Confirm external actions with a concrete preview and record what the landlord approved. Do not label the product HMRC-connected, automatically compliant or capable of annual filing until the relevant integration is live and verified.

Measure activation, task completion, time spent, error correction, support requests, provider costs, monthly renewals, plan upgrades and pack purchases independently for each tier. There is no verified customer forecast or claim that any plan is profitable until operating and pilot data establishes it.

## Design follow-through

The current 12-screen companion concept establishes the light visual direction and now previews Essential, Professional and Portfolio. Membership selection, property capacity, receipt scanning, AI voice, MTD and shared-access entry points reflect the tier boundaries. Unconfirmed storage and AI limits are labelled as pending rather than retaining the earlier combined GBP 5 allowances. All billing, voice, sharing and integration actions remain simulated.

Add detailed mockups for inspections, comparisons, tenant reporting, repair tracking, correspondence, shared access, portfolio analytics, emergency details and exports before implementing those screens. A Portfolio shared-access entry point is not yet a complete invitation or permissions interface. Existing mockups do not yet represent every feature in this specification.

The reusable animation library is in `mobile/motion`, with 31 preview patterns, 19 React Native components, four native-stack transition presets and a standalone navigation development gallery. It covers signature illustrations, shimmer skeletons, activity indicators, loading actions, uploads, offline sync, refresh, feedback, validation, tabs, expanding panels, guided progress, confirmed financial updates and screen transitions. Use its shared timing tokens, state-driven progress and reduced-motion behaviour when building app screens. It is isolated from the website compilation. Native type checks and browser preview checks do not replace physical-device performance and accessibility testing or real service integration.

Premium loading behaviour is part of the product requirements: preserve loaded records during refresh, reserve layout space for unavailable content, disable duplicate actions while saving, retain work after failure and distinguish local saves from server confirmations. Never add artificial waits to show an animation or animate through invented financial balances. Stop nonessential activity when the screen is inactive or the app is backgrounded.

The toolkit review in `docs/design/landlord-companion-ui-toolkit-audit.md` recommends retaining the Expo direction and expanding the Landlord Heaven design system with selected Paper controls. The UI foundation now includes a themed Paper provider, expense fields, large/compact titles, sticky sections, inset lists, status pills, metrics, an action dock and a virtualised section list. Its native development gallery and four-screen browser demonstrator use fictional records. The production Expo app shell, complete forms, photo viewer and backend workflows still need implementation; native keyboard, sticky-header, safe-area and accessibility behaviour require device verification.
