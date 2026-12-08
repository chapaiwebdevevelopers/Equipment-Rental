import { uploadImageToImgbb } from "@/lib/actions/imgbb";

export async function POST(request: Request) {
  try {
    const incoming = await request.formData();
    const file = incoming.get("image");

    if (!(file instanceof File)) {
      return Response.json(
        { error: "Please select an image file to upload." },
        { status: 400 }
      );
    }

    const result = await uploadImageToImgbb(file);
    return Response.json(result.body, { status: result.status });
  } catch {
    return Response.json(
      { error: "Unable to upload image right now. Please try again." },
      { status: 500 }
    );
  }
}
