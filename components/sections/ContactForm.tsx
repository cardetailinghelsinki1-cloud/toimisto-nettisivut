"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CONTACT_SESSION_KEY } from "@/components/sections/ThankYou";
import MagneticButton from "@/components/ui/MagneticButton";
import SlideToSubmit from "@/components/ui/SlideToSubmit";
import Link from "next/link";
import { track } from "@vercel/analytics";
import { NO_SITE, budgets, formatContact, validateContact, type ContactData, type ContactErrors } from "@/lib/contact";
import { site } from "@/lib/site";

type Status = "idle" | "sending" | "not_configured" | "error";

const empty: ContactData = { name: "", email: "", phone: "", company: "", currentSite: "", budget: "", message: "", website: "" };

const fields: { key: keyof ContactData; label: string; type?: string; required?: boolean; autoComplete?: string; placeholder?: string }[] = [
  { key: "name", label: "Nimi", required: true, autoComplete: "name", placeholder: "Etunimi Sukunimi" },
  { key: "email", label: "Sähköposti", type: "email", required: true, autoComplete: "email", placeholder: "nimi@yritys.fi" },
  { key: "phone", label: "Puhelin", type: "tel", required: true, autoComplete: "tel", placeholder: "+358 40 123 4567" },
  { key: "company", label: "Yritys", autoComplete: "organization", placeholder: "Yritys Oy" },
];

/** Yhteydenottolomake: selkeä validointi suomeksi, saavutettavat virheilmoitukset ja onnistumisviesti. */
export default function ContactForm() {
  const [data, setData] = useState<ContactData>(empty);
  const [errors, setErrors] = useState<ContactErrors>({});
  const [touched, setTouched] = useState<Partial<Record<keyof ContactData, boolean>>>({});
  const [status, setStatus] = useState<Status>("idle");
  const formRef = useRef<HTMLFormElement>(null);
  // Puhelimella lomake lähtee vain liu'utuspainikkeella (ei vahingossa Enterillä tai napautuksella)
  const slid = useRef(false);
  const [slideReset, setSlideReset] = useState(0);
  const router = useRouter();

  // Paketti esivalitaan, jos tultiin Palvelut-sivun painikkeesta (?paketti=peak)
  useEffect(() => {
    const p = new URLSearchParams(window.location.search).get("paketti");
    const match = p && budgets.find((b) => b.toLowerCase().startsWith(p.toLowerCase()));
    // eslint-disable-next-line react-hooks/set-state-in-effect -- luetaan URL vain selaimessa
    if (match) setData((d) => ({ ...d, budget: match }));
  }, []);

  const update = (k: keyof ContactData, v: string) => {
    const next = { ...data, [k]: v };
    setData(next);
    if (touched[k]) setErrors(validateContact(next));
  };
  const blur = (k: keyof ContactData) => {
    setTouched((t) => ({ ...t, [k]: true }));
    setErrors(validateContact(data));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const viaSlide = slid.current;
    slid.current = false;
    if (window.matchMedia("(max-width: 1023px)").matches && !viaSlide) return;
    const errs = validateContact(data);
    setErrors(errs);
    setTouched({ name: true, email: true, phone: true, company: true, currentSite: true, budget: true, message: true });
    if (Object.keys(errs).length) {
      const first = Object.keys(errs)[0];
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      setSlideReset((n) => n + 1);
      return;
    }
    setStatus("sending");
    try {
      const r = await fetch("/api/yhteydenotto", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
      if (r.ok) {
        // Kiitossivu puhuttelee lähettäjää nimellä; tieto säilyy vain tämän välilehden istunnossa
        try {
          sessionStorage.setItem(CONTACT_SESSION_KEY, JSON.stringify({ name: data.name, email: data.email }));
        } catch {}
        // Evästeetön tapahtuma: vain valittu paketti, ei lomakkeen henkilötietoja
        track("Lomake lähetetty", { paketti: data.budget.match(/^(Base|Peak|Maximum)/)?.[1] ?? "ei valittu" });
        router.push("/kiitos");
        return;
      }
      setSlideReset((n) => n + 1);
      if (r.status === 503) setStatus("not_configured");
      else if (r.status === 400) {
        const j = await r.json().catch(() => ({}));
        if (j.errors) setErrors(j.errors);
        setStatus("idle");
      } else setStatus("error");
    } catch {
      setSlideReset((n) => n + 1);
      setStatus("error");
    }
  };

  const mailto = `mailto:${site.contact.email}?subject=${encodeURIComponent(`Yhteydenotto: ${data.name}`)}&body=${encodeURIComponent(formatContact(data))}`;

  const noSite = data.currentSite === NO_SITE;

  const fieldCls = (k: keyof ContactData) =>
    `peer w-full border-b bg-transparent pb-3 pt-2 text-lg outline-none transition-colors placeholder:text-dim/70 focus:border-fg focus-visible:outline-none focus-visible:border-fg ${
      errors[k] && touched[k] ? "border-[#ff8a80]" : "border-line-strong"
    }`;

  const err = (k: keyof ContactData) =>
    errors[k] && touched[k] ? (
      <p id={`${k}-virhe`} className="mt-2 text-sm text-[#ff8a80]">
        {errors[k]}
      </p>
    ) : null;

  return (
    <form ref={formRef} onSubmit={submit} noValidate aria-describedby="lomake-ohje" className="grid gap-9">
      <p id="lomake-ohje" className="text-sm text-dim">
        Pakolliset kentät on merkitty tähdellä (*).
      </p>
      <div className="grid gap-9 md:grid-cols-2">
        {fields.map((f) => (
          <div key={f.key}>
            <label htmlFor={f.key} className="label block">
              {f.label} {f.required && <span aria-hidden>*</span>}
            </label>
            <input
              id={f.key}
              name={f.key}
              type={f.type ?? "text"}
              autoComplete={f.autoComplete}
              placeholder={f.placeholder}
              required={f.required}
              aria-required={f.required}
              aria-invalid={Boolean(errors[f.key] && touched[f.key])}
              aria-describedby={errors[f.key] && touched[f.key] ? `${f.key}-virhe` : undefined}
              value={data[f.key] ?? ""}
              onChange={(e) => update(f.key, e.target.value)}
              onBlur={() => blur(f.key)}
              className={fieldCls(f.key)}
            />
            {err(f.key)}
          </div>
        ))}
      </div>

      <fieldset>
        <legend className="label">
          Nykyiset verkkosivut <span aria-hidden>*</span>
        </legend>
        <div className="mt-2 grid items-end gap-x-8 gap-y-4 md:grid-cols-2">
          <div>
            <label htmlFor="currentSite" className="sr-only">
              Nykyisten verkkosivujen osoite
            </label>
            <input
              id="currentSite"
              name="currentSite"
              type="url"
              inputMode="url"
              autoComplete="url"
              placeholder="www.yritys.fi"
              disabled={noSite}
              aria-required={!noSite}
              aria-invalid={Boolean(errors.currentSite && touched.currentSite)}
              aria-describedby={errors.currentSite && touched.currentSite ? "currentSite-virhe" : undefined}
              value={noSite ? "" : data.currentSite}
              onChange={(e) => update("currentSite", e.target.value)}
              onBlur={() => blur("currentSite")}
              className={`${fieldCls("currentSite")} disabled:opacity-40`}
            />
          </div>
          <label className="flex cursor-pointer items-center gap-3 pb-3 text-muted hover:text-fg">
            <input
              type="checkbox"
              checked={noSite}
              onChange={(e) => {
                update("currentSite", e.target.checked ? NO_SITE : "");
                setTouched((t) => ({ ...t, currentSite: e.target.checked }));
              }}
              className="h-4 w-4 shrink-0 accent-[var(--color-fg)]"
            />
            Yrityksellä ei ole tällä hetkellä verkkosivuja
          </label>
        </div>
        {err("currentSite")}
      </fieldset>

      <fieldset>
        <legend className="label">
          Paketti <span aria-hidden>*</span>
        </legend>
        <p id="paketti-ohje" className="mt-2 text-sm text-dim">
          Suosittelemme sinulle oikeaa pakettia suunnitteluvaiheessa.
        </p>
        <div className="mt-4 flex flex-wrap gap-2" role="radiogroup" aria-required aria-describedby={errors.budget && touched.budget ? "paketti-ohje budget-virhe" : "paketti-ohje"}>
          {budgets.map((b) => (
            <label key={b} className="cursor-pointer">
              <input
                type="radio"
                name="budget"
                value={b}
                checked={data.budget === b}
                onChange={() => { update("budget", b); setTouched((t) => ({ ...t, budget: true })); }}
                className="peer sr-only"
              />
              <span className="inline-block rounded-full border border-line-strong px-4 py-2.5 text-sm text-muted transition-colors peer-checked:border-fg peer-checked:bg-fg peer-checked:text-ink peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-fg hover:text-fg">
                {b}
              </span>
            </label>
          ))}
        </div>
        {err("budget")}
      </fieldset>

      <div>
        <label htmlFor="message" className="label block">
          Viesti <span aria-hidden>*</span>
        </label>
        <textarea
          id="message"
          name="message"
          rows={5}
          required
          aria-required
          aria-invalid={Boolean(errors.message && touched.message)}
          aria-describedby={errors.message && touched.message ? "message-virhe" : undefined}
          placeholder="Kerro lyhyesti yrityksestäsi ja siitä, mitä tarvitset."
          value={data.message}
          onChange={(e) => update("message", e.target.value)}
          onBlur={() => blur("message")}
          className={`${fieldCls("message")} resize-y`}
        />
        {err("message")}
      </div>

      {/* Roskapostiansa – piilossa ihmisiltä */}
      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="website">Älä täytä tätä kenttää</label>
        <input id="website" name="website" tabIndex={-1} autoComplete="off" value={data.website} onChange={(e) => update("website", e.target.value)} />
      </div>

      <div className="flex flex-wrap items-center gap-6">
        {/* Koneella tavallinen painike, puhelimella liu'utettava */}
        <div className="max-lg:hidden">
          <MagneticButton type="submit" disabled={status === "sending"} className="group/send px-8">
            {status === "sending" ? "Lähetetään…" : "Lähetä viesti"}
          </MagneticButton>
        </div>
        <div className="w-full lg:hidden">
          <SlideToSubmit
            busy={status === "sending"}
            resetKey={slideReset}
            onComplete={() => {
              slid.current = true;
              formRef.current?.requestSubmit();
            }}
          />
        </div>
        <p className="max-w-sm text-sm text-dim">
          Käytämme tietojasi vain yhteydenottoosi vastaamiseen. Lue lisää{" "}
          <Link href="/tietosuoja" className="text-muted underline underline-offset-4 transition-colors hover:text-fg">
            tietosuojaselosteesta
          </Link>
          .
        </p>
      </div>

      <div aria-live="assertive">
        {status === "not_configured" && (
          <p className="rounded-2xl border border-line-strong p-5 text-sm leading-relaxed">
            Lomakkeen lähetys ei ole vielä käytössä. Viestisi ei lähtenyt – voit lähettää sen sähköpostilla:{" "}
            <a href={mailto} className="underline underline-offset-4">avaa valmis sähköpostiviesti</a> tai soita {site.contact.phone}.
          </p>
        )}
        {status === "error" && (
          <p className="rounded-2xl border border-[#ff8a80]/50 p-5 text-sm leading-relaxed text-[#ffb4ab]">
            Lähetys epäonnistui. Yritä hetken päästä uudelleen tai{" "}
            <a href={mailto} className="underline underline-offset-4">lähetä viesti sähköpostilla</a>.
          </p>
        )}
      </div>
    </form>
  );
}
