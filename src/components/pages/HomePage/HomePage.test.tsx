import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Button } from "../../atoms/Button/Button";
import { HomePage, type HomePageCopy, type HomePageProps } from "./HomePage";

const copy: HomePageCopy = {
  agent: "Agent",
  suggestions: "Suggestions",
  composer: { composer: "What do you need today?", send: "Send", attach: "Attach", dictate: "Dictate", model: "Model", contextLabel: "Current context", hint: "⌘L to toggle · Enter to send" },
  metrics: "Your numbers",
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
  suggestions: ["Summarize this week's deals", "Invite someone to the team"],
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
    expect(within(screen.getByRole("list", { name: "For today" })).getAllByRole("listitem")).toHaveLength(2);
  });

  it("leads with the agent: a large composer, then the role's suggestions, then the pending list", () => {
    render(<HomePage {...base} />);
    const agent = screen.getByRole("region", { name: "Agent" });
    const composer = screen.getByRole("textbox", { name: "What do you need today?" });
    expect(agent.contains(composer)).toBe(true);
    expect(composer.getAttribute("rows")).toBe("3");
    const suggestions = screen.getByRole("list", { name: "Suggestions" });
    expect(agent.contains(suggestions)).toBe(true);
    expect(screen.getAllByRole("button", { name: /deals|Invite/ }).map((button) => button.textContent)).toEqual(base.suggestions);
    const pending = screen.getByRole("heading", { level: 2, name: "For today" });
    const cards = screen.getByRole("heading", { level: 2, name: "Your apps" });
    expect(composer.compareDocumentPosition(suggestions) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(suggestions.compareDocumentPosition(pending) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(pending.compareDocumentPosition(cards) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("sends the composer text and the chosen suggestion to the agent", () => {
    const onSend = vi.fn();
    const onSuggestion = vi.fn();
    render(<HomePage {...base} onSend={onSend} onSuggestion={onSuggestion} />);
    const composer = screen.getByRole("textbox", { name: "What do you need today?" });
    fireEvent.change(composer, { target: { value: "Draft a quote" } });
    fireEvent.keyDown(composer, { key: "Enter" });
    expect(onSend).toHaveBeenCalledWith("Draft a quote");
    fireEvent.click(screen.getByRole("button", { name: "Invite someone to the team" }));
    expect(onSuggestion).toHaveBeenCalledWith("Invite someone to the team");
  });

  it("keeps the agent available while the home loads or fails, and leaves out an empty suggestion list", () => {
    const { rerender } = render(<HomePage {...base} status="loading" suggestions={[]} />);
    expect(screen.getByRole("textbox", { name: "What do you need today?" })).toBeTruthy();
    expect(screen.queryByRole("list", { name: "Suggestions" })).toBeNull();
    rerender(<HomePage {...base} status="error" />);
    expect(screen.getByRole("textbox", { name: "What do you need today?" })).toBeTruthy();
  });

  it("shows the metrics section only with metrics, between pending and the app cards", () => {
    const { rerender } = render(<HomePage {...base} />);
    expect(screen.queryByRole("heading", { name: "Your numbers" })).toBeNull();
    rerender(<HomePage {...base} metrics={<p>metric</p>} />);
    const metrics = screen.getByRole("heading", { level: 2, name: "Your numbers" });
    expect(screen.getByText("metric")).toBeTruthy();
    expect(screen.getByRole("heading", { name: "For today" }).compareDocumentPosition(metrics) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(metrics.compareDocumentPosition(screen.getByRole("heading", { name: "Your apps" })) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("says when nothing is pending", () => {
    render(<HomePage {...base} pending={[]} />);
    expect(screen.getByText("Nothing for today.")).toBeTruthy();
    expect(screen.queryByRole("list", { name: "For today" })).toBeNull();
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
    render(<HomePage {...base} status="empty" pending={[]} suggestions={[]} />);
    expect(screen.queryByRole("button", { name: /install/i })).toBeNull();
  });
});
