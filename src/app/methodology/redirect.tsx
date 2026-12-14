"use client";

import { useEffect } from "react";

/** Client redirect (keeps the anchor; replaces the history entry). */
export function MethodologyRedirect({ to }: { to: string }) {
  useEffect(() => {
    window.location.replace(to);
  }, [to]);
  return null;
}
