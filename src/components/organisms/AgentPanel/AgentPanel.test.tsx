import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AgentPanel, type AgentMessage, type AgentPanelCopy, type AgentPanelProps } from "./AgentPanel";

const copy: AgentPanelCopy = {
  title: "Copilot", open: "Open Copilot", shortcut: "⌘L", close: "Close agent", messages: "Conversation", composer: "Message the agent", send: "Send", working: "Agent is working…",
  aclNote: "I use the same data you see", newChat: "New chat", history: "History", modeSwitch: "Switch mode", greeting: (name) => `Hi ${name}`,
  capabilities: "I can search and draft.", agentLabel: "COPILOT", jumpToLatest: "Jump to latest", attach: "Attach", dictate: "Dictate", model: "Model", contextLabel: "Current context", hint: "⌘L to toggle · Enter to send",
};
const messages: AgentMessage[] = [
  { id: "1", from: "user", text: "Publish the page" },
  { id: "2", from: "agent", text: "Done, it is live.", block: <div>Rich block</div>, followUps: ["Show changes"] },
];
const open = (props: Partial<AgentPanelProps> = {}) => render(<AgentPanel state="open" messages={messages} copy={copy} {...props} />);

describe("AgentPanel", () => {
  it("closed is a pill with the shortcut and aria-expanded=false", () => {
    render(<AgentPanel state="closed" messages={messages} copy={copy} />);
    // The accessible name is the visible text (WCAG 2.5.3); the action is the tooltip, the shortcut is aria-keyshortcuts.
    const pill = screen.getByRole("button", { name: "Copilot" });
    expect(pill.getAttribute("aria-label")).toBeNull();
    expect(pill.getAttribute("title")).toBe("Open Copilot");
    expect(pill.getAttribute("aria-keyshortcuts")).toBe("Meta+L Control+L");
    expect(pill.getAttribute("aria-expanded")).toBe("false");
    expect(pill.getAttribute("aria-controls")).toBeTruthy();
    expect(pill.textContent).toContain("Copilot");
    expect(pill.querySelector("kbd")?.textContent).toBe("⌘L");
    expect(screen.queryByRole("complementary")).toBeNull();
  });

  it("header shows name, context, ACL note and wires its four buttons", () => {
    const fns = { onNewChat: vi.fn(), onHistory: vi.fn(), onModeSwitch: vi.fn(), onToggle: vi.fn() };
    open({ context: "Orders · TRK-204", ...fns });
    expect(screen.getByRole("complementary", { name: "Copilot" })).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Copilot" })).toBeTruthy();
    expect(screen.getByText(/Orders · TRK-204/)).toBeTruthy();
    expect(screen.getByText("I use the same data you see")).toBeTruthy();
    for (const name of ["New chat", "History", "Switch mode", "Close agent"]) fireEvent.click(screen.getByRole("button", { name }));
    for (const fn of Object.values(fns)) expect(fn).toHaveBeenCalledTimes(1);
  });

  it("empty state greets by name and suggestions call onSuggestion", () => {
    const onSuggestion = vi.fn();
    open({ messages: [], userName: "Ana", suggestions: ["Summarize deals", "Draft a quote"], onSuggestion });
    expect(screen.getByText("Hi Ana")).toBeTruthy();
    expect(screen.getByText("I can search and draft.")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Draft a quote" }));
    expect(onSuggestion).toHaveBeenCalledWith("Draft a quote");
  });

  it("renders the user bubble, the agent label, the rich block and follow-ups", () => {
    const onSuggestion = vi.fn();
    open({ onSuggestion });
    expect(screen.getByText("Publish the page").closest("li")?.className).toContain("bg-field");
    expect(screen.getAllByText("COPILOT")).toHaveLength(1);
    expect(screen.getByText("Rich block")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Show changes" }));
    expect(onSuggestion).toHaveBeenCalledWith("Show changes");
  });

  it("shows the jump button only when scrolled up and hides it on click", () => {
    const { unmount } = open();
    expect(screen.queryByRole("button", { name: "Jump to latest" })).toBeNull();
    unmount();
    open({ defaultScrolledUp: true });
    fireEvent.click(screen.getByRole("button", { name: "Jump to latest" }));
    expect(screen.queryByRole("button", { name: "Jump to latest" })).toBeNull();
  });

  it("composer has context chip, attach, dictation and sends on Enter", () => {
    const onAttach = vi.fn();
    const onDictate = vi.fn();
    const onSend = vi.fn();
    open({ composerContext: "Orders", onAttach, onDictate, onSend });
    expect(screen.getByLabelText("Current context").textContent).toBe("Orders");
    fireEvent.click(screen.getByRole("button", { name: "Attach" }));
    fireEvent.click(screen.getByRole("button", { name: "Dictate" }));
    expect(onAttach).toHaveBeenCalledTimes(1);
    expect(onDictate).toHaveBeenCalledTimes(1);
    expect(screen.getByText("⌘L to toggle · Enter to send")).toBeTruthy();
    const box = screen.getByRole("textbox", { name: "Message the agent" });
    fireEvent.change(box, { target: { value: "Hello" } });
    fireEvent.keyDown(box, { key: "Enter" });
    expect(onSend).toHaveBeenCalledWith("Hello");
  });

  it("shows the model picker only when models are given", () => {
    const { unmount } = open();
    expect(screen.queryByRole("combobox", { name: "Model" })).toBeNull();
    unmount();
    const onModelChange = vi.fn();
    open({ models: [{ id: "a", label: "Fast" }, { id: "b", label: "Deep" }], modelId: "a", onModelChange });
    fireEvent.change(screen.getByRole("combobox", { name: "Model" }), { target: { value: "b" } });
    expect(onModelChange).toHaveBeenCalledWith("b");
  });

  it("send is enabled when open; working shows the status and disables send", () => {
    const { unmount } = open();
    expect((screen.getByRole("button", { name: "Send" }) as HTMLButtonElement).disabled).toBe(false);
    expect(screen.queryByRole("status")).toBeNull();
    unmount();
    open({ state: "working" });
    expect(screen.getByRole("status").textContent).toContain("Agent is working…");
    expect((screen.getByRole("button", { name: "Send" }) as HTMLButtonElement).disabled).toBe(true);
  });
});
