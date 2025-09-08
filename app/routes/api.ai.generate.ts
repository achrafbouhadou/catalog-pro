import type { ActionFunctionArgs } from "@remix-run/node";
import { json } from "@remix-run/node";
import { authenticate } from "../shopify.server";

const PRODUCT_QUERY = `#graphql
  query Product($id: ID!) {
    product(id: $id) { id title }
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

    // For now, just echo success; future steps will trigger AI job
    return json({ success: true, product: { id: product.id, title: product.title }, preset });
  } catch (err: any) {
    return json({ error: err?.message || "Unexpected error" }, { status: 500 });
  }
};

export default null;

