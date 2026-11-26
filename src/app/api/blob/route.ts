import { NextResponse } from "next/server";
import { isVercelBlobConfigured, readBlobStream } from "@/lib/blobStorage";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!isVercelBlobConfigured()) {
    return new NextResponse("Blob no configurado", { status: 503 });
  }

  const { searchParams } = new URL(request.url);
  const pathname = searchParams.get("pathname");
  if (!pathname || pathname.includes("..") || pathname.startsWith("/")) {
    return NextResponse.json({ error: "pathname inválido" }, { status: 400 });
  }

  // Only serve media files through this public proxy, never the CMS state JSON.
  if (
    pathname === "cambridge-1996/cms-state.json" ||
    pathname.endsWith("cms-state.json")
  ) {
    return new NextResponse("Forbidden", { status: 403 });
  }

  const blob = await readBlobStream(pathname);
  if (!blob) {
    return new NextResponse("No encontrado", { status: 404 });
  }

  return new NextResponse(blob.stream, {
    headers: {
      "Content-Type": blob.contentType,
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
