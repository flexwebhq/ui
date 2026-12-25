import { fireEvent, render, screen } from "@testing-library/react";
import { CircleDollarSign } from "lucide-react";
import { describe, expect, it, vi } from "vitest";
import { MetricCard } from "./MetricCard";

describe("MetricCard", () => {
  it("shows title, number, unit and context line", () => {
    render(<MetricCard icon={CircleDollarSign} title="Sales" value="128,400" unit="MXN" context="+12% vs last month" contextTone="ok" />);
    expect(screen.getByRole("heading", { level: 3, name: "Sales" })).toBeTruthy();
    expect(screen.getByText("128,400")).toBeTruthy();
    expect(screen.getByText("MXN")).toBeTruthy();
    expect(screen.getByText("+12% vs last month").className).toContain("text-ok");
  });

  it("opens the ⋮ menu, runs an action and closes", () => {
    const onSelect = vi.fn();
    render(<MetricCard icon={CircleDollarSign} title="Sales" value="1" menuLabel="Sales options" actions={[{ id: "open", label: "Open report", onSelect }]} />);
    const trigger = screen.getByRole("button", { name: "Sales options" });
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    fireEvent.click(trigger);
    expect(trigger.getAttribute("aria-controls")).toBe(screen.getByRole("list", { name: "Sales options" }).id);
    fireEvent.click(screen.getByRole("button", { name: "Open report" }));
    expect(onSelect).toHaveBeenCalledOnce();
    expect(screen.queryByRole("list", { name: "Sales options" })).toBeNull();
  });

  it("has no menu without actions and a skeleton while loading", () => {
    render(<MetricCard icon={CircleDollarSign} title="Sales" value="1" loading loadingLabel="Loading sales" />);
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.queryByText("1")).toBeNull();
    expect(screen.getByText("Loading sales")).toBeTruthy();
  });
});
