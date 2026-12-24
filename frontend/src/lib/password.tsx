export function passwordRules(password: string) {
  return [
    { text: "At least 8 characters", ok: password.length >= 8 },
    { text: "One capital letter", ok: /[A-Z]/.test(password) },
    { text: "One number", ok: /[0-9]/.test(password) },
    { text: "One symbol", ok: /[!-/:-@[-`{-~]/.test(password) },
  ];
}

export function passwordError(password: string, confirm: string) {
  if (passwordRules(password).some((rule) => !rule.ok)) return "Your password does not follow all the rules.";
  if (password !== confirm) return "Passwords do not match.";
  return "";
}