import type { AppRouter } from "@cw/api/trpc";
import { QueryClient } from "@tanstack/react-query";
import { createTRPCClient, httpBatchLink } from "@trpc/client";
import { createTRPCOptionsProxy } from "@trpc/tanstack-react-query";

/** The browser's single server-state cache. */
export const queryClient = new QueryClient();

/** Typed TanStack Query options, keys, and filters for the API router. */
export const trpc = createTRPCOptionsProxy({
  client: createTRPCClient<AppRouter>({ links: [httpBatchLink({ url: "/trpc" })] }),
  queryClient,
});
