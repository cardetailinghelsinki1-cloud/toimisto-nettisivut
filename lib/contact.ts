/** Yhteydenottolomakkeen kentät ja validointi – yhteinen selaimelle ja palvelimelle. */
export type ContactData = {
  name: string;
  email: string;
  phone: string;
  company: string;
  budget: string;
  message: string;
  /** Roskapostiansa: oikea käyttäjä ei täytä tätä */
  website?: string;
};

export type ContactErrors = Partial<Record<keyof ContactData, string>>;

export const budgets = [
  "En osaa vielä sanoa",
  "Base – 129 €/kk tai 1 119 €/v",
  "Peak – 249 €/kk tai 2 779 €/v",
  "Maximum – 369 €/kk tai 3 869 €/v",
  "Räätälöity / yli 4 000 €",
] as const;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE = /^\+?[0-9\s\-()]{6,20}$/;

export function validateContact(d: Partial<ContactData>): ContactErrors {
  const e: ContactErrors = {};
  const name = d.name?.trim() ?? "";
  const email = d.email?.trim() ?? "";
  const phone = d.phone?.trim() ?? "";
  const message = d.message?.trim() ?? "";
  if (name.length < 2) e.name = "Kirjoita nimesi (vähintään 2 merkkiä).";
  if (!email) e.email = "Sähköpostiosoite puuttuu.";
  else if (!EMAIL.test(email)) e.email = "Tarkista sähköpostiosoite – esimerkiksi nimi@yritys.fi.";
  if (phone && !PHONE.test(phone)) e.phone = "Tarkista puhelinnumero – esimerkiksi +358 40 123 4567.";
  if (!d.budget || !budgets.includes(d.budget as (typeof budgets)[number])) e.budget = "Valitse budjetti tai ”En osaa vielä sanoa”.";
  if (message.length < 10) e.message = "Kerro hieman projektistasi (vähintään 10 merkkiä).";
  if (message.length > 4000) e.message = "Viesti on liian pitkä (enintään 4 000 merkkiä).";
  if ((d.company?.length ?? 0) > 120) e.company = "Yrityksen nimi on liian pitkä.";
  return e;
}

export function formatContact(d: ContactData) {
  return [
    `Nimi: ${d.name}`,
    `Sähköposti: ${d.email}`,
    `Puhelin: ${d.phone || "-"}`,
    `Yritys: ${d.company || "-"}`,
    `Budjetti: ${d.budget}`,
    "",
    d.message,
  ].join("\n");
}
