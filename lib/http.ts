import { NextResponse } from "next/server";

export function requestExpectsJson(request: Request) {
  const contentType = request.headers.get("content-type") ?? "";
  const accept = request.headers.get("accept") ?? "";

  return contentType.includes("application/json") || accept.includes("application/json");
}

export function jsonOrRedirect(
  request: Request,
  payload: Record<string, unknown>,
  redirectPath: string,
  init?: { status?: number; redirectStatus?: number },
) {
  if (requestExpectsJson(request)) {
    return NextResponse.json(payload, { status: init?.status ?? 200 });
  }

  const response = new NextResponse(null, {
    status: init?.redirectStatus ?? 303,
  });
  response.headers.set("Location", redirectPath);
  return response;
}

export function redirectWithParams(
  request: Request,
  path: string,
  params: Record<string, string | undefined>,
) {
  const url = new URL(path, "http://relative.local");

  for (const [key, value] of Object.entries(params)) {
    if (value) {
      url.searchParams.set(key, value);
    }
  }

  const response = new NextResponse(null, { status: 303 });
  const location = `${url.pathname}${url.search}${url.hash}`;
  response.headers.set("Location", location);
  return response;
}
