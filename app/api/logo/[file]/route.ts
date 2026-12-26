import { NextRequest, NextResponse } from "next/server";
import { LOGO_BUCKET } from "@/lib/ipo/logo/bucket";
import { trimLogo } from "@/lib/ipo/logo/trim-logo";

const FILE_NAME = /^[\w-]+\.(jpe?g|jfif|png|webp)$/i;

/** A company logo from the scraper's bucket, trimmed for the home cards. */
export async function GET(_req: NextRequest, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const original = FILE_NAME.test(file) ? await fetch(`${LOGO_BUCKET}logo/${file}`).catch(() => null) : null;
  if (!original?.ok) return new NextResponse(null, { status: 404 });

  try {
    const logo = await trimLogo(await original.arrayBuffer());
    // A new logo gets a new file name, so a copy can be kept for 30 days.
    return new NextResponse(new Uint8Array(logo), { headers: { "Content-Type": "image/webp", "Cache-Control": "public, max-age=2592000" } });
  } catch (error) {
    console.error(`Could not trim logo ${file}:`, error);
    return new NextResponse(null, { status: 404 });
  }
}
