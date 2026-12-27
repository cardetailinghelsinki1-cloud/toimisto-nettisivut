/** Yhteydenottolomakkeen kentät ja validointi – yhteinen selaimelle ja palvelimelle. */
export type ContactData = {
  name: string;
  email: string;
  phone: string;
  company: string;
  /** Nykyisten sivujen osoite tai NO_SITE */
  currentSite: string;
  budget: string;
  message: string;
  /** Roskapostiansa: oikea käyttäjä ei täytä tätä */
  website?: string;
};

export type ContactErrors = Partial<Record<keyof ContactData, string>>;

export const budgets = [
  "En osaa vielä sanoa",
  "Base – 159 €/kk tai 1 619 €/v",
  "Peak – 309 €/kk tai 2 959 €/v",
  "Maximum – 519 €/kk tai 5 289 €/v",
] as const;

/** Arvo, kun yrityksellä ei ole tällä hetkellä verkkosivuja. */
export const NO_SITE = "Ei nykyisiä verkkosivuja";

const URL_LIKE = /^(https?:\/\/)?[^\s/.]+(\.[^\s/.]+)*\.[a-z]{2,}(\/\S*)?$/i;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE = /^\+?[0-9\s\-()]{6,20}$/;

export function validateContact(d: Partial<ContactData>): ContactErrors {
  const e: ContactErrors = {};
  const name = d.name?.trim() ?? "";
  const email = d.email?.trim() ?? "";
  const phone = d.phone?.trim() ?? "";
  const message = d.message?.trim() ?? "";
  if (name.length < 2) e.name = "Kirjoita nimesi (vähintään 2 merkkiä).";
  else if (name.length > 100) e.name = "Nimi on liian pitkä.";
  if (!email) e.email = "Sähköpostiosoite puuttuu.";
  else if (email.length > 200 || !EMAIL.test(email)) e.email = "Tarkista sähköpostiosoite – esimerkiksi nimi@yritys.fi.";
  if (!phone) e.phone = "Puhelinnumero puuttuu.";
  else if (phone.length > 40 || !PHONE.test(phone)) e.phone = "Tarkista puhelinnumero – esimerkiksi +358 40 123 4567.";
  const currentSite = d.currentSite?.trim() ?? "";
  if (!currentSite) e.currentSite = "Kirjoita nykyisten sivujen osoite tai valitse, ettei sivuja ole.";
  else if (currentSite !== NO_SITE && (currentSite.length > 200 || !URL_LIKE.test(currentSite)))
    e.currentSite = "Tarkista osoite – esimerkiksi www.yritys.fi.";
  if (!d.budget || !budgets.includes(d.budget as (typeof budgets)[number])) e.budget = "Valitse paketti tai ”En osaa vielä sanoa”.";
  if (message.length < 10) e.message = "Kerro hieman projektistasi (vähintään 10 merkkiä).";
  if (message.length > 4000) e.message = "Viesti on liian pitkä (enintään 4 000 merkkiä).";
  if ((d.company?.length ?? 0) > 120) e.company = "Yrityksen nimi on liian pitkä.";
  return e;
}

export function formatContact(d: ContactData) {
  return [
    `Nimi: ${d.name}`,
    `Sähköposti: ${d.email}`,
    `Puhelin: ${d.phone}`,
    `Yritys: ${d.company || "-"}`,
    `Nykyiset sivut: ${d.currentSite}`,
    `Paketti: ${d.budget}`,
    "",
    d.message,
  ].join("\n");
}
