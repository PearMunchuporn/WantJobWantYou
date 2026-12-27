import EmailStep from "@/components/EmailStep";
import { TextLink } from "@/components/FormCard";



export default function RegisterPage() {
  return (
    <EmailStep title="Register" nextPage="/register/info">
      <TextLink href="/login">Login</TextLink>
    </EmailStep>
  );
}