import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ViewAsBanner } from "./ViewAsBanner";

const start = Date.parse("2026-12-13T10:00:00Z");

describe("ViewAsBanner", () => {
  afterEach(() => vi.useRealTimers());

  it("says who, the minutes left and exits", () => {
    const onExit = vi.fn();
    render(<ViewAsBanner message="Viewing as Ana (salesperson)" expiresAt="2026-12-13T10:30:00Z" remaining={(n) => `${n} min left`} exitLabel="Exit" onExit={onExit} now={() => start} />);
    expect(screen.getByRole("status").textContent).toContain("Viewing as Ana (salesperson) · 30 min left");
    fireEvent.click(screen.getByRole("button", { name: "Exit" }));
    expect(onExit).toHaveBeenCalledOnce();
  });

  it("counts down and expires once", () => {
    vi.useFakeTimers();
    let clock = start;
    const onExpire = vi.fn();
    render(<ViewAsBanner message="Viewing as Ana" expiresAt="2026-12-13T10:01:00Z" remaining={(n) => `${n} min left`} exitLabel="Exit" onExit={() => {}} onExpire={onExpire} now={() => clock} />);
    expect(screen.getByRole("status").textContent).toContain("1 min left");
    clock += 61_000;
    act(() => vi.advanceTimersByTime(15_000));
    expect(screen.getByRole("status").textContent).toContain("0 min left");
    act(() => vi.advanceTimersByTime(30_000));
    expect(onExpire).toHaveBeenCalledOnce();
  });
});
