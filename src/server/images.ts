import "server-only";
import sharp from "sharp";
import { v2 as cloudinary } from "cloudinary";
import { AppError } from "./security";
export async function uploadImage(request: Request) {
  if (
    !process.env.CLOUDINARY_CLOUD_NAME ||
    !process.env.CLOUDINARY_API_KEY ||
    !process.env.CLOUDINARY_API_SECRET
  )
    throw new AppError(
      503,
      "Optional uploads require Cloudinary configuration. Local artwork remains available.",
    );
  if (Number(request.headers.get("content-length") ?? 0) > 2200000)
    throw new AppError(400, "Image must be at most 2 MB");
  const form = await request.formData();
  const file = form.get("image");
  if (
    !(file instanceof File) ||
    file.size > 2 * 1024 * 1024 ||
    !["image/jpeg", "image/png", "image/webp"].includes(file.type)
  )
    throw new AppError(400, "Choose a JPEG, PNG or WebP up to 2 MB");
  const input = Buffer.from(await file.arrayBuffer());
  let clean: Buffer;
  try {
    const image = sharp(input, { limitInputPixels: 16000000 });
    const meta = await image.metadata();
    if (!["jpeg", "png", "webp"].includes(meta.format ?? ""))
      throw new Error("Unsupported format");
    clean = await image
      .resize(1200, 1200, { fit: "inside", withoutEnlargement: true })
      .webp()
      .toBuffer();
  } catch {
    throw new AppError(400, "The file is not a valid supported image");
  }
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });
  return new Promise<{ imagePath: string }>((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: "freshcart", resource_type: "image", format: "webp" },
      (error, result) => {
        if (error || !result)
          reject(new AppError(502, "Image upload failed. Try again."));
        else resolve({ imagePath: result.secure_url });
      },
    );
    stream.end(clean);
  });
}
