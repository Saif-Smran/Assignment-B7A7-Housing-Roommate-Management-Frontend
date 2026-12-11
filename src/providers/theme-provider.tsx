"use client";

import { ThemeProvider as NextThemesProvider, useTheme } from "next-themes";
import * as React from "react";

function PuiThemeSync() {
  const { resolvedTheme } = useTheme();

  React.useEffect(() => {
    const theme = resolvedTheme === "dark" ? "dark" : "light";
    document.documentElement.dataset.theme = theme;
  }, [resolvedTheme]);

  return null;
}

export function ThemeProvider({
  children,
  ...props
}: React.ComponentProps<typeof NextThemesProvider>) {
  return (
    <NextThemesProvider {...props}>
      <PuiThemeSync />
      {children}
    </NextThemesProvider>
  );
}
