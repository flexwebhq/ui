import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { BottomBar, type BottomBarCopy } from "./BottomBar";

const copy: BottomBarCopy = {
  label: "Workspace status",
  environment: { production: "Production", staging: "Staging", development: "Development" },
  pending: (n) => (n === 0 ? "No pending changes" : `${n} pending changes`),
  tasks: (n) => `${n} running tasks`,
  agent: { idle: "Agent idle", working: "Agent working", offline: "Agent offline" },
};

describe("BottomBar", () => {
  it("shows environment, pending changes, tasks and agent status from copy", () => {
    render(<BottomBar environment="staging" pendingChanges={3} runningTasks={2} agent="working" copy={copy} />);
    expect(screen.getByRole("region", { name: "Workspace status" })).toBeTruthy();
    expect(screen.getByText("Staging")).toBeTruthy();
    expect(screen.getByRole("button", { name: "3 pending changes" })).toBeTruthy();
    expect(screen.getByText("2 running tasks")).toBeTruthy();
    expect(screen.getByText("Agent working")).toBeTruthy();
  });

  it("says when nothing is pending", () => {
    render(<BottomBar environment="production" pendingChanges={0} runningTasks={0} agent="offline" copy={copy} />);
    expect(screen.getByRole("button", { name: "No pending changes" })).toBeTruthy();
    expect(screen.getByText("Production")).toBeTruthy();
    expect(screen.getByText("Agent offline")).toBeTruthy();
  });

  it("calls onPendingClick", () => {
    let clicks = 0;
    render(<BottomBar environment="development" pendingChanges={1} runningTasks={0} agent="idle" copy={copy} onPendingClick={() => clicks++} />);
    screen.getByRole("button", { name: "1 pending changes" }).click();
    expect(clicks).toBe(1);
  });
});
