import {
  getCountries,
  getCountryCallingCode,
  parsePhoneNumberFromString,
  type CountryCode,
} from "libphonenumber-js";

export type Country = {
  iso: string;
  name: string;
  code: string;
  flag: string;
};

const FLAGS: Record<string, string> = { AC: "sh-ac", TA: "sh-ta" };
const names = new Intl.DisplayNames(["en"], { type: "region" });

export const COUNTRIES: Country[] = getCountries()
  .map((iso) => ({
    iso,
    name: names.of(iso) ?? iso,
    code: getCountryCallingCode(iso),
    flag: FLAGS[iso] ?? iso.toLowerCase(),
  }))
  .sort((a, b) => a.name.localeCompare(b.name));

export function searchCountries(search: string) {
  const text = search.trim().toLowerCase().replace("+", "");
  if (/^[0-9]+$/.test(text)) {
    return COUNTRIES.filter((country) => country.code.startsWith(text)).sort(
      (a, b) => a.code.length - b.code.length,
    );
  }
  return COUNTRIES.filter((country) => country.name.toLowerCase().includes(text));
}

export function toInternational(phone: string, iso: string) {
  const parsed = parsePhoneNumberFromString(phone, iso as CountryCode);
  if (!parsed?.isValid() || parsed.countryCallingCode !== getCountryCallingCode(iso as CountryCode)) return "";
  return parsed.number as string;
}

export function toLocal(phone: string) {
  return parsePhoneNumberFromString(phone)?.formatNational() ?? phone;
}
