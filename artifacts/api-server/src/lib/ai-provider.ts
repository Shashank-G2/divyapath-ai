import OpenAI from "openai";

const NVIDIA_TEXT_BASE_URL = "https://integrate.api.nvidia.com/v1";
const NVIDIA_IMAGE_BASE_URL = "https://ai.api.nvidia.com/v1/genai/black-forest-labs/flux.2-klein-4b";

const DEFAULT_TEXT_MODEL = process.env.NVIDIA_TEXT_MODEL ?? "meta/llama-3.1-8b-instruct";

const textApiKey = process.env.NVIDIA_API_KEY ?? process.env.OPENAI_API_KEY;
const imageApiKey = process.env.NVIDIA_IMAGE_API_KEY ?? process.env.NVIDIA_API_KEY ?? process.env.OPENAI_API_KEY;

const textClient = new OpenAI({
  apiKey: textApiKey,
  baseURL: process.env.NVIDIA_API_KEY ? NVIDIA_TEXT_BASE_URL : undefined,
});

export function getTextModel() {
  return DEFAULT_TEXT_MODEL;
}

export function createTextCompletion(
  params: Omit<OpenAI.Chat.ChatCompletionCreateParamsNonStreaming, "model">,
) {
  return textClient.chat.completions.create({
    model: getTextModel(),
    ...params,
  });
}

export function createTextStream(
  params: Omit<OpenAI.Chat.ChatCompletionCreateParamsStreaming, "model">,
) {
  return textClient.chat.completions.create({
    model: getTextModel(),
    ...params,
  });
}

export async function generateImage(prompt: string): Promise<string | null> {
  if (!imageApiKey) {
    throw new Error("NVIDIA_IMAGE_API_KEY or NVIDIA_API_KEY must be set for image generation");
  }

  const response = await fetch(NVIDIA_IMAGE_BASE_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${imageApiKey}`,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      mode: "Image Generation",
      prompt,
      width: 1024,
      height: 1024,
      samples: 1,
      steps: 4,
      seed: 0,
    }),
  });

  if (!response.ok) {
    throw new Error(`Image generation failed with ${response.status}`);
  }

  const contentType = response.headers.get("content-type") ?? "";

  if (contentType.startsWith("image/")) {
    return toDataUrl(Buffer.from(await response.arrayBuffer()), contentType);
  }

  const payload = await response.json();
  return extractImagePayload(payload);
}

function extractImagePayload(payload: unknown): string | null {
  const visited = new Set<unknown>();

  function visit(value: unknown): string | null {
    if (!value || typeof value !== "object") {
      return null;
    }
    if (visited.has(value)) {
      return null;
    }
    visited.add(value);

    if (Array.isArray(value)) {
      for (const item of value) {
        const found = visit(item);
        if (found) return found;
      }
      return null;
    }

    const record = value as Record<string, unknown>;

    const directUrl = firstString(record, ["url", "imageUrl", "image_url"]);
    if (directUrl) {
      return directUrl;
    }

    const base64Value = firstString(record, ["b64_json", "base64", "image_base64"]);
    if (base64Value) {
      return toDataUrl(Buffer.from(base64Value, "base64"), "image/png");
    }

    for (const nested of Object.values(record)) {
      const found = visit(nested);
      if (found) return found;
    }

    return null;
  }

  return visit(payload);
}

function firstString(record: Record<string, unknown>, keys: string[]) {
  for (const key of keys) {
    const value = record[key];
    if (typeof value === "string" && value.length > 0) {
      return value;
    }
  }
  return null;
}

function toDataUrl(buffer: Buffer, mimeType: string) {
  return `data:${mimeType};base64,${buffer.toString("base64")}`;
}
