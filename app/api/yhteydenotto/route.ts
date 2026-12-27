import { formatContact, validateContact, type ContactData } from "@/lib/contact";

/**
 * Yhteydenottolomakkeen vastaanotto.
 * Kytke lähetys asettamalla YKSI seuraavista Vercelin ympäristömuuttujiin:
 *  - CONTACT_FORM_ENDPOINT  (esim. Formspree: https://formspree.io/f/xxxx)
 *  - RESEND_API_KEY + CONTACT_TO_EMAIL (+ valinnainen CONTACT_FROM_EMAIL)
 * Ilman niitä reitti vastaa 503, eikä lomake väitä viestin lähteneen.
 */
/** Lomakkeen viestit ovat pieniä; isompi pyyntö on väärinkäyttöä */
const MAX_BYTES = 16_000;

export async function POST(req: Request) {
  // Hyväksytään vain oman sivuston lähettämät pyynnöt (selain lisää Origin-otsakkeen aina)
  const origin = req.headers.get("origin");
  if (origin && new URL(origin).host !== new URL(req.url).host) return Response.json({ error: "forbidden" }, { status: 403 });
  if (Number(req.headers.get("content-length") ?? 0) > MAX_BYTES) return Response.json({ error: "too_large" }, { status: 413 });

  let data: Partial<ContactData>;
  try {
    const raw = await req.text();
    if (raw.length > MAX_BYTES) return Response.json({ error: "too_large" }, { status: 413 });
    data = JSON.parse(raw);
    if (!data || typeof data !== "object" || Array.isArray(data)) throw new Error("not an object");
    // Vain merkkijonoja: estää esimerkiksi taulukoilla tai olioilla huijaamisen
    for (const v of Object.values(data)) if (typeof v !== "string") throw new Error("bad field");
  } catch {
    return Response.json({ error: "invalid_json" }, { status: 400 });
  }

  // Roskaposti: hiljainen "onnistuminen"
  if (data.website) return Response.json({ ok: true });

  const errors = validateContact(data);
  if (Object.keys(errors).length) return Response.json({ errors }, { status: 400 });

  const clean: ContactData = {
    name: data.name!.trim(),
    email: data.email!.trim(),
    phone: data.phone?.trim() ?? "",
    company: data.company?.trim() ?? "",
    currentSite: data.currentSite!.trim(),
    budget: data.budget!,
    message: data.message!.trim(),
  };

  const endpoint = process.env.CONTACT_FORM_ENDPOINT;
  const resendKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL;

  try {
    if (endpoint) {
      const r = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ ...clean, _subject: `Yhteydenotto: ${clean.name}`, _replyto: clean.email }),
      });
      if (!r.ok) throw new Error(`endpoint ${r.status}`);
      return Response.json({ ok: true });
    }
    if (resendKey && to) {
      const r = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${resendKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          from: process.env.CONTACT_FROM_EMAIL || "Northglass Digital <onboarding@resend.dev>",
          to: [to],
          reply_to: clean.email,
          subject: `Uusi yhteydenotto: ${clean.name}${clean.company ? ` (${clean.company})` : ""}`,
          text: formatContact(clean),
        }),
      });
      if (!r.ok) throw new Error(`resend ${r.status}`);
      return Response.json({ ok: true });
    }
  } catch (err) {
    console.error("Yhteydenoton lähetys epäonnistui", err);
    return Response.json({ error: "send_failed" }, { status: 502 });
  }

  return Response.json({ error: "not_configured" }, { status: 503 });
}
