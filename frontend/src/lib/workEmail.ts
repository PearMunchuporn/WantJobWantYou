const EMAIL = /^[a-z0-9._%+'-]+@[a-z0-9-]+(\.[a-z0-9-]+)+$/i;
const FREE_DOMAIN =
  /^((gmail|googlemail|icloud|me|mac|rocketmail|protonmail|aol|msn)\.com|(proton|pm)\.me|(hotmail|outlook|live|yahoo|ymail)\.(com|[a-z]{2}|com?\.[a-z]{2}))$/;

export function emailDomain(email: string) {
  return email.slice(email.lastIndexOf("@") + 1).toLowerCase();
}

export function workEmailError(value: string) {
  const email = value.trim();
  if (!email) return "";
  if (!EMAIL.test(email)) return "Please enter a correct work email.";
  const domain = emailDomain(email);
  return FREE_DOMAIN.test(domain) ? `Please use your company email. ${domain} is a free email service.` : "";
}

export function workKey(company: string, email: string) {
  return JSON.stringify([company.trim(), email.trim().toLowerCase()]);
}