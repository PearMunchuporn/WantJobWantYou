const VALID = /^[\p{L}\p{M} .'’-]*$/u;
const LETTER = /\p{L}/u;

export function nameError(first: string, middle: string, last: string) {
  if (!first.trim() || !last.trim()) return "Please enter your first name and last name.";
  const names = [first, middle, last].filter((name) => name.trim());
  const valid = names.every((name) => VALID.test(name) && LETTER.test(name));
  return valid ? "" : "Please use letters only in names. Spaces, . - and ' are allowed.";
}