"use client";

import { useRef, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import Avatar from "@/components/Avatar";
import { ErrorText } from "@/components/FormCard";
import { errorText } from "@/lib/api";
import { pictureError, removePicture, savePicture, usePicture } from "@/lib/picture";
import { useConfirm } from "./ConfirmProvider";
import { Card, LinkButton, OutlineButton } from "./Fields";

export default function PictureForm() {
  const { user } = useAuth();
  const picture = usePicture(user?.id ?? 0);
  const confirm = useConfirm();
  const picker = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function run(action: () => Promise<string>, done: string) {
    setError("");
    setMessage("");
    setBusy(true);
    try {
      const problem = await action();
      setError(problem);
      if (!problem) setMessage(done);
    } catch (failure) {
      setError(errorText(failure));
    }
    setBusy(false);
  }

  function pick(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    run(async () => pictureError(file) || savePicture(file), "Your picture is saved.");
  }

  async function remove() {
    const yes = await confirm({
      title: "Remove your picture?",
      text: "Your picture will be deleted. You can add a new one at any time.",
      yes: "Remove",
      no: "Cancel",
    });
    if (!yes) return;
    run(async () => {
      await removePicture();
      return "";
    }, "Your picture is removed.");
  }

  return (
    <Card title="Profile picture" note="Optional">
      <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-3">
        <Avatar large />
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <input ref={picker} type="file" accept="image/jpeg,image/png" aria-label="Profile picture file" onChange={pick} className="hidden" />
            <OutlineButton disabled={busy} onClick={() => picker.current?.click()}>
              {busy ? "Please wait..." : picture ? "Change picture" : "Choose picture"}
            </OutlineButton>
            {picture && (
              <LinkButton danger disabled={busy} onClick={remove}>
                Remove
              </LinkButton>
            )}
          </div>
          <p className="mt-1.5 text-sm text-neutral-600">JPG or PNG, up to 5 MB</p>
          {message && (
            <p role="status" className="font-semibold text-navy">
              {message}
            </p>
          )}
          <ErrorText>{error}</ErrorText>
        </div>
      </div>
    </Card>
  );
}