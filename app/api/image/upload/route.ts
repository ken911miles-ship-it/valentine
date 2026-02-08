import { NextResponse } from "next/server";
import { uploadEncryptedImage, ensureTTLIndex } from "@/lib/gridfs";
import type { UploadResponse, UploadError } from "@/types/image";

const MAX_SIZE = 30 * 1024 * 1024; // 5MB

export async function POST(
  request: Request
): Promise<NextResponse<UploadResponse | UploadError>> {
  try {
    const contentType = request.headers.get("content-type") || "application/octet-stream";
    const contentLength = request.headers.get("content-length");

    // Check size from header first
    if (contentLength && parseInt(contentLength, 10) > MAX_SIZE) {
      return NextResponse.json(
        { error: "File too large. Maximum size is 5MB." },
        { status: 413 }
      );
    }

    const arrayBuffer = await request.arrayBuffer();

    // Double-check actual size
    if (arrayBuffer.byteLength > MAX_SIZE) {
      return NextResponse.json(
        { error: "File too large. Maximum size is 5MB." },
        { status: 413 }
      );
    }

    if (arrayBuffer.byteLength === 0) {
      return NextResponse.json(
        { error: "Empty file." },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(arrayBuffer);

    // Ensure TTL index exists
    await ensureTTLIndex();

    // Upload encrypted data
    const imageId = await uploadEncryptedImage(buffer, contentType);

    return NextResponse.json({ imageId });
  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json(
      { error: "Upload failed." },
      { status: 500 }
    );
  }
}
