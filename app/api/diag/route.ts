// VÄLIAIKAINEN: puhelimen ruutumittausten vastaanotto (näkyy Vercelin lokissa). Ei henkilötietoja.
export async function POST(req: Request) {
  const origin = req.headers.get("origin");
  if (origin && new URL(origin).host !== new URL(req.url).host) return Response.json({ error: "forbidden" }, { status: 403 });
  const raw = (await req.text()).slice(0, 6000);
  console.log("DIAG " + raw);
  return Response.json({ ok: true });
}
