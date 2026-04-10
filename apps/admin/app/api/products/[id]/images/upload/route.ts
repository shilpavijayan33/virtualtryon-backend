import { mkdir, writeFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { extname, join } from "node:path";
import { NextResponse } from "next/server";
import { proxyAdminApiRequest } from "../../../../../../lib/admin-proxy";

const mimeTypeToExtension: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

export async function POST(request: Request, context: RouteContext) {
  const formData = await request.formData();
  const file = formData.get("file");
  const isPrimary = formData.get("isPrimary") === "true";
  const imageType = String(formData.get("imageType") ?? "display");

  if (!(file instanceof File)) {
    return NextResponse.json(
      { message: "Image file is required." },
      { status: 400 },
    );
  }

  if (!(file.type in mimeTypeToExtension)) {
    return NextResponse.json(
      { message: "Only JPG, PNG, and WEBP images are supported." },
      { status: 400 },
    );
  }

  const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB
  if (file.size > MAX_FILE_SIZE) {
    return NextResponse.json(
      { message: "Image must be under 10 MB." },
      { status: 400 },
    );
  }

  const { id } = await context.params;
  const extension = mimeTypeToExtension[file.type] ?? extname(file.name) ?? ".jpg";
  const fileName = `${randomUUID()}${extension}`;
  const relativePath = `/uploads/products/${fileName}`;
  const publicUrl = new URL(relativePath, request.url).toString();
  const outputDir = join(process.cwd(), "public", "uploads", "products");
  const outputPath = join(outputDir, fileName);

  await mkdir(outputDir, { recursive: true });
  const buffer = Buffer.from(await file.arrayBuffer());
  await writeFile(outputPath, buffer);

  return proxyAdminApiRequest(`/admin/products/${id}/images`, {
    method: "POST",
    body: {
      storageUrl: publicUrl,
      isPrimary,
      imageType,
    },
  });
}
