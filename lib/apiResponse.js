import { NextResponse } from "next/server";
import { rateLimit } from "./rateLimit";

// Wraps a route handler with rate limiting, consistent JSON errors and
// CDN cache headers (s-maxage lets Vercel/Netlify serve repeat requests
// without running the function or calling RAWG).
export function withApi(handler, { cdnSeconds = 600 } = {}) {
  return async function route(request, context) {
    const limit = rateLimit(request);
    if (!limit.ok) {
      return NextResponse.json(
        { error: "Too many requests. Please wait a minute and try again." },
        { status: 429, headers: { "Retry-After": String(limit.retryAfter) } }
      );
    }

    try {
      const data = await handler(request, context);
      return NextResponse.json(data, {
        headers: {
          "Cache-Control": `public, s-maxage=${cdnSeconds}, stale-while-revalidate=${cdnSeconds * 6}`,
          "X-RateLimit-Remaining": String(limit.remaining),
        },
      });
    } catch (err) {
      const status = err?.status && err.status >= 400 && err.status < 600 ? err.status : 500;
      if (status >= 500) console.error("[api]", err);
      const message = status >= 500 && !err?.status ? "Something went wrong." : err.message;
      return NextResponse.json({ error: message }, { status, headers: { "Cache-Control": "no-store" } });
    }
  };
}
