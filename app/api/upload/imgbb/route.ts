export async function POST(request: Request) {
  const apiKey =
    process.env.IMGBB_API_KEY || process.env.NEXT_PUBLIC_IMGBB_API_KEY;

  if (!apiKey) {
    return Response.json(
      {
        error:
          "ImgBB upload is not configured. Add IMGBB_API_KEY to .env or paste a direct image URL.",
      },
      { status: 503 }
    );
  }

  try {
    const incoming = await request.formData();
    const file = incoming.get("image");

    if (!(file instanceof File) || file.size === 0) {
      return Response.json(
        { error: "Please select an image file to upload." },
        { status: 400 }
      );
    }

    if (!file.type.startsWith("image/")) {
      return Response.json(
        { error: "Only image files are supported." },
        { status: 400 }
      );
    }

    if (file.size > 10 * 1024 * 1024) {
      return Response.json(
        { error: "Image must be 10 MB or smaller." },
        { status: 400 }
      );
    }

    const base64Image = Buffer.from(await file.arrayBuffer()).toString("base64");
    const body = new URLSearchParams({
      key: apiKey,
      image: base64Image,
    });

    const response = await fetch("https://api.imgbb.com/1/upload", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: body.toString(),
    });

    const payload = (await response.json()) as {
      success?: boolean;
      data?: { url?: string; display_url?: string };
      error?: { message?: string };
    };

    const uploadedUrl = payload?.data?.display_url || payload?.data?.url;
    if (!response.ok || !payload?.success || !uploadedUrl) {
      return Response.json(
        {
          error:
            payload?.error?.message ||
            "ImgBB upload failed. Please try again or use a direct image link.",
        },
        { status: 502 }
      );
    }

    return Response.json({ url: uploadedUrl });
  } catch {
    return Response.json(
      { error: "Unable to upload image right now. Please try again." },
      { status: 500 }
    );
  }
}
