import type { NextRequest } from "next/server";

type Parameters = { params: Promise<{ path: string[] }> };
const panel = "customer";

async function forward(request: NextRequest, context: Parameters) {
  const { path } = await context.params;
  if (!path.length || !path.every((part) => /^[a-zA-Z0-9:_-]+$/.test(part))) {
    return Response.json({ message: "Invalid API path" }, { status: 404 });
  }
  const resource = path[0].toLowerCase();
  if (resource === "admin" || (request.method === "POST" && resource === "media" && path[1]?.toLowerCase() === "catalog")) {
    return Response.json({ message: "Forbidden" }, { status: 403 });
  }
  const base = process.env.BACKEND_API_BASE_URL;
  if (!base) return Response.json({ message: "API unavailable" }, { status: 503 });
  const write = !["GET", "HEAD"].includes(request.method);
  const origin = request.headers.get("origin");
  if (write && (!origin || origin !== (process.env.FRONTEND_ORIGIN || request.nextUrl.origin))) {
    return Response.json({ message: "Origin not permitted" }, { status: 403 });
  }
  const limit = path[0] === "media" ? 3_000_000 : 80_000;
  if (Number(request.headers.get("content-length")) > limit) {
    return Response.json({ message: "Request too large" }, { status: 413 });
  }
  const headers = new Headers({ "x-lt-panel": panel, accept: "application/json" });
  if (origin) headers.set("origin", origin);
  const contentType = request.headers.get("content-type");
  if (contentType) headers.set("content-type", contentType);
  const cookies = request.cookies.getAll().filter(({ name }) => name === "lt_" + panel + "_access" || name === "lt_" + panel + "_refresh");
  if (cookies.length) headers.set("cookie", cookies.map(({ name, value }) => name + "=" + value).join("; "));
  try {
    let body: Uint8Array<ArrayBuffer> | undefined;
    if (write && request.body) {
      const reader = request.body.getReader();
      const chunks: Uint8Array[] = [];
      let length = 0;
      for (;;) {
        const chunk = await reader.read();
        if (chunk.done) break;
        length += chunk.value.byteLength;
        if (length > limit) {
          await reader.cancel();
          return Response.json({ message: "Request too large" }, { status: 413 });
        }
        chunks.push(chunk.value);
      }
      body = new Uint8Array(length);
      let offset = 0;
      for (const chunk of chunks) { body.set(chunk, offset); offset += chunk.byteLength; }
    }
    const url = new URL(base.replace(/\/$/, "") + "/" + path.map(encodeURIComponent).join("/"));
    url.search = request.nextUrl.search;
    const result = await fetch(url, {
      method: request.method, headers, body, cache: "no-store", redirect: "error", signal: AbortSignal.timeout(16000),
    });
    const responseHeaders = new Headers({ "cache-control": "no-store", "x-content-type-options": "nosniff" });
    const responseType = result.headers.get("content-type");
    if (responseType) responseHeaders.set("content-type", responseType);
    for (const cookie of result.headers.getSetCookie()) responseHeaders.append("set-cookie", cookie);
    return new Response(request.method === "HEAD" ? null : result.body, { status: result.status, headers: responseHeaders });
  } catch {
    return Response.json({ message: "API unavailable" }, { status: 503 });
  }
}

export { forward as GET, forward as HEAD, forward as POST, forward as PUT, forward as PATCH, forward as DELETE };

