⸻

UI & UX Design
	•	Embed your app natively using Shopify App Bridge with Polaris React – matches Shopify Admin UI, boosts trust and familiarity.  ￼
	•	Follow Shopify App Design Guidelines—use standard spacings, headers, tabs, navigation to align with Admin patterns.  ￼
	•	Use modals vs redirects wisely:
	•	Modals for quick, context-aware actions (e.g., “Generate Image” button).
	•	Redirects for deeper multi-step workflows (e.g., onboarding, bulk screens).  ￼ ￼
	•	Ensure accessibility: use semantic HTML, ARIA, keyboard navigation—all supported natively by Polaris components.  ￼

⸻

Performance & Load Optimization
	•	Keep entry-point bundles lean—<10 KB JS and <50 KB CSS—and only load heavy code upon interaction.  ￼
	•	Defer non-critical resources and avoid render-blocking scripts or CSS in your embedded app pages.  ￼
	•	Use session tokens instead of cookies for embedded apps to improve load reliability and avoid iframe cookie issues.  ￼

⸻

Architecture & App Type
	•	Build embedded apps (not standalone) to gain Shopify-native features, mobile/pos support, faster performance, and eligibility for Built for Shopify badge.  ￼
	•	Use the latest App Bridge version (required for “Built for Shopify” after July 1, 2025).  ￼

⸻

Permissions & Security
	•	Request minimal necessary scopes (e.g., read_products, write_products, read_files, write_files). This builds merchant trust.  ￼
	•	Avoid exposing sensitive data; use secure OAuth flow and adhere to Shopify’s API access model.
	•	Follow secure coding practices to prevent XSS, CSRF, or other client-side threats.  ￼

⸻

Performance & Scalability
	•	Queue intensive tasks (like AI image generation) and run them asynchronously to avoid UI delays.
	•	Use caching (e.g., presets, session data) to reduce repetitive computation.
	•	Minimize API calls and database queries, optimize queries and algorithm performance.  ￼
	•	Fallback gracefully on API rate limits—retry with backoff, use Bulk Operations for mass updates.  ￼

⸻

Onboarding & Support
	•	Ensure smooth install + OAuth flow, without jarring redirects or token issues. Implement session token auth for faster loads.  ￼
	•	Provide clear onboarding UI, tooltips, DEMO flows, and preset suggestions for instant value.
	•	Ship with comprehensive support docs, FAQs, and in-app help. Then ask users to rate/review your app once satisfied.  ￼

⸻

Submission & Growth Readiness
	•	Align with Shopify’s Built for Shopify program for trust, visibility, and promotion.  ￼
	•	Prepare a polished App Store listing: optimized title, subtitle, keyword-rich description, high-quality visuals & demo video.  ￼
	•	Track growth across traffic, conversions, and monetization—optimize SEO, paid marketing, partnerships.  ￼

⸻

Summary Table

Area	Best Practice
UI / UX	Embedded via App Bridge + Polaris; use modals for quick actions
Performance	Lean bundles, session tokens, defer loading
Architecture	Embedded app, minimal scopes, adhere to Built for Shopify
Security	Least permissions, secure auth, guard against XSS
Scalability	Async workflows, caching, optimized queries, rate-limit handling
Support	Reliable onboarding, help docs, ask for reviews
App Store	Meet “Built for Shopify,” optimize listing, track growth
