import { mkdir, writeFile } from "node:fs/promises";
import { extname, join } from "node:path";
import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { jsonFromProxyResult, proxyCustomerApi } from "../../../../../lib/customer-session";

const mimeTypeToExtension: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

export async function POST(request: Request) {
  const formData = await request.formData();
  const file = formData.get("file");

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

  const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB
  if (file.size > MAX_FILE_SIZE) {
    return NextResponse.json(
      { message: "Image must be under 5 MB." },
      { status: 400 },
    );
  }

  const extension = mimeTypeToExtension[file.type] ?? extname(file.name) ?? ".jpg";
  const fileName = `${randomUUID()}${extension}`;
  const relativePath = `/uploads/customers/${fileName}`;
  const publicUrl = new URL(relativePath, request.url).toString();
  const outputDir = join(process.cwd(), "public", "uploads", "customers");
  const outputPath = join(outputDir, fileName);

  await mkdir(outputDir, { recursive: true });
  const buffer = Buffer.from(await file.arrayBuffer());
  await writeFile(outputPath, buffer);

  const createImageResult = await proxyCustomerApi("/users/me/images", {
    method: "POST",
    body: {
      storageUrl: publicUrl,
      mimeType: file.type,
      isPrimary: true,
    },
  });

  return jsonFromProxyResult(createImageResult);
}
