You’re right—Shopify’s recommended stack is Remix for apps. I’ve rebuilt the PRD around Remix + App Bridge + Polaris + Admin UI extensions, and mapped the exact Shopify APIs we’ll use.

📄 PRD — Catalog Pro (Shopify App, Remix)

1) Summary

Catalog Pro is an embedded Shopify app that generates consistent, studio-quality product images (background swaps, colorways, lifestyle fusion) using Gemini 2.5 Flash Image. It’s built with Remix and Shopify’s official libraries so it feels native in Admin and meets “Built for Shopify” expectations.  ￼

2) Goals & KPIs
	•	Cut merchant photo ops time/cost by 70%+ (baseline survey).
	•	<30s time-to-first-image (single flow).
	•	95% of images rated “usable” in review screen.
	•	4.5★+ average rating after 50 installs.

3) Users
	•	SMB/D2C merchants on Shopify (apparel, footwear, accessories).
	•	Agencies managing many stores.

4) Core Use Cases / Flows

A. Single Product (in Admin product page)
	1.	From product page “More actions” launch Admin Action → opens modal.
	2.	Pick preset (Amazon Clean / Etsy Cozy / Studio Pastel) or custom prompt.
	3.	(Optional) upload lifestyle scene.
	4.	Generate → preview → approve/reject → publish as product media (replace main / add new / attach to variant).
Uses Admin UI extensions for the entry point, embedded app UI for the workflow.  ￼

B. Bulk Catalog
	1.	In the embedded app (Remix route), filter products by collection/tag/vendor.
	2.	Select preset(s) → start job → progress with approvals → publish.
Uses GraphQL Bulk Operations for large reads/writes.  ￼

C. Presets Manager

Create/edit prompts and constraints (size, “no crop,” soft shadows). Available in both flows.

D. Usage & Billing

Dashboard shows credits used/remaining; upgrade plan or pay overages via usage-based subscriptions.  ￼ ￼

5) Feature Scope (MVP)
	•	Background swaps (white, studio, gradient).
	•	Colorway/material variations (same angle/details).
	•	Lifestyle fusion (multi-image blend, lighting/shadow match).
	•	Presets (seeded + custom).
	•	Single & bulk workflows with approval queue.
	•	Product media publish: stagedUploadsCreate → productCreateMedia.  ￼
	•	Auto ALT text & SEO file naming.
	•	Rollback history (restore original images).
	•	Billing: plans + usage overages.
	•	GDPR uninstall cleanup.

6) Out of Scope (MVP)
	•	Video generation.
	•	Cross-platform plugins (Woo/BC).
	•	Model fine-tuning UI.

7) Technical Design (Shopify-aligned)

7.1 App Architecture
	•	Frontend/Server: Remix app using @shopify/shopify-app-remix (auth, sessions, embedded), App Bridge, and Polaris for Admin-native UI. The official Remix template configures App Bridge & Polaris in the app layout and handles auth for embedded routes.  ￼ ￼
	•	Admin entry points: Admin Actions UI extension to insert “Generate AI Images” on product pages (modal).  ￼
	•	APIs:
	•	Admin GraphQL for products/media (publish images).
	•	Bulk Operations for large product sets.
	•	Billing (recurring + usage).  ￼
	•	AI Engine: Gemini 2.5 Flash Image (server-side fetch from Remix actions).
	•	Storage: S3 (temporary) and direct upload to Shopify via stagedUploadsCreate; then productCreateMedia to attach to products/variants.  ￼
	•	Jobs/Queues: Background worker (e.g., Redis + BullMQ or a lightweight queue) for bulk generation & publishing.
	•	DB: Postgres (shops, presets, jobs, job_items, assets, usage_ledger).

7.2 Key Packages & Patterns
	•	@shopify/shopify-app-remix for auth, sessions, and API helpers.  ￼
	•	@shopify/polaris for UI, @shopify/app-bridge-react via Remix layout configuration.  ￼
	•	GraphQL Admin calls via admin.graphql (Remix examples provided in docs).  ￼
	•	Admin Action UI extension scaffold for product page modal.  ￼

7.3 Data Model (tables)
	•	shops(id, shop, access_token, plan, trial_ends_at, ...)
	•	presets(id, shop_id, name, prompt, options_json)
	•	jobs(id, shop_id, type: single|bulk, status, preset_id, counts_json)
	•	job_items(id, job_id, product_id, input_asset_id, output_asset_id, status, error)
	•	assets(id, shop_id, product_id, url, kind: original|generated, width, height, meta_json)
	•	usage_ledger(id, shop_id, images, cost_cents, month, meta_json)

7.4 Security & Compliance
	•	OAuth + session storage from the Remix package (rotate tokens).  ￼
	•	Webhooks: app/uninstalled (cleanup), optional product update hooks.
	•	Data deletion endpoint (GDPR).
	•	Labeling & (optional) badge for AI-edited images (trust).
	•	Direct media uploads to Shopify using staged uploads to reduce handling and improve UX.  ￼

8) UX Overview
	•	Admin Action button on product → modal: preset picker, scene upload, generate, preview, publish.  ￼
	•	Embedded app (Remix routes): Dashboard (credits, recent jobs), Bulk Generator (filters → presets → run → approvals), Presets Manager, Usage/Billing.

9) Billing Plans
	•	Free: 20 images/mo (watermarked).
	•	Pro: $29/mo → 500 images.
	•	Business: $99/mo → 2,000 images.
	•	Agency: $199/mo → 6,000 images + multi-store.
	•	Overages: usage-based charges per image via billing APIs.  ￼

10) Success Criteria & Acceptance
	•	Install → Admin Action modal → generate → productCreateMedia publish works E2E.  ￼
	•	Bulk job (≥500 products) completes with progress UI using Bulk Operations.  ￼
	•	Billing plan selection + usage charges function per Shopify billing cycle.  ￼
	•	Uninstall webhook removes merchant data.

11) Risks & Mitigations
	•	Admin mismatch / rejection: follow Remix template & Polaris/App Bridge conventions.  ￼
	•	Rate limits: queue writes; rely on Bulk Ops for reads.  ￼
	•	Large uploads: use staged uploads to Shopify (avoid proxying big files).  ￼ ￼

12) Milestones (Remix-native, 15 days)
	1.	Day 1–3: Remix template setup, auth, sessions, Admin Action scaffold.  ￼
	2.	Day 4–6: Single flow: generate (Gemini) → staged upload → productCreateMedia.  ￼
	3.	Day 7–9: Bulk flow using Bulk Ops; queue jobs; progress UI.  ￼
	4.	Day 10–12: Presets manager; Usage & Billing (plans + overages).  ￼
	5.	Day 13–15: SEO/rollback, uninstall cleanup, QA and submission.

⸻

If you want, I can turn this into a Remix app scaffold checklist (exact files/routes, Admin Action extension manifest, and the admin.graphql mutations you’ll copy-paste) so you can start coding immediately.