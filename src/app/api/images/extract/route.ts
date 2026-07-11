import { NextRequest, NextResponse } from "next/server";
import { imageSourceProvider } from "@/lib/extractors";
import { validateUrlForSsrf } from "@/lib/validators/url";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { url } = body;

    if (!url || typeof url !== "string") {
      return NextResponse.json(
        { error: "URL is required and must be a string." },
        { status: 400 }
      );
    }

    // 1. SSRF check
    const isSafe = await validateUrlForSsrf(url);
    if (!isSafe) {
      return NextResponse.json(
        { error: "Invalid or private URL. Access denied." },
        { status: 400 }
      );
    }

    // 2. Extract images
    const images = await imageSourceProvider.extract(url);

    return NextResponse.json({ images });
  } catch (error: any) {
    console.error("Image extraction endpoint error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to extract images." },
      { status: 500 }
    );
  }
}
