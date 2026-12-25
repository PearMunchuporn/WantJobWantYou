import EmailStep from "@/components/EmailStep";
import { TextLink } from "@/components/FormCard";

export default function LoginPage() {
  return (
    <EmailStep  title="Login" nextPage="/login/password" >
        <TextLink href="/register">Register</TextLink>
    </EmailStep>

  )
}

