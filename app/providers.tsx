"use client";

import type { ReactNode } from "react";
import { ThemeProvider } from "next-themes";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="dark"
      themes={["light", "dark", "ocean", "forest", "rose"]}
      disableTransitionOnChange
    >
      {children}
    </ThemeProvider>
  );
}
