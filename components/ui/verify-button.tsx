"use client";

import { Button } from "./button";
import { useTransition } from "react";
import { useRouter } from "next/navigation";

export function VerifyButton({
  label = "Verifikasi",
  action,
}: {
  label?: string;
  action: () => Promise<void>;
}) {
  const [pending, start] = useTransition();
  const router = useRouter();
  return (
    <Button
      size="sm"
      variant="gold"
      disabled={pending}
      onClick={() =>
        start(async () => {
          await action();
          router.refresh();
        })
      }
    >
      {pending ? "…" : label}
    </Button>
  );
}
