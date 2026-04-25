import { useMemo, useState } from "react";
import { detectProvider } from "../../lib/provider";
import type { UserConfig } from "../../lib/types";

interface Props {
  onSave: (cfg: UserConfig) => Promise<void> | void;
}

export function Setup({ onSave }: Props) {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);

  const provider = useMemo(
    () => (email.includes("@") ? detectProvider(email) : null),
    [email],
  );
  const valid = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email);

  async function save() {
    setBusy(true);
    try {
      await onSave({
        baseEmail: email.trim(),
        enabled: true,
        autoFill: true,
        mode: "plus+dots",
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="bg-zinc-950 text-zinc-100 px-5 py-5">
      <div className="flex items-center gap-2">
        <span className="text-xl">⚡</span>
        <h1 className="text-base font-semibold">whoknows</h1>
      </div>
      <p className="mt-2 text-xs leading-relaxed text-zinc-400">
        Find out which website sold your email. We auto-fill signup forms
        with a tagged alias of your address — like
        <span className="mx-1 rounded bg-zinc-800 px-1.5 py-0.5 font-mono text-[11px] text-zinc-200">
          you+spotify@gmail.com
        </span>
        — so you can trace the leak later. Login forms are skipped, so you
        won't get locked out.
      </p>

      <div className="mt-5">
        <label className="mb-1 block text-[11px] font-medium uppercase tracking-wider text-zinc-500">
          Your real email
        </label>
        <input
          autoFocus
          type="email"
          className="input font-mono"
          placeholder="you@gmail.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && valid) void save();
          }}
        />
        {provider && (
          <p className="mt-1.5 text-[11px] text-zinc-500">
            Detected: <span className="text-zinc-300">{provider.id}</span> —
            tag separator{" "}
            <span className="font-mono text-violet-300">
              {provider.separator}
            </span>
            {provider.notes && <> · {provider.notes}</>}
          </p>
        )}
      </div>

      <button
        onClick={save}
        disabled={!valid || busy}
        className="btn btn-primary mt-5 w-full justify-center py-2 text-sm"
      >
        {busy ? "Saving…" : "Get started"}
      </button>

      <p className="mt-4 text-[10px] leading-relaxed text-zinc-600">
        Your email and signup log live only on this device, in
        <code className="mx-1 rounded bg-zinc-900 px-1 font-mono">
          chrome.storage.local
        </code>
        . Zero network calls, zero analytics, zero accounts.
      </p>
    </div>
  );
}
