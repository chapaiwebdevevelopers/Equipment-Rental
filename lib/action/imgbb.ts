import type { ImgbbApiPayload, ImgbbUploadResponse } from "@/type";

const MAX_IMAGE_BYTES = 10 * 1024 * 1024;

export async function uploadImageToImgbb(
  file: File
): Promise<{ status: number; body: ImgbbUploadResponse }> {
  const apiKey =
    process.env.IMGBB_API_KEY || process.env.NEXT_PUBLIC_IMGBB_API_KEY;

  if (!apiKey) {
    return {
      status: 503,
      body: {
        error:
          "ImgBB upload is not configured. Add IMGBB_API_KEY to .env or paste a direct image URL.",
      },
    };
  }

  if (file.size === 0) {
    return {
      status: 400,
      body: { error: "Please select an image file to upload." },
    };
  }

  if (!file.type.startsWith("image/")) {
    return {
      status: 400,
      body: { error: "Only image files are supported." },
    };
  }

  if (file.size > MAX_IMAGE_BYTES) {
    return {
      status: 400,
      body: { error: "Image must be 10 MB or smaller." },
    };
  }

  const base64Image = Buffer.from(await file.arrayBuffer()).toString("base64");
  const params = new URLSearchParams({
    key: apiKey,
    image: base64Image,
  });

  const response = await fetch("https://api.imgbb.com/1/upload", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: params.toString(),
  });

  const payload = (await response.json()) as ImgbbApiPayload;
  const uploadedUrl = payload?.data?.display_url || payload?.data?.url;

  if (!response.ok || !payload?.success || !uploadedUrl) {
    return {
      status: 502,
      body: {
        error:
          payload?.error?.message ||
          "ImgBB upload failed. Please try again or use a direct image link.",
      },
    };
  }

  return {
    status: 200,
    body: { url: uploadedUrl },
  };
}
