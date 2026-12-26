"use client";

import { updateFlow } from "@/lib/flow";

const button = "flex h-[46px] items-center justify-center gap-3 rounded-xs bg-white disabled:opacity-60";

function forgetForm() {
  updateFlow({ email: undefined, info: undefined, notice: undefined });
}

export default function SocialButtons() {
  return (
    <>
      <a
        href="/api/auth/sso/google/start"
        onClick={forgetForm}
        className={button}
      >
        <svg aria-hidden="true" width="20" height="20" viewBox="0 0 48 48">
          <path fill="#EA4335" d="M24 9.5c3.5 0 6.7 1.2 9.2 3.6l6.9-6.9C35.9 2.4 30.5 0 24 0 14.6 0 6.5 5.4 2.6 13.2l8 6.2C12.4 13.7 17.7 9.5 24 9.5z" />
          <path fill="#4285F4" d="M47 24.6c0-1.6-.2-3.1-.4-4.6H24v9h12.9c-.6 3-2.2 5.5-4.8 7.2l7.7 6C44.4 38 47 31.9 47 24.6z" />
          <path fill="#FBBC05" d="M10.5 28.6a14.5 14.5 0 0 1 0-9.2l-8-6.2a24 24 0 0 0 0 21.6l8-6.2z" />
          <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.7-6c-2.2 1.5-4.9 2.3-8.2 2.3-6.3 0-11.6-4.2-13.5-9.9l-8 6.2C6.5 42.6 14.6 48 24 48z" />
        </svg>
        Continue with Google
      </a>
      {/* <button type="button" disabled title="Coming soon" className={button}>
        <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24">
          <rect width="24" height="24" rx="3" fill="#0A66C2" />
          <path fill="#FFFFFF" d="M5 9.3h3V19H5zM6.5 4.6a1.75 1.75 0 1 1 0 3.5 1.75 1.75 0 0 1 0-3.5zM10 9.3h2.9v1.3c.5-.9 1.5-1.6 3-1.6 3 0 3.6 1.9 3.6 4.5V19h-3v-4.9c0-1.2 0-2.6-1.6-2.6S13 12.7 13 14v5h-3z" />
        </svg>
        Continue with LinkedIn
      </button> */}
      <div className="flex items-center gap-3 text-sm">
        <span className="h-px flex-1 bg-neutral-900" />
        or
        <span className="h-px flex-1 bg-neutral-900" />
      </div>
    </>
  );
}
