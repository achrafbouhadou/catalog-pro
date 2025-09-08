import type { ActionFunctionArgs } from "@remix-run/node";
import { json } from "@remix-run/node";
import { authenticate } from "../shopify.server";
import { generateImages } from "../services/ai/gemini";
import mime from "mime";

const PRODUCT_QUERY = `#graphql
  query Product($id: ID!) {
    product(id: $id) {
      id
      title
      images(first: 3) { edges { node { url } } }
    }
  }
`;

export const action = async ({ request }: ActionFunctionArgs) => {
  try {
    const { admin } = await authenticate.admin(request);

    const contentType = request.headers.get("content-type") || "";
    if (!contentType.includes("application/json")) {
      return json({ error: "Invalid content type" }, { status: 400 });
    }

    const body = await request.json().catch(() => null);
    const productId = body?.productId as string | undefined;
    const preset = body?.preset as string | undefined;

    if (!productId) {
      return json({ error: "Missing productId" }, { status: 400 });
    }

    // Sanity-check Admin API access by fetching the product
    const resp = await admin.graphql(PRODUCT_QUERY, { variables: { id: productId } });
    const result = await resp.json();

    if (result.errors) {
      return json({ error: "Failed to fetch product", details: result.errors }, { status: 400 });
    }

    const product = result?.data?.product;
    if (!product) {
      return json({ error: "Product not found" }, { status: 404 });
    }

    // 1) Generate 1-3 images with Gemini based on preset and product context
    const productImageUrls: string[] = (product.images?.edges || [])
      .map((e: any) => e?.node?.url)
      .filter(Boolean);
    const aiImages = await generateImages({
      preset: preset || "amazon-clean",
      productTitle: product.title,
      productImageUrls,
      maxImages: 3,
    });

    if (!aiImages.length) {
      return json({ error: "AI generation returned no images" }, { status: 502 });
    }

    // 2) Prepare staged uploads for each generated image
    const STAGED_UPLOADS_CREATE = `#graphql
      mutation StagedUploads($input: [StagedUploadInput!]!) {
        stagedUploadsCreate(input: $input) {
          stagedTargets {
            url
            resourceUrl
            parameters { name value }
          }
          userErrors { field message }
        }
      }
    `;

    const input = aiImages.map((img, idx) => ({
      resource: "IMAGE",
      filename: img.fileName || `generated-${idx}.${mime.getExtension(img.mimeType || "image/jpeg") || "jpg"}`,
      mimeType: img.mimeType || "image/jpeg",
      httpMethod: "POST",
    }));

    const stagedRes = await admin.graphql(STAGED_UPLOADS_CREATE, { variables: { input } });
    const stagedJson = await stagedRes.json();
    const userErrors = stagedJson?.data?.stagedUploadsCreate?.userErrors || [];
    if (userErrors.length) {
      return json({ error: "stagedUploadsCreate error", details: userErrors }, { status: 400 });
    }
    const targets = stagedJson?.data?.stagedUploadsCreate?.stagedTargets as Array<{
      url: string;
      resourceUrl: string;
      parameters: Array<{ name: string; value: string }>;
    }>;

    if (!targets || targets.length !== aiImages.length) {
      return json({ error: "Mismatch in staged upload targets" }, { status: 500 });
    }

    // 3) Upload each image to the staged endpoint directly (S3 pre-signed POST)
    const stagedResults: Array<{ resourceUrl: string; status: number }> = [];

    for (let i = 0; i < targets.length; i++) {
      const target = targets[i];
      const img = aiImages[i];

      const formData = new FormData();
      // Add all required POST fields
      for (const p of target.parameters) {
        formData.append(p.name, p.value);
      }

      // Append the file last
      // Node 18+ has Blob available; convert Buffer to Blob
      const blob = new Blob([img.buffer], { type: img.mimeType || "image/jpeg" });
      formData.append("file", blob, img.fileName);

      const uploadResp = await fetch(target.url, {
        method: "POST",
        body: formData,
      });

      stagedResults.push({ resourceUrl: target.resourceUrl, status: uploadResp.status });

      if (uploadResp.status !== 201) {
        // Stop early if any upload fails
        return json(
          {
            error: "Staged upload failed",
            status: uploadResp.status,
            resourceUrl: target.resourceUrl,
          },
          { status: 502 },
        );
      }
    }

    // Keep record of staged asset URLs for the next step (e.g., productCreateMedia)
    return json({
      success: true,
      product: { id: product.id, title: product.title },
      preset,
      staged: stagedResults, // contains resourceUrl and HTTP 201 status confirmations
    });
  } catch (err: any) {
    return json({ error: err?.message || "Unexpected error" }, { status: 500 });
  }
};

export default null;
