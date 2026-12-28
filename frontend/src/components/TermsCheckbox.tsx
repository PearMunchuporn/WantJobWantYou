"use client";

import Link from "next/link";
import { useEffect } from "react";
import { api } from "@/lib/api";
import { updateFlow } from "@/lib/flow";

export default function TermsCheckbox() {
  useEffect(() => {
    api<{ version: string }>("/auth/terms/text")
      .then(({ version }) => updateFlow({ termsVersion: version }))
      .catch(() => updateFlow({ termsVersion: undefined }));
  }, []);

  return (
    <div className="flex items-start gap-2.5 text-[15px]">
      <input id="terms" type="checkbox" required className="mt-0.5 size-5 shrink-0 accent-navy" />
      <label htmlFor="terms">
        I agree to the{" "}
        <Link href="/terms" target="_blank" className="font-semibold underline">
          Terms &amp; Conditions
        </Link>{" "}
        and to WantJob WantYou storing my data.
      </label>
    </div>
  );
}
