import { z } from "zod";
import { ok, fail } from "@/lib/api-response";
import { requirePermission } from "@/server/authorization/guards";
import { getCloudinary } from "@/server/storage/cloudinary";
const schema = z.object({
  purpose: z.enum(["project", "service", "studio"]),
  filename: z.string().max(200),
  contentType: z.enum(["image/jpeg", "image/png", "image/webp", "image/avif"]),
  size: z.number().int().positive().max(15 * 1024 * 1024),
});
export async function POST(req: Request) {
  try {
    await requirePermission("projects:manage");
    const body = schema.parse(await req.json());
    const cloudinary = getCloudinary();
    const timestamp = Math.round(Date.now() / 1000);
    const folder = `forma/${body.purpose}s`;
    const signature = cloudinary.utils.api_sign_request(
      { timestamp, folder }, process.env.CLOUDINARY_API_SECRET!,
    );
    return ok({
      cloudName: process.env.CLOUDINARY_CLOUD_NAME,
      apiKey: process.env.CLOUDINARY_API_KEY,
      timestamp, folder, signature,
      uploadUrl: `https://api.cloudinary.com/v1_1/${process.env.CLOUDINARY_CLOUD_NAME}/image/upload`,
    });
  } catch (e) { return fail(e); }
}
