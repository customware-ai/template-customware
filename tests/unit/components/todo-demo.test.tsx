import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";

import { AppProviders } from "~/components/app-providers";
import { TodoDemo } from "~/components/todo-demo";
import { queryClient, trpc } from "~/lib/trpc";

const fetchMock = vi.fn<typeof fetch>();
let titles: string[];

/** Wraps one procedure result in the tRPC batch envelope. */
function reply(data: unknown): Response {
  return Response.json([{ result: { data } }]);
}

/** Answers list reads from `titles` and sends every create to `create`. */
function serve(create: (title: string) => Promise<Response>): void {
  fetchMock.mockImplementation(async (url, init) => {
    if (String(url).includes("/trpc/createTodo")) {
      return create(JSON.parse(String(init?.body))[0].title);
    }
    const items = titles.map((title, id) => ({ id, title, completed: false, note: null }));
    return reply({ items, nextCursor: null });
  });
}

beforeEach(() => {
  titles = ["Existing todo"];
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  queryClient.clear();
  fetchMock.mockReset();
  vi.unstubAllGlobals();
});

describe("TodoDemo", () => {
  it("shows a pending todo, keeps newer input, then refreshes the list", async () => {
    const user = userEvent.setup();
    const saved = Promise.withResolvers<void>();
    serve(async (title) => {
      await saved.promise;
      titles.unshift(title);
      return reply({ id: 9, title });
    });
    render(<TodoDemo />, { wrapper: AppProviders });
    await screen.findByText("Existing todo");
    const activity = trpc.todoActivity.queryKey({ dayStarts: ["2026-01-01T00:00:00.000Z"] });
    queryClient.setQueryData(activity, [0, 0, 0, 0, 0, 0, 0]);
    queryClient.setQueryData(["unrelated"], true);
    const input = screen.getByRole("textbox", { name: "Todo title" });
    await user.type(input, "First");
    await user.click(screen.getByRole("button", { name: "Add todo" }));
    expect(screen.getByRole("button", { name: /Add todo/ })).toBeDisabled();
    expect(screen.getAllByRole("listitem")[0]).toHaveTextContent("FirstSaving…");
    await user.type(input, " more");
    saved.resolve();
    await waitFor(() => expect(screen.getAllByRole("listitem")[0]).toHaveTextContent("FirstOpen"));
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(input).toHaveValue("First more");
    expect(queryClient.getQueryState(activity)?.isInvalidated).toBe(true);
    expect(queryClient.getQueryState(["unrelated"])?.isInvalidated).toBe(false);
  });

  it("shows an early save and clears its unchanged title", async () => {
    const user = userEvent.setup();
    const firstList = Promise.withResolvers<Response>();
    serve(async (title) => {
      titles.unshift(title);
      return reply({ id: 9, title });
    });
    fetchMock.mockReturnValueOnce(firstList.promise);
    render(<TodoDemo />, { wrapper: AppProviders });
    const input = screen.getByRole("textbox", { name: "Todo title" });
    await user.type(input, "Early");
    await user.click(screen.getByRole("button", { name: "Add todo" }));
    await waitFor(() => expect(fetchMock.mock.calls[0][1]?.signal?.aborted).toBe(true));
    firstList.resolve(reply({ items: [], nextCursor: null }));
    await waitFor(() => expect(input).toHaveValue(""));
    expect(await screen.findByText("Early")).toBeVisible();
  });

  it.each([
    ["BAD_REQUEST", "Check the todo title and try again."],
    ["UNKNOWN", "Could not add the todo. Please try again."],
  ])("shows fixed feedback for a %s error", async (code, message) => {
    const user = userEvent.setup();
    serve(async () =>
      Response.json(
        [{ error: { message: "secret backend detail", code: -32000, data: { code } } }],
        { status: 500 },
      ),
    );
    render(<TodoDemo />, { wrapper: AppProviders });
    await user.type(screen.getByRole("textbox", { name: "Todo title" }), "First");
    await user.click(screen.getByRole("button", { name: "Add todo" }));
    expect((await screen.findByRole("alert")).textContent).toBe(message);
    expect(document.body).not.toHaveTextContent("secret backend detail");
  });

  it("aborts the list request when it unmounts", async () => {
    fetchMock.mockReturnValue(new Promise(() => {}));
    const view = render(<TodoDemo />, { wrapper: AppProviders });
    await waitFor(() => expect(fetchMock).toHaveBeenCalled());
    const signal = fetchMock.mock.calls[0][1]?.signal;
    expect(signal?.aborted).toBe(false);
    view.unmount();
    expect(signal?.aborted).toBe(true);
  });
});
