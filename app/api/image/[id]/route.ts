import { NextResponse } from "next/server";
import { downloadEncryptedImage } from "@/lib/gridfs";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
): Promise<NextResponse> {
  try {
    const { id } = await params;

    const result = await downloadEncryptedImage(id);

    if (!result) {
      return NextResponse.json(
        { error: "Image not found or expired." },
        { status: 404 }
      );
    }

    return new NextResponse(new Uint8Array(result.data), {
      headers: {
        "Content-Type": result.contentType,
        "Cache-Control": "private, max-age=3600",
      },
    });
  } catch (error) {
    console.error("Download error:", error);
    return NextResponse.json(
      { error: "Download failed." },
      { status: 500 }
    );
  }
}
