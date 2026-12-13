import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Button } from "../../atoms/Button/Button";
import { HomePage, type HomePageCopy, type HomePageProps } from "./HomePage";

const copy: HomePageCopy = {
  cards: "Your apps",
  pending: "For today",
  pendingCount: (n) => `${n} pending`,
  noPending: "Nothing for today.",
  loading: "Loading your home",
  errorTitle: "Could not load your home",
  errorBody: "Try again in a few minutes.",
  retry: "Retry",
  emptyTitle: "Nothing installed yet",
  emptyDescription: "Install an app to see it here.",
};

const base: HomePageProps = {
  title: "Hello, Ana",
  role: "site-admin",
  roleLabel: "Site admin",
  description: "This is what needs you today.",
  status: "ready",
  pending: [
    { id: "a", title: "Review the hero", meta: "Before 5 pm", status: { label: "In review", tone: "accent" } },
    { id: "b", title: "Resend invitation" },
  ],
  copy,
  children: <p>card content</p>,
};

describe("HomePage", () => {
  it("shows greeting, role, description, cards and the pending list", () => {
    render(<HomePage {...base} />);
    expect(screen.getByRole("heading", { level: 1, name: "Hello, Ana" })).toBeTruthy();
    expect(screen.getByText("Site admin")).toBeTruthy();
    expect(screen.getByText("This is what needs you today.")).toBeTruthy();
    expect(screen.getByRole("heading", { level: 2, name: "Your apps" })).toBeTruthy();
    expect(screen.getByText("card content")).toBeTruthy();
    expect(screen.getByRole("heading", { level: 2, name: "For today" })).toBeTruthy();
    expect(screen.getByLabelText("2 pending")).toBeTruthy();
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
  });

  it("says when nothing is pending", () => {
    render(<HomePage {...base} pending={[]} />);
    expect(screen.getByText("Nothing for today.")).toBeTruthy();
    expect(screen.queryAllByRole("listitem")).toHaveLength(0);
  });

  it("shows skeletons while loading, without cards", () => {
    render(<HomePage {...base} status="loading" />);
    expect(screen.getAllByRole("status").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Loading your home").length).toBeGreaterThan(0);
    expect(screen.queryByText("card content")).toBeNull();
  });

  it("shows an error alert with a retry button", () => {
    const onRetry = vi.fn();
    render(<HomePage {...base} status="error" onRetry={onRetry} />);
    expect(screen.getByRole("alert").textContent).toContain("Could not load your home");
    fireEvent.click(screen.getByRole("button", { name: "Retry" }));
    expect(onRetry).toHaveBeenCalledOnce();
    expect(screen.queryByText("card content")).toBeNull();
  });

  it("shows the empty state with its action", () => {
    render(<HomePage {...base} status="empty" pending={[]} emptyAction={<Button variant="primary">Install an app</Button>} />);
    expect(screen.getByRole("heading", { name: "Nothing installed yet" })).toBeTruthy();
    expect(screen.getByText("Install an app to see it here.")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Install an app" })).toBeTruthy();
    expect(screen.queryByText("card content")).toBeNull();
  });

  it("keeps the empty state without an action", () => {
    render(<HomePage {...base} status="empty" pending={[]} />);
    expect(screen.queryByRole("button")).toBeNull();
  });
});
