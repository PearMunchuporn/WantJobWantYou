import Link from "next/link";

type CardProps = {
  title: string;
  onSubmit: () => void;
  children: React.ReactNode;
};

export const inputClass = "h-11 w-full rounded-xs bg-white px-3";

export default function FormCard({ title, onSubmit, children }: CardProps) {
  return (
    <main className="mx-auto max-w-[700px] px-4 py-16">
      <h1 className="mb-6 pl-4 text-3xl">{title}</h1>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          onSubmit();
        }}
        className="flex flex-col gap-[18px] rounded-[18px] bg-brand px-5 pt-10 pb-8 sm:px-[72px]"
      >
        {children}
      </form>
    </main>
  );
}

type FieldProps = Omit<React.ComponentProps<"input">, "onChange"> & {
  id: string;
  label: string;
  onValue?: (value: string) => void;
  children?: React.ReactNode;
};

export function Field({ id, label, onValue, children, className = "", ...input }: FieldProps) {
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="mb-1.5 block text-[15px]">
        {label}
      </label>
      <input
        id={id}
        name={id}
        onChange={(event) => onValue?.(event.target.value)}
        className={`${inputClass} read-only:bg-neutral-200 ${className}`}
        {...input}
      />
      {children}
    </div>
  );
}

export function TwoColumns({ children }: { children: React.ReactNode }) {
  return <div className="grid gap-x-6 gap-y-[18px] sm:grid-cols-2">{children}</div>;
}

export function ErrorText({ children }: { children: React.ReactNode }) {
  if (!children) return null;
  return (
    <p role="alert" className="font-medium text-danger">
      {children}
    </p>
  );
}

export function Actions({ children }: { children: React.ReactNode }) {
  return <div className="mt-2.5 flex flex-wrap items-center justify-end gap-x-7 gap-y-3">{children}</div>;
}

export function SubmitButton({ busy, children }: { busy: boolean; children: React.ReactNode }) {
  return (
    <button disabled={busy} className="min-h-12 rounded-lg bg-navy px-10 hover:bg-blue-900 text-[22px] text-white disabled:opacity-60">
      {busy ? "Please wait..." : children}
    </button>
  );
}

export function TextLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="flex min-h-11 items-center text-[15px] underline font-medium hover:font-semibold">
      {children}
    </Link>
  );
}
