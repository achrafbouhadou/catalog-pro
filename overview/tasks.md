
0) Foundation & Env
	•	Create the app from the Remix template; keep @shopify/shopify-app-remix up to date (auth, sessions, embedded App Bridge).  ￼ ￼
	•	Configure session storage (Prisma/SQLite in dev → Postgres in prod).
	•	Verify embedded layout loads Polaris/App Bridge correctly from the Remix template.  ￼

1) Shopify Access & Scopes
	•	In Partners Dashboard: set callback URLs, allowed redirs, and Admin API scopes:
read_products, write_products, read_files, write_files.
	•	Implement OAuth via the Remix package; ensure offline/online tokens as needed.  ￼

2) Admin UI Entry Points (Extensions)
	•	Generate Admin Action extension for Products → the “Generate AI Images” modal. Wire it to your Remix routes (actions/loaders).  ￼ ￼
	•	(Optional) Admin Link for a quick jump back to the app dashboard.

3) Product Media Publishing (GraphQL Admin API)
	•	Implement stagedUploadsCreate to obtain temporary upload targets (no double-handling of large files).  ￼ ￼
	•	After upload, call productCreateMedia to attach the generated images to the product/variant; handle mixed valid/invalid responses.  ￼
	•	Add helpers for replace main / add as new / attach to variant flows.

4) Bulk Catalog Workflow
	•	Use GraphQL Bulk Operations for large product reads (collections/tags/vendor) and for writing in batches when possible.
	•	Build polling + cursoring for bulk job status; download JSONL results when reading.  ￼ ￼

5) AI (Gemini) Integration
	•	Server-side Remix action() to call Gemini 2.5 Flash Image with:
	•	Background swap preset (Amazon clean).
	•	Colorway/material variations (same angle).
	•	Lifestyle fusion (product + scene).
	•	Store intermediate files in S3 (or stream straight to Shopify via staged uploads).  ￼

6) Presets & Rules
	•	Seed presets: Amazon Clean / Etsy Cozy / Studio Pastel / Urban Street / Christmas Cozy.
	•	CRUD UI for custom presets (prompt + constraints like size, no-crop, soft shadows).
	•	Validate prompts; block unsafe terms (content policy).

7) Usage & Billing
	•	Plans (Free/Pro/Business/Agency) via Shopify Billing; add usage-based charges for overages per image.
	•	Show credits used/remaining on dashboard; soft-stop when out of credits.  ￼ ￼

8) Webhooks & Compliance
	•	APP_UNINSTALLED webhook → revoke tokens, delete shop data.
	•	Data deletion endpoint (GDPR).
	•	Optional storefront transparency: “AI-edited” badge via theme app extension (later).
	•	Align with Built for Shopify: seamless sign-in (no extra login), in-Admin monitoring, clean uninstall, no theme code injection.  ￼

9) Rate Limits & Performance
	•	Respect GraphQL points-based throttling; cap single-query cost ≤1000, back-off on 429s; prefer Bulk Ops for large reads/writes.  ￼ ￼ ￼
	•	Avoid proxying big uploads—use staged uploads directly to Shopify.  ￼

10) UX (Polaris) & App Surfaces
	•	Dashboard: credits, recent jobs, quick actions.
	•	Single flow modal (Admin Action): preset picker → generate → preview → publish.
	•	Bulk screen: filter → run job → progress → approvals → publish.
	•	Presets manager; Usage & Billing page.  ￼

11) SEO & Rollback
	•	Auto ALT text + SEO filenames on publish.
	•	Version history per product (restore original).

12) Observability & QA
	•	Add request/queue logs; Sentry; metrics for gen time, fail rates.
	•	GraphiQL sanity test ({ shop { name } }) via local GraphiQL.
	•	E2E tests: Install → Admin Action modal → generate → staged upload → productCreateMedia → publish → billing → uninstall.  ￼

13) App Store Readiness
	•	Pass the App requirements checklist (performance, UX, security).
	•	Prepare listing: title, value prop, pricing, screenshots (desktop + mobile), video.
	•	Understand review process & common rejections (performance, confusing onboarding).  ￼ ￼

14) “Definition of Done” (MVP)
	•	From a product page, merchant can open Admin Action, generate 2–4 options, publish to product media via stagedUploadsCreate → productCreateMedia, and see credits decrement.
	•	Bulk job of ≥500 products completes with approvals & retry handling (Bulk Ops).
	•	Billing works (plans + usage), uninstall cleans data; meets Built for Shopify guidelines.  ￼

⸻

If you want, I’ll turn this into a clickable Jira board CSV (Epics → Stories → Tasks mapped to these sections) so you can import it directly and start sprinting.