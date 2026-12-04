export const runtime = "nodejs";
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[1-9][0-9]{0,19}$/.test(id)) return new Response("Invalid avatar", { status: 400 });
  try {
    const r = await fetch("https://avatars.githubusercontent.com/u/" + id + "?s=640", {
      next: { revalidate: 86400 },
      signal: AbortSignal.timeout(8000),
      redirect: "error",
    });
    const type = r.headers.get("content-type") ?? "";
    if (
      !r.ok ||
      !/^image\/(png|jpeg|webp|gif)(;|$)/.test(type) ||
      Number(r.headers.get("content-length") ?? 0) > 5000000
    )
      return new Response("Avatar unavailable", { status: 404 });
    const bytes = await r.arrayBuffer();
    if (bytes.byteLength > 5000000) return new Response("Avatar too large", { status: 413 });
    return new Response(bytes, {
      headers: {
        "Content-Type": type,
        "Cache-Control": "public, max-age=3600, s-maxage=86400",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new Response("Avatar unavailable", { status: 502 });
  }
}
