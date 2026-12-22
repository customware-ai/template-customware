import { QueryClientProvider } from "@tanstack/react-query";
import type { ReactElement, ReactNode } from "react";

import { queryClient } from "~/lib/trpc";

/** Provides the browser's server-state cache to the app. */
export function AppProviders({ children }: { children: ReactNode }): ReactElement {
  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}
