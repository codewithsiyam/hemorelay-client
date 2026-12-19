import { NextRequest, NextResponse } from "next/server";

const UPSTREAM_API = (
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:5000"
).replace(/\/+$/, "");

async function proxyAuth(req: NextRequest) {
  const url = new URL(req.url);
  const targetUrl = `${UPSTREAM_API}${url.pathname}${url.search}`;

  const headers = new Headers();
  const contentType = req.headers.get("content-type");
  if (contentType) headers.set("content-type", contentType);
  const cookie = req.headers.get("cookie");
  if (cookie) headers.set("cookie", cookie);
  const authorization = req.headers.get("authorization");
  if (authorization) headers.set("authorization", authorization);
  headers.set("origin", url.origin);

  const body =
    req.method !== "GET" && req.method !== "HEAD" ? await req.arrayBuffer() : undefined;

  const upstreamRes = await fetch(targetUrl, {
    method: req.method,
    headers,
    body,
    redirect: "manual",
  });

  const resHeaders = new Headers();
  const resContentType = upstreamRes.headers.get("content-type");
  if (resContentType) resHeaders.set("content-type", resContentType);

  // Forward all Set-Cookie headers cleanly for same-origin persistence
  const setCookies = upstreamRes.headers.getSetCookie?.() ?? [];
  for (const c of setCookies) {
    // Strip Domain attribute so the cookie binds to the frontend origin
    const cleaned = c.replace(/;\s*Domain=[^;]+/gi, "");
    resHeaders.append("set-cookie", cleaned);
  }

  const resBody = await upstreamRes.arrayBuffer();
  return new NextResponse(resBody, {
    status: upstreamRes.status,
    headers: resHeaders,
  });
}

export const GET = proxyAuth;
export const POST = proxyAuth;
export const PUT = proxyAuth;
export const PATCH = proxyAuth;
export const DELETE = proxyAuth;
export const OPTIONS = proxyAuth;
