import { GoogleGenAI } from "@google/genai";
import mime from "mime";

export type GeneratedImage = {
  buffer: Buffer;
  mimeType: string;
  fileName: string;
};

type GenerateImagesOptions = {
  preset: string;
  productTitle?: string;
  productImageUrls?: string[]; // optional product images to guide generation
  maxImages?: number; // default 3
};

function presetToPrompt(preset: string, productTitle?: string) {
  const base = productTitle ? `Product: ${productTitle}.` : "";
  switch (preset) {
    case "amazon-clean":
      return `${base} Generate a product photo on a clean white background with professional studio lighting. High contrast, sharp details, suitable for Amazon listing.`;
    case "etsy-cozy":
      return `${base} Generate a warm, cozy lifestyle product photo with natural elements and soft warm lighting. Suitable for Etsy.`;
    case "studio-pastel":
      return `${base} Generate a minimalist studio photo on a soft pastel background with gentle diffused lighting.`;
    default:
      return `${base} Generate a clean professional product image.`;
  }
}

export async function generateImages({
  preset,
  productTitle,
  productImageUrls = [],
  maxImages = 3,
}: GenerateImagesOptions): Promise<GeneratedImage[]> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    // Fallback: return empty set so caller can decide what to do or handle dev mode
    return [];
  }

  const ai = new GoogleGenAI({ apiKey });

  // Ask for both image and text so we can read any status updates if present
  const config = {
    responseModalities: ["IMAGE", "TEXT"],
  } as any;

  const model = "gemini-2.5-flash-image-preview";
  const contents = [
    {
      role: "user",
      parts: [
        { text: presetToPrompt(preset, productTitle) },
        // Optionally include reference image URLs; some Gemini models can take these as context
        ...productImageUrls.map((url) => ({ inlineData: { mimeType: "text/uri-list", data: Buffer.from(url).toString("base64") } })),
      ],
    },
  ];

  const response = await ai.models.generateContentStream({ model, config, contents } as any);

  const images: GeneratedImage[] = [];
  let fileIndex = 0;
  for await (const chunk of response as any) {
    const part = chunk?.candidates?.[0]?.content?.parts?.[0];
    if (!part) continue;
    if (part.inlineData) {
      const mimeType: string = part.inlineData.mimeType || "image/jpeg";
      const ext = mime.getExtension(mimeType) || "jpg";
      const base64 = part.inlineData.data || "";
      const buffer = Buffer.from(base64, "base64");
      images.push({ buffer, mimeType, fileName: `generated-${fileIndex++}.${ext}` });
      if (images.length >= maxImages) break;
    }
  }

  return images;
}

