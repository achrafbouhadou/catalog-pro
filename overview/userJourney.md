⸻

🛤 Catalog Pro – User Journey

1) Discovery & Install
	•	Merchant finds your app in the Shopify App Store (screenshots, demo video, pricing tiers).
	•	Clicks Install → OAuth flow (approves scopes: read_products, write_products, read_files, write_files).
	•	Redirects back to your embedded app inside Shopify Admin.

⸻

2) Onboarding
	1.	Welcome Screen
	•	Short tagline: “Generate product photos that sell — faster, cheaper, consistent.”
	•	CTA: Start Free Trial.
	2.	Plan Selection
	•	Free → Pro → Business → Agency.
	•	Pick one → Accept billing (Shopify billing modal).
	3.	Optional Setup
	•	Upload brand kit: logo, colors (for consistent scenes).
	•	Choose default preset pack (Amazon Clean / Etsy Cozy / Studio Pastel).
	•	Walkthrough of app sections.

⸻

3) Dashboard (Home)
	•	Overview cards:
	•	Credits used / remaining this month.
	•	Recent jobs (last generated products).
	•	Quick Actions: Generate Single, Start Bulk, Manage Presets.
	•	Notifications: “Black Friday preset pack now available!”
	•	Upgrade CTA if on free/low plan.

⸻

4) Single Product Workflow
	1.	User opens Product page in Shopify Admin.
	2.	Clicks “Generate AI Images” (via App Bridge action).
	3.	Embedded panel opens → shows:
	•	Existing product images.
	•	Preset dropdown (Amazon, Cozy, Studio).
	•	Option to upload lifestyle scene (kitchen, street).
	4.	User clicks Generate → preview thumbnails appear.
	5.	User Approves 1–3 best images.
	6.	App asks: “Replace main image? Add as new media? Attach to variant?”
	7.	User chooses → images published into Shopify product media.
	8.	Usage credits deducted → confirmation toast.

⸻

5) Bulk Workflow
	1.	From Dashboard → Bulk Generator.
	2.	Filter products by:
	•	Collection, tags, vendor.
	3.	Pick one preset (or assign presets per category).
	4.	(Optional) Upload lifestyle scenes to auto-match.
	5.	Start job → Job created in queue.
	6.	Progress screen shows status: 20/100 done.
	7.	Once finished: review results per product.
	•	Approve all → Publish.
	•	Reject/regenerate specific ones.
	8.	Publish to Shopify in one click → credits deducted.

⸻

6) Presets Manager
	•	Page to view existing presets.
	•	Create new preset:
	•	Prompt: “Studio photo with gradient background in pastel blue”.
	•	Options: size, shadows, cropping rules.
	•	Save → available in Single & Bulk flows.

⸻

7) Usage & Billing
	•	Dashboard section Usage:
	•	Credits used this billing cycle.
	•	Overages (if any).
	•	Button: Upgrade Plan or Buy Credits.
	•	Shopify billing modal opens → confirm upgrade.
	•	(Optional) email alerts: “You’ve used 80% of your credits.”

⸻

8) Extra Features
	•	SEO Autotext: images published with ALT text auto-generated (“Green cotton T-shirt on model”).
	•	Rollback History: view versions of images → click Restore Original.
	•	AI Badge Toggle: merchant decides if product images show “AI-edited” badge.

⸻

9) Support & Help
	•	Sidebar link Support.
	•	Options:
	•	FAQs (e.g., “Why did my image distort?”).
	•	Contact form (email or Intercom).
	•	Link to demo video & blog tutorials.

⸻

10) Uninstall Journey
	•	Merchant clicks Uninstall App in Shopify.
	•	Webhook triggers cleanup:
	•	Delete stored data (assets, jobs, presets).
	•	Revoke access token.
	•	Optional: Send email “We’re sorry to see you go — here’s a 30% coupon if you reinstall.”

⸻

🧭 High-level Flow (User Lifecycle)

Install → Onboard → Generate Single → Bulk Jobs → Manage Presets → Monitor Usage/Billing → Seasonal Packs → Upgrade → Daily Workflow → (maybe) Uninstall

⸻