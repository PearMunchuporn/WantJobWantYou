"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { updateFlow, useFlow } from "@/lib/flow";
import { useSsoResult } from "@/lib/sso";
import { useLeaveWhenLoggedIn } from "@/lib/useLeaveWhenLoggedIn";
import FormCard, { Actions, ErrorText, Field, SubmitButton } from "./FormCard";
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
  const sso = useSsoResult();
  const { status } = useLeaveWhenLoggedIn();

  function next() {
    updateFlow({ email });
    router.push(nextPage);
  }

  if (sso.done && status !== "guest") {
    return <p className="mx-auto max-w-[700px] px-4 py-16">Logging you in...</p>;
  }
  return (
    <FormCard title={title} onSubmit={next}>
      <ErrorText>{sso.error}</ErrorText>
      <SocialButtons />
      <Field id="email" label="Email" type="email" autoComplete="email" required value={email} onValue={setTyped} />
      <Actions>
        {children}
        <SubmitButton busy={false}>Next</SubmitButton>
      </Actions>
    </FormCard>
  );
}