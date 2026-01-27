"use client";

import { StatementsProvider } from "@/context/StatementsContext";
import type { ReactNode } from "react";

export function Providers({ children }: { children: ReactNode }) {
  return <StatementsProvider>{children}</StatementsProvider>;
}
