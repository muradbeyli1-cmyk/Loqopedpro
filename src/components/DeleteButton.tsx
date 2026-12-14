"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function DeleteButton({
  url,
  redirectTo,
  confirmText,
  label = "Sil",
  className = "text-sm font-medium text-red-600 hover:underline",
}: {
  url: string;
  redirectTo?: string;
  confirmText: string;
  label?: string;
  className?: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return (
    <button
      type="button"
      disabled={busy}
      className={className}
      onClick={async () => {
        if (!confirm(confirmText)) return;
        setBusy(true);
        await fetch(url, { method: "DELETE" });
        if (redirectTo) router.push(redirectTo);
        router.refresh();
        setBusy(false);
      }}
    >
      {label}
    </button>
  );
}
