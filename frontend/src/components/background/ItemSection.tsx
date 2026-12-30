"use client";

import { useState } from "react";
import { ApiError, authApi, errorText } from "@/lib/api";
import { hasUnsaved, useUnsaved } from "@/lib/unsaved";
import { useBackground } from "./BackgroundProvider";
import { UNSAVED, useConfirm } from "./ConfirmProvider";
import { Card, FileField, FormEnd, LinkButton, OpenFile, OutlineButton, formClass } from "./Fields";

type Item = { id: number; file_name?: string };

type FileBox<T> = {
  path: string;
  label: string;
  fileNameOf: (item: T) => string;
};

export type FieldsProps<T, F> = {
  form: F;
  set: (changes: Partial<F>) => void;
  others: T[];
};

export type SectionConfig<T extends Item, F> = {
  path: string;
  title: string;
  addLabel: string;
  max: number;
  fileLabel?: string;
  secondFile?: FileBox<T>;
  empty: F;
  toForm: (item: T) => F;
  check: (form: F) => string;
  toBody: (form: F) => object;
  nameOf: (item: T) => string;
  Fields: React.ComponentType<FieldsProps<T, F>>;
  Summary: React.ComponentType<{ item: T }>;
  code?: {
    isNeeded: (item: T) => boolean;
    isNew: (item: T, before: T) => boolean;
    Form: React.ComponentType<{ item: T; onClose: () => void }>;
  };
};

function fileBoxes<T extends Item, F>(config: SectionConfig<T, F>) {
  const boxes: FileBox<T>[] = [];
  if (config.fileLabel) boxes.push({ path: "file", label: config.fileLabel, fileNameOf: (item) => item.file_name ?? "" });
  if (config.secondFile) boxes.push(config.secondFile);
  return boxes;
}

type FormProps<T extends Item, F> = {
  config: SectionConfig<T, F>;
  items: T[];
  item?: T;
  formName: string;
  onClose: () => void;
  onSaved: (saved: T) => void;
};

function ItemForm<T extends Item, F>({ config, items, item, formName, onClose, onSaved }: FormProps<T, F>) {
  const { reload } = useBackground();
  const markUnsaved = useUnsaved(formName);
  const [form, setForm] = useState<F>(() => (item ? config.toForm(item) : config.empty));
  const [savedId, setSavedId] = useState(item?.id);
  const [files, setFiles] = useState<Record<string, File | null>>({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const boxes = fileBoxes(config);

  function changed() {
    markUnsaved(true);
    setError("");
  }

  async function save(event: React.FormEvent) {
    event.preventDefault();
    const problem = config.check(form);
    if (problem) return setError(problem);
    setError("");
    setBusy(true);
    try {
      const path = `/profile/${config.path}`;
      const saved = await authApi<T>(savedId ? `${path}/${savedId}` : path, {
        method: savedId ? "PUT" : "POST",
        body: config.toBody(form),
      });
      setSavedId(saved.id);
      for (const box of boxes) {
        const file = files[box.path];
        if (file) {
          const body = new FormData();
          body.append("file", file);
          await authApi(`${path}/${saved.id}/${box.path}`, { method: "PUT", body });
        } else if (file === null && item && box.fileNameOf(item)) {
          await authApi(`${path}/${saved.id}/${box.path}`, { method: "DELETE" });
        }
      }
      await reload();
      onSaved(saved);
    } catch (failure) {
      setError(errorText(failure));
      setBusy(false);
    }
  }

  return (
    <form onSubmit={save} noValidate aria-label={config.addLabel} className={formClass}>
      <config.Fields
        form={form}
        others={items.filter((other) => other.id !== item?.id)}
        set={(changes) => {
          changed();
          setForm((current) => ({ ...current, ...changes }));
        }}
      />
      {boxes.map((box) => {
        const file = files[box.path];
        const setFile = (picked: File | null) => {
          changed();
          setFiles((current) => ({ ...current, [box.path]: picked }));
        };
        return (
          <FileField
            key={box.path}
            label={box.label}
            fileName={file === undefined && item ? box.fileNameOf(item) : (file?.name ?? "")}
            onError={setError}
            onFile={setFile}
            onRemove={() => setFile(null)}
          />
        );
      })}
      <FormEnd error={error} busy={busy} onCancel={onClose} />
    </form>
  );
}

export default function ItemSection<T extends Item, F>({ config, items }: { config: SectionConfig<T, F>; items: T[] }) {
  const { reload } = useBackground();
  const confirm = useConfirm();
  const [open, setOpen] = useState<number | "new" | `code:${number}` | null>(null);
  const [error, setError] = useState("");
  const formName = `${config.path}:${config.title}`;
  const full = items.length >= config.max;
  const boxes = fileBoxes(config);

  function afterSave(saved: T, before?: T) {
    const code = config.code;
    const askCode = code?.isNeeded(saved) && (!before || code.isNew(saved, before));
    setOpen(askCode ? `code:${saved.id}` : null);
  }

  async function show(next: number | "new" | `code:${number}`) {
    if (hasUnsaved(formName) && !(await confirm(UNSAVED))) return;
    setOpen(next);
  }

  async function remove(item: T) {
    const yes = await confirm({ title: "Delete this?", text: config.nameOf(item), yes: "Delete", no: "Cancel" });
    if (!yes) return;
    setError("");
    try {
      await authApi(`/profile/${config.path}/${item.id}`, { method: "DELETE" });
    } catch (failure) {
      const alreadyGone = failure instanceof ApiError && failure.status === 404;
      if (!alreadyGone) return setError(errorText(failure));
    }
    await reload().catch((failure) => setError(errorText(failure)));
  }

  return (
    <Card
      title={config.title}
      note={`${items.length} of ${config.max}`}
      action={
        !full &&
        open !== "new" && (
          <OutlineButton aria-label={config.addLabel} onClick={() => show("new")}>
            + Add
          </OutlineButton>
        )
      }
    >
      {full && <p className="text-[15px] text-neutral-600">You can add up to {config.max}. Delete one to add another.</p>}
      {error && <p role="alert" className="font-medium text-danger">{error}</p>}
      {items.map((item) =>
        open === item.id ? (
          <ItemForm key={item.id} config={config} items={items} item={item} formName={formName} onClose={() => setOpen(null)} onSaved={(saved) => afterSave(saved, item)} />
        ) : (
          <div key={item.id} className="mt-3 flex flex-wrap justify-between gap-x-4 gap-y-1 border-t border-neutral-300 pt-3">
            <div className="min-w-0 flex-[1_1_240px] text-[15px] break-words">
              <config.Summary item={item} />
              {boxes.map((box) => (
                <div key={box.path}>
                  {boxes.length > 1 && box.fileNameOf(item) && (
                    <p className="mt-1.5 text-sm text-neutral-600">{box.label.replace(" (optional)", "")}</p>
                  )}
                  <OpenFile path={`/profile/${config.path}/${item.id}/${box.path}`} name={box.fileNameOf(item)} />
                </div>
              ))}
            </div>
            <div>
              {config.code?.isNeeded(item) && open !== `code:${item.id}` && (
                <LinkButton aria-label={`Verify ${config.nameOf(item)}`} onClick={() => show(`code:${item.id}`)}>
                  Verify
                </LinkButton>
              )}
              <LinkButton aria-label={`Edit ${config.nameOf(item)}`} onClick={() => show(item.id)}>
                Edit
              </LinkButton>
              <LinkButton danger aria-label={`Delete ${config.nameOf(item)}`} onClick={() => remove(item)}>
                Delete
              </LinkButton>
            </div>
            {config.code && open === `code:${item.id}` && <config.code.Form item={item} onClose={() => setOpen(null)} />}
          </div>
        ),
      )}
      {open === "new" && (
        <ItemForm key="new" config={config} items={items} formName={formName} onClose={() => setOpen(null)} onSaved={afterSave} />
      )}
    </Card>
  );
}