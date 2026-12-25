"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { updateFlow, useFlow } from "@/lib/flow";
import { useLeaveWhenLoggedIn } from "@/lib/useLeaveWhenLoggedIn";
import FormCard, { Actions, Field, SubmitButton } from "./FormCard";
import SocialButtons from "./SocialButtons";

type Props = {
  title: string;
  nextPage: string;
  children?: React.ReactNode;
};

export default function EmailStep({ title, nextPage, children }: Props) {
  const router = useRouter();
  const flow = useFlow();
  const [typed, setTyped] = useState<string | null>(null);
  const email = typed ?? flow?.email ?? "";
  useLeaveWhenLoggedIn();

  function next() {
    updateFlow({ email });
    router.push(nextPage);
  }

  return (
    <FormCard title={title} onSubmit={next}>
      <SocialButtons />
      <Field id="email" label="Email" type="email" autoComplete="email" required value={email} onValue={setTyped} />
      <Actions>
        {children}
        <SubmitButton busy={false}>Next</SubmitButton>
      </Actions>
    </FormCard>
  );
}