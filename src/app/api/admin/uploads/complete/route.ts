import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { ok, fail, ApiError } from "@/lib/api-response";
import { requirePermission } from "@/server/authorization/guards";
import { getCloudinary } from "@/server/storage/cloudinary";
const schema = z.object({
  publicId: z.string().min(1), secureUrl: z.string().url(),
  width: z.number().int().positive().optional(), height: z.number().int().positive().optional(),
  bytes: z.number().int().positive().optional(), format: z.string().optional(),
  originalFilename: z.string().optional(),
});
export async function POST(req: Request) {
  try {
    await requirePermission("projects:manage");
    const body = schema.parse(await req.json());
    if (!body.publicId.startsWith("forma/")) throw new ApiError("VALIDATION_ERROR", "Upload is outside the approved folder", 422);
    const cloudinary = getCloudinary();
    const resource = await cloudinary.api.resource(body.publicId).catch(() => null);
    if (!resource) throw new ApiError("VALIDATION_ERROR", "Upload could not be verified with Cloudinary", 422);
    const asset = await prisma.mediaAsset.create({
      data: {
        storageProvider: "cloudinary", providerPublicId: body.publicId,
        secureUrl: resource.secure_url, width: resource.width, height: resource.height,
        fileSize: resource.bytes, mimeType: `image/${resource.format}`,
        originalFilename: body.originalFilename, accessLevel: "public",
      },
    });
    return ok(asset, "Upload recorded", 201);
  } catch (e) { return fail(e); }
}
