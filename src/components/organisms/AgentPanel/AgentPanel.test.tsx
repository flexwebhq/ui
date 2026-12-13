import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AgentPanel, type AgentPanelCopy } from "./AgentPanel";

const copy: AgentPanelCopy = { title: "Agent", open: "Open agent", close: "Close agent", messages: "Conversation", composer: "Message the agent", send: "Send", working: "Agent is working…" };
const messages = [
  { id: "1", from: "user" as const, text: "Publish the page" },
  { id: "2", from: "agent" as const, text: "Done, it is live." },
];

describe("AgentPanel", () => {
  it("closed shows only the collapsed toggle", () => {
    render(<AgentPanel state="closed" messages={messages} copy={copy} />);
    const toggle = screen.getByRole("button", { name: "Open agent" });
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    expect(toggle.getAttribute("aria-controls")).toBeTruthy();
    expect(screen.queryByRole("complementary")).toBeNull();
    expect(screen.queryByText("Publish the page")).toBeNull();
  });

  it("open shows the panel with messages and an enabled composer", () => {
    render(<AgentPanel state="open" messages={messages} copy={copy} />);
    expect(screen.getByRole("complementary", { name: "Agent" })).toBeTruthy();
    expect(screen.getByText("Publish the page")).toBeTruthy();
    expect(screen.getByText("Done, it is live.")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Close agent" })).toBeTruthy();
    expect(screen.getByRole("textbox", { name: "Message the agent" })).toBeTruthy();
    expect((screen.getByRole("button", { name: "Send" }) as HTMLButtonElement).disabled).toBe(false);
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("working shows the status and disables send", () => {
    render(<AgentPanel state="working" messages={messages} copy={copy} />);
    expect(screen.getByRole("status").textContent).toContain("Agent is working…");
    expect((screen.getByRole("button", { name: "Send" }) as HTMLButtonElement).disabled).toBe(true);
  });
});
