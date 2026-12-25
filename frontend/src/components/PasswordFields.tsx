import { passwordRules } from "@/lib/password";
import { ErrorText, Field, TwoColumns } from "./FormCard";

type Props = {
  label: string;
  confirmLabel: string;
  password: string;
  confirm: string;
  onPassword: (value: string) => void;
  onConfirm: (value: string) => void;
};

export default function PasswordFields({ label, confirmLabel, password, confirm, onPassword, onConfirm }: Props) {
  return (
    <TwoColumns>
      <Field id="password" label={label} type="password" autoComplete="new-password" required value={password} onValue={onPassword}>
        <ul className="mt-2 text-sm leading-normal">
          {passwordRules(password).map((rule) => (
            <li key={rule.text} className={rule.ok ? "font-semibold" : ""}>
              <span className="inline-block w-5">{rule.ok ? "✓" : "•"}</span>
              {rule.text}
            </li>
          ))}
        </ul>
      </Field>
      <Field id="confirm" label={confirmLabel} type="password" autoComplete="new-password" required value={confirm} onValue={onConfirm}>
        <div className="mt-2 text-sm">
          <ErrorText>{confirm && confirm !== password && "Passwords do not match"}</ErrorText>
        </div>
      </Field>
    </TwoColumns>
  );
}