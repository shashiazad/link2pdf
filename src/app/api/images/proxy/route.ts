import { NextRequest, NextResponse } from "next/server";
import { validateUrlForSsrf } from "@/lib/validators/url";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const targetUrl = searchParams.get("url");

    if (!targetUrl) {
      return new Response("Missing url parameter", { status: 400 });
    }

    // Validate URL to prevent SSRF
    const isSafe = await validateUrlForSsrf(targetUrl);
    if (!isSafe) {
      return new Response("Invalid or private URL", { status: 400 });
    }

    const response = await fetch(targetUrl, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        Accept: "image/*, */*",
      },
    });

    if (!response.ok) {
      return new Response(`Failed to fetch image: ${response.statusText}`, { status: response.status });
    }

    const contentType = response.headers.get("content-type") || "application/octet-stream";
    const cacheControl = response.headers.get("cache-control") || "public, max-age=86400";
    
    // Read the body as a stream and return it
    const body = response.body;

    return new Response(body, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": cacheControl,
        "Access-Control-Allow-Origin": "*", // Allow client fetching
      },
    });
  } catch (error: any) {
    console.error("Proxy error:", error);
    return new Response(error.message || "Failed to proxy image", { status: 500 });
  }
}
