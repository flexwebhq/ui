import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ScopeSelect } from "./ScopeSelect";

const copy = { none: "No scope", namedGroup: "Scopes", groupsGroup: "Record groups", group: (name: string) => `Group: ${name}` };
const named = [{ id: "own" as const, label: "Own" }, { id: "team" as const, label: "My team" }];

describe("ScopeSelect", () => {
  it("offers named scopes and record groups in two groups", () => {
    render(<ScopeSelect label="Scope" value={{ kind: "named", id: "own" }} onChange={() => {}} named={named} groups={[{ id: "rg_north", label: "North zone" }]} copy={copy} />);
    const select = screen.getByRole("combobox", { name: "Scope" }) as HTMLSelectElement;
    expect(select.value).toBe("named:own");
    expect([...select.querySelectorAll("optgroup")].map((group) => group.label)).toEqual(["Scopes", "Record groups"]);
    expect(screen.getByRole("option", { name: "Group: North zone" })).toBeTruthy();
  });

  it("decodes the choice into a scope", () => {
    const onChange = vi.fn();
    render(<ScopeSelect label="Scope" value={null} onChange={onChange} named={named} groups={[{ id: "rg_north", label: "North zone" }]} copy={copy} />);
    const select = screen.getByRole("combobox", { name: "Scope" });
    fireEvent.change(select, { target: { value: "group:rg_north" } });
    fireEvent.change(select, { target: { value: "named:team" } });
    fireEvent.change(select, { target: { value: "" } });
    expect(onChange.mock.calls).toEqual([[{ kind: "group", id: "rg_north" }], [{ kind: "named", id: "team" }], [null]]);
  });

  it("is invalid while required and empty", () => {
    const { rerender } = render(<ScopeSelect label="Scope" value={null} onChange={() => {}} named={named} groups={[]} copy={copy} required />);
    expect(screen.getByRole("combobox").getAttribute("aria-invalid")).toBe("true");
    rerender(<ScopeSelect label="Scope" value={{ kind: "named", id: "own" }} onChange={() => {}} named={named} groups={[]} copy={copy} required />);
    expect(screen.getByRole("combobox").getAttribute("aria-invalid")).toBeNull();
  });
});
